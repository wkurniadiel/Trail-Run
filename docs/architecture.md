# Tahap 1 — Perencanaan dan Arsitektur Sistem

## 1. Tujuan dan asumsi

Tahap ini menetapkan batas modul, model data, kontrak API, autentikasi, keamanan, serta urutan implementasi. Belum ada runtime aplikasi agar keputusan fondasi dapat ditinjau sebelum dependency dan migration dibuat.

Keputusan utama:

- Next.js App Router dengan React Server Components sebagai default; Client Components hanya untuk interaksi, peta, grafik, dan form kompleks.
- Route Handlers menjadi API publik/internal yang stabil. Server Actions dipakai untuk mutasi UI yang sangat lokal, tetapi tetap memanggil service/use-case yang sama.
- PostgreSQL melalui driver `pg`, query parameterized, dan migration SQL transaksional. Koordinat awal disimpan sebagai `numeric`; PostGIS dapat ditambahkan melalui migration berikutnya.
- Auth.js dengan database sessions, credentials, dan Google OAuth. Password di-hash Argon2id.
- UI berbahasa Indonesia secara default dengan English sebagai bahasa kedua menggunakan dictionary bertipe.
- Konten rich text disimpan sebagai HTML tersanitasi. Input mentah tidak pernah dirender.
- Object storage kompatibel S3 menggunakan presigned upload; metadata final baru dibuat setelah MIME, ukuran, dan ownership divalidasi.

## 2. Arsitektur

Alur dependensi satu arah:

```text
app (routes/pages/actions)
  -> features (UI + feature contracts)
    -> application (use-cases, authorization, DTO)
      -> domain (rules, entities, calculations)
        -> infrastructure (pg repositories, Auth.js, S3, email, rate limit)
```

`domain` tidak mengimpor Next.js atau driver database. Akses data berada pada repository infrastructure; transaksi penting dibungkus pada use-case. Data privat dipilih secara eksplisit, bukan mengandalkan penyembunyian di UI.

Deployment awal menggunakan satu aplikasi Next.js stateless, PostgreSQL, object storage S3, Redis-compatible store untuk distributed rate limiting/cache, dan penyedia email transaksional. Background job (email, notifikasi, pemrosesan gambar) memakai outbox/queue ketika skala memerlukannya.

## 3. Struktur folder target

```text
src/
  app/
    [locale]/
      (marketing)/              # landing, artikel publik, direktori publik
      (auth)/                   # login, daftar, forgot-password
      (app)/                    # feed, dashboard, forum, log privat
      admin/                    # area ADMIN/MODERATOR
    api/v1/                     # Route Handlers berversi
    sitemap.ts robots.ts
  components/
    ui/                         # komponen shadcn yang terkontrol
    layout/                     # header, sidebar, bottom navigation
    feedback/                   # skeleton, empty/error state, toast
    maps/ charts/ forms/
  features/
    auth/ users/ forum/ mountains/ routes/ activities/
    health/ nutrition/ recovery/ articles/ events/ notifications/ admin/
  application/
    dto/ ports/ services/ use-cases/
  domain/
    entities/ errors/ policies/ value-objects/
  infrastructure/
    auth/ db/ email/ storage/ rate-limit/ logging/
  lib/                         # env, i18n, metadata, pagination, utils
  messages/id.json
  messages/en.json
  styles/globals.css
migrations/                    # SQL migrations berurutan
scripts/migrate.ts             # migration runner
  seed.ts
tests/
  unit/ integration/ e2e/
docs/
```

## 4. Daftar halaman

