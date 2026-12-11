const form = document.querySelector('#contact-form');
const status = document.querySelector('#contact-status');
const previewLabel = document.querySelector('#preview-label');
const preview = document.querySelector('#message-preview');

form.addEventListener('submit', async event => {
  event.preventDefault();
  if (!form.reportValidity()) return;

  const fields = new FormData(form);
  const message = [
    'Mensaje para EcoMarket',
    '',
    'Nombre: ' + fields.get('name').trim(),
    'Correo: ' + fields.get('email').trim(),
    'Motivo: ' + fields.get('topic'),
    '',
    fields.get('message').trim()
  ].join('\n');

  try {
    await navigator.clipboard.writeText(message);
    preview.hidden = true;
    previewLabel.hidden = true;
    status.textContent = 'Mensaje copiado. Pégalo en un correo para enviarlo a EcoMarket.';
  } catch {
    preview.value = message;
    preview.hidden = false;
    previewLabel.hidden = false;
    preview.focus();
    preview.select();
    status.textContent = 'Seleccionamos el mensaje para que lo copies y lo pegues en un correo.';
  }
});
