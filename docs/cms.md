# CMS Public API Documentation

**Base URL:** `/api/cms`

API publik untuk frontend/CMS: list event, daftar event, dan list peserta per event. **Tidak memerlukan autentikasi** (no JWT).

---

## Get All Events

**GET** `/api/cms/events`

Mengembalikan daftar event dengan filter opsional.

### Query Parameters

| Parameter | Tipe   | Wajib | Nilai                    | Keterangan                                      |
| --------- | ------ | ----- | ------------------------ | ----------------------------------------------- |
| filter    | string | ❌    | `all` \| `ended` \| `akan_mulai` | Default: `all`. `ended` = sudah lewat, `akan_mulai` = belum/sedang berjalan. |

### Response

```json
{
  "message": "OK",
  "code": 200,
  "status": "success",
  "data": {
    "data": [
      {
        "id": "550e8400-e29b-41d4-a716-446655440000",
        "name": "Event Name",
        "date": "2025-12-01",
        "description": "...",
        "image_background": "https://...",
        "brochure": "https://...",
        "created_at": "2025-10-01T00:00:00.000Z",
        "updated_at": "2025-10-01T00:00:00.000Z"
      }
    ]
  }
}
```

---

## Register Event (Public)

**POST** `/api/cms/register-event`

Mendaftarkan peserta ke suatu event category. Registrasi dibuat dengan status **PENDING**; `expired_at` di-set otomatis dari env (`REGISTRATION_EXPIRY_HOURS`).

### Request Body

```json
{
  "event_category_id": "550e8400-e29b-41d4-a716-446655440020",
  "name": "Budi Santoso",
  "phone": "08123456789"
}
```

| Field             | Tipe          | Wajib | Keterangan              |
| ----------------- | ------------- | ----- | ----------------------- |
| event_category_id | string (UUID) | ✅    | ID event category       |
| name              | string        | ✅    | Nama peserta, max 255   |
| phone             | string        | ✅    | No. telepon, max 50     |

### Response (Success)

```json
{
  "message": "Registration submitted successfully",
  "code": 200,
  "status": "success",
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440030",
    "event_category_id": "550e8400-e29b-41d4-a716-446655440020",
    "name": "Budi Santoso",
    "phone": "08123456789",
    "expired_at": "2025-10-15T00:00:00.000Z",
    "time_reregistration": null,
    "status": "PENDING",
    "created_at": "2025-10-14T12:00:00.000Z",
    "updated_at": "2025-10-14T12:00:00.000Z"
  }
}
```

### Error Responses

- **400** – Validasi gagal (event_category_id invalid, name/phone kosong, dll) atau kuota kategori penuh.
- **404** – Event category tidak ditemukan.

---

## Get Participants by Event

**GET** `/api/cms/participant/event/:id`

Mengembalikan peserta per event, dikelompokkan per **event category**. Berguna untuk menampilkan daftar peserta di halaman detail event.

### Path Parameters

| Parameter | Tipe          | Keterangan   |
| --------- | ------------- | ------------ |
| id        | string (UUID) | ID event     |

### Response

```json
{
  "message": "OK",
  "code": 200,
  "status": "success",
  "data": [
    {
      "event_category": {
        "id": "550e8400-e29b-41d4-a716-446655440020",
        "name": "Kategori A"
      },
      "data": [
        {
          "id": "550e8400-e29b-41d4-a716-446655440040",
          "name": "Budi",
          "bird_name": "Kacer",
          "address": "Jakarta",
          "position": "1",
          "event_category": { "id": "...", "name": "Kategori A" },
          "created_at": "2025-10-14T12:00:00.000Z",
          "updated_at": "2025-10-14T12:00:00.000Z"
        }
      ]
    }
  ]
}
```

Setiap item di `data` adalah satu event category dengan `event_category: { id, name }` dan array `data` berisi participant (id, name, bird_name, address, position, created_at, updated_at).
