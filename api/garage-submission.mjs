const MAX_PHOTO = 2 * 1024 * 1024;
const fields = {name:80, instagram:31, vehicle:100, availability:140};
const destination = 'hikaristudioai@gmail.com';
export const reply = (status, body) => Response.json(body, {status, headers:{'Cache-Control':'no-store'}});
function fileExtension(mime, b) {
  if (mime === 'image/jpeg' && b.subarray(0,3).equals(Buffer.from([255,216,255]))) return 'jpg';
  if (mime === 'image/png' && b.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))) return 'png';
  if (mime === 'image/webp' && b.toString('ascii',0,4)==='RIFF' && b.toString('ascii',8,12)==='WEBP') return 'webp';
}
export function buildHandler({env=process.env,send=fetch}={}) {
  return async function POST(request) {
    const unavailable = () => reply(503,{message:'O envio por e-mail ainda não está ativo.'});
    if (request.method !== 'POST') return reply(405,{message:'Método não permitido.'});
    if (!env.GARAGE_RESEND_API_KEY || !env.GARAGE_FROM || !env.GARAGE_ALLOWED_ORIGIN) return unavailable();
    if (request.headers.get('origin') !== env.GARAGE_ALLOWED_ORIGIN) return reply(403,{message:'Abra o formulário no site para enviar.'});
    const requestId=request.headers.get('x-garage-request')||'';
    if (!/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(requestId)) return reply(400,{message:'Recarregue a página antes de enviar.'});
    if (!request.headers.get('content-type')?.startsWith('multipart/form-data;')) return reply(400,{message:'Formato não aceito.'});
    const ceiling=MAX_PHOTO+8192;
    if (Number(request.headers.get('content-length')) > ceiling) return reply(413,{message:'A foto deve ter até 2 MB.'});
    let form;
    // Bound bytes before parsing, even if the caller omitted Content-Length.
    try {
      const reader=request.body.getReader();
      const chunks=[];let size=0;
      for (;;) {
        const {done,value}=await reader.read();
        if(done) break;
        size+=value.byteLength;
        if(size>ceiling) {await reader.cancel();return reply(413,{message:'A foto deve ter até 2 MB.'});}
        chunks.push(value);
      }
      form=await new Response(Buffer.concat(chunks),{headers:{'content-type':request.headers.get('content-type')}}).formData();
    } catch {return reply(400,{message:'Não foi possível ler o formulário.'});}
    if (form.get('website')) return reply(400,{message:'Não foi possível aceitar o formulário.'});
    const data={};
    for(const [key,limit] of Object.entries(fields)) {
      const value=form.get(key);
      if(form.getAll(key).length!==1 || typeof value!=='string' || !value.trim() || value.length>limit || /[\u0000-\u001f\u007f]/.test(value)) return reply(422,{message:'Confira todos os campos antes de enviar.'});
      data[key]=value.trim();
    }
    if(!/^@?[a-z0-9._]{1,30}$/i.test(data.instagram))return reply(422,{message:'Confira seu @ do Instagram.'});
    const photo=form.get('photo');
    if(form.getAll('photo').length!==1 || !(photo instanceof File) || !photo.size || photo.size>MAX_PHOTO)return reply(422,{message:'Anexe uma foto de até 2 MB.'});
    const bytes=Buffer.from(await photo.arrayBuffer());
    const ext=fileExtension(photo.type,bytes);
    if(!ext)return reply(422,{message:'Use uma foto JPG, PNG ou WebP.'});
    try {
      const response=await send('https://api.resend.com/emails',{
        method:'POST',signal:AbortSignal.timeout(9000),headers:{Authorization:'Bearer '+env.GARAGE_RESEND_API_KEY,'Content-Type':'application/json','Idempotency-Key':'garage/'+requestId},
        body:JSON.stringify({from:env.GARAGE_FROM,to:[destination],subject:'Garage | Nova indicação de carro ou moto',
          text:'Nome: '+data.name+'\nInstagram: @'+data.instagram.replace(/^@/,'')+'\nCarro ou moto: '+data.vehicle+'\nDisponibilidade: '+data.availability,
          attachments:[{filename:'garage-foto.'+ext,content:bytes.toString('base64')}]})
      });
      const receipt=await response.json();
      if(!response.ok || typeof receipt.id!=='string' || !receipt.id)return reply(502,{message:'Não consegui confirmar o envio. Tente de novo daqui a pouco.'});
      return reply(200,{ok:true});
    } catch {return reply(502,{message:'Não consegui confirmar o envio. Tente de novo daqui a pouco.'});}
  };
}
export const POST=buildHandler();
export default {fetch: POST};