| Area      | Rute target                                                               | Akses                            |
| --------- | ------------------------------------------------------------------------- | -------------------------------- |
| Marketing | `/[locale]`, `/articles`, `/articles/[slug]`                              | Publik                           |
| Auth      | `/login`, `/register`, `/forgot-password`, `/verify-email`, `/onboarding` | Guest/session parsial            |
| Beranda   | `/home`, `/search`                                                        | Member (landing tetap publik)    |
| Forum     | `/forum`, `/forum/new`, `/forum/[slug]`, `/forum/[slug]/edit`             | Baca publik; tulis Member        |
| Gunung    | `/mountains`, `/mountains/[slug]`, `/mountains/[slug]/trails/[trailSlug]` | Publik                           |
| Rute      | `/routes`, `/routes/new`, `/routes/[slug]`, `/routes/[slug]/edit`         | Baca publik; tulis Member        |
| Aktivitas | `/activities`, `/activities/new`, `/activities/[id]`                      | Pemilik/publik sesuai visibility |
| Kesehatan | `/metrics`, `/nutrition`, `/recovery`                                     | Pemilik saja                     |
| Kegiatan  | `/events`, `/events/new`, `/events/[slug]`                                | Baca publik; aksi Member         |
| Sosial    | `/users/[username]`, `/bookmarks`, `/notifications`                       | Campuran publik/Member           |
| Akun      | `/settings/profile`, `/settings/privacy`, `/settings/security`            | Pemilik                          |
| Admin     | `/admin` dan subhalaman users/content/reports/audit                       | Moderator/Admin                  |
| Sistem    | `/unauthorized`, `not-found`, `error`                                     | Sesuai konteks                   |

Halaman privat mengirim metadata `robots: noindex, nofollow`. Canonical hanya untuk URL publik yang stabil.

## 5. Komponen utama

- Layout: `SiteHeader`, `DesktopNav`, `AppSidebar`, `MobileBottomNav`, `CreateMenu`, `LocaleSwitcher`, `ThemeToggle`, `Breadcrumbs`.
- Discovery: `GlobalSearch`, `SearchSuggestions`, `FilterSheet`, `SortMenu`, `ContentCard`, `Pagination`, `InfiniteList`.
- Forum: `ThreadCard`, `ThreadEditor`, `ThreadMeta`, `TagList`, `CommentTree`, `CommentComposer`, `ReactionButton`, `ReportDialog`.
- Gunung/rute: `MountainCard`, `RouteCard`, `InteractiveMap`, `ElevationChart`, `WaypointList`, `TrailStatusBadge`, `SafetyNotice`, `ReviewList`.
- Aktivitas/health: `ActivityForm`, `MetricForm`, `RecoveryForm`, `WeeklySummary`, `PaceChart`, `PrivacyBadge`, `MedicalDisclaimer`.
- Event: `EventCard`, `EventRegistration`, `ParticipantList`, `GearChecklist`.
- Admin: `DataTable`, `BulkActionBar`, `ModerationPanel`, `AuditTimeline`, `ConfirmDeleteDialog`.
- Feedback/form: `FormField`, `SubmitButton`, `SkeletonCard`, `EmptyState`, `ErrorState`, `ToastProvider`.

Semua control memiliki label, focus ring, keyboard behavior, contrast WCAG AA, dan target sentuh minimum yang layak pada mobile.

## 6. Entity relationship

Relasi inti:

```text
User 1--1 UserProfile          User 1--N Account/Session
User N--N User (Follow/Block)  User 1--N Notification/Report/AuditLog
Category 1--N Thread           Thread N--N Tag (ThreadTag)
Thread 1--N Comment            Thread N--N User (Like/Bookmark/View)
Comment 1--N Comment           Comment N--N User (CommentLike)
Mountain 1--N MountainTrail    Mountain 1--N MountainReview
MountainTrail 1--N TrailWaypoint
Route 1--N RouteWaypoint       Route 1--N RouteReview
Route N--N User (SavedRoute)   Route 1--N Activity
User 1--N Activity/BodyMetric/NutritionLog/RecoveryCheckIn
Article N--N Tag (ArticleTag)
CommunityEvent N--N User (EventParticipant)
Media -> polymorphic owner via nullable explicit relations where safe
```

Kardinalitas dan constraint diwujudkan bertahap pada file di `migrations/`. Relasi sosial dan reaction menggunakan junction table eksplisit. Soft delete diterapkan pada konten user-facing; junction ephemeral umumnya dihapus secara fisik.

## 7. Strategi autentikasi dan otorisasi

1. Auth.js database session menyimpan token acak dalam cookie `HttpOnly`, `Secure` (production), `SameSite=Lax`, prefix `__Secure-` di production.
2. Credentials: email terverifikasi + password Argon2id; respons login generik mencegah account enumeration. Google OAuth melakukan account linking hanya setelah email provider terverifikasi dan aturan linking terpenuhi.
3. Verifikasi email dan reset password memakai token random 256-bit, disimpan dalam bentuk hash, single-use, dan kedaluwarsa pendek.
4. Middleware hanya untuk redirect cepat; otorisasi sebenarnya selalu di server use-case/Route Handler.
5. RBAC: MEMBER membuat konten; CONTRIBUTOR mengelola kontribusinya dan konten terkurasi tertentu; MODERATOR memoderasi; ADMIN mengelola role dan platform. Pemeriksaan ownership dan visibility berjalan setelah pemeriksaan role.
6. Perubahan role, privacy, moderasi, dan penghapusan dicatat dalam `AuditLog`. Session aktif dicabut setelah reset password atau insiden akun.

