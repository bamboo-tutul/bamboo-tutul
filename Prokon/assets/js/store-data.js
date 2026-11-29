window.BAMBOO_WHATSAPP = '6285759761527';

window.BAMBOO_PRODUCTS = {
  'lentera-senja': {
    index: '01',
    name: 'Lentera Gantung Senja',
    price: 345000,
    material: 'Anyaman tangan · Bambu alami',
    description: 'Terinspirasi dari bayangan dedaunan bambu saat matahari terbenam. Anyaman bambu petungnya dirancang untuk membiaskan cahaya hangat dengan lembut, cocok untuk ruang makan, sudut baca, maupun teras.',
    image: 'assets/img/products/01-lentera-senja.svg'
  },
  'kursi-santai-kala': {
    index: '02',
    name: 'Kursi Santai Kala',
    price: 1250000,
    material: 'Bambu petung · Sambungan pasak',
    description: 'Kursi santai dengan rangka bambu dan dudukan anyaman. Bentuknya dirancang untuk menghadirkan suasana rileks dan nuansa alami di rumah.',
    image: 'assets/img/products/02-kursi-santai-kala.svg'
  },
  'vas-kriya-tirta': {
    index: '03',
    name: 'Vas Kriya Tirta',
    price: 280000,
    material: 'Anyaman rapat · Bambu alami',
    description: 'Vas kriya dengan tekstur anyaman yang terinspirasi riak air. Dapat menjadi aksen meja, wadah ranting kering, atau elemen dekoratif di ruang tamu.',
    image: 'assets/img/products/03-vas-kriya-tirta.svg'
  },
  'meja-kopi-teduh': {
    index: '04',
    name: 'Meja Kopi Teduh',
    price: 980000,
    material: 'Bilah laminasi · Finishing nabati',
    description: 'Meja kopi bergaya rendah dengan permukaan bilah bambu dan siluet ringan, cocok untuk melengkapi area santai di rumah.',
    image: 'assets/img/products/04-meja-kopi-teduh.svg'
  },
  'partisi-ruang-angin': {
    index: '05',
    name: 'Partisi Sekat Angin',
    price: 1650000,
    material: 'Tiga panel · Anyaman terbuka',
    description: 'Partisi tiga panel dengan anyaman terbuka untuk membagi ruang tanpa menutup sepenuhnya aliran udara dan cahaya.',
    image: 'assets/img/products/05-partisi-sekat-angin.svg'
  },
  'nampan-embun': {
    index: '06',
    name: 'Nampan Saji Embun',
    price: 165000,
    material: 'Anyaman tangan · Serat alami',
    description: 'Nampan saji beranyam tangan dengan serat alami, praktis untuk menyajikan hidangan sekaligus menjadi aksen dekoratif.',
    image: 'assets/img/products/06-nampan-embun.svg'
  },
  'cermin-ranting': {
    index: '07',
    name: 'Cermin Bingkai Ranting',
    price: 490000,
    material: 'Bilah melingkar · Kaca bevel',
    description: 'Cermin dekoratif dengan bingkai bilah melingkar yang memberi sentuhan tekstur alami pada dinding ruangan.',
    image: 'assets/img/products/07-cermin-ranting.svg'
  },
  'keranjang-rimbun': {
    index: '08',
    name: 'Keranjang Rimbun',
    price: 240000,
    material: 'Anyaman silang · Bambu tua',
    description: 'Keranjang anyaman silang dari bambu tua untuk membantu menyimpan barang kecil dengan tampilan alami.',
    image: 'assets/img/products/08-keranjang-rimbun.svg'
  }
};

window.BAMBOO_HERO_IMAGES = [
  {
    image: 'assets/img/hero/hero-lentera-senja.svg',
    alt: 'Lentera anyaman bambu di ruang bernuansa hangat'
  },
  {
    image: 'assets/img/hero/hero-ruang-santai.svg',
    alt: 'Kursi santai dan meja bambu di sudut ruang'
  },
  {
    image: 'assets/img/hero/hero-kriya-tangan.svg',
    alt: 'Partisi anyaman bambu dan tanaman di ruang alami'
  }
];

window.bambooFormatPrice = (amount) => `Rp ${new Intl.NumberFormat('id-ID').format(amount)}`;

document.querySelectorAll('[data-product-image]').forEach((image) => {
  const product = window.BAMBOO_PRODUCTS[image.dataset.productImage];
  if (!product) {
    console.error(`Produk untuk gambar "${image.dataset.productImage}" tidak ditemukan.`);
    return;
  }
  image.src = product.image;
  if (!image.alt) image.alt = product.name;
});

document.querySelectorAll('[data-product-price]').forEach((priceElement) => {
  const product = window.BAMBOO_PRODUCTS[priceElement.dataset.productPrice];
  if (!product) {
    console.error(`Produk untuk harga "${priceElement.dataset.productPrice}" tidak ditemukan.`);
    return;
  }
  priceElement.textContent = window.bambooFormatPrice(product.price);
});

document.querySelectorAll('[data-hero-image]').forEach((image) => {
  const hero = window.BAMBOO_HERO_IMAGES[Number(image.dataset.heroImage)];
  if (!hero) {
    console.error(`Gambar hero "${image.dataset.heroImage}" tidak ditemukan.`);
    return;
  }
  image.src = hero.image;
  image.alt = hero.alt;
});
