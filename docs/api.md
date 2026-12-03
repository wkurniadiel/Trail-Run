# Kontrak API v1

Base path: `/api/v1`. JSON menggunakan camelCase, timestamp ISO-8601 UTC, UUID untuk identifier, dan cursor pagination untuk feed/list besar.

## Bentuk respons

```json
{
  "data": {},
  "meta": { "requestId": "uuid", "nextCursor": null }
}
```

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Input tidak valid.",
    "fieldErrors": { "title": ["Judul wajib diisi."] },
    "requestId": "uuid"
  }
}
```

Kode utama: `VALIDATION_ERROR` (400), `UNAUTHENTICATED` (401), `FORBIDDEN` (403), `NOT_FOUND` (404), `CONFLICT` (409), `RATE_LIMITED` (429), `INTERNAL_ERROR` (500). Error produksi tidak memuat stack atau detail database.

## Endpoint

| Modul         | Method dan path                                                                                                | Otorisasi / catatan                                                 |
| ------------- | -------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| Auth          | `POST /auth/register`, `/auth/forgot-password`, `/auth/reset-password`, `/auth/verify-email/resend`            | Rate limit ketat; Auth.js menangani signin/signout/callback/session |
| Users         | `GET /users/:username`, `POST/DELETE /users/:id/follow`, `POST/DELETE /users/:id/block`                        | Profil publik; mutasi Member + ownership rules                      |
| Profile       | `GET/PATCH /me/profile`, `PATCH /me/preferences`, `PATCH /me/privacy`, `GET /me/export`, `DELETE /me`          | Pemilik; re-auth untuk aksi sensitif                                |
| Threads       | `GET/POST /threads`, `GET/PATCH/DELETE /threads/:id`                                                           | Filter category/tag/time/sort; edit owner atau moderator            |
| Comments      | `GET/POST /threads/:id/comments`, `PATCH/DELETE /comments/:id`                                                 | Maksimum nested depth 2 divalidasi server                           |
| Reactions     | `PUT/DELETE /threads/:id/like`, `PUT/DELETE /comments/:id/like`                                                | Idempotent, unique composite                                        |
| Bookmarks     | `GET /me/bookmarks`, `PUT/DELETE /threads/:id/bookmark`                                                        | Privat                                                              |
| Mountains     | `GET /mountains`, `GET /mountains/:slug`, `POST/PATCH /mountains/:id`                                          | Tulis Contributor+; status publikasi/moderasi                       |
| Trails        | `GET /mountains/:id/trails`, `GET /trails/:slug`, `POST/PATCH /mountains/:id/trails`                           | Contributor+; waypoint transactional                                |
| Routes        | `GET/POST /routes`, `GET/PATCH/DELETE /routes/:id`, `PUT/DELETE /routes/:id/save`                              | Komunitas dapat membuat; owner/moderator edit                       |
| Reviews       | `GET/POST /mountains/:id/reviews`, `GET/POST /routes/:id/reviews`, `PATCH/DELETE /reviews/:id`                 | Satu review per user per entity                                     |
| Activities    | `GET/POST /activities`, `GET/PATCH/DELETE /activities/:id`, `GET /activities/summary`                          | Privat default; public read hanya bila opted-in                     |
| Metrics       | `GET/POST /body-metrics`, `PATCH/DELETE /body-metrics/:id`, `GET /body-metrics/export`                         | Selalu owner-only                                                   |
| Nutrition     | `GET/POST /nutrition-logs`, `PATCH/DELETE /nutrition-logs/:id`                                                 | Selalu owner-only                                                   |
| Recovery      | `GET/POST /recovery-check-ins`, `GET/DELETE /recovery-check-ins/:id`                                           | Selalu owner-only; hasil non-diagnostik                             |
| Articles      | `GET /articles`, `GET /articles/:slug`, `POST/PATCH/DELETE /articles/:id`                                      | Publik hanya PUBLISHED; Contributor+ menulis                        |
| Events        | `GET/POST /events`, `GET/PATCH/DELETE /events/:id`, `POST /events/:id/register`, `DELETE /events/:id/register` | RSVP/waitlist dalam transaksi dan capacity lock                     |
| Notifications | `GET /notifications`, `PATCH /notifications/:id/read`, `POST /notifications/read-all`                          | Pemilik saja                                                        |
| Reports       | `POST /reports`, `GET/PATCH /admin/reports/:id`                                                                | Pelapor Member; review Moderator+                                   |
| Media         | `POST /media/upload-intent`, `POST /media/complete`, `DELETE /media/:id`                                       | Presigned upload + validation/ownership                             |
| Admin         | `GET/PATCH /admin/users`, `/admin/content`, `/admin/audit-logs`, `/admin/stats`                                | Moderator sesuai scope; role management Admin                       |

## Query conventions

- Cursor: `?limit=20&cursor=<opaque>`, batas `limit` 1–50.
- Admin table boleh memakai `?page=1&pageSize=25` untuk navigasi deterministik.
- Filter merupakan allow-list per resource, contoh `category`, `tag`, `difficulty`, `visibility`, `from`, `to`.
- Sort merupakan enum, bukan nama kolom bebas: `newest`, `popular`, `mostReplied`, `unanswered`.
- Search dinormalisasi dan dibatasi panjangnya; highlight dibentuk dari plain text yang sudah di-escape.
- Mutasi create menerima `Idempotency-Key` untuk event registration dan operasi yang rentan retry.

## Server actions

Server Actions hanya menjadi adapter tervalidasi untuk form internal seperti create thread, save route, log activity, dan RSVP. Action memanggil use-case yang sama dengan API, memeriksa session/role/ownership, lalu melakukan `revalidatePath`/`revalidateTag`. Tidak ada business rule yang hanya hidup di action.

## Transaksi penting

- Register user + profile + preference + verification token.
- Event RSVP/waitlist dengan pemeriksaan kapasitas atomik.
- Thread/comment creation + mention notification/outbox.
- Moderation status + soft delete + audit log.
- Role/privacy changes + audit log.
- Route/trail + waypoint batch replacement.

## Rate limit awal

Nilai final dikonfigurasi environment dan dapat disesuaikan dari telemetry:

- Login/register/reset: 5 percobaan/15 menit per IP dan identity hash.
- Upload/report: 10/menit per user.
- Mutasi konten: 30/menit per user.
- Search/read API: 120/menit per IP/user.

Rate limiting terdistribusi menggunakan Redis-compatible store; fallback development in-memory tidak digunakan di production.
