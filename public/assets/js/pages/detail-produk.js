(() => {
  const store = window.BambooStore;
  const detail = document.getElementById('productDetail');
  const notFound = document.getElementById('productNotFound');

  function showNotFound(eyebrow, title) {
    if (eyebrow) document.getElementById('productNotFoundEyebrow').textContent = eyebrow;
    if (title) document.getElementById('productNotFoundTitle').textContent = title;
    detail.hidden = true;
    notFound.hidden = false;
  }

  if (!store) {
    console.error('store-data.js harus dimuat sebelum detail-produk.js.');
    showNotFound();
    return;
  }

  function renderOptions(product, onChange) {
    const container = document.querySelector('[data-product-variant-controls]');
    if (product.options.length > 0) {
      const field = document.createElement('div');
      const label = document.createElement('label');
      const select = document.createElement('select');
      field.className = 'product-variant-field';
      label.className = 'product-detail-label';
      label.htmlFor = 'productOption';
      label.textContent = product.optionsLabel;
      select.id = 'productOption';
      select.className = 'product-variant-select';
      product.options.forEach((option) => {
        const optionElement = document.createElement('option');
        optionElement.value = option.label;
        optionElement.textContent = option.label;
        select.append(optionElement);
      });
      select.addEventListener('change', () => onChange(select.value));
      field.append(label, select);
      container.append(field);
    }
    if (product.priceEstimated) {
      const note = document.createElement('p');
      note.className = 'product-variant-note';
      note.textContent = 'Harga ini estimasi dan akan dikonfirmasi kembali sebelum pesanan diproses.';
      container.append(note);
    }
    container.hidden = container.childElementCount === 0;
  }

  // Produk tanpa harga: ganti kontrol keranjang dengan tombol tanya harga lewat WhatsApp.
  function renderPriceOnRequest(product, site) {
    const purchaseControls = document.querySelector('[data-cart-product-controls]');
    document.getElementById('productPrice').textContent = 'Harga: tanya lewat WhatsApp';
    purchaseControls.hidden = true;
    if (!site.whatsappNumber) return;
    const message = `Halo${site.brandName ? ` ${site.brandName}` : ''}, saya ingin menanyakan harga ${product.name}.`;
    const askButton = document.createElement('a');
    askButton.className = 'product-add-button product-ask-button';
    askButton.href = `https://wa.me/${site.whatsappNumber}?text=${encodeURIComponent(message)}`;
    askButton.target = '_blank';
    askButton.rel = 'noopener noreferrer';
    askButton.textContent = 'Tanya harga via WhatsApp';
    purchaseControls.after(askButton);
  }

  function renderProduct(product, site) {
    const brandName = site.brandName;
    const priceElement = document.getElementById('productPrice');
    const purchaseControls = document.querySelector('[data-cart-product-controls]');
    const updatePrice = (optionKey) => {
      const price = store.getPrice(product, optionKey);
      priceElement.textContent = `${product.priceEstimated ? 'Estimasi harga: ' : ''}${store.formatPrice(price)}`;
      purchaseControls.dataset.variantKey = optionKey;
    };

    document.title = brandName ? `${product.name} — ${brandName}` : product.name;
    document.getElementById('breadcrumbProduct').textContent = product.name;
    document.getElementById('productName').textContent = product.name;
    document.getElementById('productDescription').textContent = product.description;
    document.getElementById('productMaterial').textContent = product.material;
    store.setImage(document.getElementById('productImage'), product.image, product.name);
    purchaseControls.dataset.productSlug = product.slug;
    if (product.priceOnRequest) {
      renderPriceOnRequest(product, site);
    } else {
      renderOptions(product, updatePrice);
      updatePrice(store.defaultOptionKey(product));
    }
    detail.hidden = false;
  }

  store.ready.then(({ productMap, site }) => {
    const slug = new URLSearchParams(window.location.search).get('produk');
    const product = slug ? productMap.get(slug) : undefined;
    if (product) renderProduct(product, site);
    else showNotFound();
  }).catch(() => {
    showNotFound('Gagal memuat data', 'Data produk belum dapat dimuat.');
  });
})();
