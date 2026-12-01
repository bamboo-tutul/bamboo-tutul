# Bamboo Tutul

Situs katalog kerajinan bambu Bamboo Tutul: HTML, CSS, dan JavaScript biasa tanpa database. Setiap produk disimpan sebagai satu file JSON, pengaturan situs di satu file JSON lain, dan semuanya dikelola lewat admin Pages CMS.

## Struktur folder

```
.
├── .pages.yml                 # konfigurasi admin Pages CMS
├── README.md
├── content/products/          # satu file JSON per produk (nama file = slug)
├── scripts/build-data.mjs     # menggabungkan content/products menjadi public/data/products.json
└── public/                    # folder situs yang di-deploy
    ├── index.html             # beranda
    ├── katalog.html
    ├── detail-produk.html     # ?produk=<slug>
    ├── contact.html
    ├── dokumenter.html
    ├── data/
    │   ├── products.json      # DIBUAT OTOMATIS oleh scripts/build-data.mjs (tidak di-commit)
    │   └── site.json          # nama toko, WhatsApp, Instagram, alamat, peta, slide hero
    └── assets/
        ├── css/style.css
        ├── img/
        │   ├── products/      # foto produk
        │   ├── hero/          # gambar hero beranda
        │   └── placeholder.svg
        ├── js/
        │   ├── store-data.js  # memuat dan memvalidasi data JSON
        │   ├── site-config.js # mengisi nama toko, tautan, alamat, peta
        │   ├── cart.js        # keranjang dan checkout WhatsApp
        │   └── pages/         # script khusus halaman (beranda, katalog, detail)
        └── vendor/bootstrap/  # Bootstrap 5 (jangan diubah)
```

## Menjalankan di komputer sendiri

1. Gabungkan data produk (ulangi setiap kali isi `content/products` berubah, misalnya setelah `git pull`):

   ```
   node scripts/build-data.mjs
   ```

2. Jalankan server lokal. Data dimuat dengan `fetch`, jadi halaman tidak bisa dibuka langsung dari file (`file://`). Pakai Live Server di VS Code (buka `public/index.html` lalu klik **Go Live**), atau dari folder `public`:

   ```
   python -m http.server 8000
   ```

   lalu buka http://localhost:8000.

## Deploy (Cloudflare Pages)

- Production branch: `main`
- Framework preset: None
- Build command: `node scripts/build-data.mjs`
- Build output directory: `public`

Setiap push ke `main`, termasuk simpanan dari admin, otomatis diterbitkan ulang dalam sekitar satu menit. Jika ada file produk yang rusak, build gagal dan situs live tetap memakai versi terakhir yang benar; pesan error-nya terlihat di log deploy Cloudflare.

## Admin (Pages CMS)

Login di https://app.pagescms.org dengan akun GitHub yang punya akses tulis ke repo ini, atau lewat undangan email dari menu **Collaborators**. Menu **Produk** menampilkan tabel semua produk (bisa dicari dan diurutkan); setiap produk ditambah, diedit, dan dihapus satu per satu sebagai file di `content/products/`. Menu **Pengaturan situs** mengubah `public/data/site.json`.

### Aturan data produk

- Urutan tampil mengikuti field **Urutan tampil** (`order`, angka kecil lebih dulu); produk tanpa urutan tampil paling akhir. Nomor 01, 02, ... di katalog dibuat otomatis.
- Slug (alamat halaman, `detail-produk.html?produk=<slug>`) = nama file produk, dibuat dari nama produk saat pertama kali disimpan. Slug tidak ikut berubah saat nama produk diedit, sehingga tautan lama dan isi keranjang pembeli tetap aman.
- Produk tanpa varian wajib punya `price`. Produk dengan varian (`options`) memakai harga dari setiap pilihan; kartu katalog menampilkan harga termurah ("Mulai Rp ...").
- `priceEstimated: true` menandai harga sebagai estimasi di katalog, halaman detail, keranjang, dan pesan WhatsApp.
- Produk yang datanya rusak (tanpa nama, tanpa harga, slug ganda) dilewati, dan alasannya muncul di console browser. Produk lain tetap tampil.
- Jika produk dihapus atau nama pilihan variannya diubah, item itu otomatis dibuang dari keranjang pembeli, dan pembeli diberi tahu.

### Nama toko

`brandName` di `site.json` mengganti nama di logo teks, hero, footer, copyright, judul tab browser, dan pesan checkout WhatsApp. Pesan pembuka WhatsApp (`whatsappMessages`) berisi nama toko juga, jadi ubah manual bila nama diganti.

### Foto

- Foto produk di `public/assets/img/products/`, gambar hero di `public/assets/img/hero/`.
- Gunakan JPG, PNG, atau WebP (bukan SVG), lebar sekitar 1200px untuk produk dan 1920px untuk hero, ukuran di bawah 300 KB.
- Foto produk sebaiknya potret atau persegi; gambar hero sebaiknya lebar (landscape). Foto dipotong otomatis agar pas dengan bingkainya.
- Jika foto hilang atau gagal dimuat, situs menampilkan `assets/img/placeholder.svg`.
