# Mengelola produk, gambar, dan pengaturan situs

Semua isi situs yang bisa berubah disimpan di dua file:

- `data/products.json`: daftar produk (nama, slug, kategori, harga, material, deskripsi, foto, tampil di beranda atau tidak, dan pilihan varian). Katalog, etalase beranda, halaman detail, dan keranjang membaca file ini.
- `data/site.json`: nomor WhatsApp dan pesan pembukanya, Instagram, alamat, jam buka, tautan peta, dan slide hero beranda.

Cara termudah mengubahnya adalah lewat admin Pages CMS (konfigurasinya di `.pages.yml`, di root repo). Setiap simpanan di admin menjadi commit ke GitHub, lalu situs terbit ulang otomatis.

## Aturan data produk

- Urutan produk di daftar = urutan tampil di katalog. Nomor 01, 02, ... dibuat otomatis.
- `slug` hanya huruf kecil, angka, dan tanda hubung. Jangan diubah setelah produk tayang, karena tautan lama dan isi keranjang pembeli memakai slug.
- Produk tanpa varian wajib punya `price`. Produk dengan varian (`options`) memakai harga dari setiap pilihan; kartu katalog menampilkan harga termurah ("Mulai Rp ...").
- `priceEstimated: true` menandai harga sebagai estimasi di katalog, halaman detail, keranjang, dan pesan WhatsApp.
- Produk yang datanya rusak (tanpa nama, tanpa harga, slug ganda) dilewati, dan alasannya muncul di console browser. Produk lain tetap tampil.
- Jika produk dihapus atau nama pilihan variannya diubah, item itu otomatis dibuang dari keranjang pembeli, dan pembeli diberi tahu.

## Foto

- Foto produk disimpan di `assets/img/products/`, gambar hero di `assets/img/hero/`.
- Gunakan JPG, PNG, atau WebP (bukan SVG), lebar sekitar 1200px untuk produk dan 1920px untuk hero, ukuran di bawah 300 KB.
- Foto produk sebaiknya potret atau persegi; gambar hero sebaiknya lebar (landscape). Foto dipotong otomatis agar pas dengan bingkainya.
- Jika foto hilang atau gagal dimuat, situs menampilkan `assets/img/placeholder.svg`.

## Menjalankan di komputer sendiri

Data dimuat dengan `fetch`, jadi halaman tidak bisa dibuka langsung dari file (`file://`). Jalankan lewat server lokal, misalnya Live Server di VS Code, atau dari folder `Prokon`:

```
python -m http.server 8000
```

lalu buka http://localhost:8000.
