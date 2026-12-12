(() => {
  const form = document.querySelector('#register-form');
  const status = document.querySelector('#register-status');
  const success = document.querySelector('#register-success');

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (!form.reportValidity()) return;

    const fields = new FormData(form);
    if (fields.get('password') !== fields.get('confirmPassword')) {
      status.textContent = 'Las contraseñas no coinciden.';
      document.querySelector('#confirm-password').focus();
      return;
    }

    const button = form.querySelector('button[type="submit"]');
    button.disabled = true;
    status.textContent = '';
    try {
      const message = await customers.register(
        fields.get('name'),
        fields.get('email'),
        fields.get('password')
      );
      if (message) {
        status.textContent = message;
        return;
      }
      form.reset();
      form.hidden = true;
      success.hidden = false;
      success.querySelector('a').focus();
    } catch {
      status.textContent = 'No se pudo crear la cuenta. Inténtalo de nuevo.';
    } finally {
      button.disabled = false;
    }
  });
})();
