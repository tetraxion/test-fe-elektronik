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
| `/produk` | Tabel produk dengan gambar, tombol Tambah produk, Edit, Hapus, dan unduh laporan PDF atau Excel |
| `/produk/{id}` | Detail satu produk |
| `/admin` | Alamat pendek ke halaman produk |
| `/pemantauan` | Keadaan API dan database, jumlah permintaan dan error |
| `/login` | Login admin (opsional) |

Dashboard dan produk bisa dibuka tanpa login, sesuai soal. Akun admin untuk mencoba login ada di
README backend.

Form produk menerima gambar lewat unggahan (JPG, PNG, WebP, maksimal 2 MB) atau link. Dashboard
dan tabel produk memuat ulang datanya sendiri saat produk berubah di jendela lain. Tema terang
dan gelap bisa dipilih di kanan atas, dan tampilan menyesuaikan layar HP.

## Struktur

```
app/(dashboard)/     dashboard, produk, dan pemantauan; tiap halaman punya folder components/
                     dan types.ts sendiri
app/(auth)/login/    halaman login
components/          sidebar, header, pemilih tema, dan komponen shadcn (components/ui)
hooks/               use-api (ambil data), use-live (kabar langsung), use-session (sesi login)
lib/                 pemanggil API, penyimpan sesi, format rupiah
```

## Pemeriksaan

```
make lint
make typecheck
make test
make build
```

`make test` menjalankan 87 kasus uji dengan Vitest, tanpa browser dan tanpa API yang menyala.
Yang diuji adalah logika, bukan tampilan:

| File | Yang diuji |
| --- | --- |
| `lib/format.test.ts` | Format rupiah, angka ringkas, tanggal, ukuran file, lama waktu |
| `lib/api.test.ts` | Amplop `{data}` dan `{error}`, `NETWORK_ERROR`, permintaan yang dibatalkan, header unggahan |
| `lib/session.test.ts` | Simpan dan buang token, kabar ke tab lain, penyimpanan yang diblokir |
| `app/(dashboard)/produk/lib/product-errors.test.ts` | Validasi form produk, link gambar, pesan dari kode error API, pemeriksaan file gambar |

Komponen dan halaman belum punya unit test; tampilannya diperiksa lewat skenario uji di
`backend/DOKUMEN-PROYEK.md` bagian 10.
