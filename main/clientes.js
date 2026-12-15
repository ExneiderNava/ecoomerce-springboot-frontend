// Autenticación de clientes contra /api/v1/auth/* con JWT en sessionStorage.
const customers = (() => {
  const storageKey = 'ecomarket-auth-v1';

  function readSession() {
    try {
      const raw = sessionStorage.getItem(storageKey);
      if (!raw) return null;
      const data = JSON.parse(raw);
      return data && typeof data.token === 'string' && data.user ? data : null;
    } catch { return null; }
  }

  function writeSession(data) {
    try { sessionStorage.setItem(storageKey, JSON.stringify(data)); } catch { /* noop */ }
  }

  function clearSession() {
    try { sessionStorage.removeItem(storageKey); } catch { /* noop */ }
  }

  async function register(name, email, password) {
    const displayName = String(name || '').trim();
    const address = String(email || '').trim();
    if (!displayName || !address || String(password || '').length < 6) {
      return 'Escribe tu nombre, un correo válido y una contraseña de al menos 6 caracteres.';
    }
    try {
      await api.apiPost('/auth/register', { name: displayName, email: address, password }, { auth: false });
      return '';
    } catch (error) {
      if (error.status === 409) return 'Ya existe una cuenta con ese correo.';
      if (error.status === 400 && error.fieldErrors) {
        const first = Object.values(error.fieldErrors)[0];
        return first || 'Revisa los datos ingresados.';
      }
      return error.message || 'No se pudo crear la cuenta.';
    }
  }

  async function login(email, password) {
    try {
      const data = await api.apiPost('/auth/login', { email: String(email || '').trim(), password }, { auth: false });
      if (!data || typeof data.token !== 'string' || !data.user) {
        return { ok: false, message: 'Respuesta inesperada del servidor.' };
      }
      writeSession({ token: data.token, tokenType: data.tokenType || 'Bearer', expiresIn: data.expiresIn, user: data.user });
      return { ok: true, user: data.user };
    } catch (error) {
      // El backend actual devuelve 404 en credenciales inválidas (ResourceNotFoundException);
      // tratamos 404 y 401 como credenciales incorrectas.
      if (error.status === 401 || error.status === 404) {
        return { ok: false, message: 'Correo o contraseña incorrectos.' };
      }
      return { ok: false, message: error.message || 'No se pudo iniciar sesión.' };
    }
  }

  async function logout() {
    try { await api.apiPost('/auth/logout', undefined, { auth: true }); } catch { /* noop */ }
    clearSession();
  }

  async function current() {
    const session = readSession();
    if (!session) return null;
    try {
      const user = await api.apiGet('/auth/me');
      if (user && user.email) {
        writeSession({ ...session, user });
        return user;
      }
      return session.user;
    } catch {
      return session.user; // si /me falla, mantenemos el usuario guardado
    }
  }

  function token() { return readSession()?.token || ''; }

  return { register, login, logout, current, token, readSession, clearSession };
})();