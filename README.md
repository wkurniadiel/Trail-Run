# JelajahBareng

JelajahBareng adalah platform komunitas mobile-first berbahasa Indonesia untuk dua segmen utama: **pecinta alam** dan **pelari/komunitas running**. Pengguna dapat berbagi pengetahuan, menemukan rute, membangun komunitas lokal, dan merencanakan kegiatan bersama.

## Ruang lingkup produk

Fondasi domain pada Prisma mencakup:

- Forum, thread diskusi, komentar bertingkat, dan laporan perjalanan.
- Reaksi, bookmark, tag, reputasi yang dapat dihitung, dan pelaporan konten.
- Rute pendakian atau lari dengan jarak, elevasi, koordinat, dan referensi GPX.
- Komunitas lokal, keanggotaan, kegiatan bersama, kapasitas, RSVP, dan waitlist.
- Foto/video melalui abstraction layer object storage yang siap dihubungkan ke S3 atau Cloudinary.
- Notifikasi dan pesan pribadi.
- RBAC `GUEST`, `MEMBER`, `COMMUNITY_ADMIN`, `MODERATOR`, dan `SUPER_ADMIN`.
  Nilai legacy `CONTRIBUTOR` dan `ADMIN` tetap didukung agar data existing tidak rusak.
- Kategori Pecinta Alam, Running, dan Regional beserta forum awal dikelola melalui
  `/id/admin/forums` oleh Super Admin.

Antarmuka beranda, autentikasi, onboarding, profil, privasi, navigasi responsif, tema, i18n ID/EN, serta hero WebGL 360° sudah tersedia. CRUD domain komunitas disiapkan dalam schema dan akan dihubungkan ke halaman serta Route Handlers secara bertahap.

## Stack

- Next.js 16 App Router, React 19, dan TypeScript strict.
- Tailwind CSS 4 dan struktur komponen shadcn/ui.
- React Hook Form, Zod, dan Lucide Icons.
- PostgreSQL 17 dan Prisma ORM 7 dengan adapter PostgreSQL resmi.
- Auth.js/NextAuth, Credentials + Google OAuth, dan Argon2id.
- Three.js/WebGL untuk panorama 360°.
- ESLint, Prettier, dan Vitest.

TanStack Query belum ditambahkan karena alur saat ini dapat menggunakan React Server Components dan Route Handlers tanpa cache client tambahan. Redis juga tetap opsional.

## Menjalankan secara lokal

Prasyarat: Node.js 20.19+, npm, dan Docker Desktop atau PostgreSQL lokal.

```powershell
Copy-Item .env.example .env
docker compose up -d
npm.cmd install
npm.cmd run db:generate
npm.cmd run db:push
npm.cmd run db:seed
npm.cmd run dev
```

Buka `http://localhost:3000`. Root otomatis diarahkan ke `/id`; versi English tersedia di `/en`.

Data demo development: `demo@jelajahbareng.local` / `JelajahBareng2026!`. Jangan gunakan kredensial ini di production.

## Perintah database

```powershell
npm.cmd run db:generate
npm.cmd run db:push
npm.cmd run db:migrate
npm.cmd run db:seed
npm.cmd run db:studio
```

## Environment dan quality checks

Gunakan `.env.example` sebagai template. Jangan commit `.env`, secret autentikasi, atau kredensial storage.

```powershell
npm.cmd run format:check
npm.cmd run lint
npm.cmd run typecheck
npm.cmd run test
npm.cmd run build
```

## Struktur penting

```text
prisma/schema.prisma             model data produk
prisma/seed.ts                   seed development idempotent
src/app/                         App Router, halaman, dan Route Handlers
src/features/                    validasi dan use-case per fitur
src/infrastructure/db/           PostgreSQL dan Prisma
src/infrastructure/storage/      kontrak upload S3/Cloudinary
src/components/                  UI dan layout responsif
docker-compose.yml               PostgreSQL development
```

## Catatan keselamatan

Informasi jalur, cuaca, izin, harga, dan kondisi lapangan dapat berubah. Pengguna harus memverifikasi informasi ke pengelola atau sumber resmi sebelum melakukan kegiatan.
