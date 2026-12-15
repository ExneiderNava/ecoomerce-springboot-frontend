// Cliente HTTP central para el backend Spring Boot.
// Depende de config.js (API_BASE_URL) cargado antes.

const api = (() => {
    const baseUrl = String(API_BASE_URL || '').replace(/\/+$/, '');
    const tokenKey = 'ecomarket-auth-v1';

    function readToken() {
        try {
            const raw = sessionStorage.getItem(tokenKey);
            if (!raw) return '';
            const parsed = JSON.parse(raw);
            return typeof parsed?.token === 'string' ? parsed.token : '';
        } catch { return ''; }
    }

    function clearToken() {
        try { sessionStorage.removeItem(tokenKey); } catch { /* noop */ }
    }

    function authHeader() {
        const token = readToken();
        return token ? { Authorization: 'Bearer ' + token } : {};
    }

    async function parseBody(response) {
        const text = await response.text();
        if (!text) return null;
        try { return JSON.parse(text); } catch { return text; }
    }

    function toError(status, body, fallback) {
        const message = (body && typeof body === 'object' && typeof body.message === 'string' && body.message)
            || (typeof body === 'string' && body)
            || fallback || ('Error ' + status);
        const error = new Error(message);
        error.status = status;
        error.code = body && typeof body === 'object' ? body.code : undefined;
        error.fieldErrors = body && typeof body === 'object' ? body.fieldErrors : undefined;
        error.body = body;
        return error;
    }

    async function apiFetch(path, options = {}) {
        const { method = 'GET', body, signal, auth = true, headers = {} } = options;
        const url = baseUrl + path;
        const requestHeaders = { Accept: 'application/json', ...headers };
        if (body !== undefined) requestHeaders['Content-Type'] = 'application/json';
        if (auth) Object.assign(requestHeaders, authHeader());

        let response;
        try {
            response = await fetch(url, {
                method, headers: requestHeaders,
                body: body === undefined ? undefined : JSON.stringify(body),
                signal
            });
        } catch (error) {
            if (error.name === 'AbortError') throw error;
            throw new Error('No se pudo conectar con el servidor. Comprueba que el backend esté en ' + baseUrl + '.');
        }

        const parsed = await parseBody(response);
        if (response.status === 401 && auth) clearToken();
        if (!response.ok) throw toError(response.status, parsed, response.statusText);
        return parsed;
    }

    const apiGet = (path, options) => apiFetch(path, { ...options, method: 'GET' });
    const apiPost = (path, body, options) => apiFetch(path, { ...options, method: 'POST', body });
    const apiPut = (path, body, options) => apiFetch(path, { ...options, method: 'PUT', body });
    const apiDelete = (path, options) => apiFetch(path, { ...options, method: 'DELETE' });

    function productImageUrl(value) {
        const source = String(value || '').trim();
        return /^https:\/\//i.test(source) ? source : null;
    }

    return {
        baseUrl, readToken, clearToken,
        apiFetch, apiGet, apiPost, apiPut, apiDelete,
        productImageUrl
    };
})();