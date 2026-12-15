// Utilidades de formato y factura. Ya no guarda datos de negocio en localStorage.
// NOTA: el puente `read/write/key/categories/imageUrl` es TEMPORAL para que admin.js
// siga funcionando con el catálogo mock hasta la Fase 4 (migración de admin a la API).
const market = (() => {
  const money = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 });
  const date = new Intl.DateTimeFormat('es-CO', { dateStyle: 'medium', timeStyle: 'short' });

  function escape(text) {
    return String(text ?? '').replace(/[&<>"']/g, character => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[character]);
  }

  // Factura a partir de OrderResponseDTO del backend.
  function invoice(order) {
    const items = Array.isArray(order?.items) ? order.items : [];
    const lines = items.map(line =>
      line.quantity + ' × ' + line.productName + ' | ' + money.format(line.unitPriceCop) + ' c/u | ' + money.format(line.lineTotalCop)
    );

    const created = parseDate(order?.createdAt);

    function parseDate(value) {
      if (!value) return null;
      const normalized = String(value).replace(/(\.\d{3})\d+/, '$1');
      const d = new Date(normalized);
      return isNaN(d) ? null : d;
    }
    return [
      'EcoMarket · Factura',
      'Referencia: ' + (order?.invoiceNumber || order?.id || ''),
      'Fecha: ' + (created && !isNaN(created) ? date.format(created) : ''),
      'Cliente: ' + (order?.customerName || ''),
      '',
      ...lines,
      '',
      'Total: ' + money.format(order?.totalCop || 0) + ' ' + (order?.currency || 'COP')
    ].join('\n');
  }

  function download(order) {
    const name = 'factura-ecomarket-' + (order?.invoiceNumber || order?.id || 'demo') + '.txt';
    const url = URL.createObjectURL(new Blob([invoice(order)], { type: 'text/plain;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  // --- PUENTE TEMPORAL (Fase 4 lo elimina) ---
  const key = 'ecomarket-datos-v1';
  const categories = { hogar: 'Hogar', cuidado: 'Cuidado personal', alimentos: 'Alimentos' };

  function read() {
    const initial = { catalog: [...products], sales: [] };
    try {
      const saved = JSON.parse(localStorage.getItem(key));
      return Array.isArray(saved?.catalog) && Array.isArray(saved.sales) ? saved : initial;
    } catch { return initial; }
  }
  function write(state) { localStorage.setItem(key, JSON.stringify(state)); }

  function imageUrl(image, prefix = '') {
    if (products.some(product => product.image === image)) return prefix + 'catalogo/' + encodeURIComponent(image);
    try {
      const url = new URL(image);
      if (url.protocol === 'https:') return url.href;
    } catch { return prefix + 'assets/logo.png'; }
    return prefix + 'assets/logo.png';
  }

  return { money, date, escape, invoice, download, key, categories, read, write, imageUrl };
})();