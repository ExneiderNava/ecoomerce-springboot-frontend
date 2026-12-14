const search = document.querySelector('#search');
const sort = document.querySelector('#sort');
const grid = document.querySelector('#products');
const filters = document.querySelector('#filters');
const more = document.querySelector('#more');
const cartDialog = document.querySelector('#cart-dialog');
const detailDialog = document.querySelector('#product-dialog');
const cartItems = document.querySelector('#cart-items');
const toast = document.querySelector('#toast');
const { money: currency, escape } = market;
const apiBaseUrl = API_BASE_URL.replace(/\/+$/, '');
const pageSize = 8;
const maxQuantity = 99;
const cartKey = 'ecomarket-carrito-v1';
const requestedCategory = new URLSearchParams(location.search).get('category');

let categories = [];
let activeCategoryId = '';
let currentPage = 0;
let totalPages = 0;
let catalogRequestSequence = 0;
let catalogController = null;
let searchTimer;
let catalogLoading = false;
let toastTimer;
let cart = readCart();
const productsById = new Map();

function readCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(cartKey) || '{}');
    if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return {};
    return Object.fromEntries(Object.entries(saved).filter(([id, quantity]) =>
      /^\d+$/.test(id) && Number(id) > 0
      && Number.isInteger(quantity) && quantity > 0 && quantity <= maxQuantity
    ));
  } catch {
    return {};
  }
}

function saveCart() {
  try {
    localStorage.setItem(cartKey, JSON.stringify(cart));
  } catch {
    // El carrito en memoria sigue disponible aunque el navegador bloquee el almacenamiento.
  }
}

function apiError(message, status) {
  const error = new Error(message);
  error.status = status;
  return error;
}

async function apiGet(path, signal) {
  let response;
  try {
    response = await fetch(apiBaseUrl + path, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal
    });
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw new Error('No se pudo conectar con Spring Boot. Comprueba que esté ejecutándose en localhost:8080.');
  }

  let body = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }

  if (!response.ok) {
    const message = typeof body?.message === 'string'
      ? body.message
      : 'El servidor respondió con el estado ' + response.status + '.';
    throw apiError(message, response.status);
  }

  if (body === null) throw new Error('El backend respondió con un formato JSON no válido.');
  return body;
}

function categoryKey(value) {
  return String(value || '')
    .toLocaleLowerCase('es')
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function mapApiCategory(item) {
  if (!item || item.id == null || !item.name) {
    throw new Error('El backend devolvió una categoría incompleta.');
  }
  return {
    id: String(item.id),
    name: String(item.name),
    slug: String(item.slug || categoryKey(item.name))
  };
}

function mapApiProduct(item) {
  if (!item || item.id == null || !item.name) {
    throw new Error('El backend devolvió un producto incompleto.');
  }

  const price = Number(item.priceCop);
  if (!Number.isFinite(price) || price < 0) {
    throw new Error('El backend devolvió un precio de producto no válido.');
  }

  const categoryItems = Array.isArray(item.categories) ? item.categories : [];
  const categoryNames = categoryItems.map(category =>
    typeof category === 'string' ? category : String(category?.name || category?.slug || '')
  ).filter(Boolean);

  return {
    id: String(item.id),
    name: String(item.name),
    description: String(item.description || ''),
    price,
    image: String(item.imageUrl || ''),
    categoryNames
  };
}

function imageSource(value) {
  const source = String(value || '').trim();
  if (!source) return '../assets/logo.png';

  try {
    if (/^https?:\/\//i.test(source)) {
      const absolute = new URL(source);
      return ['http:', 'https:'].includes(absolute.protocol) ? absolute.href : '../assets/logo.png';
    }

    if (source.startsWith('catalogo/')) {
      return '../' + source.split('/').map(encodeURIComponent).join('/');
    }
    if (!source.includes('/') && /\.(?:png|jpe?g|webp|gif|avif)$/i.test(source)) {
      return '../catalogo/' + encodeURIComponent(source);
    }

    const backendOrigin = new URL(apiBaseUrl).origin;
    if (source.startsWith('/')) return new URL(source, backendOrigin).href;
    if (source.startsWith('./') || source.startsWith('../')) return new URL(source, location.href).href;
    return new URL(source, backendOrigin + '/').href;
  } catch {
    return '../assets/logo.png';
  }
}

function attachImageFallback(container) {
  container.querySelectorAll('img[data-fallback]').forEach(image => {
    image.addEventListener('error', () => {
      image.removeAttribute('data-fallback');
      image.src = '../assets/logo.png';
    }, { once: true });
  });
}

function createCategoryButton(id, name, selected) {
  const button = document.createElement('button');
  button.type = 'button';
  button.dataset.categoryId = id;
  button.textContent = name;
  button.setAttribute('aria-pressed', String(selected));
  return button;
}

function updateCategorySelection() {
  filters.querySelectorAll('[data-category-id]').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.categoryId === activeCategoryId));
  });
}

