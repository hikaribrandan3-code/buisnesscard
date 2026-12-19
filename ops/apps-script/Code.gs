// Deploy from the Studio Gmail account. Keep the secret in Script Properties.
const DESTINATION = 'hikaristudioai@gmail.com';
const DAILY_CAP = 60;
const PHOTO_LIMIT = 2 * 1024 * 1024;
const FORM_FIELDS = {
  feature: {name:'Nome', instagram:'Instagram', vehicle:'Carro ou moto', availability:'Disponibilidade', city:'Cidade'},
  business: {name:'Nome', company:'Empresa', email:'E-mail', project:'Projeto', city:'Cidade', websiteUrl:'Site ou perfil'}
};

function out_(value) {
  return ContentService.createTextOutput(JSON.stringify(value)).setMimeType(ContentService.MimeType.JSON);
}

function validSignature_(payload, sig, secret) {
  if (typeof sig !== 'string' || !/^[a-f0-9]{64}$/.test(sig)) return false;
  const want = Utilities.computeHmacSha256Signature(payload, secret, Utilities.Charset.UTF_8)
    .map(function(v) { return ('0' + (v & 255).toString(16)).slice(-2); }).join('');
  let mismatch = 0;
  for (let i = 0; i < 64; i++) mismatch |= sig.charCodeAt(i) ^ want.charCodeAt(i);
  return mismatch === 0;
}

function doPost(e) {
  const fail = function(code) { return out_({ok:false,code:code || 'delivery_failed'}); };
  const raw = e && e.postData && e.postData.contents;
  if (typeof raw !== 'string' || raw.length > 2900000) return fail();
  const props = PropertiesService.getScriptProperties();
  const secret = props.getProperty('GARAGE_APPS_SCRIPT_SECRET');
  if (!secret || !/^[\w-]{32,128}$/.test(secret)) return fail();
  let envelope, inquiry;
  try {
    envelope = JSON.parse(raw);
    if (!envelope || typeof envelope.payload !== 'string' || !validSignature_(envelope.payload, envelope.sig, secret)) return fail();
    inquiry = JSON.parse(envelope.payload);
  } catch (_) { return fail(); }
  const now = Date.now();
  if (!inquiry || !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(inquiry.requestId) ||
      !Number.isSafeInteger(inquiry.ts) || Math.abs(now-inquiry.ts)>5*60*1000 ||
      (inquiry.kind !== 'feature' && inquiry.kind !== 'business') || !inquiry.fields || typeof inquiry.fields !== 'object') return fail();
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) return fail('rate_limited');
  try {
    // Keep only timestamps and random IDs, not customer details or photos.
    const receipts = JSON.parse(props.getProperty('GARAGE_RECEIPTS') || '[]').filter(function(x) {return x[1]>now-24*60*60*1000;});
    if (receipts.some(function(x) {return x[0]===inquiry.requestId;})) return out_({ok:true});
    if (receipts.length >= DAILY_CAP || MailApp.getRemainingDailyQuota()<1) return fail('rate_limited');
    const labels = FORM_FIELDS[inquiry.kind];
    const lines = Object.keys(labels).filter(function(key) {
      return typeof inquiry.fields[key] === 'string' && inquiry.fields[key].trim();
    }).map(function(key) {return labels[key]+': '+inquiry.fields[key].slice(0,1600);});
    const mail = {
      to:DESTINATION,
      subject:inquiry.kind==='feature' ? '[Watch Hikari Garage] Novo carro ou moto' : '[Watch Hikari Garage] Nova parceria comercial',
      body:lines.join('\n\n')+'\n\nProtocolo: '+inquiry.requestId,
      name:'Watch Hikari Garage'
    };
    if (inquiry.photo) {
      if (inquiry.kind!=='feature') return fail();
      const ext = {'image/jpeg':'jpg','image/png':'png','image/webp':'webp'}[inquiry.photo.mime];
      if (!ext || typeof inquiry.photo.base64!=='string' || inquiry.photo.base64.length>2796204) return fail();
      const blob = Utilities.base64Decode(inquiry.photo.base64);
      if (!blob.length || blob.length>PHOTO_LIMIT) return fail();
      mail.attachments=[Utilities.newBlob(blob,inquiry.photo.mime,'veiculo.'+ext)];
    }
    MailApp.sendEmail(mail);
    receipts.push([inquiry.requestId,now]);
    props.setProperty('GARAGE_RECEIPTS',JSON.stringify(receipts));
    return out_({ok:true});
  } catch (_) { return fail(); }
  finally { lock.releaseLock(); }
}
