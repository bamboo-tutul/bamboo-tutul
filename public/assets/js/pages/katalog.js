(() => {
  const store = window.BambooStore;
  const grid = document.getElementById('catalogGrid');
  const cardTemplate = document.getElementById('catalogCardTemplate');
  const searchInputs = document.querySelectorAll('.catalog-search-input');
  const searchForms = document.querySelectorAll('.catalog-search-form');
  const statusBanner = document.getElementById('searchStatusBanner');
  const keywordText = document.getElementById('searchKeywordText');
  const resetSearchBtn = document.getElementById('resetSearchBtn');
  const emptyState = document.getElementById('catalogEmptyState');
  const emptyTitle = document.getElementById('catalogEmptyTitle');
  const emptyHint = document.getElementById('catalogEmptyHint');
  const showAllEmptyBtn = document.getElementById('showAllEmptyBtn');
  let items = null;

  function showMessage(title, hint) {
    emptyTitle.textContent = title;
    emptyHint.textContent = hint;
    showAllEmptyBtn.hidden = true;
    emptyState.classList.remove('d-none');
  }

  function createCard(product) {
    const card = cardTemplate.content.firstElementChild.cloneNode(true);
    const price = card.querySelector('.editorial-item-price');
    card.dataset.productSlug = product.slug;
    card.querySelector('.editorial-card').href = `detail-produk.html?produk=${encodeURIComponent(product.slug)}`;
    card.querySelector('.editorial-index').textContent = product.number;
    store.setImage(card.querySelector('.editorial-img'), product.image, product.name);
    card.querySelector('.editorial-item-title').textContent = product.name;
    price.textContent = store.priceSummary(product);
    price.classList.toggle('editorial-item-price-estimate', store.hasLongPrice(product));
    card.querySelector('.editorial-item-sub').textContent = product.material;
    return card;
  }

  function filterCatalog(query) {
    if (!items) return;
    const q = query.trim().toLowerCase();
    let visibleCount = 0;

    items.forEach(({ element, searchText }) => {
      const visible = !q || searchText.includes(q);
      element.classList.toggle('d-none', !visible);
      if (visible) visibleCount += 1;
    });

    if (q) {
      keywordText.textContent = query;
      statusBanner.classList.remove('d-none');
    } else {
      statusBanner.classList.add('d-none');
    }

    emptyState.classList.toggle('d-none', visibleCount > 0);
  }

  searchInputs.forEach((input) => {
    input.addEventListener('input', (event) => {
      const value = event.target.value;
      searchInputs.forEach((other) => {
        if (other !== event.target) other.value = value;
      });
      filterCatalog(value);
    });
  });

  searchForms.forEach((form) => {
    form.addEventListener('submit', (event) => event.preventDefault());
  });

  function resetSearch() {
    searchInputs.forEach((input) => { input.value = ''; });
    filterCatalog('');
  }

  resetSearchBtn.addEventListener('click', resetSearch);
  showAllEmptyBtn.addEventListener('click', resetSearch);

  if (!store) {
    console.error('store-data.js harus dimuat sebelum katalog.js.');
    return;
  }

  store.ready.then(({ products }) => {
    grid.removeAttribute('aria-busy');
    if (products.length === 0) {
      showMessage('Belum ada karya di katalog.', 'SILAKAN KEMBALI LAGI NANTI');
      return;
    }

    const fragment = document.createDocumentFragment();
    items = products.map((product) => {
      const element = createCard(product);
      fragment.append(element);
      return {
        element,
        searchText: `${product.name} ${product.material} ${product.category}`.toLowerCase()
      };
    });
    grid.replaceChildren(fragment);

    const urlQuery = new URLSearchParams(window.location.search).get('q');
    if (urlQuery) searchInputs.forEach((input) => { input.value = urlQuery; });
    const typedQuery = [...searchInputs].map((input) => input.value).find(Boolean) || '';
    if (typedQuery) filterCatalog(typedQuery);
  }).catch(() => {
    grid.removeAttribute('aria-busy');
    showMessage('Katalog gagal dimuat.', 'SILAKAN MUAT ULANG HALAMAN');
  });
})();
