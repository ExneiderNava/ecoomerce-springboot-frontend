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

  const loginView = document.querySelector('#login-view');
  const dashboard = document.querySelector('#dashboard-view');
  const loginForm = document.querySelector('#login-form');
  const loginError = document.querySelector('#login-error');
  const heading = document.querySelector('#admin-title');
  const menu = [...document.querySelectorAll('[data-panel]')];
  let adminUser = null;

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

    async function showSession(moveFocus = false) {
    const session = customers.readSession();
    const isAdmin = session && session.user && session.user.role === 'ADMIN';
    adminUser = isAdmin ? session.user : null;
    const adminEmail = document.querySelector('#admin-email');
    if (adminEmail) adminEmail.textContent = adminUser?.email || '';
    loginView.hidden = isAdmin;
    dashboard.hidden = !isAdmin;
    if (isAdmin) {
      const me = await customers.current();
      if (me) {
        adminUser = me;
        if (adminEmail) adminEmail.textContent = me.email || '';
      }
      showPanel(moveFocus);
      await render();
    } else if (moveFocus) {
      document.querySelector('#login-email').focus();
    }
  }

  loginForm.addEventListener('submit', async event => {
    event.preventDefault();
    const credentials = new FormData(loginForm);
    const result = await customers.login(credentials.get('email'), credentials.get('password'));
    if (!result.ok) {
      loginError.textContent = result.message;
      document.querySelector('#login-password').select();
      return;
    }
    if (result.user.role !== 'ADMIN') {
      await customers.logout();
      loginError.textContent = 'Esta cuenta no tiene permisos de administración.';
      return;
    }
    loginForm.reset();
    loginError.textContent = '';
    await showSession(true);
  });

  document.querySelector('#logout').addEventListener('click', async () => {
    await customers.logout();
    location.href = '../index.html';
  });
  window.addEventListener('hashchange', () => { if (adminUser) showPanel(true); });

  async function render() {
    if (!adminUser) return;
    try {
      const [dashboardData, productPage, orderPage] = await Promise.all([
        api.apiGet('/admin/dashboard'),
        api.apiGet('/admin/products?page=0&size=50'),
        api.apiGet('/admin/orders?page=0&size=20')
      ]);
      renderDashboard(dashboardData);
      renderProducts(productPage.items || []);
      renderSales(orderPage.content || []);
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        await customers.logout();
        await showSession(true);
        notify('Sesión expirada. Inicia sesión de nuevo.');
      } else {
        notify(err.message || 'No se pudieron cargar los datos del panel.');
      }
    }
  }

  function renderDashboard(data) {
    document.querySelector('#metric-products').textContent = data.productCount ?? 0;
    document.querySelector('#metric-sales').textContent = data.orderCount ?? 0;
    document.querySelector('#metric-units').textContent = data.unitsSold ?? 0;
    document.querySelector('#metric-total').textContent = money.format(data.revenueCop ?? 0);
    const rows = (data.categories || []).map(cat => {
      const row = document.createElement('div');
      const name = document.createElement('dt');
      const count = document.createElement('dd');
      name.textContent = cat.name;
      count.textContent = cat.productCount;
      row.append(name, count);
      return row;
    });
    document.querySelector('#metric-categories').replaceChildren(...rows);
  }

    function renderProducts(items) {
    productRows.innerHTML = items.map(product => `<tr>
      <th scope="row"><img src="${escape(api.productImageUrl(product.imageUrl) || '')}" alt="" width="42" height="42"> ${escape(product.name)}</th>
      <td>${escape((product.categories || []).map(c => c.name).join(', '))}</td>
      <td>${money.format(product.priceCop)}</td>
      <td>${escape(product.Stock ?? product.stock ?? 0)}</td>
      <td><div class="row-actions">
        <button type="button" class="button outline" data-edit="${escape(product.id)}">Editar</button>
        <button type="button" class="button outline danger" data-delete="${escape(product.id)}">Borrar</button>
      </div></td></tr>`).join('') || '<tr><td colspan="5">Todavía no hay productos.</td></tr>';
  }

  function renderSales(sales) {
    salesRows.innerHTML = sales.map(sale => `<tr>
      <td>${date.format(new Date(sale.createdAt))}</td><th scope="row">${escape(sale.customerName)}</th>
      <td>${money.format(sale.totalCop)}</td>
      <td><button type="button" class="button outline" data-invoice="${escape(sale.id)}">Ver factura</button></td>
      </tr>`).join('') || '<tr><td colspan="4">Todavía no hay ventas registradas.</td></tr>';
  }

  function openEditor(product) {
    editingId = product?.id;
    form.reset();
    error.textContent = '';
    document.querySelector('#editor-title').textContent = product ? 'Editar producto' : 'Agregar producto';
    document.querySelector('#existing-image').hidden = !product?.imageUrl;
    if (product) {
      form.elements.namedItem('name').value = product.name;
      form.elements.namedItem('description').value = product.description;
      form.elements.namedItem('price').value = product.priceCop;
      form.elements.namedItem('stock').value = product.Stock ?? product.stock ?? 0;
      form.elements.namedItem('image').value = product.imageUrl || '';
      const selectedCategoryId = product.categories?.[0]?.id != null ? String(product.categories[0].id) : '';
      for (const input of form.querySelectorAll('[name="category"]')) {
        input.checked = input.value === selectedCategoryId;
      }
    }
    editor.showModal();
    form.elements.namedItem('name').focus();
  }

  document.querySelector('#new-product').addEventListener('click', () => openEditor());
  form.addEventListener('submit', async event => {
    event.preventDefault();
        const fields = new FormData(form);
    const name = fields.get('name').trim();
    const description = fields.get('description').trim();
    const price = Number(fields.get('price'));
    const stockRaw = fields.get('stock');
    const stock = stockRaw === null || String(stockRaw).trim() === '' ? NaN : Number(stockRaw);
    const categoryId = Number(fields.get('category'));
    const selected = Number.isInteger(categoryId) && categoryId > 0 ? [categoryId] : [];
    const image = fields.get('image').trim();

    if (!name || !description || !selected.length || !Number.isInteger(price) || price < 1 || price > 999999999 || !Number.isInteger(stock) || stock < 0) {
      error.textContent = 'Completa el nombre, la descripción, el precio, la cantidad en stock (0 o mayor) y la categoría.';
      return;
    }
    if (image && !image.startsWith('https://')) {
      error.textContent = 'Usa una URL que empiece por https://.';
      return;
    }
    const payload = {
      name, description, priceCop: price, Stock: stock,
      imageUrl: image || (editingId ? (form.dataset.currentImage || '') : ''),
      categoryIds: selected, active: true
    };
    try {
      if (editingId) await api.apiPut('/admin/products/' + encodeURIComponent(editingId), payload);
      else await api.apiPost('/admin/products', payload);
      editor.close();
      await render();
      document.querySelector('#new-product').focus();
      notify(editingId ? 'Producto actualizado.' : 'Producto agregado.');
    } catch (err) {
      error.textContent = err.fieldErrors ? Object.values(err.fieldErrors).join(' ') : (err.message || 'No se pudo guardar el producto.');
    }
  });

  productRows.addEventListener('click', async event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.dataset.edit) {
      // buscar el producto en la lista actual
      const id = button.dataset.edit;
      try {
        const page = await api.apiGet('/admin/products?page=0&size=50');
        const product = (page.items || []).find(p => String(p.id) === String(id));
        if (product) openEditor(product);
      } catch (err) { notify(err.message); }
      return;
    }
    if (button.dataset.delete) {
      if (!window.confirm('¿Borrar este producto del catálogo?')) return;
      try {
        await api.apiDelete('/admin/products/' + encodeURIComponent(button.dataset.delete));
        await render();
        notify('Producto borrado.');
      } catch (err) { notify(err.message || 'No se pudo borrar el producto.'); }
    }
  });

  salesRows.addEventListener('click', async event => {
    const button = event.target.closest('[data-invoice]');
    if (!button) return;
    try {
      activeInvoice = await api.apiGet('/admin/orders/' + encodeURIComponent(button.dataset.invoice));
      document.querySelector('#invoice-text').textContent = market.invoice(activeInvoice);
      invoiceDialog.showModal();
    } catch (err) { notify(err.message || 'No se pudo cargar la factura.'); }
  });
  document.querySelector('#invoice-download').addEventListener('click', () => market.download(activeInvoice));
  window.addEventListener('pageshow', () => showSession());
  showSession();
})();
