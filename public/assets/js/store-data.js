(() => {
  const PRODUCTS_URL = 'data/products.json';
  const SITE_URL = 'data/site.json';
  const PLACEHOLDER_IMAGE = 'assets/img/placeholder.svg';
  const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

  const formatPrice = (amount) => `Rp ${new Intl.NumberFormat('id-ID').format(amount)}`;
  const isFilledString = (value) => typeof value === 'string' && value.trim() !== '';
  const isPrice = (value) => Number.isSafeInteger(value) && value >= 0;
  const text = (value) => (typeof value === 'string' ? value.trim() : '');

  function slugify(value) {
    return value
      .normalize('NFKD')
      .replace(/[̀-ͯ]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  // Tolak skema berbahaya (javascript:, data:, dll.) pada tautan yang diisi lewat admin.
  function safeLink(value) {
    const url = text(value);
    if (!url) return '';
    const scheme = url.match(/^([a-z][a-z0-9+.-]*):/i);
    if (scheme && !['http', 'https', 'mailto', 'tel'].includes(scheme[1].toLowerCase())) {
      console.error(`Tautan "${url}" diabaikan karena skemanya tidak diizinkan.`);
      return '';
    }
    return url;
  }

  // "0857-5976-1527", "+62 857 5976 1527", dan "6285759761527" menjadi "6285759761527" untuk wa.me.
  function normalizeWhatsappNumber(value) {
    const digits = text(value).replace(/\D/g, '');
    return digits.startsWith('0') ? `62${digits.slice(1)}` : digits;
  }

  // ID video dari berbagai bentuk link YouTube: watch?v=, youtu.be/, /shorts/, /embed/, /live/, atau ID saja.
  function youtubeId(value) {
    const url = text(value);
    const match = url.match(/(?:youtu\.be\/|[?&]v=|\/(?:embed|shorts|live)\/)([\w-]{11})/) || url.match(/^([\w-]{11})$/);
    return match ? match[1] : '';
  }

  // Admin boleh menempel seluruh kode <iframe ...> dari Google Maps; ambil isi src-nya saja.
  function extractEmbedSrc(value) {
    const raw = text(value);
    const match = raw.match(/src\s*=\s*["']([^"']+)["']/i);
    return match ? match[1].replace(/&amp;/g, '&') : raw;
  }

  function normalizeOptions(rawOptions, productName) {
    if (rawOptions === undefined || rawOptions === null) return [];
    if (!Array.isArray(rawOptions)) {
      console.error(`Pilihan varian produk "${productName}" bukan daftar; varian diabaikan.`);
      return [];
    }
    const options = [];
    rawOptions.forEach((option, index) => {
      const label = option && text(option.label);
      if (!label || !isPrice(option.price)) {
        console.error(`Pilihan varian ke-${index + 1} produk "${productName}" tidak lengkap (label dan harga wajib); pilihan dilewati.`);
        return;
      }
      if (options.some((existing) => existing.label === label)) {
        console.error(`Pilihan varian "${label}" pada produk "${productName}" ganda; pilihan kedua dilewati.`);
        return;
      }
      options.push({ label, price: option.price });
    });
    return options;
  }

  function normalizeProduct(raw, position) {
    if (!raw || typeof raw !== 'object') {
      console.error(`Produk ke-${position + 1} bukan data produk yang valid; dilewati.`);
      return null;
    }
    const name = text(raw.name);
    if (!name) {
      console.error(`Produk ke-${position + 1} tidak punya nama; dilewati.`);
      return null;
    }
    const slug = text(raw.slug).toLowerCase() || slugify(name);
    if (!SLUG_PATTERN.test(slug)) {
      console.error(`Slug produk "${name}" ("${slug}") hanya boleh berisi huruf kecil, angka, dan tanda hubung; produk dilewati.`);
      return null;
    }
    const options = normalizeOptions(raw.options, name);
    // Produk tanpa harga dan tanpa varian tetap tampil sebagai "Tanya harga" (pesan lewat WhatsApp).
    const priceOnRequest = options.length === 0 && !isPrice(raw.price);
    const image = text(raw.image);

    return {
      slug,
      name,
      category: text(raw.category),
      price: options.length > 0 ? Math.min(...options.map((option) => option.price)) : (priceOnRequest ? null : raw.price),
      priceOnRequest,
      material: text(raw.material),
      description: text(raw.description),
      image: image || PLACEHOLDER_IMAGE,
      featured: raw.featured === true,
      priceEstimated: raw.priceEstimated === true,
      optionsLabel: text(raw.optionsLabel) || 'Pilihan',
      options
    };
  }

  function normalizeProducts(data) {
    const rawProducts = data && Array.isArray(data.products) ? data.products : null;
    if (!rawProducts) throw new Error(`${PRODUCTS_URL} harus berisi { "products": [ ... ] }.`);

    const products = [];
    const productMap = new Map();
    rawProducts.forEach((raw, position) => {
      const product = normalizeProduct(raw, position);
      if (!product) return;
      if (productMap.has(product.slug)) {
        console.error(`Slug produk "${product.slug}" dipakai lebih dari sekali; produk "${product.name}" dilewati.`);
        return;
      }
      product.number = String(products.length + 1).padStart(2, '0');
      products.push(product);
      productMap.set(product.slug, product);
    });
    return { products, productMap };
  }

  function normalizeSite(data) {
    if (!data || typeof data !== 'object') throw new Error(`${SITE_URL} tidak berisi pengaturan situs.`);
    const messages = data.whatsappMessages && typeof data.whatsappMessages === 'object' ? data.whatsappMessages : {};
    const heroSlides = (Array.isArray(data.heroSlides) ? data.heroSlides : [])
      .filter((slide, index) => {
        if (slide && isFilledString(slide.image)) return true;
        console.error(`Slide hero ke-${index + 1} tidak punya gambar; slide dilewati.`);
        return false;
      })
      .map((slide) => ({
        image: text(slide.image),
        alt: text(slide.alt),
        heading: text(slide.heading),
        subheadline: text(slide.subheadline),
        caption: text(slide.caption),
        buttonLabel: text(slide.buttonLabel),
        buttonLink: safeLink(slide.buttonLink)
      }));

    const documentarySteps = (Array.isArray(data.documentarySteps) ? data.documentarySteps : [])
      .filter((step, index) => {
        if (step && isFilledString(step.title)) return true;
        console.error(`Langkah dokumenter ke-${index + 1} tidak punya judul; langkah dilewati.`);
        return false;
      })
      .map((step) => ({ title: text(step.title), description: text(step.description) }));
    const documentaryVideoId = youtubeId(data.documentaryVideoUrl);
    if (text(data.documentaryVideoUrl) && !documentaryVideoId) {
      console.error(`Link YouTube "${text(data.documentaryVideoUrl)}" tidak dikenali; video dokumenter tidak ditampilkan.`);
    }

    // Admin cukup menulis nama akun Instagram; tautannya dibuat otomatis.
    const instagramName = text(data.instagramHandle).replace(/^@+/, '').replace(/^https?:\/\/(www\.)?instagram\.com\//i, '').replace(/\/.*$/, '');
    const mapsUrl = safeLink(data.mapsUrl || data.mapsDirectionsUrl);

    return {
      brandName: text(data.brandName),
      whatsappNumber: normalizeWhatsappNumber(data.whatsappNumber),
      whatsappMessages: Object.fromEntries(
        Object.entries(messages).filter(([, value]) => isFilledString(value)).map(([key, value]) => [key, value.trim()])
      ),
      instagramUrl: safeLink(data.instagramUrl) || (instagramName ? `https://www.instagram.com/${instagramName}` : ''),
      instagramHandle: instagramName ? `@${instagramName}` : '',
      mapsDirectionsUrl: mapsUrl,
      mapsStudioUrl: safeLink(data.mapsStudioUrl) || mapsUrl,
      mapsEmbedUrl: safeLink(extractEmbedSrc(data.mapsEmbedUrl)),
      studioAddress: text(data.studioAddress),
      openingDays: text(data.openingDays),
      openingHours: text(data.openingHours),
      heroSlides,
      documentarySteps,
      documentaryVideoId,
      documentaryVideoLabel: text(data.documentaryVideoLabel),
      documentaryVideoHint: text(data.documentaryVideoHint),
      documentaryVideoCaption: text(data.documentaryVideoCaption)
    };
  }

  async function loadJson(url) {
    const response = await fetch(url, { cache: 'no-cache' });
    if (!response.ok) throw new Error(`${url} gagal dimuat (HTTP ${response.status}).`);
    return response.json();
  }

  const ready = Promise.all([loadJson(PRODUCTS_URL), loadJson(SITE_URL)])
    .then(([productData, siteData]) => ({ ...normalizeProducts(productData), site: normalizeSite(siteData) }));

  ready.catch((error) => {
    console.error('Data situs gagal dimuat. Jika halaman dibuka langsung dari file (file://), jalankan lewat server lokal.', error);
  });

  const findOption = (product, optionKey) => product.options.find((option) => option.label === optionKey);

  window.BambooStore = {
    ready,
    formatPrice,
    safeLink,

    defaultOptionKey: (product) => (product.options.length > 0 ? product.options[0].label : ''),

    isValidOptionKey: (product, optionKey) => (
      product.options.length > 0 ? Boolean(findOption(product, optionKey)) : optionKey === ''
    ),

    getPrice(product, optionKey) {
      if (product.options.length === 0) return product.price;
      const option = optionKey ? findOption(product, optionKey) : product.options[0];
      return option ? option.price : undefined;
    },

    getOptionLabel: (product, optionKey) => (findOption(product, optionKey) ? optionKey : ''),

    // Harga singkat untuk kartu katalog dan etalase beranda; "Rp" dan angkanya tidak dipisah baris.
    priceSummary(product) {
      if (product.priceOnRequest) return 'Tanya harga';
      const price = formatPrice(product.price).replace(' ', ' ');
      if (product.options.length > 0) {
        return `${product.priceEstimated ? 'Estimasi mulai' : 'Mulai'} ${price}`;
      }
      return `${product.priceEstimated ? 'Estimasi ' : ''}${price}`;
    },

    hasLongPrice: (product) => product.options.length > 0 || product.priceEstimated,

    setImage(image, src, alt) {
      image.addEventListener('error', () => {
        if (!image.src.endsWith(PLACEHOLDER_IMAGE)) image.src = PLACEHOLDER_IMAGE;
      });
      image.src = src || PLACEHOLDER_IMAGE;
      image.alt = alt;
    }
  };
})();
