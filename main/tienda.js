const search = document.querySelector('#search');
const sort = document.querySelector('#sort');
const grid = document.querySelector('#products');
const filters = [...document.querySelectorAll('[data-category]')];
const more = document.querySelector('#more');
const cartDialog = document.querySelector('#cart-dialog');
const detailDialog = document.querySelector('#product-dialog');
const cartItems = document.querySelector('#cart-items');
const toast = document.querySelector('#toast');
const { categories: labels, money: currency, escape } = market;
const collator = new Intl.Collator('es', { sensitivity: 'base' });
let currentProducts = market.read().catalog;
let byId = new Map(currentProducts.map(product => [product.id, product]));
const pageSize = 8;
const maxQuantity = 99;
const cartKey = 'ecomarket-carrito-v1';

let activeCategory = 'todo';
let limit = pageSize;
let toastTimer;
let cart = readCart();

function readCart() {
  try {
    const entries = JSON.parse(localStorage.getItem(cartKey));
    if (!entries || typeof entries !== 'object') return {};
    return Object.fromEntries(Object.entries(entries).filter(([id, quantity]) =>
      byId.has(id) && Number.isInteger(quantity) && quantity > 0 && quantity <= maxQuantity
    ));
  } catch {
    return {};
  }
}

function normalize(text) {
  return text.toLocaleLowerCase('es').normalize('NFD').replace(/\p{Diacritic}/gu, '');
}

function getResults() {
  const words = normalize(search.value).trim().split(/\s+/);
  const results = currentProducts.filter(product => {
    const text = normalize([product.name, product.description, ...product.categories.map(key => labels[key])].join(' '));
    return (activeCategory === 'todo' || product.categories.includes(activeCategory))
      && words.every(word => text.includes(word));
  });

  if (sort.value === 'price-up') results.sort((a, b) => a.price - b.price);
  if (sort.value === 'price-down') results.sort((a, b) => b.price - a.price);
  if (sort.value === 'name') results.sort((a, b) => collator.compare(a.name, b.name));
  return results;
}

// Escape fields from the editable catalog before inserting markup.
function cardMarkup(product) {
  return `<article class="card">
    <button class="product-image" type="button" data-detail="${escape(product.id)}" aria-label="Ver detalles de ${escape(product.name)}">
      <img src="${escape(market.imageUrl(product.image))}" alt="" width="1024" height="1024" loading="lazy" decoding="async">
    </button>
    <div class="card-copy">
      <p>${product.categories.map(key => labels[key]).join(' · ')}</p>
      <h3>${escape(product.name)}</h3>
      <div class="card-actions"><strong>${currency.format(product.price)}</strong>
        <button type="button" class="button outline" data-add="${escape(product.id)}" aria-label="Añadir ${escape(product.name)} al carrito">Añadir <span aria-hidden="true">+</span></button>
      </div>
    </div>
  </article>`;
}

function renderCatalog(append = false) {
  const results = getResults();
  const firstNew = append ? grid.children.length : 0;
  const markup = results.slice(firstNew, limit).map(cardMarkup).join('');
  if (append) {
    grid.insertAdjacentHTML('beforeend', markup);
  } else {
    grid.innerHTML = markup;
  }
  const total = results.length;
  const shown = Math.min(limit, total);
  document.querySelector('#result-count').textContent = shown === total
    ? `${total} ${total === 1 ? 'producto' : 'productos'}`
    : `${shown} de ${total} productos`;
  document.querySelector('#no-results').hidden = total > 0;
  more.hidden = total <= limit;
  filters.forEach(button => button.setAttribute('aria-pressed', button.dataset.category === activeCategory));
  if (append) grid.children[firstNew]?.querySelector('button').focus();
}

function refreshCatalog() {
  limit = pageSize;
  renderCatalog();
}

function showDetail(product) {
  document.querySelector('#detail-title').textContent = product.name;
  document.querySelector('#detail-body').innerHTML = `<div class="detail">
    <img src="${escape(market.imageUrl(product.image))}" alt="${escape(product.name)}" width="1024" height="1024">
    <div><p>${escape(product.description)}</p><p><strong>${currency.format(product.price)} COP</strong></p>
    <button type="button" class="button primary" data-add="${escape(product.id)}">Añadir al carrito</button>
    <p class="result-count" id="detail-status" role="status"></p></div>
  </div>`;
  detailDialog.showModal();
}

function notify(message) {
  clearTimeout(toastTimer);
  toast.textContent = '';
  const status = detailDialog.open ? document.querySelector('#detail-status') : toast;
  status.textContent = message;
  toastTimer = setTimeout(() => { status.textContent = ''; }, 2800);
}

function updateCart(id, quantity) {
  if (quantity > maxQuantity) {
    notify('El máximo es de 99 unidades por producto.');
    return;
  }
  if (quantity > 0) cart[id] = quantity;
  else delete cart[id];
  saveCart();
  renderCart();
}

function saveCart() {
  try {
    localStorage.setItem(cartKey, JSON.stringify(cart));
  } catch {
    // The current cart stays usable when browser storage is unavailable.
  }
}

function getCartRows() {
  return Object.entries(cart).filter(([id]) => byId.has(id)).map(([id, quantity]) => ({ product: byId.get(id), quantity }));
}