function renderCategoryFilters() {
  const selectedKey = categoryKey(requestedCategory);
  const selectedCategory = categories.find(category => {
    const slug = categoryKey(category.slug);
    const name = categoryKey(category.name);
    return slug === selectedKey
      || name === selectedKey
      || slug.split('-').includes(selectedKey)
      || name.split('-').includes(selectedKey);
  });

  activeCategoryId = selectedCategory ? selectedCategory.id : '';
  const buttons = [createCategoryButton('', 'Todos', activeCategoryId === '')];
  categories.forEach(category => {
    buttons.push(createCategoryButton(
      category.id,
      category.name,
      category.id === activeCategoryId
    ));
  });
  filters.replaceChildren(...buttons);
}

async function loadCategories() {
  const status = document.querySelector('#categories-status');
  try {
    const response = await apiGet('/categories');
    if (!Array.isArray(response)) throw new Error('El backend no devolvió una lista de categorías.');
    categories = response.map(mapApiCategory);
    renderCategoryFilters();
    status.hidden = true;
    status.textContent = '';
    if (categories.length === 0) {
      status.textContent = 'El catálogo todavía no tiene categorías disponibles.';
      status.hidden = false;
    }
  } catch (error) {
    if (error.name === 'AbortError') return;
    categories = [];
    activeCategoryId = '';
    filters.replaceChildren(createCategoryButton('', 'Todos', true));
    status.textContent = 'No se pudieron cargar las categorías. Puedes consultar todos los productos.';
    status.hidden = false;
  }
}

function productCardMarkup(product) {
  const categoryText = product.categoryNames.length
    ? product.categoryNames.map(escape).join(' · ')
    : 'Sin categoría';

  return [
    '<article class="card">',
    '<button class="product-image" type="button" data-detail="', escape(product.id),
    '" aria-label="Ver detalles de ', escape(product.name), '">',
    '<img data-fallback src="', escape(imageSource(product.image)),
    '" alt="" width="1024" height="1024" loading="lazy" decoding="async">',
    '</button>',
    '<div class="card-copy"><p>', categoryText, '</p>',
    '<h3>', escape(product.name), '</h3>',
    '<div class="card-actions"><strong>', currency.format(product.price), '</strong>',
    '<button type="button" class="button outline" data-add="', escape(product.id),
    '" aria-label="Añadir ', escape(product.name), ' al carrito">Añadir <span aria-hidden="true">+</span></button>',
    '</div></div></article>'
  ].join('');
}

function catalogQuery(page) {
  const params = new URLSearchParams({
    page: String(page),
    size: String(pageSize),
    sort: sort.value
  });
  const query = search.value.trim();
  if (query) params.set('q', query);
  if (activeCategoryId) params.set('categoryId', activeCategoryId);
  return params.toString();
}

function showCatalogError(message) {
  document.querySelector('#catalog-error-message').textContent = message;
  document.querySelector('#catalog-error').hidden = false;
}

