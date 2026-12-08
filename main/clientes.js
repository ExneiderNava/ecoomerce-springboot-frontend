const customers = (() => {
  const accountsKey = 'ecomarket-clientes-v1';
  const sessionKey = 'ecomarket-cliente-activo';
  const normalize = email => email.trim().toLowerCase();
  const readAccounts = () => JSON.parse(localStorage.getItem(accountsKey) || '[]');

  const hex = bytes => Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
  async function derive(password, salt) {
    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits']);
    const saltBytes = Uint8Array.from(salt.match(/.{2}/g), byte => parseInt(byte, 16));
    const hash = await crypto.subtle.deriveBits(
      { name: 'PBKDF2', salt: saltBytes, iterations: 600000, hash: 'SHA-256' }, key, 256
    );
    return hex(new Uint8Array(hash));
  }

  async function register(name, email, password) {
    const address = normalize(email);
    const displayName = name.trim();
    if (!displayName || password.length < 8) return 'Escribe tu nombre y usa al menos 8 caracteres.';
    const salt = hex(crypto.getRandomValues(new Uint8Array(16)));
    const hash = await derive(password, salt);
    const accounts = readAccounts();
    if (accounts.some(account => account.email === address)) return 'Ya existe una cuenta con ese correo.';
    localStorage.setItem(accountsKey, JSON.stringify([...accounts, { name: displayName, email: address, salt, hash }]));
    return '';
  }

  async function login(email, password) {
    const account = readAccounts().find(item => item.email === normalize(email));
    if (!account || await derive(password, account.salt) !== account.hash) return false;
    sessionStorage.setItem(sessionKey, account.email);
    return true;
  }

  function current() {
    try {
      const email = sessionStorage.getItem(sessionKey);
      const account = email && readAccounts().find(item => item.email === email);
      return account ? { name: account.name, email: account.email } : null;
    } catch {
      return null;
    }
  }

  function logout() {
    sessionStorage.removeItem(sessionKey);
  }

  return { register, login, current, logout };
})();
