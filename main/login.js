(() => {
  const form = document.querySelector('#login-form');
  const status = document.querySelector('#login-status');
  const success = document.querySelector('#login-success');
  const greeting = document.querySelector('#login-greeting');

  function renderSession() {
    const user = customers.current();
    form.hidden = Boolean(user);
    success.hidden = !user;
    if (user) greeting.textContent = 'Sesión iniciada como ' + user.name + '.';
  }

  if (new URLSearchParams(location.search).has('created')) {
    status.textContent = 'Cuenta creada. Inicia sesión para continuar.';
  }

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const button = form.querySelector('button[type="submit"]');
    button.disabled = true;
    status.textContent = '';

    try {
      const fields = new FormData(form);
      const signedIn = await customers.login(fields.get('email'), fields.get('password'));
      if (!signedIn) {
        status.textContent = 'Correo o contraseña incorrectos.';
        return;
      }
      form.reset();
      renderSession();
      document.querySelector('#continue-shopping').focus();
    } catch {
      status.textContent = 'No se pudo iniciar sesión. Inténtalo de nuevo.';
    } finally {
      button.disabled = false;
    }
  });

  document.querySelector('#logout').addEventListener('click', () => {
    customers.logout();
    status.textContent = 'Sesión cerrada.';
    renderSession();
    document.querySelector('#login-email').focus();
  });

  renderSession();
})();