async function loadCatalog(page, append) {
  if (append && catalogLoading) return;
  if (!append) catalogController?.abort();

  const requestId = ++catalogRequestSequence;
  const controller = new AbortController();
  catalogController = controller;
  catalogLoading = true;
  grid.setAttribute('aria-busy', 'true');
  document.querySelector('#catalog-error').hidden = true;
  more.disabled = true;

  if (append) {
    document.querySelector('#result-count').textContent = 'Cargando más productos…';
  } else {
    grid.replaceChildren();
    grid.hidden = true;
    document.querySelector('#no-results').hidden = true;
    document.querySelector('#result-count').textContent = 'Cargando productos…';
  }

  try {
    const response = await apiGet('/products?' + catalogQuery(page), controller.signal);
    if (requestId !== catalogRequestSequence) return;
    if (!response || !Array.isArray(response.items)) {
      throw new Error('El backend no devolvió una página de productos válida.');
    }

    const products = response.items.map(mapApiProduct);
    products.forEach(product => productsById.set(product.id, product));

    const markup = products.map(productCardMarkup).join('');
    if (append) grid.insertAdjacentHTML('beforeend', markup);
    else grid.innerHTML = markup;
    attachImageFallback(grid);

    currentPage = Number.isInteger(Number(response.page)) ? Number(response.page) : page;
    totalPages = Number.isInteger(Number(response.totalPages)) ? Number(response.totalPages) : 0;
    const totalItems = Number.isFinite(Number(response.totalItems))
      ? Number(response.totalItems)
      : grid.children.length;

    grid.hidden = grid.children.length === 0;
    document.querySelector('#no-results').hidden = totalItems !== 0;
    document.querySelector('#result-count').textContent = grid.children.length === totalItems
      ? totalItems + (totalItems === 1 ? ' producto' : ' productos')
      : grid.children.length + ' de ' + totalItems + ' productos';
    more.hidden = totalItems === 0 || currentPage + 1 >= totalPages || products.length === 0;
    updateCategorySelection();
  } catch (error) {
    if (error.name === 'AbortError' || requestId !== catalogRequestSequence) return;
    if (!append) {
      grid.replaceChildren();
      grid.hidden = true;
      document.querySelector('#no-results').hidden = true;
      document.querySelector('#result-count').textContent = '';
      more.hidden = true;
    } else {
      more.hidden = currentPage + 1 >= totalPages;
    }
    showCatalogError(error.message || 'No fue posible cargar el catálogo.');
  } finally {
    if (requestId === catalogRequestSequence) {
      catalogLoading = false;
      catalogController = null;
      grid.removeAttribute('aria-busy');
      more.disabled = false;
    }
  }
}

function queueCatalogReload() {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => loadCatalog(0, false), 250);
}

function notify(message) {
  clearTimeout(toastTimer);
  toast.textContent = '';
  const status = detailDialog.open ? document.querySelector('#detail-status') : toast;
  if (!status) return;
  status.textContent = message;
  toastTimer = setTimeout(() => { status.textContent = ''; }, 2800);
}

async function showDetail(productId) {
  const title = document.querySelector('#detail-title');
  const body = document.querySelector('#detail-body');
  title.textContent = 'Cargando producto…';
  body.innerHTML = '<p role="status">Consultando el detalle del producto…</p>';
  if (!detailDialog.open) detailDialog.showModal();

  try {
    const data = await apiGet('/products/' + encodeURIComponent(productId));
    const product = mapApiProduct(data);
    productsById.set(product.id, product);
    title.textContent = product.name;
    const categoriesText = product.categoryNames.length
      ? product.categoryNames.map(escape).join(' · ')
      : 'Sin categoría';
    body.innerHTML = [
      '<div class="detail">',
      '<img data-fallback src="', escape(imageSource(product.image)), '" alt="', escape(product.name),
      '" width="1024" height="1024">',
      '<div><p>', escape(product.description), '</p>',
      '<p><span>', categoriesText, '</span></p>',
      '<p><strong>', currency.format(product.price), ' COP</strong></p>',
      '<button type="button" class="button primary" data-add="', escape(product.id),
      '">Añadir al carrito</button>',
      '<p class="result-count" id="detail-status" role="status"></p></div></div>'
    ].join('');
    attachImageFallback(body);
    renderCart();
  } catch (error) {
    title.textContent = 'No se pudo cargar el producto';
    body.textContent = error.message || 'Inténtalo de nuevo.';
  }
}

