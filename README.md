# kubik-gold-service

## Docker Setup

## Struktur File

| File | Deskripsi |
|------|-----------|
| `Dockerfile` | Production build (multi-stage, user non-root) |
| `Dockerfile.dev` | Identik dengan production, dipakai untuk environment dev |
| `docker-compose.yml` | Production compose, menggunakan `.env` |
| `docker-compose.dev.yml` | Dev compose, menggunakan `.env.dev` |
| `docker-entrypoint.sh` | Fix permission uploads volume, lalu jalankan app sebagai user `nestjs` |

---

## Environment Variables

Buat file `.env.dev` (untuk dev) dan `.env` (untuk production) di root project dengan isi berikut:

```env
DB_HOST=
DB_PORT=5432
DB_USERNAME=
DB_PASSWORD=
DB_NAME=

JWT_SECRET=
JWT_EXPIRES_IN=1h
JWT_SECRET_REFRESH=
JWT_EXPIRES_IN_REFRESH=7d

FRONT_END_URL=http://localhost:5173

MAIL_HOST=
MAIL_PORT=
MAIL_USER=
MAIL_PASS=
MAIL_FROM=

PORT=4000
```

---

## Menjalankan

### Development

```bash
docker compose -f docker-compose.dev.yml up --build
```

### Production

```bash
docker compose up --build
```

---

## Catatan

- `app_uploads` adalah named volume untuk menyimpan file upload agar tidak hilang saat container restart.
- App berjalan sebagai user `nestjs` (non-root) untuk keamanan.
- `NODE_ENV` di-set ke `production` di kedua environment, perbedaan hanya pada database/secret yang dipakai via `.env.dev` vs `.env`.
