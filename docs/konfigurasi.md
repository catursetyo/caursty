# Konfigurasi guestbook Convex dan Cloudflare

## 1. Hubungkan repo ke Convex

Dari root repo pada branch `dev`, jalankan perintah berikut satu per satu.

```bash
bun install --frozen-lockfile
bunx convex login
bunx convex dev --once
```

Pilih tim milikmu, buat proyek `caursty` atau pilih proyek yang sudah kamu siapkan, lalu pilih pengembangan di cloud. Pastikan nama proyek benar di [Convex Dashboard](https://dashboard.convex.dev/). CLI menyimpan pengaturan lokal di `.env.local`. Jangan commit file ini.

Di **Settings → URL & Deploy Key** cari **HTTP Actions URL** yang berakhiran `.convex.site`. URL `.convex.cloud` digunakan untuk API yang berbeda. Catat URL Development dan Production secara terpisah. [Dokumentasi HTTP Actions](https://docs.convex.dev/functions/http-actions).

## 2. Siapkan Cloudflare Turnstile dan Resend

1. Di [Cloudflare Turnstile](https://developers.cloudflare.com/turnstile/get-started/widget-management/dashboard/), pertahankan widget Managed yang lama jika masih berfungsi. Pastikan hostname mencakup `caursty.space` dan `www.caursty.space`.
2. Catat **site key** untuk Pages dan **secret key** untuk Convex. Untuk pengujian gunakan widget terpisah yang mengizinkan hostname preview milikmu.
3. Di [Resend Domains](https://resend.com/domains), tambahkan subdomain pengirim, misalnya `mail.caursty.space`. Salin record DNS yang diberikan Resend ke Cloudflare DNS. Tunggu status **Verified**. Pertahankan record email domain utama. [Panduan verifikasi domain](https://resend.com/docs/dashboard/domains/introduction).
4. Di [Resend API Keys](https://resend.com/api-keys), buat kunci dengan izin **Sending access** untuk domain tersebut. Resend mengirim tautan sekali pakai ke `catursetyo26@gmail.com`. Alamat pemilik ditetapkan di `convex/http.js`. Matikan pelacakan klik untuk email login.

## 3. Pasang variabel backend dan deploy

Di dashboard Convex, pilih deployment → **Settings → Environment Variables**. [Konfigurasi berlaku per deployment](https://docs.convex.dev/production/environment-variables). Atur Development terlebih dahulu, lalu Production.

| Variabel Convex | Nilai untuk Production |
| --- | --- |
| `SITE_ORIGINS` | `https://caursty.space,https://www.caursty.space` tanpa garis miring di akhir |
| `TURNSTILE_SECRET_KEY` | Secret widget produksi |
| `RESEND_API_KEY` | Kunci pengiriman email |
| `EMAIL_FROM` | Misalnya `caursty <login@mail.caursty.space>` setelah domain terverifikasi |

Untuk Development gunakan origin persis dari browser, misalnya `http://localhost:5173` atau URL preview tepercaya. Jangan masukkan origin sembarang atau wildcard karena origin juga menjadi tujuan tautan login.

Uji Development lebih dahulu. Isi `VITE_CONVEX_SITE_URL` dan `VITE_TURNSTILE_SITE_KEY` di `.env.local`, lalu jalankan `bun run dev`. Backend Production dideploy terpisah dari frontend. Setelah memeriksa proyek yang dituju, jalankan berikut dari commit yang akan dipakai.

```bash
bunx convex deploy
```

## 4. Hubungkan Cloudflare Pages

Di **Workers & Pages → caursty → Settings** pastikan branch Production adalah `main`, root adalah root repo, perintah build `bun install --frozen-lockfile && bun run build`, dan output `dist`. Pertahankan [fallback SPA](https://developers.cloudflare.com/pages/configuration/serving-pages/) tanpa `404.html` di root.

Atur [Variables and Secrets](https://developers.cloudflare.com/pages/configuration/build-configuration/) secara terpisah untuk Preview dan Production.

| Variabel Pages | Nilai |
| --- | --- |
| `VITE_CONVEX_SITE_URL` | HTTP Actions URL deployment yang sesuai, tanpa `/guestbook` |
| `VITE_TURNSTILE_SITE_KEY` | Site key publik yang sesuai |
| `SKIP_DEPENDENCY_INSTALL` | `1` |
| `BUN_VERSION` | `1.4.5` |
| `VITE_ABACUS_URL` | Opsional, kosongkan untuk perilaku bawaan |

Secret Turnstile dan kunci Resend hanya diperlukan di Convex. Perubahan variabel Pages memerlukan build baru. Jangan hubungkan preview publik ke data Production tanpa alasan.

## 5. Verifikasi

- Buka [guestbook](https://caursty.space/#guestbook) dan pastikan pesan, balasan, dan like tampil.
- Uji Turnstile, pesan, like dan unlike di Development, lalu periksa hasilnya di browser lain.
- Uji [login owner](https://caursty.space/owner/login), balasan, penghapusan pesan uji, dan logout. Link berlaku 10 menit.
- Jeda pengiriman pesan adalah 60 detik dan jeda like adalah 750 ms.
- Simpan backup data Convex secara privat.