function getCartRows() {
  return Object.entries(cart).map(([id, quantity]) => ({
    id,
    quantity,
    product: productsById.get(id) || null
  }));
}

function renderCart() {
  const rows = getCartRows();
  const count = rows.reduce((sum, row) => sum + row.quantity, 0);
  const availableRows = rows.filter(row => row.product);
  const subtotal = availableRows.reduce((sum, row) => sum + row.product.price * row.quantity, 0);
  document.querySelector('#cart-count').textContent = count;
  document.querySelector('#cart-summary').hidden = count === 0 || availableRows.length !== rows.length;
  document.querySelector('#subtotal').textContent = currency.format(subtotal) + ' COP';
  cartItems.innerHTML = rows.map(({ id, quantity, product }) => {
    if (!product) {
      return [
        '<article class="cart-line"><div><h3>Producto pendiente de cargar</h3>',
        '<p>Referencia ', escape(id), '</p></div>',
        '<button type="button" class="button outline" data-id="', escape(id),
        '" data-action="remove">Quitar</button></article>'
      ].join('');
    }
    return [
      '<article class="cart-line"><img data-fallback src="', escape(imageSource(product.image)),
      '" alt="" width="56" height="56">',
      '<div><h3>', escape(product.name), '</h3><p>', currency.format(product.price * quantity), '</p>',
      '<div class="quantity" role="group" aria-label="Cantidad de ', escape(product.name), '">',
      '<button type="button" data-id="', escape(id),
      '" data-action="minus" aria-label="Disminuir cantidad de ', escape(product.name), '">−</button>',
      '<span>', quantity, '</span>',
      '<button type="button" data-id="', escape(id),
      '" data-action="plus" aria-label="Aumentar cantidad de ', escape(product.name), '"',
      quantity >= maxQuantity ? ' disabled' : '', '>+</button>',
      '<button type="button" class="remove" data-id="', escape(id),
      '" data-action="remove" aria-label="Quitar ', escape(product.name), '">Quitar</button>',
      '</div></div></article>'
    ].join('');
  }).join('') || '<p>Tu carrito está vacío. Añade productos desde el catálogo.</p>';
  attachImageFallback(cartItems);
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

async function hydrateMissingCartItems() {
  const missingIds = Object.keys(cart).filter(id => !productsById.has(id));
  if (missingIds.length === 0) {
    renderCart();
    return;
  }

  const feedback = document.querySelector('#cart-feedback');
  feedback.textContent = 'Cargando los productos guardados en el carrito…';
  const results = await Promise.all(missingIds.map(async id => {
    try {
      return { id, product: mapApiProduct(await apiGet('/products/' + encodeURIComponent(id))) };
    } catch (error) {
      return { id, error };
    }
  }));

  let removedUnavailable = false;
  let connectionFailed = false;
  results.forEach(result => {
    if (result.product) productsById.set(result.product.id, result.product);
    else if (result.error.status === 404) {
      delete cart[result.id];
      removedUnavailable = true;
    } else {
      connectionFailed = true;
    }
  });
  if (removedUnavailable) saveCart();
  renderCart();

  if (connectionFailed) feedback.textContent = 'No se pudieron actualizar algunos productos del carrito.';
  else if (removedUnavailable) feedback.textContent = 'Quitamos del carrito productos que ya no están disponibles.';
  else feedback.textContent = '';
}

function openCart() {
  if (cartDialog.open) return;
  cartDialog.showModal();
  const name = document.querySelector('#customer');
  if (!name.value) name.value = customers.current()?.name || '';
  void hydrateMissingCartItems();
}

filters.addEventListener('click', event => {
  const button = event.target.closest('[data-category-id]');
  if (!button) return;
  activeCategoryId = button.dataset.categoryId;
  updateCategorySelection();
  loadCatalog(0, false);
});
search.addEventListener('input', queueCatalogReload);
search.addEventListener('keydown', event => {
  if (event.key === 'Enter') {
    event.preventDefault();
    clearTimeout(searchTimer);
    loadCatalog(0, false);
  }
});
sort.addEventListener('change', () => loadCatalog(0, false));
more.addEventListener('click', () => loadCatalog(currentPage + 1, true));
document.querySelector('#retry-catalog').addEventListener('click', () => loadCatalog(0, false));
document.querySelector('#reset').addEventListener('click', () => {
  search.value = '';
  sort.value = 'featured';
  activeCategoryId = '';
  updateCategorySelection();
  loadCatalog(0, false);
  search.focus();
});

document.addEventListener('click', event => {
  const detail = event.target.closest('[data-detail]');
  const add = event.target.closest('[data-add]');
  if (detail) void showDetail(detail.dataset.detail);
  if (add) {
    const id = add.dataset.add;
    updateCart(id, (cart[id] || 0) + 1);
    notify('Producto añadido al carrito.');
  }
});

document.querySelector('#open-cart').addEventListener('click', openCart);
if (location.hash === '#carrito') openCart();

cartItems.addEventListener('click', event => {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  const { id, action } = button.dataset;
  const quantity = cart[id] || 0;
  const changes = { minus: quantity - 1, plus: quantity + 1, remove: 0 };
  updateCart(id, changes[action]);
  const next = Array.from(cartItems.querySelectorAll('button:not(:disabled)'));
  const focusTarget = next.find(item => item.dataset.id === id && item.dataset.action === action)
    || next.find(item => item.dataset.id === id)
    || next[0]
    || cartDialog.querySelector('.close');
  focusTarget.focus();
});

document.querySelector('#checkout').addEventListener('submit', async event => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const feedback = document.querySelector('#cart-feedback');
  const customer = String(new FormData(form).get('customer') || '').trim();
  if (!customer) {
    feedback.textContent = 'Escribe el nombre del cliente.';
    return;
  }

  const originalRows = getCartRows();
  if (!originalRows.length || originalRows.some(row => !row.product)) {
    feedback.textContent = 'Espera a que se carguen todos los productos del carrito.';
    return;
  }

  const originalPrices = JSON.stringify(originalRows.map(row => [row.id, row.quantity, row.product.price]));
  button.disabled = true;
  feedback.textContent = 'Verificando precios actuales…';

  try {
    const freshProducts = await Promise.all(originalRows.map(async row =>
      mapApiProduct(await apiGet('/products/' + encodeURIComponent(row.id)))
    ));
    freshProducts.forEach(product => productsById.set(product.id, product));
    const currentRows = getCartRows();
    const currentPrices = JSON.stringify(currentRows.map(row => [row.id, row.quantity, row.product?.price]));
    if (currentRows.some(row => !row.product) || currentPrices !== originalPrices) {
      renderCart();
      feedback.textContent = 'El catálogo cambió. Revisa los precios antes de continuar.';
      return;
    }

    const state = market.read();
    const lines = currentRows.map(row => ({
      name: row.product.name,
      price: row.product.price,
      quantity: row.quantity
    }));
    const sale = {
      id: crypto.randomUUID(),
      date: new Date().toISOString(),
      customer,
      lines,
      total: lines.reduce((sum, line) => sum + line.price * line.quantity, 0)
    };

    try {
      market.write({ ...state, sales: [...state.sales, sale] });
    } catch {
      feedback.textContent = 'El navegador no pudo registrar la compra de prueba.';
      return;
    }

    Object.keys(cart).forEach(id => delete cart[id]);
    saveCart();
    form.reset();
    renderCart();
    const download = document.createElement('button');
    download.type = 'button';
    download.className = 'button outline';
    download.textContent = 'Descargar factura de prueba';
    download.addEventListener('click', () => market.download(sale));
    feedback.replaceChildren('Compra de prueba registrada. ', download);
    download.focus();
  } catch (error) {
    feedback.textContent = error.message || 'No fue posible validar los productos con el backend.';
  } finally {
    button.disabled = false;
  }
});

window.addEventListener('storage', event => {
  if (event.key === cartKey) {
    cart = readCart();
    renderCart();
  }
});

async function initializeShop() {
  await loadCategories();
  await loadCatalog(0, false);
  renderCart();
}

window.addEventListener('pageshow', event => {
  if (event.persisted) void initializeShop();
});

renderCart();
void initializeShop();
