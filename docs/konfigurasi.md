# Konfigurasi guestbook caursty

Mulai dari proyek Supabase yang sudah dipakai produksi. Saat pengecekan terakhir, pembacaan publik di [guestbook](https://caursty.space/#guestbook) mengembalikan HTTP 200 dan dua pesan. Simpan konfigurasi yang sudah berfungsi. Pemeriksaan ini tidak menguji pengiriman email, pesan, atau like.

## 1. Pastikan proyek Supabase yang benar

1. Di [Supabase](https://supabase.com/dashboard), pilih proyek yang aktif. Buka **Connect** dan cocokkan Project URL dengan host request `get_guestbook_entries` di DevTools → Network saat membuka guestbook. Jika proyek dijeda, pulihkan proyek lama terlebih dahulu.
2. Ambil **Project URL** dan **Publishable key** dari proyek yang sama. Gunakan [kunci publik](https://supabase.com/docs/guides/api/api-keys) berawalan `sb_publishable_`. Jangan menyalin secret key, service role, atau password database ke frontend.
3. Di **SQL Editor → New query**, jalankan pemeriksaan baca saja berikut.

```sql
select to_regclass('public.guestbook_entries') as entries,
       to_regclass('public.guestbook_likes') as likes;

select column_default from information_schema.columns
where table_schema = 'public' and table_name = 'guestbook_entries'
  and column_name = 'approved';

select p.oid::regprocedure as rpc,
       has_function_privilege('anon', p.oid, 'execute') as anon,
       has_function_privilege('authenticated', p.oid, 'execute') as authenticated
from pg_proc p join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public' and p.proname in (
  'get_guestbook_entries', 'is_guestbook_owner', 'submit_guestbook_message',
  'reply_to_guestbook', 'toggle_guestbook_like', 'moderate_guestbook_entry'
);
```

Targetnya kedua tabel ada, default `approved` bernilai `true`, keenam RPC tersedia untuk `authenticated` dan hanya `get_guestbook_entries()` tersedia untuk `anon` di antara keenam RPC itu. Hak menjalankan fungsi pemilik tetap dibatasi lagi oleh pemeriksaan identitas di dalam fungsi.

## 2. Jalankan hanya migrasi yang belum diterapkan

Periksa riwayat migrasi dan isi fungsi jika statusnya meragukan. Query di atas memeriksa struktur dasar dan izin, bukan seluruh isi fungsi. Bila sudah sesuai dan migrasi lengkap, lanjut ke langkah 3. Untuk database baru, buka tiap file berikut dan jalankan isinya berurutan di SQL Editor. Periksa hasil sebelum melanjutkan.

1. [Tabel dan fungsi](../supabase/migrations/202607120001_guestbook.sql) membuat tabel baru. Jangan jalankan ulang pada tabel yang sudah ada.
2. [Publikasi langsung](../supabase/migrations/202607130001_publish_guestbook_immediately.sql) **juga memublikasikan semua pesan lama yang belum disetujui**. Sebelum menerapkan ke database lama, buat cadangan dan periksa `select id, created_at from public.guestbook_entries where not approved;`. Jika ada hasil, tinjau pesannya dahulu. Tunda migrasi bila ada pesan yang harus tetap privat.
3. [Akses baca publik](../supabase/migrations/202611130001_guestbook_public_read.sql) memberi izin baca lewat RPC tanpa login. Pertahankan RLS dan pembatasan akses tabel. Jalankan ulang pemeriksaan langkah 1.

Jangan hapus pengguna anonim untuk membersihkan daftar Auth. Relasi database memakai `ON DELETE CASCADE` sehingga pesan dan like terkait bisa ikut terhapus.

## 3. Hubungkan Turnstile ke Supabase

1. Di [Cloudflare Turnstile](https://developers.cloudflare.com/turnstile/get-started/widget-management/dashboard/), buka widget yang ada atau pilih **Add widget**. Gunakan mode **Managed**. Pastikan `caursty.space` dan `www.caursty.space` tercakup dalam hostname yang diizinkan.
2. Salin **site key** untuk Pages. Simpan **secret key** hanya di Supabase → Authentication → Bot and Abuse Protection → [Enable CAPTCHA protection](https://supabase.com/docs/guides/auth/auth-captcha). Pilih Cloudflare Turnstile, masukkan secret dari widget yang sama, lalu simpan. Jika widget lama sudah bekerja, pertahankan pasangan kuncinya.
3. Di Authentication → Sign In / Providers, aktifkan **Email** dan [anonymous sign-ins](https://supabase.com/docs/guides/auth/auth-anonymous). Pastikan pendaftaran pengguna baru diizinkan agar sesi anonim bisa dibuat. Aktifkan konfirmasi email untuk akun email. Periksa [Rate Limits](https://supabase.com/docs/guides/auth/rate-limits) untuk sign-in anonim dan email. Pertahankan batas bawaan selama belum ada data yang menunjukkan perlunya penyesuaian.
4. Untuk tes lokal atau preview gunakan proyek dan widget pengujian terpisah. Jika hanya memeriksa UI lokal, biarkan semua nilai di `.env.local` kosong dan jalankan `bun run dev`.

## 4. Siapkan login pemilik

1. Di Authentication → Users, periksa akun email terkonfirmasi `catursetyo26@gmail.com` sesuai fungsi `is_guestbook_owner()`. Bila belum ada, periksa pengaturan SMTP pada poin 3 dahulu, lalu undang pemilik lewat **Add user → Send invitation** dan selesaikan verifikasi. Login aplikasi tidak membuat akun pemilik baru.
2. Di Authentication → [URL Configuration](https://supabase.com/docs/guides/auth/redirect-urls), set Site URL ke `https://caursty.space`. Tambahkan kedua URL berikut ke Redirect URLs dan simpan.

   - `https://caursty.space/owner/login`
   - `https://www.caursty.space/owner/login`

3. Periksa template Magic Link agar memakai tautan konfirmasi. Pengirim bawaan Supabase membatasi penerima ke anggota tim proyek. Jika email pemilik bukan anggota atau untuk pengiriman produksi yang andal, konfigurasikan [custom SMTP](https://supabase.com/docs/guides/auth/auth-smtp) di Supabase, lalu uji pengiriman.

## 5. Konfigurasi Cloudflare Pages

Di **Workers & Pages → proyek caursty → Settings**, periksa [Build configuration](https://developers.cloudflare.com/pages/configuration/build-configuration/). Branch produksi adalah `main`, direktori root adalah root repositori, perintah build `bun install --frozen-lockfile && bun run build`, dan direktori output `dist`. Pastikan kedua domain aktif di **Custom domains**.

Di **Settings → Variables and Secrets → Production**, cocokkan nilai berikut.

| Variabel | Isi |
| --- | --- |
| `SKIP_DEPENDENCY_INSTALL` | `1` |
| `BUN_VERSION` | `1.4.5` sesuai versi di repositori dan [pengaturan Bun Pages](https://developers.cloudflare.com/pages/configuration/build-image/) |
| `VITE_SUPABASE_URL` | Project URL dari Connect, tanpa akhiran /rest/v1 |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Publishable key Supabase |
| `VITE_TURNSTILE_SITE_KEY` | Site key publik widget |
| `VITE_ABACUS_URL` | Opsional, biarkan kosong untuk penghitung bawaan |

Pisahkan variabel **Preview** dari **Production**. Setelah perubahan variabel, lakukan build baru dari commit yang sesuai. Retry deployment lama hanya membangun ulang kode lama. Untuk menerbitkan kode dari `dev`, uji preview lalu gabungkan perubahan ke `main`. Jangan tambahkan `404.html` di root karena akan menonaktifkan [fallback SPA Pages](https://developers.cloudflare.com/pages/configuration/serving-pages/).

Untuk filter crawler opsional, ikuti [aturan WAF](features/guestbook.md#cloudflare-traffic-protection). Pantau Security Events sebelum memblokir. Aturan domain portfolio tidak melindungi endpoint Supabase secara langsung.

## 6. Verifikasi setelah deploy

1. Buka jendela privat → [Guestbook](https://caursty.space/#guestbook). Di Network pastikan RPC baca menghasilkan 200 dan belum ada request signup. Jika DNS gagal, periksa status proyek dan URL build. Jika muncul 401, cocokkan pasangan URL dan kunci. Jika muncul 403 atau 404 pada RPC, periksa fungsi dan izin.
2. Gunakan preview pengujian untuk mencoba menulis. Pesan langsung tampil publik. Verifikasi Turnstile, kirim satu pesan, buka browser kedua dan cek pesan yang sama. Coba like dari sesi baru, lalu unlike setelah satu detik. Batas SQL adalah satu pesan per pengguna per 60 detik dan jeda 750 ms per like yang sama.
3. Buka [login pemilik](https://caursty.space/owner/login), kirim magic link, buka email dan ikuti tautannya. Periksa reply, delete pada pesan uji, lalu logout. Pastikan pengunjung biasa tidak melihat tombol pemilik.
4. Buka langsung dan refresh `/projects`, `/blog`, `/contact` dan `/owner/login`. Pastikan halaman sesuai, canonical untuk halaman publik benar, dan login bertanda noindex. Cek status workflow CI pada commit yang di-push.
