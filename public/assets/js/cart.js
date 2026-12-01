(() => {
  const store = window.BambooStore;
  const storageKey = 'bamboo-studio-cart';

  if (!store) {
    console.error('store-data.js harus dimuat sebelum cart.js; fitur keranjang tidak dapat dijalankan.');
    return;
  }

  const navContainer = document.querySelector('.bamboo-navbar > .container');
  if (!navContainer) {
    console.error('Kontainer navigasi tidak ditemukan.');
    return;
  }

  const { formatPrice } = store;
  let products = null;
  let siteConfig = null;
  let cart = [];
  let storageWarning = '';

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
      <p class="cart-empty-state" data-cart-empty>Memuat keranjang…</p>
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
  const feedback = document.createElement('p');

  feedback.className = 'cart-feedback';
  feedback.dataset.cartFeedback = '';
  feedback.setAttribute('role', 'status');
  feedback.setAttribute('aria-live', 'polite');
  drawer.querySelector('.cart-panel-body').prepend(feedback);

  function writeStorage() {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(cart));
      return '';
    } catch (error) {
      console.error('Perubahan keranjang tidak dapat disimpan di browser.', error);
      return 'Perubahan keranjang hanya tersimpan sementara di halaman ini.';
    }
  }

  // Item yang produk/variannya sudah dihapus admin dibuang satu per satu; sisa keranjang tetap utuh.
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

    let savedCart;
    try {
      savedCart = JSON.parse(rawCart);
    } catch (error) {
      savedCart = null;
    }
    if (!Array.isArray(savedCart)) {
      console.error('Data keranjang tersimpan tidak dapat digunakan.');
      storageWarning = 'Data keranjang tersimpan tidak valid. Keranjang baru telah disiapkan.';
      return [];
    }

    const validItems = [];
    let removedCount = 0;
    savedCart.forEach((item) => {
      const product = item && typeof item.slug === 'string' ? products.get(item.slug) : undefined;
      if (!product || product.priceOnRequest || !Number.isSafeInteger(item.quantity) || item.quantity < 1) {
        removedCount += 1;
        return;
      }
      const variantKey = product.options.length > 0
        ? (typeof item.variantKey === 'string' && item.variantKey) || store.defaultOptionKey(product)
        : (item.variantKey || '');
      if (!store.isValidOptionKey(product, variantKey)) {
        removedCount += 1;
        return;
      }
      const existing = validItems.find((entry) => entry.slug === item.slug && entry.variantKey === variantKey);
      if (existing && Number.isSafeInteger(existing.quantity + item.quantity)) existing.quantity += item.quantity;
      else if (!existing) validItems.push({ slug: item.slug, variantKey, quantity: item.quantity });
    });

    if (removedCount > 0) {
      storageWarning = `${removedCount} produk di keranjang sudah tidak tersedia atau pilihannya berubah, jadi dihapus dari keranjang.`;
    }
    return validItems;
  }

  function loadCart() {
    storageWarning = '';
    cart = readCart();
    if (storageWarning) writeStorage();
  }

  function saveCart() {
    const saveWarning = writeStorage();
    renderCart();
    return saveWarning;
  }

  function cartQuantity() {
    return cart.reduce((total, item) => total + item.quantity, 0);
  }

  function hasEstimatedItem() {
    return cart.some((item) => products.get(item.slug).priceEstimated);
  }

  function buildCheckoutMessage() {
    const lines = [
      `Halo${siteConfig.brandName ? ` ${siteConfig.brandName}` : ''}!`,
      '',
      'Saya mau pesan produk berikut ya:'
    ];
    let subtotal = 0;

    cart.forEach((item, index) => {
      const product = products.get(item.slug);
      const unitPrice = store.getPrice(product, item.variantKey);
      const lineTotal = unitPrice * item.quantity;
      subtotal += lineTotal;
      const variantLabel = store.getOptionLabel(product, item.variantKey);
      const estimateLabel = product.priceEstimated ? ' (estimasi)' : '';
      lines.push(`${index + 1}. ${product.name}${variantLabel ? ` (${variantLabel})` : ''} — ${item.quantity} pcs × ${formatPrice(unitPrice)}${estimateLabel} = ${formatPrice(lineTotal)}`);
    });

    lines.push(
      '',
      `${hasEstimatedItem() ? 'Subtotal estimasi' : 'Subtotal'}: ${formatPrice(subtotal)}`,
      '',
      'Boleh konfirmasi harga final, ketersediaan produk, dan ongkirnya ya? Makasih!'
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
      emptyState.textContent = 'Keranjang masih kosong. Silakan pilih karya dari katalog.';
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
      const product = products.get(item.slug);
      const unitPrice = store.getPrice(product, item.variantKey);
      const lineTotal = unitPrice * item.quantity;
      subtotal += lineTotal;

      const line = document.createElement('article');
      line.className = 'cart-line';
      line.innerHTML = `
        <img class="cart-line-image" alt="">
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
      line.dataset.cartVariantKey = item.variantKey;
      store.setImage(line.querySelector('.cart-line-image'), product.image, '');
      line.querySelector('.cart-line-name').textContent = product.name;
      const variantLabel = store.getOptionLabel(product, item.variantKey);
      const variantDetails = document.createElement('p');
      variantDetails.className = 'cart-line-variant';
      variantDetails.textContent = variantLabel;
      variantDetails.hidden = !variantLabel;
      line.querySelector('.cart-line-name').after(variantDetails);
      line.querySelector('.cart-line-price').textContent = `${formatPrice(unitPrice)} / pcs${product.priceEstimated ? ' (estimasi)' : ''}`;
      line.querySelector('input').value = String(item.quantity);
      line.querySelector('.cart-line-total').textContent = `Jumlah: ${formatPrice(lineTotal)}`;
      line.querySelector('[data-cart-decrease]').addEventListener('click', () => changeQuantity(item.slug, item.variantKey, item.quantity - 1));
      line.querySelector('[data-cart-increase]').addEventListener('click', () => changeQuantity(item.slug, item.variantKey, item.quantity + 1));
      line.querySelector('input').addEventListener('change', (event) => {
        changeQuantity(item.slug, item.variantKey, Number(event.currentTarget.value));
      });
      line.querySelector('.cart-remove-button').addEventListener('click', () => removeProduct(item.slug, item.variantKey));
      itemsContainer.append(line);
    });

    totalElement.textContent = formatPrice(subtotal);
    if (hasEstimatedItem()) totalElement.textContent += ' (estimasi)';
    if (siteConfig.whatsappNumber) {
      checkout.href = `https://wa.me/${siteConfig.whatsappNumber}?text=${encodeURIComponent(buildCheckoutMessage())}`;
      checkout.removeAttribute('aria-disabled');
    } else {
      console.error('Nomor WhatsApp belum diisi di data/site.json; checkout dinonaktifkan.');
      checkout.removeAttribute('href');
      checkout.setAttribute('aria-disabled', 'true');
    }
    feedback.textContent = storageWarning;
  }

  function changeQuantity(slug, variantKey, quantity) {
    if (!Number.isSafeInteger(quantity) || quantity < 1) {
      feedback.textContent = 'Jumlah produk harus berupa bilangan bulat minimal 1 pcs.';
      renderCart();
      return;
    }
    const item = cart.find((entry) => entry.slug === slug && entry.variantKey === variantKey);
    if (!item) return;
    item.quantity = quantity;
    storageWarning = '';
    feedback.textContent = saveCart();
  }

  function removeProduct(slug, variantKey) {
    const itemIndex = cart.findIndex((entry) => entry.slug === slug && entry.variantKey === variantKey);
    if (itemIndex < 0) return;
    cart.splice(itemIndex, 1);
    storageWarning = '';
    feedback.textContent = saveCart();
  }

  function addProduct(slug, quantity, variantKey) {
    if (!products) {
      feedback.textContent = 'Data produk belum siap. Silakan tunggu sebentar atau muat ulang halaman.';
      offcanvas.show();
      return;
    }
    const product = products.get(slug);
    if (!product) {
      console.error(`Produk "${slug}" tidak ditemukan; tidak dapat ditambahkan ke keranjang.`);
      feedback.textContent = 'Produk tidak ditemukan. Silakan muat ulang halaman dan coba kembali.';
      offcanvas.show();
      return;
    }
    if (product.priceOnRequest) {
      feedback.textContent = `Harga ${product.name} belum tersedia. Silakan tanyakan lewat WhatsApp.`;
      offcanvas.show();
      return;
    }
    if (!Number.isSafeInteger(quantity) || quantity < 1) {
      feedback.textContent = 'Masukkan jumlah minimal 1 pcs.';
      offcanvas.show();
      return;
    }

    const selectedVariantKey = product.options.length > 0 ? variantKey || store.defaultOptionKey(product) : '';
    if (!store.isValidOptionKey(product, selectedVariantKey)) {
      feedback.textContent = 'Pilihan produk tidak valid. Silakan pilih kembali.';
      offcanvas.show();
      return;
    }
    const existing = cart.find((item) => item.slug === slug && item.variantKey === selectedVariantKey);
    if (existing && !Number.isSafeInteger(existing.quantity + quantity)) {
      feedback.textContent = 'Jumlah pesanan melebihi batas yang dapat diproses.';
      offcanvas.show();
      return;
    }
    if (existing) existing.quantity += quantity;
    else cart.push({ slug, variantKey: selectedVariantKey, quantity });

    storageWarning = '';
    const saveWarning = saveCart();
    const variantLabel = store.getOptionLabel(product, selectedVariantKey);
    feedback.textContent = saveWarning || `${product.name}${variantLabel ? ` (${variantLabel})` : ''}, ${quantity} pcs, berhasil ditambahkan ke keranjang.`;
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
        addProduct(
          controls.dataset.productSlug,
          Number(controls.querySelector('input').value),
          controls.dataset.variantKey
        );
      });
    });
  });

  window.addEventListener('storage', (event) => {
    if (event.key !== storageKey || !products) return;
    loadCart();
    renderCart();
  });

  store.ready.then((data) => {
    products = data.productMap;
    siteConfig = data.site;
    loadCart();
    renderCart();
  }).catch(() => {
    emptyState.textContent = 'Data produk gagal dimuat. Silakan muat ulang halaman.';
  });
})();