## 8. Strategi keamanan dan privasi

- Zod memvalidasi body, params, query, dan environment di boundary server; seluruh SQL memakai placeholder parameter `pg`.
- Rich text melalui allow-list sanitizer di server; CSP dengan nonce, output escaping React, dan larangan `dangerouslySetInnerHTML` di luar renderer tersanitasi.
- Origin/CSRF validation untuk mutasi berbasis cookie; OAuth memakai state/PKCE dari Auth.js.
- Rate limit berlapis per IP dan user: auth/reset/upload/report lebih ketat daripada read API. Respons memakai `Retry-After` tanpa membocorkan keberadaan akun.
- Upload menggunakan allow-list JPEG/PNG/WebP/GPX, magic-byte/MIME check, batas ukuran, nama object acak, bucket privat, dan scanning sebelum publikasi.
- Body metric, nutrition, recovery, dan activity privat dipilih hanya dengan `ownerId = session.user.id`; default `PRIVATE`. Tidak masuk search, notification payload, analytics, atau log.
- Logger terstruktur melakukan redaction terhadap authorization, cookie, token, password, health payload, dan PII. Error publik memakai kode stabil dan request ID.
- Soft delete + retention policy; export dan delete akun memakai job terautentikasi ulang. Backup terenkripsi dan akses produksi least privilege.
- Security headers: CSP, HSTS production, `X-Content-Type-Options`, `Referrer-Policy`, dan frame restriction.
- Disclaimer keselamatan, kesehatan, recovery, dan nutrisi tampil konsisten; platform tidak memberi diagnosis.

## 9. SEO, performa, dan observability

- Server-render halaman publik, metadata dinamis, JSON-LD Article/Event/Place, sitemap tersegmentasi, robots, canonical, OG/Twitter image.
- Gambar responsif, font self-hosted, dynamic import untuk Leaflet/Recharts, pagination cursor untuk feed besar, cache/revalidation hanya untuk data publik.
- Web Vitals, structured logs, error tracking, health/readiness endpoint, dan audit metric tanpa data kesehatan.

## 10. Roadmap implementasi

| Tahap            | Hasil dan exit criteria                                                                                                  |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------ |
| 2. Fondasi       | Next.js strict TS, Tailwind/shadcn, PostgreSQL/Auth.js skeleton, env validation, i18n, theme; lint/typecheck/build lulus |
| 3. Auth/profil   | Register/login/OAuth/reset/verify/onboarding/privacy/RBAC; auth dan authorization tests lulus                            |
| 4. Forum         | CRUD thread/comment, reaction, bookmark, report, sanitizer, moderasi dasar; alur E2E forum lulus                         |
| 5. Gunung        | Direktori/detail/trail/map/waypoint/review/favorite dan safety notice                                                    |
| 6. Rute          | List/map/filter/detail/community route/review/save/GPX validation                                                        |
| 7. Aktivitas     | Activity CRUD, kalkulasi pace/statistik, metric/nutrition/recovery privat, charts dan export                             |
| 8. Artikel/event | Publishing workflow, references/disclaimer, RSVP/waitlist/notification transaksi-safe                                    |
| 9. Admin         | Tables, moderation, reports, soft delete, audit trail, role guard dan statistik                                          |
| 10. QA           | Vitest/Playwright, security/a11y/SEO/performance review, seed, README deployment, production build                       |

Setiap tahap menambah migration terulas, seed idempotent, tests, translation ID/EN, loading/empty/error/success states, dan tidak mengubah kontrak sebelumnya tanpa migration/deprecation note.

## 11. Batasan Tahap 1

- ERD adalah baseline desain; tabel domain ditambahkan melalui migration SQL ketika modulnya diimplementasikan.
- Data cuaca, izin, jalur, keselamatan, dan harga tidak dianggap real-time atau resmi.
- Integrasi PostGIS, background worker, antivirus upload, dan provider production dipersiapkan secara arsitektural tetapi belum diaktifkan.
