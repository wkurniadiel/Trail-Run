# Tahap 3 — Autentikasi dan Profil

## Hasil

- Credentials login melalui Auth.js dengan password Argon2id.
- Google OAuth opsional; aktivasi akun dilakukan setelah account linking provider.
- Registrasi atomik membuat user, profil, preferensi privat-default, dan token verifikasi.
- Token verifikasi/reset acak 256-bit; hanya hash SHA-256 disimpan, single-use, dan memiliki expiry.
- Email verifikasi/reset dikirim melalui Resend tanpa mencatat token ke log.
- Forgot-password selalu memberi respons generik untuk mencegah account enumeration.
- Session JWT memuat UUID dan role; logout/header menggunakan SessionProvider.
- Onboarding minat, edit profil, public profile, privasi, audit log, RBAC hierarchy, dan ownership policy.
- API mutasi akun memeriksa session dan same-origin. Halaman privat/auth diberi `noindex`.

## Endpoint

- `POST /api/v1/auth/register`
- `POST /api/v1/auth/verify-email`
- `POST /api/v1/auth/forgot-password`
- `POST /api/v1/auth/reset-password`
- `GET|POST /api/auth/[...nextauth]`
- `GET|PATCH /api/v1/me/profile`
- `PATCH /api/v1/me/privacy`

## Menjalankan dan menguji

1. Isi `.env`, terutama PostgreSQL, `AUTH_SECRET`, dan URL aplikasi.
2. Isi Resend untuk pengiriman nyata. Pada development lokal, `DEV_AUTO_VERIFY_EMAIL=true` boleh dipakai dan tidak boleh digunakan di production.
3. Setelah PostgreSQL aktif, jalankan `npm.cmd run db:migrate`.
4. Jalankan `npm.cmd run dev`, lalu uji register → login → onboarding → profile/privacy → logout.
5. Jalankan `npm.cmd test` untuk aturan password, normalisasi identity, dan matriks RBAC/ownership.

## Batasan

- Migration `001_auth_profile.sql` sudah diterapkan pada PostgreSQL lokal melalui runner berbasis `pg`.
- Rate limiter saat ini adalah adapter in-memory untuk single-instance development; production memerlukan Redis-compatible distributed store.
- Avatar upload menunggu object-storage/media flow.
- Revocation JWT lintas perangkat setelah reset password memerlukan session version/token denylist pada security hardening.
- Google OAuth membutuhkan redirect URI `/api/auth/callback/google` pada konfigurasi provider.
