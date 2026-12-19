import { createHmac } from 'node:crypto';

const LIMIT = 2 * 1024 * 1024;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const FIELDS = {
  feature: { name: 100, instagram: 120, vehicle: 160, availability: 200, city: 100 },
  business: { name: 100, company: 160, email: 254, project: 1600, city: 100, websiteUrl: 300 }
};
const REQUIRED = { feature: ['name','instagram','vehicle','availability'], business: ['name','company','email','project'] };
const messages = {
  invalid_origin: 'Abra o formulário direto no site Watch Hikari.',
  invalid_request: 'Revise os campos do formulário e tente novamente.',
  photo_invalid: 'Use uma foto JPEG, PNG ou WebP de até 2 MB.',
  too_large: 'Use uma foto de até 2 MB.',
  gmail_unconfigured: 'O envio direto ainda não está configurado. Use a opção de e-mail abaixo.',
  rate_limited: 'O limite de envios foi atingido. Tente novamente mais tarde.',
  delivery_failed: 'Não conseguimos confirmar o envio. Tente novamente ou use a opção de e-mail abaixo.'
};

const reply = (status, code) => Response.json(code ? { code, message: messages[code] } : { ok:true }, {
  status, headers: { 'cache-control':'no-store', 'x-content-type-options':'nosniff' }
});

function endpoint(env) {
  try {
    const url = new URL(env.GARAGE_APPS_SCRIPT_URL);
    if (url.origin !== 'https://script.google.com' || !/^\/macros\/s\/[\w-]+\/exec$/.test(url.pathname) ||
        url.search || url.hash || url.username || url.password ||
        !/^[\w-]{32,128}$/.test(env.GARAGE_APPS_SCRIPT_SECRET || '')) return null;
    return url.href;
  } catch { return null; }
}

function imageType(buf) {
  if (buf.length >= 8 && buf.subarray(0,8).equals(Buffer.from('89504e470d0a1a0a','hex'))) return 'image/png';
  if (buf.length >= 4 && buf[0] === 255 && buf[1] === 216 && buf[2] === 255) return 'image/jpeg';
  if (buf.length >= 16 && buf.toString('ascii',0,4) === 'RIFF' && buf.toString('ascii',8,12) === 'WEBP' &&
      ['VP8 ', 'VP8L','VP8X'].includes(buf.toString('ascii',12,16))) return 'image/webp';
  return null;
}

