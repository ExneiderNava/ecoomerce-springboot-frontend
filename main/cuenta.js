(() => {
  const guest = document.querySelector('#account-guest');
  const member = document.querySelector('#account-member');
  const status = document.querySelector('#account-status');
  const memberName = document.querySelector('#member-name');
  const login = document.querySelector('#customer-login');
  const register = document.querySelector('#customer-register');
  const logout = document.querySelector('#customer-logout');
  const email = document.querySelector('#login-email');

  function render() {
    const user = customers.current();
    guest.hidden = Boolean(user);
    member.hidden = !user;
    memberName.textContent = user ? 'Hola, ' + user.name : '';
  }

  async function handle(event, submit) {
    event.preventDefault();
    const form = event.currentTarget;
    const button = form.querySelector('button[type="submit"]');
    button.disabled = true;
    status.textContent = '';
    try {
      await submit(new FormData(form));
    } catch {
      status.textContent = 'No se pudo completar la solicitud. Abre la tienda en HTTPS o localhost y permite el almacenamiento del navegador.';
    } finally {
      button.disabled = false;
    }
  }

  login.addEventListener('submit', event => handle(event, async fields => {
    if (!await customers.login(fields.get('email'), fields.get('password'))) {
      status.textContent = 'Correo o contraseña incorrectos.';
      return;
    }
    login.reset();
    render();
    logout.focus();
  }));

  register.addEventListener('submit', event => handle(event, async fields => {
    const message = await customers.register(fields.get('name'), fields.get('email'), fields.get('password'));
    status.textContent = message || 'Cuenta creada. Ya puedes iniciar sesión.';
    if (!message) {
      email.value = fields.get('email').trim();
      register.reset();
      register.closest('details').open = false;
      document.querySelector('#login-password').focus();
    }
  }));

  logout.addEventListener('click', () => {
    customers.logout();
    render();
    status.textContent = 'Sesión cerrada.';
    email.focus();
  });
  window.addEventListener('pageshow', render);
  render();
})();
