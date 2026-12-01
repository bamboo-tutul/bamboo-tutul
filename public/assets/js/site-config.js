(() => {
  const store = window.BambooStore;
  if (!store) {
    console.error('store-data.js harus dimuat sebelum site-config.js.');
    return;
  }

  // Nama toko yang tertulis di file HTML; diganti otomatis jika nama di data/site.json berbeda.
  const HTML_BRAND_NAME = 'Bamboo Tutul';

  function applyBrandName(brandName) {
    if (!brandName || brandName === HTML_BRAND_NAME) return;
    const swap = (value) => value.split(HTML_BRAND_NAME).join(brandName);
    document.title = swap(document.title);
    document.querySelectorAll('[aria-label], [title], [alt], meta[name="description"]').forEach((element) => {
      ['aria-label', 'title', 'alt', 'content'].forEach((attribute) => {
        const value = element.getAttribute(attribute);
        if (value && value.includes(HTML_BRAND_NAME)) element.setAttribute(attribute, swap(value));
      });
    });
  }

  store.ready.then(({ site }) => {
    applyBrandName(site.brandName);

    const staticUrls = {
      instagram: site.instagramUrl,
      mapsDirections: site.mapsDirectionsUrl,
      mapsStudio: site.mapsStudioUrl
    };

    document.querySelectorAll('[data-site-link]').forEach((link) => {
      const type = link.dataset.siteLink;
      let url = staticUrls[type];

      if (type === 'whatsapp') {
        const message = site.whatsappMessages[link.dataset.whatsappMessage];
        if (!message || !site.whatsappNumber) {
          console.error(`Nomor atau pesan WhatsApp "${link.dataset.whatsappMessage}" belum diisi di data/site.json.`);
          return;
        }
        url = `https://wa.me/${site.whatsappNumber}?text=${encodeURIComponent(message)}`;
      }

      if (!url) {
        console.error(`Tautan situs "${type}" belum diisi di data/site.json.`);
        return;
      }
      link.href = url;
    });

    document.querySelectorAll('[data-site-text]').forEach((element) => {
      const value = site[element.dataset.siteText];
      if (typeof value !== 'string' || value === '') {
        console.error(`Teks situs "${element.dataset.siteText}" belum diisi di data/site.json.`);
        return;
      }
      element.textContent = value;
    });

    document.querySelectorAll('[data-site-map-embed]').forEach((map) => {
      if (!site.mapsEmbedUrl) {
        console.error('Tautan embed peta belum diisi di data/site.json.');
        return;
      }
      map.src = site.mapsEmbedUrl;
    });
  }).catch(() => {});
})();
