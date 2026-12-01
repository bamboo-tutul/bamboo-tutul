// Menyusun data situs dari isi yang diedit lewat Pages CMS (folder content/):
// - content/products/*.json (satu file per produk) -> public/data/products.json
// - content/settings/*.json (toko, lokasi, beranda, dokumenter) -> public/data/site.json
// Slug produk = nama file tanpa .json. Urutan katalog mengikuti field "order", lalu nama.
// Dijalankan otomatis oleh Cloudflare Pages (build command) dan manual sebelum tes lokal.
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const productsDir = join(root, 'content', 'products');
const settingsDir = join(root, 'content', 'settings');
const outputDir = join(root, 'public', 'data');
const SETTINGS_FILES = ['toko.json', 'lokasi.json', 'beranda.json', 'dokumenter.json'];
const errors = [];

function readJson(dir, file) {
  try {
    return JSON.parse(readFileSync(join(dir, file), 'utf8'));
  } catch (error) {
    errors.push(`${basename(dir)}/${file}: ${error.message}`);
    return null;
  }
}

const products = readdirSync(productsDir)
  .filter((file) => file.endsWith('.json'))
  .sort()
  .map((file) => {
    const data = readJson(productsDir, file);
    return data && { slug: basename(file, '.json'), ...data };
  })
  .filter(Boolean);

const site = Object.assign({}, ...SETTINGS_FILES.map((file) => readJson(settingsDir, file) || {}));

// File rusak menggagalkan build, sehingga situs live tetap memakai versi terakhir yang benar.
if (errors.length > 0) {
  console.error(`Gagal membaca ${errors.length} file:\n- ${errors.join('\n- ')}`);
  process.exit(1);
}

const orderOf = (product) => (Number.isFinite(product.order) ? product.order : Number.MAX_SAFE_INTEGER);
products.sort((a, b) => orderOf(a) - orderOf(b) || String(a.name).localeCompare(String(b.name), 'id'));

mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, 'products.json'), `${JSON.stringify({ products }, null, 2)}\n`);
writeFileSync(join(outputDir, 'site.json'), `${JSON.stringify(site, null, 2)}\n`);
console.log(`${products.length} produk ditulis ke public/data/products.json`);
console.log('Pengaturan situs ditulis ke public/data/site.json');
