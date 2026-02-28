# 📅 Event API Documentation

**Base URL:** `/api/event`

CRUD event. Semua endpoint memerlukan **autentikasi JWT** dan permission `event:*`. ID berupa **integer**.

---

## 📌 Create Event

**POST** `/api/event`

### Request Body

```json
{
  "name": "Lomba Gantangan 2025",
  "date": "2025-10-15",
  "address": "Jl. Contoh No. 1, Kota Bandung",
  "address_url": "https://maps.google.com/...",
  "image_background": "https://example.com/bg.jpg",
  "description": "Deskripsi acara lomba gantangan.",
  "brochure": "https://example.com/brosur.pdf"
}
```

| Field            | Tipe   | Wajib | Keterangan              |
| ---------------- | ------ | ----- | ----------------------- |
| name             | string | ✅    | Nama event, max 255     |
| date             | string | ✅    | Tanggal (YYYY-MM-DD)    |
| address          | string | ✅    | Alamat, max 500         |
| address_url      | string | -     | URL map, max 500        |
| image_background | string | -     | URL gambar, max 500     |
| description      | string | -     | Deskripsi (text)        |
| brochure         | string | -     | URL brosur, max 500     |

### Response

```json
{
  "status": 201,
  "message": "Event created successfully",
  "data": {
    "id": 1,
    "name": "Lomba Gantangan 2025",
    "date": "2025-10-15",
    "address": "Jl. Contoh No. 1, Kota Bandung",
    "address_url": "https://maps.google.com/...",
    "image_background": "https://example.com/bg.jpg",
    "description": "Deskripsi acara...",
    "brochure": "https://example.com/brosur.pdf",
    "created_at": "2025-09-19T10:00:00.000Z",
    "updated_at": "2025-09-19T10:00:00.000Z"
  }
}
```

---

## 📌 Get All Events

**GET** `/api/event`

### Query Parameters

| Parameter | Tipe   | Default | Keterangan        |
| --------- | ------ | ------- | ----------------- |
| `page`    | number | 1       | Halaman           |
| `limit`   | number | 10      | Jumlah per halaman |
| `keyword` | string | -       | Filter nama       |

### Example

```
GET /api/event?page=1&limit=10&keyword=Gantangan
```

### Response

```json
{
  "status": 200,
  "message": "Get all events success",
  "data": [ ... ],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 1,
    "total_page": 1
  }
}
```

---

## 📌 Get Event By ID

**GET** `/api/event/:id`

### Response

```json
{
  "status": 200,
  "message": "Get event success",
  "data": {
    "id": 1,
    "name": "Lomba Gantangan 2025",
    "date": "2025-10-15",
    "address": "...",
    "address_url": "...",
    "image_background": "...",
    "description": "...",
    "brochure": "...",
    "created_at": "...",
    "updated_at": "..."
  }
}
```

---

## 📌 Update Event

**PATCH** `/api/event/:id`

Semua field opsional.

### Request Body

```json
{
  "name": "Lomba Gantangan 2025 (Updated)",
  "date": "2025-10-20",
  "address": "Alamat baru",
  "description": "Deskripsi baru"
}
```

### Response

```json
{
  "status": 200,
  "message": "Event updated successfully",
  "data": { ... }
}
```

---

## 📌 Delete Event

**DELETE** `/api/event/:id`

### Response

```json
{
  "status": 200,
  "message": "Event deleted successfully",
  "data": {
    "message": "Event deleted successfully"
  }
}
```

---

## 🔐 Permissions

| Endpoint          | Permission    |
| ----------------- | ------------- |
| `GET /api/event`  | `event:read`  |
| `GET /api/event/:id` | `event:read` |
| `POST /api/event` | `event:create` |
| `PATCH /api/event/:id` | `event:update` |
| `DELETE /api/event/:id` | `event:delete` |

---

## ⚠️ Error Responses

### Not Found (404)

```json
{
  "status": 404,
  "message": "Event not found"
}
```