function renderCart() {
  const rows = getCartRows();
  const count = rows.reduce((sum, { quantity }) => sum + quantity, 0);
  const subtotal = rows.reduce((sum, { product, quantity }) => sum + product.price * quantity, 0);
  document.querySelector('#cart-count').textContent = count;
  document.querySelector('#cart-summary').hidden = count === 0;
  document.querySelector('#subtotal').textContent = `${currency.format(subtotal)} COP`;
  cartItems.innerHTML = rows.map(({ product, quantity }) => `<article class="cart-line">
    <img src="${escape(market.imageUrl(product.image))}" alt="" width="56" height="56">
    <div><h3>${escape(product.name)}</h3><p>${currency.format(product.price * quantity)}</p>
      <div class="quantity" role="group" aria-label="Cantidad de ${escape(product.name)}">
        <button type="button" data-id="${escape(product.id)}" data-action="minus" aria-label="Disminuir cantidad de ${escape(product.name)}">−</button>
        <span>${quantity}</span>
        <button type="button" data-id="${escape(product.id)}" data-action="plus" aria-label="Aumentar cantidad de ${escape(product.name)}" ${quantity >= maxQuantity ? 'disabled' : ''}>+</button>
        <button type="button" class="remove" data-id="${escape(product.id)}" data-action="remove" aria-label="Quitar ${escape(product.name)}">Quitar</button>
      </div>
    </div></article>`).join('') || '<p>Tu carrito está vacío. Añade productos desde el catálogo.</p>';
}

filters.forEach(button => button.addEventListener('click', () => {
  activeCategory = button.dataset.category;
  refreshCatalog();
}));
search.addEventListener('input', refreshCatalog);
sort.addEventListener('change', refreshCatalog);
more.addEventListener('click', () => {
  limit += pageSize;
  renderCatalog(true);
});
document.querySelector('#reset').addEventListener('click', () => {
  search.value = '';
  sort.value = 'featured';
  activeCategory = 'todo';
  refreshCatalog();
  search.focus();
});
document.addEventListener('click', event => {
  const detail = event.target.closest('[data-detail]');
  const add = event.target.closest('[data-add]');
  if (detail) showDetail(byId.get(detail.dataset.detail));
  if (add) {
    const id = add.dataset.add;
    const previous = cart[id] || 0;
    updateCart(id, previous + 1);
    if (cart[id] !== previous) notify('Producto añadido al carrito.');
  }
});
document.querySelector('#open-cart').addEventListener('click', () => { refreshData(); cartDialog.showModal(); });
cartItems.addEventListener('click', event => {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  const { id, action } = button.dataset;
  const changes = { minus: cart[id] - 1, plus: cart[id] + 1, remove: 0 };
  updateCart(id, changes[action]);
  const next = Array.from(cartItems.querySelectorAll('button:not(:disabled)'));
  const focusTarget = next.find(item => item.dataset.id === id && item.dataset.action === action)
    || next.find(item => item.dataset.id === id) || next[0] || cartDialog.querySelector('.close');
  focusTarget.focus();
});
document.querySelector('#checkout').addEventListener('submit', event => {
  event.preventDefault();
  const feedback = document.querySelector('#cart-feedback');
  const customer = new FormData(event.currentTarget).get('customer').trim();
  if (!customer) {
    feedback.textContent = 'Escribe el nombre del cliente.';
    return;
  }
  const state = market.read();
  const before = JSON.stringify(getCartRows());
  refreshData(state.catalog);
  const rows = getCartRows();
  if (!rows.length || JSON.stringify(rows) !== before) {
    feedback.textContent = 'El catálogo cambió. Revisa el carrito antes de registrar la compra.';
    return;
  }
  const lines = rows.map(({ product, quantity }) => ({ name: product.name, price: product.price, quantity }));
  const sale = {
    id: crypto.randomUUID(), date: new Date().toISOString(), customer, lines,
    total: lines.reduce((sum, line) => sum + line.price * line.quantity, 0)
  };
  try {
    market.write({ ...state, sales: [...state.sales, sale] });
  } catch {
    feedback.textContent = 'El navegador no pudo registrar la compra.';
    return;
  }
  Object.keys(cart).forEach(id => delete cart[id]);
  saveCart();
  event.currentTarget.reset();
  renderCart();
  const download = document.createElement('button');
  download.type = 'button';
  download.className = 'button outline';
  download.textContent = 'Descargar factura de prueba';
  download.addEventListener('click', () => market.download(sale));
  feedback.replaceChildren('Compra de prueba registrada. ', download);
  download.focus();
});

function refreshData(catalog = market.read().catalog) {
  currentProducts = catalog;
  byId = new Map(catalog.map(product => [product.id, product]));
  renderCatalog();
  renderCart();
}

window.addEventListener('storage', event => {
  if (event.key === market.key) refreshData();
  if (event.key === cartKey) {
    cart = readCart();
    renderCart();
  }
});
window.addEventListener('pageshow', () => refreshData());

const navLinks = [...document.querySelectorAll('nav a')];
function markCurrentSection() {
  const active = navLinks.find(link => link.hash === location.hash) || navLinks[0];
  navLinks.forEach(link => {
    if (link === active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
window.addEventListener('hashchange', markCurrentSection);
markCurrentSection();
renderCatalog();
renderCart();
