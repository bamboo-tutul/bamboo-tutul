// Menggabungkan content/products/*.json (satu file per produk, diedit lewat Pages CMS)
// menjadi public/data/products.json yang dibaca situs.
// Slug produk = nama file tanpa .json. Urutan katalog mengikuti field "order", lalu nama.
// Dijalankan otomatis oleh Cloudflare Pages (build command) dan manual sebelum tes lokal.
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const sourceDir = join(root, 'content', 'products');
const outputFile = join(root, 'public', 'data', 'products.json');

const files = readdirSync(sourceDir).filter((file) => file.endsWith('.json')).sort();
const errors = [];

const products = files.map((file) => {
  try {
    const data = JSON.parse(readFileSync(join(sourceDir, file), 'utf8'));
    return { slug: basename(file, '.json'), ...data };
  } catch (error) {
    errors.push(`${file}: ${error.message}`);
    return null;
  }
}).filter(Boolean);

// File rusak menggagalkan build, sehingga situs live tetap memakai versi terakhir yang benar.
if (errors.length > 0) {
  console.error(`Gagal membaca ${errors.length} file produk:\n- ${errors.join('\n- ')}`);
  process.exit(1);
}

const orderOf = (product) => (Number.isFinite(product.order) ? product.order : Number.MAX_SAFE_INTEGER);
products.sort((a, b) => orderOf(a) - orderOf(b) || String(a.name).localeCompare(String(b.name), 'id'));

mkdirSync(dirname(outputFile), { recursive: true });
writeFileSync(outputFile, `${JSON.stringify({ products }, null, 2)}\n`);
console.log(`${products.length} produk ditulis ke public/data/products.json`);
