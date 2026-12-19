'use strict';

const STUDIO_EMAIL = 'hikaristudioai@gmail.com';
const SUBJECT = 'Collab | Quero mostrar meu carro ou moto';

function field(value, limit) {
  return String(value ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, limit).toWellFormed();
}

function buildDraft(values) {
  const body = [
    'Oi, Hikari! Quero mostrar meu carro ou moto no canal.',
    '',
    'Nome: ' + field(values.name, 80),
    'Instagram: ' + field(values.instagram, 31),
    'Carro ou moto: ' + field(values.vehicle, 100),
    'Disponibilidade: ' + field(values.availability, 140),
    '',
    'Foto: (anexe aqui antes de enviar)',
  ].join('\r\n');
  return {
    body,
    href: 'mailto:' + STUDIO_EMAIL + '?subject=' + encodeURIComponent(SUBJECT) + '&body=' + encodeURIComponent(body),
  };
}

if (typeof module !== 'undefined' && module.exports) module.exports = { buildDraft };

if (typeof document !== 'undefined') {
  const form = document.getElementById('garage-form');
  const actions = document.getElementById('draft-actions');
  const status = document.getElementById('draft-status');
  const reopen = document.getElementById('reopen-draft');
  const copy = document.getElementById('copy-draft');
  const manual = document.getElementById('manual-draft');
  const draftText = document.getElementById('draft-text');
  let draft;

  form.querySelector('[type=submit]').disabled = false;

  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    draft = buildDraft(Object.fromEntries(new FormData(form)));
    reopen.href = draft.href;
    actions.hidden = false;
    manual.hidden = true;
    status.textContent = 'Rascunho pronto. No seu e-mail, anexe a foto e toque em Enviar. Se não abrir, copie a mensagem.';
    window.location.assign(draft.href);
  });

  copy.addEventListener('click', async () => {
    if (!draft) return;
    const text = 'Para: ' + STUDIO_EMAIL + '\nAssunto: ' + SUBJECT + '\n\n' + draft.body;
    try {
      await navigator.clipboard.writeText(text);
      status.textContent = 'Mensagem copiada. Cole no seu e-mail e anexe a foto antes de enviar.';
    } catch {
      draftText.value = text;
      manual.hidden = false;
      draftText.focus();
      draftText.select();
      status.textContent = 'Copie o texto abaixo e cole no seu e-mail. Não se esqueça da foto.';
    }
  });

  form.addEventListener('input', () => {
    actions.hidden = true;
    draft = undefined;
  });
}