export function createGarageHandler({ env = process.env, fetchImpl = fetch, sender, now = Date.now } = {}) {
  const ipLimits = new Map();
  const recent = new Map();
  return async function handle(request) {
    if (request.method !== 'POST') return new Response(null,{status:405,headers:{Allow:'POST'}});
    const origin = request.headers.get('origin');
    const url = new URL(request.url);
    if (origin !== url.origin || (request.headers.has('sec-fetch-site') && request.headers.get('sec-fetch-site') !== 'same-origin')) return reply(403,'invalid_origin');
    const requestId = request.headers.get('x-garage-request')?.toLowerCase();
    const contentType = request.headers.get('content-type') || '';
    if (!UUID.test(requestId || '') || !/^multipart\/form-data;\s*boundary=/i.test(contentType)) return reply(400,'invalid_request');
    const endpointUrl = endpoint(env);
    if (!sender && !endpointUrl) return reply(503,'gmail_unconfigured');
    const maxBody = LIMIT + 32768;
    if (Number(request.headers.get('content-length')) > maxBody) return reply(413,'too_large');
    let data;
    try {
      // Cap actual bytes before multipart parsing, including requests without Content-Length.
      if (!request.body) return reply(400,'invalid_request');
      const reader = request.body.getReader();
      const chunks = [];
      let size = 0;
      for (;;) {
        const {done,value} = await reader.read();
        if (done) break;
        size += value.byteLength;
        if (size > maxBody) { await reader.cancel(); return reply(413,'too_large'); }
        chunks.push(value);
      }
      data = await new Response(Buffer.concat(chunks),{headers:{'content-type':contentType}}).formData();
    } catch { return reply(400,'invalid_request'); }
    if (typeof data.get('website') === 'string' && data.get('website').trim()) return reply(200);
    const kind = data.get('kind');
    if (kind !== 'feature' && kind !== 'business') return reply(400,'invalid_request');
    const fields = {};
    const accepted = new Set(['kind','website', ...Object.keys(FIELDS[kind]), ...(kind==='feature'?['photo']:[])]);
    for (const name of data.keys()) if (!accepted.has(name) || data.getAll(name).length > 1) return reply(400,'invalid_request');
    for (const [name,max] of Object.entries(FIELDS[kind])) {
      const value = data.get(name);
      if (value !== null && typeof value !== 'string') return reply(400,'invalid_request');
      const clean = (value || '').trim();
      if (clean.length > max || /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(clean) ||
          (name !== 'project' && /[\r\n]/.test(clean)) || (REQUIRED[kind].includes(name) && !clean)) return reply(400,'invalid_request');
      if (clean) fields[name] = clean;
    }
    if (fields.email && !/^[^\s<>@,;]+@[^\s<>@,;]+\.[^\s<>@,;]+$/.test(fields.email)) return reply(400,'invalid_request');
    if (fields.websiteUrl) {
      try {
        const link = new URL(fields.websiteUrl);
        if (!['http:','https:'].includes(link.protocol) || link.username || link.password) return reply(400,'invalid_request');
      } catch { return reply(400,'invalid_request'); }
    }
    let photo;
    const file = data.get('photo');
    if (file !== null && typeof file === 'string') return reply(400,'photo_invalid');
    if (file?.size) {
      if (file.size > LIMIT) return reply(413,'photo_invalid');
      const bytes = Buffer.from(await file.arrayBuffer());
      const mime = imageType(bytes);
      if (!mime || mime !== file.type) return reply(400,'photo_invalid');
      photo = {mime,base64:bytes.toString('base64')};
    }

    const ts = now();
    for (const [key, entry] of recent) if (entry.until <= ts) recent.delete(key);
    for (const [key, entry] of ipLimits) if (entry.until <= ts) ipLimits.delete(key);
    if (recent.has(requestId)) return recent.get(requestId).promise.then(([status,code]) => reply(status,code));
    const ip = request.headers.get('x-vercel-forwarded-for') || 'unknown';
    const limit = ipLimits.get(ip) || {until:ts+10*60_000,n:0};
    if (limit.n >= 6 || ipLimits.size >= 500 || recent.size >= 500) return reply(429,'rate_limited');
    limit.n++;
    ipLimits.set(ip,limit);

    const event = { requestId, ts, kind, fields, ...(photo?{photo}:{}) };
    const promise = (async () => {
      try {
        let result;
        if (sender) result = await sender(event);
        else {
          const payload = JSON.stringify(event);
          const sig = createHmac('sha256', env.GARAGE_APPS_SCRIPT_SECRET).update(payload,'utf8').digest('hex');
          const res = await fetchImpl(endpointUrl,{
            method:'POST', headers:{'content-type':'application/json'}, body:JSON.stringify({payload,sig}),
            redirect:'follow', signal:AbortSignal.timeout(18_000)
          });
          if (!res.ok) return [502,'delivery_failed'];
          result = await res.json();
        }
        if (result?.ok === true) return [200];
        if (result?.code === 'rate_limited') return [429,'rate_limited'];
        return [502,'delivery_failed'];
      } catch { return [502,'delivery_failed']; }
    })();
    recent.set(requestId,{until:ts+10*60_000,promise});
    const [status,code] = await promise;
    if (status !== 200) recent.delete(requestId);
    return reply(status,code);
  };
}

const handler = createGarageHandler();
export function POST(request) { return handler(request); }
