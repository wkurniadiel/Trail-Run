# Tahap 2 — Fondasi Proyek

> Catatan: dokumen ini merekam implementasi awal. Runtime Prisma kemudian diganti dengan `pg` dan migration SQL karena Prisma schema engine diblokir Windows Application Control. Lihat README untuk perintah terkini.

## Tujuan

Menyediakan aplikasi Next.js yang dapat dibangun, fondasi visual mobile-first, batas konfigurasi yang tervalidasi, schema Prisma 7, dan skeleton Auth.js tanpa mendahului alur autentikasi Tahap 3.

## File yang dibuat atau diubah

- Tooling: `package.json`, lockfile, `tsconfig.json`, `eslint.config.mjs`, `prettier.config.mjs`, `postcss.config.mjs`, `.gitignore`.
- Konfigurasi aplikasi: `next.config.ts`, `components.json`, `.env.example`, `prisma.config.ts`.
- Data: `prisma/schema.prisma` diselaraskan dengan Prisma 7 dan kontrak Auth.js adapter.
- App Router: root redirect, locale layout/page, not-found, error boundary, dan `/api/health`.
- UI: header desktop, bottom navigation mobile, footer, theme toggle, Button, Card, dan design tokens.
- i18n: config, loader server-only, serta dictionary lengkap untuk landing page dalam `id` dan `en`.
- Infrastructure: Prisma singleton dengan PostgreSQL driver adapter, Zod environment validation, dan Auth.js options skeleton.

## Keputusan konfigurasi

- Prisma 7 menggunakan `prisma.config.ts`; `DATABASE_URL` tidak lagi diletakkan di block datasource schema.
- Prisma Client digenerate ke `generated/prisma`, bukan memakai output implisit dalam `node_modules`.
- Next.js 16 menggunakan `src/proxy.ts` untuk locale redirect, mengikuti pengganti middleware convention.
- Font stack sistem dipakai agar build reproducible tanpa unduhan font eksternal. Brand font dapat di-self-host kemudian.
- Credentials provider, route handler Auth.js, halaman login/register, hashing password, dan callback role sengaja masuk Tahap 3 agar implementasinya utuh dan teruji.
- Statistik pada landing page bersifat presentational placeholder dan belum diklaim sebagai data platform nyata.

## Cara menguji

1. Salin `.env.example` menjadi `.env` dan isi nilai wajib.
2. Jalankan quality checks pada README.
3. Jalankan `npm.cmd run dev`.
4. Periksa `/id`, `/en`, theme toggle, layout pada lebar 320 px dan desktop, keyboard focus, serta `/api/health`.

## Hasil verifikasi tahap ini

- Prisma schema validation: lulus.
- Prisma Client generation: lulus.
- ESLint tanpa warning: lulus.
- TypeScript strict typecheck: lulus.
- Next.js production build: lulus; `/id` dan `/en` diprerender statis.

## Batasan dan pekerjaan lanjutan

- Database migration dan seed belum dijalankan karena instance PostgreSQL/kredensial belum disediakan.
- Auth.js baru berupa konfigurasi server; endpoint dan UI autentikasi masuk Tahap 3.
- Navigasi menuju modul mendatang dapat berakhir di 404 hingga tahap terkait selesai.
- Audit npm pada 27 Juli 2026 melaporkan advisory transitive pada toolchain terbaru (antara lain Next.js, Prisma CLI, ESLint ecosystem). Saran otomatis npm mencakup downgrade/breaking changes yang tidak aman diterapkan tanpa verifikasi upstream; tidak digunakan `--force`. Dependency harus diaudit ulang sebelum deployment.
