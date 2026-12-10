# Admin Toko Elektronik

Halaman admin toko elektronik: dashboard dan pengelolaan produk.
Dibuat dengan Next.js, Tailwind CSS, dan shadcn/ui. Datanya diambil dari API di folder `backend`,
jadi nyalakan backend lebih dulu.

## Menjalankan

Dengan Docker Desktop:

```
make up
```

Web terbuka di <http://localhost:3000>. `make down` menghentikannya.

Tanpa Docker (butuh Node.js dan pnpm): salin `.env.example` menjadi `.env.local`, lalu

```
make serve
```

`NEXT_PUBLIC_API_URL` di `.env.local` adalah alamat API, bawaannya `http://localhost:8080`.

## Halaman

| Alamat | Isi |
| --- | --- |
| `/dashboard` | Jumlah produk, jumlah kategori, total nilai, harga rata-rata, grafik harga per produk dan nilai per kategori |
| `/produk` | Tabel produk dengan gambar, tombol Tambah produk, Edit, dan Hapus |
| `/admin` | Alamat pendek ke halaman produk |
| `/login` | Login admin (opsional) |

Dashboard dan produk bisa dibuka tanpa login, sesuai soal. Akun admin untuk mencoba login ada di
README backend.

## Struktur

```
app/(dashboard)/     dashboard dan produk, tiap halaman dengan komponennya sendiri
app/(auth)/login/    halaman login
components/          sidebar, header, dan komponen shadcn (components/ui)
hooks/, lib/         pemanggil API, sesi login, format rupiah
```
