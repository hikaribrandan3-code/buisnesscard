'use strict';

const STUDIO = 'hikaristudioai@gmail.com';
const PHOTO_LIMIT = 2 * 1024 * 1024;
const IMAGE_TYPES = new Set(['image/jpeg','image/png','image/webp']);
const FIELDS = {
  feature: [['name','Nome',80],['instagram','Instagram',31],['vehicle','Carro ou moto',100],['city','Cidade',80],['availability','Disponibilidade',140]],
  business: [['name','Nome',80],['company','Empresa',100],['email','E-mail',180],['city','Cidade',80],['websiteUrl','Site',240],['project','Sobre o projeto',1200]],
};

function line(value, limit) {
  return String(value ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, limit).toWellFormed();
}
function buildDraft(kind, values) {
  const fields=FIELDS[kind];
  if (!fields) throw new TypeError('Unknown form');
  const lines=fields.flatMap(([key,label,length])=>{
    const text=line(values[key],length);
    return text ? [label+': '+text] : [];
  });
  const feature=kind==='feature';
  const subject=feature?'Watch Hikari | Carro ou moto no canal':'Watch Hikari | Pedido de orçamento';
  const body=['Oi, Hikari!','',...lines,...(feature?['','Se tiver uma foto, anexe antes de enviar.']:[])].join('\r\n');
  return {subject,body,href:'mailto:'+STUDIO+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body)};
}
function photoProblem(file) {
  if (!file) return '';
  return IMAGE_TYPES.has(file.type)&&file.size>0&&file.size<=PHOTO_LIMIT?'':'Escolha uma foto JPG, PNG ou WebP de até 2 MB.';
}
function setupForm(form) {
  const kind=form.dataset.kind;
  const button=form.querySelector('button[type=submit]');
  const feedback=form.querySelector('.feedback');
  const draft=form.querySelector('[data-draft]');
  const photo=form.elements.namedItem('photo');
  const preview=form.querySelector('.photo-preview');
  let requestId, photoURL, busy=false;
  button.disabled=false;
  function status(message,error=false){
    feedback.hidden=false; feedback.dataset.error=String(error); feedback.textContent=message;
  }
  function clearMessage(){
    feedback.hidden=true;
    draft.hidden=true;
    draft.removeAttribute('href');
  }
  function renderPhoto(){
    if(!photo)return;
    if(photoURL)URL.revokeObjectURL(photoURL);
    photoURL=undefined;
    const file=photo.files[0];
    photo.setCustomValidity(photoProblem(file));
    preview.hidden=!file||!photo.validity.valid;
    const img=preview.querySelector('img');
    if(preview.hidden){img.removeAttribute('src');return;}
    photoURL=URL.createObjectURL(file);
    img.src=photoURL;
    preview.querySelector('span').textContent=file.name;
  }
  form.addEventListener('input',()=>{requestId=undefined; clearMessage();});
  if(photo){
    photo.addEventListener('change',()=>{requestId=undefined;clearMessage();renderPhoto();photo.reportValidity();});
    preview.querySelector('[data-remove-photo]').addEventListener('click',()=>{
      photo.value=''; requestId=undefined; clearMessage(); renderPhoto(); photo.focus();
    });
  }
  form.addEventListener('submit',async event=>{
    event.preventDefault();
    if(busy||!form.reportValidity())return;
    clearMessage();
    const packet=new FormData(form);
    const fields=Object.fromEntries(packet);
    requestId ||= crypto.randomUUID();
    busy=true;button.disabled=true;form.setAttribute('aria-busy','true');
    const locked=[...form.querySelectorAll('input:not(:disabled),textarea:not(:disabled),[data-remove-photo]:not(:disabled)')];
    locked.forEach(input=>{input.disabled=true;});
    status('Enviando…');
    try{
      const response=await fetch(form.action,{
        method:'POST',body:packet,headers:{'X-Garage-Request':requestId},signal:AbortSignal.timeout(17000)
      });
      const result=await response.json().catch(()=>null);
      if(response.ok&&result?.ok===true){
        form.reset();requestId=undefined;renderPhoto();status('Mensagem enviada. Obrigado!');return;
      }
      if(result?.code==='gmail_unconfigured'||response.status===404||response.status===405){
        status(kind==='feature'
          ? 'O envio direto ainda não foi ativado. Se quiser enviar agora, abra o e-mail preenchido e anexe a foto por lá.'
          : 'O envio direto ainda não foi ativado. Se quiser enviar agora, abra o e-mail preenchido.',true);
        draft.href=buildDraft(kind,fields).href;
        draft.hidden=false;
        return;
      }
      status(result?.message || 'Não foi possível confirmar o envio. Confira os campos e tente novamente.',true);
    }catch{
      status('Não foi possível confirmar o envio. Seus dados continuam aqui para tentar novamente.',true);
    }finally{
      busy=false;button.disabled=false;locked.forEach(input=>{input.disabled=false;});form.removeAttribute('aria-busy');
    }
  });
}

if (typeof module!=='undefined'&&module.exports) module.exports={buildDraft,photoProblem};
if (typeof document!=='undefined')document.querySelectorAll('.garage-form').forEach(setupForm);
