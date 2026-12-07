const market = (() => {
  const key = 'ecomarket-datos-v1';
  const categories = { hogar: 'Hogar', cuidado: 'Cuidado personal', alimentos: 'Alimentos' };
  const money = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 });
  const date = new Intl.DateTimeFormat('es-CO', { dateStyle: 'medium', timeStyle: 'short' });

  function read() {
    const initial = { catalog: [...products], sales: [] };
    try {
      const saved = JSON.parse(localStorage.getItem(key));
      return Array.isArray(saved?.catalog) && Array.isArray(saved.sales) ? saved : initial;
    } catch {
      return initial;
    }
  }

  function write(state) {
    localStorage.setItem(key, JSON.stringify(state));
  }

  function escape(text) {
    return String(text).replace(/[&<>"']/g, character => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[character]);
  }

  function imageUrl(image, prefix = '') {
    if (products.some(product => product.image === image)) return prefix + 'catalogo/' + encodeURIComponent(image);
    try {
      const url = new URL(image);
      if (url.protocol === 'https:') return url.href;
    } catch {
      return prefix + 'assets/logo.png';
    }
    return prefix + 'assets/logo.png';
  }

  function invoice(sale) {
    const lines = sale.lines.map(line =>
      line.quantity + ' × ' + line.name + ' | ' + money.format(line.price) + ' c/u | ' + money.format(line.quantity * line.price)
    );
    return [
      'EcoMarket · Factura de demostración', 'Referencia: ' + sale.id,
      'Fecha: ' + date.format(new Date(sale.date)), 'Cliente: ' + sale.customer, '',
      ...lines, '', 'Total: ' + money.format(sale.total) + ' COP'
    ].join('\n');
  }

  function download(sale) {
    const url = URL.createObjectURL(new Blob([invoice(sale)], { type: 'text/plain;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'factura-ecomarket-' + sale.id + '.txt';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return { key, categories, money, date, read, write, escape, imageUrl, invoice, download };
})();
