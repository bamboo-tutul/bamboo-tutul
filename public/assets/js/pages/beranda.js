(() => {
  const store = window.BambooStore;
  if (!store) {
    console.error('store-data.js harus dimuat sebelum beranda.js.');
    return;
  }

  const heroSection = document.getElementById('heroSection');
  const carousel = document.getElementById('bambooHeroCarousel');
  const heroIndicators = document.getElementById('heroIndicators');
  const heroSlides = document.getElementById('heroSlides');
  const heroTemplate = document.getElementById('heroSlideTemplate');
  const showcaseSection = document.getElementById('showcaseSection');
  const showcaseList = document.getElementById('showcaseList');
  const showcaseTemplate = document.getElementById('showcaseItemTemplate');

  function setOptionalText(element, value) {
    element.textContent = value;
    element.hidden = !value;
  }

  function createSlide(slide, index, brandName) {
    const item = heroTemplate.content.firstElementChild.cloneNode(true);
    const image = item.querySelector('.hero-bg-img');
    const button = item.querySelector('.bamboo-pill-cta');
    let heading = item.querySelector('.hero-heading');

    // Judul slide pertama menjadi h1 halaman.
    if (index === 0) {
      const h1 = document.createElement('h1');
      h1.className = heading.className;
      heading.replaceWith(h1);
      heading = h1;
      image.fetchPriority = 'high';
      item.classList.add('active');
    }

    store.setImage(image, slide.image, slide.alt);
    if (brandName) item.querySelector('.hero-eyebrow').textContent = brandName;
    setOptionalText(heading, slide.heading);
    setOptionalText(item.querySelector('.hero-subheadline'), slide.subheadline);
    setOptionalText(item.querySelector('.hero-caption'), slide.caption);
    if (slide.buttonLabel && slide.buttonLink) {
      button.href = slide.buttonLink;
      button.querySelector('[data-hero-button-label]').textContent = slide.buttonLabel;
    } else {
      button.hidden = true;
    }
    return item;
  }

  function createIndicator(index) {
    const indicator = document.createElement('button');
    indicator.type = 'button';
    indicator.dataset.bsTarget = '#bambooHeroCarousel';
    indicator.dataset.bsSlideTo = String(index);
    indicator.setAttribute('aria-label', `Slide ${index + 1}`);
    if (index === 0) {
      indicator.className = 'active';
      indicator.setAttribute('aria-current', 'true');
    }
    return indicator;
  }

  function renderHero(slides, brandName) {
    if (slides.length === 0) {
      heroSection.hidden = true;
      return;
    }
    heroSlides.replaceChildren(...slides.map((slide, index) => createSlide(slide, index, brandName)));
    const multiple = slides.length > 1;
    heroIndicators.replaceChildren(...(multiple ? slides.map((slide, index) => createIndicator(index)) : []));
    heroIndicators.hidden = !multiple;
    carousel.querySelectorAll('.bamboo-edge-arrow').forEach((arrow) => { arrow.hidden = !multiple; });
    if (multiple) bootstrap.Carousel.getOrCreateInstance(carousel, { ride: 'carousel' });
  }

  function createShowcaseItem(product, index, total) {
    const item = showcaseTemplate.content.firstElementChild.cloneNode(true);
    const price = item.querySelector('.showcase-price');
    item.href = `detail-produk.html?produk=${encodeURIComponent(product.slug)}`;
    // Gambar kiri-kanan bergantian; item terakhir tanpa jarak bawah.
    item.classList.toggle('flex-lg-row-reverse', index % 2 === 1);
    item.classList.toggle('mb-0', index === total - 1);
    store.setImage(item.querySelector('.showcase-img'), product.image, product.name);
    setOptionalText(item.querySelector('.showcase-category'), product.category);
    item.querySelector('.showcase-title').textContent = product.name;
    price.textContent = store.priceSummary(product);
    price.classList.toggle('editorial-item-price-estimate', store.hasLongPrice(product));
    item.querySelector('.showcase-desc-fade p').textContent = product.description;
    return item;
  }

  function renderShowcase(products) {
    const featured = products.filter((product) => product.featured);
    if (featured.length === 0) {
      showcaseSection.hidden = true;
      return;
    }
    showcaseList.replaceChildren(...featured.map((product, index) => createShowcaseItem(product, index, featured.length)));
  }

  store.ready.then(({ products, site }) => {
    renderHero(site.heroSlides, site.brandName);
    renderShowcase(products);
  }).catch(() => {
    heroSection.hidden = true;
    showcaseSection.hidden = true;
  });
})();
