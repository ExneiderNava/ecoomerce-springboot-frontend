(() => {
  const form = document.querySelector('#login-form');
  const status = document.querySelector('#login-status');
  const success = document.querySelector('#login-success');
  const greeting = document.querySelector('#login-greeting');

  async function renderSession() {
    const user = await customers.current();
    form.hidden = Boolean(user);
    success.hidden = !user;
    if (user) greeting.textContent = 'Sesión iniciada como ' + user.name + '.';
    if (user && user.role === 'ADMIN') { location.href = '../admin/index.html'; return; }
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
      const result = await customers.login(fields.get('email'), fields.get('password'));
      if (!result.ok) { status.textContent = result.message; return; }

      // Si es administrador, ir directo al panel.
      if (result.user && result.user.role === 'ADMIN') {
        location.href = '../admin/index.html';
        return;
      }

      form.reset();
      await renderSession();
      document.querySelector('#continue-shopping').focus();
    } catch {
      status.textContent = 'No se pudo iniciar sesión. Inténtalo de nuevo.';
    } finally {
      button.disabled = false;
    }
  });

  document.querySelector('#logout').addEventListener('click', async () => {
    await customers.logout();
    status.textContent = 'Sesión cerrada.';
    await renderSession();
    document.querySelector('#login-email').focus();
  });

  void renderSession();
})();