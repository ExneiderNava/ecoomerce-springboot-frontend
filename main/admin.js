(() => {
  const productRows = document.querySelector('#product-rows');
  const salesRows = document.querySelector('#sales-rows');
  const editor = document.querySelector('#product-editor');
  const form = document.querySelector('#product-form');
  const error = document.querySelector('#editor-error');
  const status = document.querySelector('#admin-status');
  const invoiceDialog = document.querySelector('#invoice-dialog');
  const { escape, money, date, categories } = market;
  let editingId;
  let activeInvoice;
  let statusTimer;

  function notify(message) {
    clearTimeout(statusTimer);
    status.textContent = message;
    statusTimer = setTimeout(() => { status.textContent = ''; }, 4000);
  }

  const sessionKey = 'ecomarket-admin-demo';
  const loginView = document.querySelector('#login-view');
  const dashboard = document.querySelector('#dashboard-view');
  const loginForm = document.querySelector('#login-form');
  const loginError = document.querySelector('#login-error');
  const heading = document.querySelector('#admin-title');
  const menu = [...document.querySelectorAll('[data-panel]')];
  let signedIn = readSession();

  function readSession() {
    try {
      return sessionStorage.getItem(sessionKey) === 'active';
    } catch {
      return false;
    }
  }

  function rememberSession(active) {
    try {
      if (active) sessionStorage.setItem(sessionKey, 'active');
      else sessionStorage.removeItem(sessionKey);
    } catch {
      // The demo remains usable with an in-memory session.
    }
  }

  function showPanel(moveFocus = false) {
    const current = menu.find(link => link.hash === location.hash) || menu[0];
    menu.forEach(link => {
      const selected = link === current;
      document.getElementById(link.dataset.panel).hidden = !selected;
      if (selected) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
    heading.textContent = current.textContent;
    if (moveFocus) heading.focus();
  }

  function showSession(moveFocus = false) {
    loginView.hidden = signedIn;
    dashboard.hidden = !signedIn;
    if (signedIn) {
      showPanel(moveFocus);
      render();
    } else if (moveFocus) {
      document.querySelector('#login-email').focus();
    }
  }

  loginForm.addEventListener('submit', event => {
    event.preventDefault();
    const credentials = new FormData(loginForm);
    if (credentials.get('email').trim().toLowerCase() !== 'admin@gamil.com'
      || credentials.get('password') !== '123456') {
      loginError.textContent = 'Correo o contraseña incorrectos.';
      document.querySelector('#login-password').select();
      return;
    }
    signedIn = true;
    rememberSession(true);
    loginForm.reset();
    loginError.textContent = '';
    showSession(true);
  });

  document.querySelector('#logout').addEventListener('click', () => {
    signedIn = false;
    rememberSession(false);
    history.replaceState(null, '', location.pathname + location.search);
    showSession(true);
  });
  window.addEventListener('hashchange', () => { if (signedIn) showPanel(true); });

  function render() {
    if (!signedIn) return;
    const { catalog, sales } = market.read();
    document.querySelector('#metric-products').textContent = catalog.length;
    document.querySelector('#metric-sales').textContent = sales.length;
    document.querySelector('#metric-total').textContent = money.format(sales.reduce((sum, sale) => sum + sale.total, 0));
    document.querySelector('#metric-units').textContent = sales.reduce(
      (sum, sale) => sum + sale.lines.reduce((units, line) => units + line.quantity, 0), 0
    );
    const categoryRows = Object.entries(categories).map(([key, label]) => {
      const row = document.createElement('div');
      const name = document.createElement('dt');
      const count = document.createElement('dd');
      name.textContent = label;
      count.textContent = catalog.filter(product => product.categories.includes(key)).length;
      row.append(name, count);
      return row;
    });
    document.querySelector('#metric-categories').replaceChildren(...categoryRows);

    productRows.innerHTML = catalog.map(product => `<tr>
      <th scope="row"><img src="${escape(market.imageUrl(product.image, '../'))}" alt="" width="42" height="42"> ${escape(product.name)}</th>
      <td>${escape(product.categories.map(category => categories[category]).join(', '))}</td>
      <td>${money.format(product.price)}</td>
      <td><div class="row-actions">
        <button type="button" class="button outline" data-edit="${escape(product.id)}">Editar</button>
        <button type="button" class="button outline danger" data-delete="${escape(product.id)}">Borrar</button>
      </div></td></tr>`).join('') || '<tr><td colspan="4">Todavía no hay productos.</td></tr>';
    salesRows.innerHTML = [...sales].reverse().map(sale => `<tr>
      <td>${date.format(new Date(sale.date))}</td><th scope="row">${escape(sale.customer)}</th>
      <td>${money.format(sale.total)}</td>
      <td><button type="button" class="button outline" data-invoice="${escape(sale.id)}">Ver factura</button></td>
      </tr>`).join('') || '<tr><td colspan="4">Todavía no hay ventas registradas.</td></tr>';
  }

  function openEditor(product) {
    editingId = product?.id;
    form.reset();
    error.textContent = '';
    document.querySelector('#editor-title').textContent = product ? 'Editar producto' : 'Agregar producto';
    document.querySelector('#existing-image').hidden = !product?.image;
    if (product) {
      form.elements.namedItem('name').value = product.name;
      form.elements.namedItem('description').value = product.description;
      form.elements.namedItem('price').value = product.price;
      for (const input of form.querySelectorAll('[name="category"]')) {
        input.checked = product.categories.includes(input.value);
      }
    }
    editor.showModal();
    form.elements.namedItem('name').focus();
  }

  document.querySelector('#new-product').addEventListener('click', () => openEditor());
  form.addEventListener('submit', event => {
    event.preventDefault();
    const fields = new FormData(form);
    const name = fields.get('name').trim();
    const description = fields.get('description').trim();
    const price = Number(fields.get('price'));
    const selected = fields.getAll('category').filter(category => Object.hasOwn(categories, category));
    const image = fields.get('image').trim();

    if (!name || !description || !selected.length || !Number.isInteger(price) || price < 1 || price > 999999999) {
      error.textContent = 'Completa el nombre, la descripción, el precio y al menos una categoría.';
      return;
    }
    if (image && !image.startsWith('https://')) {
      error.textContent = 'Usa una URL que empiece por https://.';
      return;
    }
    const state = market.read();
    const index = state.catalog.findIndex(product => product.id === editingId);
    if (editingId && index === -1) {
      error.textContent = 'El producto ya no existe. Cierra el editor y actualiza la lista.';
      return;
    }
    const product = {
      id: editingId || crypto.randomUUID(), name, description, price,
      categories: selected, image: image || state.catalog[index]?.image || ''
    };
    if (editingId) state.catalog[index] = product;
    else state.catalog = [...state.catalog, product];
    try {
      market.write(state);
    } catch {
      error.textContent = 'El navegador no pudo guardar el producto.';
      return;
    }
    editor.close();
    render();
    document.querySelector('#new-product').focus();
    notify(editingId ? 'Producto actualizado.' : 'Producto agregado.');
  });

  productRows.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    const state = market.read();
    const product = state.catalog.find(item => item.id === (button.dataset.edit || button.dataset.delete));
    if (!product) { render(); return; }
    if (button.dataset.edit) {
      openEditor(product);
      return;
    }
    if (!window.confirm('¿Borrar el producto «' + product.name + '» del catálogo?')) return;
    try {
      market.write({ ...state, catalog: state.catalog.filter(item => item.id !== product.id) });
    } catch {
      notify('El navegador no pudo borrar el producto.');
      return;
    }
    render();
    document.querySelector('#new-product').focus();
    notify('Producto borrado.');
  });

  salesRows.addEventListener('click', event => {
    const button = event.target.closest('[data-invoice]');
    if (!button) return;
    activeInvoice = market.read().sales.find(sale => sale.id === button.dataset.invoice);
    if (!activeInvoice) { render(); return; }
    document.querySelector('#invoice-text').textContent = market.invoice(activeInvoice);
    invoiceDialog.showModal();
  });
  document.querySelector('#invoice-download').addEventListener('click', () => market.download(activeInvoice));
  window.addEventListener('storage', event => { if (event.key === market.key) render(); });
  window.addEventListener('pageshow', () => showSession());
  showSession();
})();
