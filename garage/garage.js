'use strict';
const form = document.querySelector('#garage-form');
const photo = document.querySelector('#photo');
const preview = document.querySelector('.preview');
const status = document.querySelector('#form-status');
const submit = form.querySelector('[type=submit]');
let objectUrl, requestId;
const mime = ['image/jpeg', 'image/png', 'image/webp'];
function show(message, error = false) {
  status.textContent = message; status.hidden = false; status.dataset.error = String(error);
}
function renderPhoto() {
  if (objectUrl) URL.revokeObjectURL(objectUrl);
  objectUrl = undefined;
  const file = photo.files[0];
  photo.setCustomValidity(file && (!mime.includes(file.type) || file.size > 2097152 || !file.size)
    ? 'Escolha uma foto JPG, PNG ou WebP de até 2 MB.' : '');
  preview.hidden = !file || !photo.validity.valid;
  if (!preview.hidden) {
    objectUrl = URL.createObjectURL(file);
    preview.querySelector('img').src = objectUrl;
    document.querySelector('#filename').textContent = file.name;
  } else preview.querySelector('img').removeAttribute('src');
}
form.addEventListener('input', () => { requestId = undefined; status.hidden = true; });
photo.addEventListener('change', () => { requestId = undefined; status.hidden = true; renderPhoto(); photo.reportValidity(); });
document.querySelector('#remove').addEventListener('click', () => { photo.value = ''; requestId = undefined; renderPhoto(); photo.focus(); });
form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (submit.disabled || !form.reportValidity()) return;
  submit.disabled = true;
  form.setAttribute('aria-busy', 'true');
  show('Enviando…');
  try {
    requestId ||= crypto.randomUUID();
    const payload = new FormData(form);
    const editable = [...form.querySelectorAll('input:not([disabled]), #remove:not([disabled])')];
    editable.forEach(input => { input.disabled = true; });
    try {
      const response = await fetch(form.action, {method: 'POST', body: payload, headers: {'X-Garage-Request': requestId}});
      const data = await response.json().catch(() => null);
      if (!response.ok || data?.ok !== true) {
        show(data?.message || 'O envio não está disponível nesta prévia. Sua foto não foi enviada.', true);
        return;
      }
      form.reset(); renderPhoto(); requestId = undefined;
      show('Recebemos seu envio! Se fizer sentido para o canal, falamos pelo Instagram.');
    } finally { editable.forEach(input => { input.disabled = false; }); }
  } catch { show('Não consegui confirmar o envio. Você pode tentar novamente.', true); }
  finally { submit.disabled = false; form.removeAttribute('aria-busy'); }
});
