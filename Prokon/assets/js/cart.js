(() => {
  const products = window.BAMBOO_PRODUCTS;
  const siteConfig = window.BAMBOO_SITE_CONFIG;
  const storageKey = 'bamboo-studio-cart';
  const feedback = document.createElement('p');
  let storageWarning = '';

  if (!products || !siteConfig || !siteConfig.whatsappNumber) {
    console.error('Data produk atau konfigurasi situs Bamboo Studio belum dimuat; fitur keranjang tidak dapat dijalankan.');
    return;
  }

  const formatPrice = window.bambooFormatPrice;
  const cart = readCart();
  const navContainer = document.querySelector('.bamboo-navbar > .container');
  if (!navContainer) {
    console.error('Kontainer navigasi Bamboo Studio tidak ditemukan.');
    return;
  }

  const cartButton = document.createElement('button');
  cartButton.type = 'button';
  cartButton.className = 'cart-nav-button';
  cartButton.setAttribute('aria-label', 'Buka keranjang');
  cartButton.setAttribute('aria-haspopup', 'dialog');
  cartButton.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4h2l2.2 11.2a2 2 0 0 0 2 1.6h8.5a2 2 0 0 0 1.9-1.4L21 9H6"></path><circle cx="10" cy="21" r="1"></circle><circle cx="18" cy="21" r="1"></circle></svg><span>Keranjang</span><span class="cart-count" data-cart-count hidden>0</span>';
  navContainer.append(cartButton);

  const drawer = document.createElement('div');
  drawer.className = 'offcanvas offcanvas-end bamboo-cart-panel';
  drawer.id = 'bambooCartPanel';
  drawer.tabIndex = -1;
  drawer.setAttribute('aria-labelledby', 'bambooCartTitle');
  drawer.innerHTML = `
    <div class="offcanvas-header cart-panel-header">
      <div>
        <p class="cart-panel-eyebrow">PESANAN ANDA</p>
        <h2 class="offcanvas-title" id="bambooCartTitle">Keranjang</h2>
      </div>
      <button type="button" class="btn-close shadow-none" data-cart-close aria-label="Tutup keranjang"></button>
    </div>
    <div class="offcanvas-body cart-panel-body">
      <p class="cart-empty-state" data-cart-empty>Keranjang masih kosong. Silakan pilih karya dari katalog.</p>
      <div class="cart-items" data-cart-items></div>
      <div class="cart-summary" data-cart-summary hidden>
        <div class="cart-subtotal"><span>Subtotal sementara</span><strong data-cart-total></strong></div>
        <p class="cart-shipping-note">Biaya pengiriman akan dikonfirmasi melalui WhatsApp.</p>
        <a class="cart-checkout-button" data-cart-checkout target="_blank" rel="noopener noreferrer">Lanjutkan pemesanan via WhatsApp</a>
      </div>
    </div>`;
  document.body.append(drawer);

  const offcanvas = bootstrap.Offcanvas.getOrCreateInstance(drawer);
  const countBadge = cartButton.querySelector('[data-cart-count]');
  const itemsContainer = drawer.querySelector('[data-cart-items]');
  const emptyState = drawer.querySelector('[data-cart-empty]');
  const summary = drawer.querySelector('[data-cart-summary]');
  const totalElement = drawer.querySelector('[data-cart-total]');
  const checkout = drawer.querySelector('[data-cart-checkout]');

  feedback.className = 'cart-feedback';
  feedback.dataset.cartFeedback = '';
  feedback.setAttribute('role', 'status');
  feedback.setAttribute('aria-live', 'polite');
  drawer.querySelector('.cart-panel-body').prepend(feedback);

  function readCart() {
    let rawCart;
    try {
      rawCart = window.localStorage.getItem(storageKey);
    } catch (error) {
      console.error('Keranjang tidak dapat dibaca dari penyimpanan browser.', error);
      storageWarning = 'Penyimpanan browser tidak tersedia; keranjang hanya berlaku selama halaman ini terbuka.';
      return [];
    }
    if (!rawCart) return [];

    try {
      const savedCart = JSON.parse(rawCart);
      if (!Array.isArray(savedCart) || savedCart.some((item) => (
        !item
        || !products[item.slug]
        || !Number.isSafeInteger(item.quantity)
        || item.quantity < 1
      ))) {
        throw new Error('Format data keranjang tidak valid.');
      }
      return savedCart;
    } catch (error) {
      console.error('Data keranjang tersimpan tidak dapat digunakan.', error);
      storageWarning = 'Data keranjang tersimpan tidak valid. Keranjang baru telah disiapkan.';
      return [];
    }
  }

  function saveCart() {
    let saveWarning = '';
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(cart));
    } catch (error) {
      console.error('Perubahan keranjang tidak dapat disimpan di browser.', error);
      saveWarning = 'Perubahan keranjang hanya tersimpan sementara di halaman ini.';
    }
    renderCart();
    return saveWarning;
  }

  function cartQuantity() {
    return cart.reduce((total, item) => total + item.quantity, 0);
  }

  function buildCheckoutMessage() {
    const lines = [
      `Halo ${siteConfig.brandName}!`,
      '',
      'Saya mau pesan produk berikut ya:'
    ];
    let subtotal = 0;

    cart.forEach((item, index) => {
      const product = products[item.slug];
      const lineTotal = product.price * item.quantity;
      subtotal += lineTotal;
      lines.push(`${index + 1}. ${product.name} — ${item.quantity} pcs × ${formatPrice(product.price)} = ${formatPrice(lineTotal)}`);
    });

    lines.push(
      '',
      `Subtotal: ${formatPrice(subtotal)}`,
      '',
      'Boleh info ketersediaan produk dan ongkirnya ya? Makasih!'
    );
    return lines.join('\n');
  }

  function renderCart() {
    const count = cartQuantity();
    countBadge.textContent = String(count);
    countBadge.hidden = count === 0;
    cartButton.setAttribute('aria-label', `Buka keranjang, ${count} item`);
    itemsContainer.replaceChildren();

    if (cart.length === 0) {
      emptyState.hidden = false;
      summary.hidden = true;
      checkout.removeAttribute('href');
      checkout.setAttribute('aria-disabled', 'true');
      feedback.textContent = storageWarning;
      return;
    }

    emptyState.hidden = true;
    summary.hidden = false;
    let subtotal = 0;

    cart.forEach((item) => {
      const product = products[item.slug];
      const lineTotal = product.price * item.quantity;
      subtotal += lineTotal;

      const line = document.createElement('article');
      line.className = 'cart-line';
      line.innerHTML = `
        <img class="cart-line-image" src="${product.image}" alt="">
        <div class="cart-line-details">
          <h3 class="cart-line-name"></h3>
          <p class="cart-line-price"></p>
          <div class="cart-line-actions">
            <div class="cart-quantity-control" aria-label="Jumlah produk">
              <button type="button" data-cart-decrease aria-label="Kurangi jumlah">−</button>
              <input type="number" min="1" step="1" inputmode="numeric" aria-label="Jumlah pcs">
              <button type="button" data-cart-increase aria-label="Tambah jumlah">+</button>
            </div>
            <button type="button" class="cart-remove-button">Hapus</button>
          </div>
          <p class="cart-line-total"></p>
        </div>`;
      line.dataset.cartSlug = item.slug;
      line.querySelector('.cart-line-name').textContent = product.name;
      line.querySelector('.cart-line-price').textContent = `${formatPrice(product.price)} / pcs`;
      line.querySelector('input').value = String(item.quantity);
      line.querySelector('.cart-line-total').textContent = `Jumlah: ${formatPrice(lineTotal)}`;
      line.querySelector('[data-cart-decrease]').addEventListener('click', () => changeQuantity(item.slug, item.quantity - 1));
      line.querySelector('[data-cart-increase]').addEventListener('click', () => changeQuantity(item.slug, item.quantity + 1));
      line.querySelector('input').addEventListener('change', (event) => {
        changeQuantity(item.slug, Number(event.currentTarget.value));
      });
      line.querySelector('.cart-remove-button').addEventListener('click', () => removeProduct(item.slug));
      itemsContainer.append(line);
    });

    totalElement.textContent = formatPrice(subtotal);
    checkout.href = `https://wa.me/${siteConfig.whatsappNumber}?text=${encodeURIComponent(buildCheckoutMessage())}`;
    checkout.removeAttribute('aria-disabled');
    feedback.textContent = storageWarning;
  }

  function changeQuantity(slug, quantity) {
    if (!Number.isSafeInteger(quantity) || quantity < 1) {
      feedback.textContent = 'Jumlah produk harus berupa bilangan bulat minimal 1 pcs.';
      renderCart();
      return;
    }
    const item = cart.find((entry) => entry.slug === slug);
    if (!item) return;
    item.quantity = quantity;
    storageWarning = '';
    feedback.textContent = saveCart();
  }

  function removeProduct(slug) {
    const itemIndex = cart.findIndex((entry) => entry.slug === slug);
    if (itemIndex < 0) return;
    cart.splice(itemIndex, 1);
    storageWarning = '';
    feedback.textContent = saveCart();
  }

  function addProduct(slug, quantity) {
    const product = products[slug];
    if (!product) {
      console.error(`Produk "${slug}" tidak ditemukan; tidak dapat ditambahkan ke keranjang.`);
      feedback.textContent = 'Produk tidak ditemukan. Silakan muat ulang halaman dan coba kembali.';
      offcanvas.show();
      return;
    }
    if (!Number.isSafeInteger(quantity) || quantity < 1) {
      feedback.textContent = 'Masukkan jumlah minimal 1 pcs.';
      offcanvas.show();
      return;
    }

    const existing = cart.find((item) => item.slug === slug);
    if (existing && !Number.isSafeInteger(existing.quantity + quantity)) {
      feedback.textContent = 'Jumlah pesanan melebihi batas yang dapat diproses.';
      offcanvas.show();
      return;
    }
    if (existing) existing.quantity += quantity;
    else cart.push({ slug, quantity });

    storageWarning = '';
    const saveWarning = saveCart();
    feedback.textContent = saveWarning || `${product.name}, ${quantity} pcs, berhasil ditambahkan ke keranjang.`;
    offcanvas.show();
  }

  document.addEventListener('click', (event) => {
    const addButton = event.target.closest('[data-cart-add]');
    if (!addButton) return;
    const controls = addButton.closest('[data-cart-product-controls]');
    if (!controls) {
      console.error('Kontrol jumlah produk tidak ditemukan.');
      return;
    }
    addProduct(controls.dataset.productSlug, Number(controls.querySelector('input').value));
  });

  cartButton.addEventListener('click', () => offcanvas.show());
  drawer.querySelector('[data-cart-close]').addEventListener('click', () => offcanvas.hide());

  document.querySelectorAll('[data-cart-product-controls]').forEach((controls) => {
    controls.querySelectorAll('[data-product-decrease]').forEach((button) => {
      button.addEventListener('click', () => {
        const input = controls.querySelector('input');
        input.value = String(Math.max(1, Number(input.value) - 1));
      });
    });
    controls.querySelectorAll('[data-product-increase]').forEach((button) => {
      button.addEventListener('click', () => {
        const input = controls.querySelector('input');
        input.value = String(Math.max(1, Number(input.value) || 0) + 1);
      });
    });
    controls.querySelectorAll('[data-cart-add-detail]').forEach((button) => {
      button.addEventListener('click', () => {
        addProduct(controls.dataset.productSlug, Number(controls.querySelector('input').value));
      });
    });
  });

  window.addEventListener('storage', (event) => {
    if (event.key !== storageKey) return;
    cart.splice(0, cart.length, ...readCart());
    renderCart();
  });

  renderCart();
})();
