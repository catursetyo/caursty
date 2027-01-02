# Pindahkan guestbook caursty dari Supabase ke Convex

**Jangan hapus proyek Supabase.** Push ke `dev` mengirim kode. Data produksi tetap berada di Supabase sampai kamu menyalinnya. Pertahankan deployment Pages lama dan catat konfigurasinya untuk pemulihan. Lakukan uji coba di Development dengan data uji, lalu pakai Production yang masih kosong untuk impor asli.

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

1. Di [Cloudflare Turnstile](https://developers.cloudflare.com/turnstile/get-started/widget-management/dashboard/), pertahankan widget Managed yang lama jika masih berfungsi. Pastikan hostname mencakup `caursty.space` dan `www.caursty.space`. Jika secret lama tidak tersedia, buat widget baru agar situs lama tetap berfungsi.
2. Catat **site key** untuk Pages dan **secret key** untuk Convex. Untuk pengujian gunakan widget terpisah yang mengizinkan hostname preview milikmu.
3. Di [Resend Domains](https://resend.com/domains), tambahkan subdomain pengirim, misalnya `mail.caursty.space`. Salin record DNS yang diberikan Resend ke Cloudflare DNS. Tunggu status **Verified**. Pertahankan record email domain utama. [Panduan verifikasi domain](https://resend.com/docs/dashboard/domains/introduction).
4. Di [Resend API Keys](https://resend.com/api-keys), buat kunci dengan izin **Sending access** untuk domain tersebut. Resend mengirim tautan sekali pakai ke `catursetyo26@gmail.com`. Alamat pemilik ditetapkan di `convex/http.js` dan dicocokkan dengan SQL ekspor. Matikan pelacakan klik untuk email login.

## 3. Pasang variabel backend dan deploy

Di dashboard Convex, pilih deployment → **Settings → Environment Variables**. [Konfigurasi berlaku per deployment](https://docs.convex.dev/production/environment-variables). Atur Development terlebih dahulu, lalu Production.

| Variabel Convex | Nilai untuk Production |
| --- | --- |
| `SITE_ORIGINS` | `https://caursty.space,https://www.caursty.space` tanpa garis miring di akhir |
| `TURNSTILE_SECRET_KEY` | Secret widget produksi |
| `RESEND_API_KEY` | Kunci pengiriman email |
| `EMAIL_FROM` | Misalnya `caursty <login@mail.caursty.space>` setelah domain terverifikasi |

Untuk Development gunakan origin persis dari browser, misalnya `http://localhost:5173` atau URL preview tepercaya. Jangan masukkan origin sembarang atau wildcard karena origin juga menjadi tujuan tautan login.

Untuk menghubungkan kembali like pengunjung anonim lama, isi dua nilai tambahan berikut **hanya pada Convex Production** selama masa transisi.

| Variabel opsional | Nilai |
| --- | --- |
| `LEGACY_SUPABASE_REF` | Bagian 20 karakter sebelum `.supabase.co` pada Project URL lama |
| `LEGACY_SUPABASE_PUBLISHABLE_KEY` | Publishable key lama berawalan `sb_publishable_` dari Supabase → Connect |

Keduanya publik. Jangan pakai service role. Pengunjung yang masih memiliki sesi anonim di browser dan origin yang sama bisa dipulihkan selama Supabase aktif. Browser mengirim refresh token hanya ke Supabase. Convex memeriksa access token lewat Supabase dan hanya menerima pengunjung anonim yang tercatat di snapshot. Pemilik tetap login ulang. Jika sesi lama hilang, jumlah like tetap utuh tetapi pengunjung tidak bisa membatalkan like lama dengan identitas baru.

Uji Development lebih dahulu. Pastikan `.env.local` berisi `VITE_CONVEX_SITE_URL` untuk Development dan `VITE_TURNSTILE_SITE_KEY` untuk widget uji. Jalankan `bun run dev`. Uji pesan, like dan login. Setelah siap, deploy backend dari commit yang ingin dipakai.

```bash
bunx convex deploy
```

Periksa nama proyek sebelum mengonfirmasi. Deployment backend ini terpisah dari build Cloudflare Pages. Biarkan tabel Production kosong sampai langkah 5. Jangan menghubungkan preview publik ke data Production.

## 4. Hentikan sementara penulisan ke Supabase

Pilih waktu sepi. Pastikan proyek Supabase aktif dan buat cadangan. Jika proyek sudah dijeda, pulihkan dahulu. Di SQL Editor proyek lama, cocokkan izin dengan [migrasi terakhir](../supabase/migrations/202611130001_guestbook_public_read.sql). Jika sama, jalankan blok berikut untuk menghentikan penulisan melalui empat fungsi aplikasi. Pembacaan tetap berjalan. Untuk izin yang sudah dikustomisasi, catat dan pulihkan izin aslinya.

```sql
begin;
revoke execute on function public.submit_guestbook_message(text,text) from authenticated;
revoke execute on function public.reply_to_guestbook(uuid,text) from authenticated;
revoke execute on function public.toggle_guestbook_like(uuid) from authenticated;
revoke execute on function public.moderate_guestbook_entry(uuid,text) from authenticated;
commit;
```

Tunggu transaksi lama selesai. Jangan ubah data lewat dashboard selama transfer. Jika batal pindah, gunakan langkah 8.

## 5. Salin dan periksa data asli

1. Buka [supabase/guestbook-export.sql](../supabase/guestbook-export.sql). Jalankan **SELECT pertama saja** di SQL Editor sebagai admin. Salin isi satu sel `snapshot` sebagai objek JSON utuh. Simpan salinan privat di luar repo. Jangan mengirimnya lewat chat atau memasukkannya ke Git.
2. Jalankan **SELECT kedua** dan catat `entries`, `replies`, `likes`, `active`. Jumlah entries mencakup balasan. Jumlah likes mencakup like yang dinonaktifkan.
3. Pastikan `owner_id` cocok dengan UUID akun pemilik di Authentication → Users jika pernah membalas atau memberi like. Bila hasilnya null padahal pemilik sudah terdaftar, periksa alamat dan status verifikasi sebelum impor.
4. Di [Convex Dashboard → Production → Functions](https://docs.convex.dev/dashboard/deployments/functions) pilih **guestbook:importSnapshot → Run Function**. Tempel objek dengan tiga properti `entries`, `likes`, dan `owner_id` sebagai argumen. Jangan membungkusnya lagi dalam properti snapshot. Jalankan sekali.
5. Bandingkan keempat angka hasil impor dengan SQL. Periksa contoh pesan, status publikasi, waktu, balasan, dan tanda like pemilik di **Data**. Jangan lanjut jika berbeda. Fungsi internal menolak tujuan berisi data, ID duplikat, like tanpa pesan, dan relasi balasan yang rusak. Kesalahan membatalkan transaksi. Jika respons hilang, periksa tabel sebelum mencoba lagi.

Metode ini untuk guestbook kecil yang muat dalam satu transaksi. Jika hasil SQL terpotong atau melewati batas argumen Convex, hentikan proses. Jangan memecah snapshot secara manual atau menghapus tabel tujuan. Database sumber masih utuh.

## 6. Hubungkan Cloudflare Pages

Di **Workers & Pages → caursty → Settings** pastikan branch Production adalah `main`, root adalah root repo, perintah build `bun install --frozen-lockfile && bun run build`, dan output `dist`. Pertahankan [fallback SPA](https://developers.cloudflare.com/pages/configuration/serving-pages/) tanpa `404.html` di root.

Atur [Variables and Secrets](https://developers.cloudflare.com/pages/configuration/build-configuration/) secara terpisah untuk Preview dan Production.

| Variabel Pages | Nilai |
| --- | --- |
| `VITE_CONVEX_SITE_URL` | HTTP Actions URL deployment yang sesuai, tanpa `/guestbook` |
| `VITE_TURNSTILE_SITE_KEY` | Site key publik yang sesuai |
| `SKIP_DEPENDENCY_INSTALL` | `1` |
| `BUN_VERSION` | `1.4.5` |
| `VITE_ABACUS_URL` | Opsional, kosongkan untuk perilaku bawaan |

Secret Turnstile, kunci Resend dan deploy key Convex tidak diperlukan di Pages. Jangan memasukkannya ke `VITE_*`. Setelah preview lolos dan data sudah cocok, gabungkan `dev` ke `main`. Periksa commit deployment. Perubahan variabel memerlukan build baru. Sesudah verifikasi, hapus `VITE_SUPABASE_URL` dan `VITE_SUPABASE_PUBLISHABLE_KEY` lama dari Pages. Simpan konfigurasi rollback secara privat.

## 7. Verifikasi

- Buka [guestbook](https://caursty.space/#guestbook) di jendela privat. Pastikan pesan lama, balasan, dan jumlah like sesuai. Di Network, POST ke `.convex.site/guestbook` harus berhasil.
- Uji pengunjung lama dengan browser asli jika opsi pemulihan aktif. Cek tombol Unlike pada pesan yang pernah disukai.
- Di Development uji Turnstile, kirim pesan, cek browser kedua setelah refresh, like dan unlike. Jeda per pesan 60 detik dan per like 750 ms. Pesan langsung publik.
- Di [login owner](https://caursty.space/owner/login), kirim magic link. Masa berlaku 10 menit, jeda permintaan satu menit. Uji reply, delete pada pesan uji dan logout. Pastikan sesi biasa tidak menampilkan kontrol pemilik.
- Setelah masa transisi, hapus kedua `LEGACY_SUPABASE_*` di Convex untuk menghentikan koneksi lama. Pertahankan cadangan privat sampai yakin transfer lengkap.
- Opsional, tinjau [aturan WAF](features/guestbook.md#cloudflare-traffic-protection). Aturan domain caursty tidak mencakup endpoint Convex.

## 8. Jika harus kembali

Jika belum ada penulisan baru di Convex, pulihkan deployment dan variabel Pages lama. Kembalikan izin Supabase yang dicabut pada langkah 4 dengan blok di bawah. Jika sudah ada penulisan di Convex, batasi dulu akses tulis, simpan kedua snapshot dan rekonsiliasi perbedaan sebelum membuka kembali penulisan. Tidak ada sinkronisasi dua arah otomatis.

```sql
begin;
grant execute on function public.submit_guestbook_message(text,text) to authenticated;
grant execute on function public.reply_to_guestbook(uuid,text) to authenticated;
grant execute on function public.toggle_guestbook_like(uuid) to authenticated;
grant execute on function public.moderate_guestbook_entry(uuid,text) to authenticated;
commit;
```
