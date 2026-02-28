# 📁 Category API Documentation

**Base URL:** `/api/category`

Semua endpoint memerlukan **autentikasi JWT** dan permission sesuai tabel di bawah. ID kategori berupa **UUID**.

---

## 📌 Create Category

**POST** `/api/category`

### Request Body

```json
{
  "name": "Perhiasan Emas"
}
```

| Field | Tipe   | Wajib | Keterangan                 |
| ----- | ------ | ----- | -------------------------- |
| name  | string | ✅    | Nama kategori, max 255 karakter |

### Response

```json
{
  "status": 201,
  "message": "Category created successfully",
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440011",
    "name": "Perhiasan Emas",
    "created_at": "2025-09-19T09:00:00.000Z",
    "updated_at": "2025-09-19T09:00:00.000Z"
  }
}
```

---

## 📌 Get All Categories

**GET** `/api/category`

Paginasi dan filter nama.

### Query Parameters

| Parameter | Tipe   | Default | Keterangan                 |
| --------- | ------ | ------- | -------------------------- |
| `page`    | number | 1       | Halaman                    |
| `limit`   | number | 10      | Jumlah per halaman         |
| `keyword` | string | -       | Filter nama (case-insensitive) |

### Example

```
GET /api/category?page=1&limit=10&keyword=Emas
```

### Response

```json
{
  "status": 200,
  "message": "Get all categories success",
  "data": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440010",
      "name": "Emas Murni",
      "created_at": "2025-09-19T08:26:46.000Z",
      "updated_at": "2025-09-19T08:26:46.000Z"
    }
  ],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 1,
    "total_page": 1
  }
}
```

---

## 📌 Get Category By ID

**GET** `/api/category/:id`

### Example

```
GET /api/category/550e8400-e29b-41d4-a716-446655440010
```

### Response

```json
{
  "status": 200,
  "message": "Get category success",
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440010",
    "name": "Emas Murni",
    "created_at": "2025-09-19T08:26:46.000Z",
    "updated_at": "2025-09-19T08:26:46.000Z"
  }
}
```

---

## 📌 Update Category

**PATCH** `/api/category/:id`

### Request Body

```json
{
  "name": "Perhiasan Emas & Perak"
}
```

| Field | Tipe   | Wajib | Keterangan   |
| ----- | ------ | ----- | ------------ |
| name  | string | -     | Nama kategori |

### Response

```json
{
  "status": 200,
  "message": "Category updated successfully",
  "data": { ... }
}
```

---

## 📌 Delete Category

**DELETE** `/api/category/:id`

### Response

```json
{
  "status": 200,
  "message": "Category deleted successfully",
  "data": {
    "message": "Category deleted successfully"
  }
}
```

---

## 🔐 Permissions Required

| Endpoint              | Permission       |
| --------------------- | ---------------- |
| `GET /api/category`   | `category:read`  |
| `GET /api/category/:id` | `category:read` |
| `POST /api/category`  | `category:create`|
| `PATCH /api/category/:id` | `category:update` |
| `DELETE /api/category/:id` | `category:delete` |

---

## ⚠️ Error Responses

### Not Found (404)

```json
{
  "status": 404,
  "message": "Category not found"
}
```

### Conflict (409)

```json
{
  "status": 409,
  "message": "Category with this name already exists"
}
```
