window.BAMBOO_PRODUCTS = {
  'lentera-senja': {
    index: '01',
    name: 'Lentera Gantung Senja',
    price: 345000,
    material: 'Anyaman tangan · Bambu alami',
    description: 'Terinspirasi dari bayangan dedaunan bambu saat matahari terbenam, lentera gantung ini dirangkai menggunakan bilah bambu petung yang telah melalui proses pengeringan alami selama tiga minggu. Setiap celah anyamannya dirancang untuk membiaskan cahaya lampu hangat secara lembut ke seluruh dinding ruangan, menciptakan suasana tenang dan intim setelah hari yang panjang. Cocok ditempatkan di atas meja makan, sudut baca, maupun teras semi-terbuka agar nuansa alam selalu terasa dekat di dalam hunian Anda.',
    image: 'assets/img/products/01-lentera-senja.svg'
  },
  'kursi-santai-kala': {
    index: '02',
    name: 'Kursi Santai Kala',
    price: 1250000,
    material: 'Bambu petung · Sambungan pasak',
    description: 'Dirancang dengan sudut kemiringan sandaran yang mengikuti lekuk alami tulang punggung, Kursi Santai Kala memadukan rangka batang bambu utuh berdiameter presisi dengan dudukan anyaman rapat yang lentur namun kokoh. Tanpa menggunakan sambungan paku logam yang merusak serat kayu, seluruh konstruksinya dikunci memakai pasak bambu tradisional dan dilapisi minyak alami berbasis nabati agar permukaannya tetap halus, sejuk saat disentuh, serta tahan terhadap perubahan cuaca ruangan.',
    image: 'assets/img/products/02-kursi-santai-kala.svg'
  },
  'vas-kriya-tirta': {
    index: '03',
    name: 'Vas Kriya Tirta',
    price: 280000,
    material: 'Anyaman rapat · Bambu alami',
    description: 'Sebuah eksplorasi tekstur antara tabung bambu tua yang dibubut halus dengan selubung anyaman motif riak air yang dikerjakan sepenuh hati oleh pengrajin lokal. Vas Kriya Tirta hadir sebagai elemen aksen meja yang menonjolkan keindahan alami serat bambu tanpa pewarna sintetis, menjadikannya wadah ideal untuk ranting kering, bunga liar, maupun berdiri sendiri sebagai karya patung fungsional yang membumi dan penuh karakter di ruang tamu.',
    image: 'assets/img/products/03-vas-kriya-tirta.svg'
  },
  'meja-kopi-teduh': {
    index: '04',
    name: 'Meja Kopi Teduh',
    price: 980000,
    material: 'Bilah laminasi · Finishing nabati',
    description: 'Menghadirkan ritual minum teh dan kopi yang lebih santai dengan ketinggian meja bergaya lesehan modern. Permukaan mejanya disusun dari bilah bambu laminasi bertekanan tinggi yang menampilkan pola ruas alami secara memanjang, dilengkapi rak bawah beranyam terbuka untuk menyimpan buku bacaan favorit atau majalah. Siluet kakinya yang meruncing lembut memberi kesan lapang sehingga ruangan mungil sekalipun tetap terasa lega dan bernapas.',
    image: 'assets/img/products/04-meja-kopi-teduh.svg'
  },
  'partisi-ruang-angin': {
    index: '05',
    name: 'Partisi Sekat Angin',
    price: 1650000,
    material: 'Tiga panel · Anyaman terbuka',
    description: 'Bagi ruang tanpa memutus aliran udara dan cahaya matahari dengan Partisi Lipat Sekat Angin. Terdiri dari tiga panel berengsel fleksibel dengan pola anyaman semi-transparan, penyekat ini memberikan privasi yang lembut antara area kerja dan ruang istirahat. Bobotnya yang ringan memudahkan Anda memindahkan atau melipatnya kapan saja sesuai kebutuhan tata ruang harian di rumah.',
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

document.querySelectorAll('[data-product-description]').forEach((descriptionElement) => {
  const product = window.BAMBOO_PRODUCTS[descriptionElement.dataset.productDescription];
  if (!product) {
    console.error(`Produk untuk deskripsi "${descriptionElement.dataset.productDescription}" tidak ditemukan.`);
    return;
  }
  descriptionElement.textContent = product.description;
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
