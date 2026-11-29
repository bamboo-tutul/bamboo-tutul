window.BAMBOO_SITE_CONFIG = {
  brandName: 'Bamboo Studio',
  whatsappNumber: '6285759761527',
  whatsappMessages: {
    footer: 'Halo Bamboo Studio',
    featuredProducts: 'Halo Bamboo Studio, saya tertarik dengan produk kerajinan bambunya',
    inquiry: 'Halo Bamboo Studio, saya ingin bertanya tentang produk dan pesanan bambu',
    customOrder: 'Halo Bamboo Studio, saya ingin berdiskusi tentang pesanan khusus'
  },
  instagramUrl: 'https://www.instagram.com/bamboo_tutul',
  instagramHandle: '@bamboo_tutul',
  mapsDirectionsUrl: 'https://maps.app.goo.gl/qNPNCLFmZDPQEcKt5',
  mapsStudioUrl: 'https://maps.app.goo.gl/TzDbc54Jn91YWGWTA',
  mapsEmbedUrl: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3424.5575617908294!2d110.25578727271251!3d-7.577399857654567!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2e7a8b1da2af1c2d%3A0x14648903351c4db2!2sHandicraft%20Bamboo%20Tutul!5e1!3m2!1sid!2sid!4v1795814175520!5m2!1sid!2sid',
  studioAddress: 'Pabelan Empat, Pabelan, Kec. Mungkid, Kabupaten Magelang, Jawa Tengah 56512',
  openingDays: 'Senin – Sabtu',
  openingHours: '09.00 – 17.00 WIB'
};

(() => {
  const config = window.BAMBOO_SITE_CONFIG;
  const staticUrls = {
    instagram: config.instagramUrl,
    mapsDirections: config.mapsDirectionsUrl,
    mapsStudio: config.mapsStudioUrl
  };

  document.querySelectorAll('[data-site-link]').forEach((link) => {
    const type = link.dataset.siteLink;
    let url = staticUrls[type];

    if (type === 'whatsapp') {
      const message = config.whatsappMessages[link.dataset.whatsappMessage];
      if (!message) {
        console.error(`Pesan WhatsApp "${link.dataset.whatsappMessage}" tidak ditemukan.`);
        return;
      }
      url = `https://wa.me/${config.whatsappNumber}?text=${encodeURIComponent(message)}`;
    }

    if (!url) {
      console.error(`Tautan situs "${type}" tidak ditemukan di konfigurasi.`);
      return;
    }
    link.href = url;
  });

  document.querySelectorAll('[data-site-text]').forEach((element) => {
    const value = config[element.dataset.siteText];
    if (typeof value !== 'string') {
      console.error(`Teks situs "${element.dataset.siteText}" tidak ditemukan di konfigurasi.`);
      return;
    }
    element.textContent = value;
  });

  document.querySelectorAll('[data-site-map-embed]').forEach((map) => {
    map.src = config.mapsEmbedUrl;
  });
})();
