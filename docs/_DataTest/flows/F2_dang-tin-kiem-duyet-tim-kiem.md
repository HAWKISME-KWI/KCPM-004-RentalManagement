# F2 — Đăng tin–kiểm duyệt–tìm kiếm

> Luồng **2/6** · chủ luồng **Lê Văn Tùng** · **36 endpoint** / 4 route file + 15 endpoint
> `admin` (module `posts`, `content-filter`, `amenities`, `room-types`, `lifestyle-questions`)
> · tổng quan: [`../MAIN_FLOWS.md`](../MAIN_FLOWS.md)
> Log: `docs/Report/_logs/F2_dang-tin-kiem-duyet-tim-kiem_<YYYY-MM-DD>.md`

## 1. Phạm vi

| Route file | Prefix | Endpoint | FR |
| --- | --- | ---: | --- |
| `property.route.ts` | `/api/v1/properties` | 4 | `FR-PROP-01…03` |
| `room.route.ts` | `/api/v1/rooms` | 7 | `FR-ROOM-01…04` |
| `post.route.ts` | `/api/v1/posts` | 8 | `FR-POST-01…07` |
| `favorite.route.ts` | `/api/v1/favorites` | 2 | `FR-FAV-01/02` |
| `admin.route.ts` (module `posts` 3 · `content-filter` 3 · `amenities` 3 · `room-types` 2 · `lifestyle-questions` 4) | `/api/v1/admin/*` | 15 | `FR-ADM-02/05/06` |
| | **Tổng** | **36** | |

## 2. Endpoint (36)

**`/api/v1/properties` — 4** · **`/api/v1/rooms` — 7**
(`router.use(authenticate, authorizeStaff('PROPERTIES_ROOMS'))` ⇒ **ADMIN bị 403**, dùng LANDLORD)

| # | Method | Path | Cổng / lưu ý |
| ---: | --- | --- | --- |
| 1 | POST | `/properties` | `propertySchema` |
| 2 | GET | `/properties/my` | chỉ cơ sở của chính mình |
| 3 | GET | `/properties/:id` | khác chủ ⇒ 403/404 |
| 4 | PUT | `/properties/:id` | `propertyUpdateSchema` |
| 5 | GET | `/rooms/amenities` | danh mục tiện ích |
| 6 | GET | `/rooms/types` | danh mục loại phòng |
| 7 | GET | `/rooms/:id` | |
| 8 | POST | `/rooms` | `roomSchema` — tạo phòng trong cơ sở |
| 9 | PATCH | `/rooms/:id` | `roomUpdateSchema` — đổi `status`/giá |
| 10 | GET | `/rooms/property/:propertyId` | |
| 11 | DELETE | `/rooms/:id` | phòng đang `RENTED`/có hợp đồng ⇒ chặn |

**`/api/v1/posts` — 8** (không có `router.use(authenticate)`; 5 route public)

| # | Method | Path | Cổng / lưu ý |
| ---: | --- | --- | --- |
| 12 | GET | `/posts` | public — chỉ tin `APPROVED` |
| 13 | POST | `/posts/search` | public, `searchPostBodySchema` (tìm theo vị trí) |
| 14 | GET | `/posts/search` | public, `searchPostGetQuerySchema` (query) |
| 15 | GET | `/posts/my-posts` | `authenticate` — tin của chính mình (mọi trạng thái) |
| 16 | GET | `/posts/:id` | `authenticateOptional` — tin chưa duyệt chỉ chủ/admin thấy |
| 17 | POST | `/posts` | `postWriteLimiter` + `authenticate` + `upload.array('images', 10)` + `requireStaffPostPermission` ⇒ `PENDING` |
| 18 | PUT | `/posts/:id` | như trên — sửa tin (quay lại `PENDING`) |
| 19 | DELETE | `/posts/:id` | `authenticate` + `requireStaffPostPermission` |

**`/api/v1/favorites` — 2** (`authenticate`) · **`/api/v1/admin` (phần F2) — 15**
(`router.use(authenticate, authorize('ADMIN'))`)

| # | Method | Path | Cổng / lưu ý |
| ---: | --- | --- | --- |
| 20 | GET | `/favorites` | tin đã lưu của chính mình |
| 21 | POST | `/favorites/:postId` | bật/tắt (toggle) — tin phải `APPROVED` |
| 22 | GET | `/admin/posts/pending` | hàng chờ duyệt |
| 23 | PATCH | `/admin/posts/:id/status` | `APPROVED`/`REJECTED` (+lý do) |
| 24 | DELETE | `/admin/posts/:id` | xoá tin vi phạm |
| 25 | GET | `/admin/content-filter` | danh sách từ khoá lọc |
| 26 | POST | `/admin/content-filter` | thêm từ khoá |
| 27 | DELETE | `/admin/content-filter/:id` | |
| 28 | GET | `/admin/amenities` | |
| 29 | POST | `/admin/amenities` | `validate(amenitySchema)` ⇒ 422 khi thiếu/sai |
| 30 | DELETE | `/admin/amenities/:id` | |
| 31 | GET | `/admin/room-types` | |
| 32 | POST | `/admin/room-types` | `validate(roomTypeSchema)` |
| 33 | GET | `/admin/lifestyle-questions` | câu hỏi lối sống (dùng cho F3 ghép phòng) |
| 34 | POST | `/admin/lifestyle-questions` | `lifestyleQuestionCreateSchema` |
| 35 | PATCH | `/admin/lifestyle-questions/:id` | `lifestyleQuestionUpdateSchema` |
| 36 | DELETE | `/admin/lifestyle-questions/:id` | |

## 3. Chuỗi chạy chính (tự dựng – tự chạy)

| Bước | Gọi | Kỳ vọng |
| ---: | --- | --- |
| 1 | landlord `POST /properties` | 201, có `propertyId` |
| 2 | landlord `POST /rooms` (gắn `propertyId`, `roomType`) | 201, `status = AVAILABLE` |
| 3 | landlord `POST /posts` (multipart: ≥ 1 ảnh, `roomId`, `postType = RENT_OUT`, giá, mô tả) | 201, `status = PENDING` |
| 4 | `GET /posts` và `GET /posts/search?…` (không token) | **không** thấy tin `PENDING` |
| 5 | landlord `GET /posts/my-posts` | thấy tin của mình |
| 6 | admin `GET /admin/posts/pending` → `PATCH /admin/posts/:id/status` `{"status":"APPROVED"}` | 200 |
| 7 | `GET /posts` · `GET /posts/search` · `POST /posts/search` (theo khu vực/giá) | tin xuất hiện, đúng bộ lọc |
| 8 | tenant `POST /favorites/:postId` → `GET /favorites` → `POST /favorites/:postId` (lần 2) | bật → thấy → **tắt** |
| 9 | landlord `POST /posts` lần 2 cho **cùng phòng** khi tin cũ còn hiệu lực | **409** (1 tin đang hiệu lực / phòng) |
| 10 | landlord `POST /posts` với `postType = FIND_ROOMMATE` khi landlord chưa KYC | **403** (KYC gate, `post.service.ts:75`) |
| 11 | admin `POST /admin/content-filter` (từ khoá) → landlord sửa tin chứa từ khoá → `PUT /posts/:id` | tin bị chặn/lọc theo bộ lọc nội dung |
| 12 | admin `POST /admin/posts/:id/status` `{"status":"REJECTED"}` → `GET /posts/:id` (public) | 404/không thấy |
| 13 | admin CRUD `amenities` · `room-types` · `lifestyle-questions` | 201/200/422 đúng validate; xoá thử danh mục đang được dùng ⇒ chặn |
| 14 | admin `DELETE /admin/posts/:id` rồi `GET /posts/:id` | 200 → 404 |
| 15 | landlord `DELETE /rooms/:id` (phòng vừa tạo, chưa có hợp đồng) | 200 |

## 4. Dữ liệu phải có trước

- `landlord.test@rental.local` (chủ `Test Property`, phòng `T-101`, tin `Test Rental Post` **đã APPROVED**)
  · `admin.test@rental.local` · `tenant.test@rental.local` (mật khẩu `TestPassword123!`).
- **KYC `APPROVED`** cho landlord (và tenant nếu test yêu thích/tin `FIND_ROOMMATE`) — tự dựng theo
  [`../MAIN_FLOWS.md`](../MAIN_FLOWS.md) §5.3 (Cloudinary thật; thiếu ⇒ `503` ⇒ `Blocked`).
- ≥ 1 ảnh jpg/png thật cho multipart `images` (tin **bắt buộc** có ảnh).
- Chạy `npm run dev` (đọc `server/.env`).

## 5. Mã lỗi / cổng phải kiểm

| Nhóm | Mã / mã lỗi |
| --- | --- |
| Quyền | `ADMIN` gọi `/properties`, `/rooms` ⇒ **403** (`authorizeStaff` không cho ADMIN); tenant tạo tin ⇒ 403 |
| Validate | thiếu/sai body ⇒ **422** (`errors: [{ field, message }]`); sai `postType`/thiếu ảnh ⇒ 422 |
| Tin | tạo/sửa ⇒ `PENDING`; **1 tin đang hiệu lực / phòng**; tin `PENDING`/`REJECTED` không lộ ở route public |
| Tìm kiếm | `GET /posts/search`, `POST /posts/search` trả theo bộ lọc; query sai ⇒ 422 |
| KYC gate | `FIND_ROOMMATE` khi chưa KYC `APPROVED` ⇒ **403** |
| Yêu thích | `POST /favorites/:postId` với tin không tồn tại/không `APPROVED` ⇒ 404 |
| Danh mục | trùng tên ⇒ 409/422; xoá danh mục đang dùng ⇒ chặn (400/409) |

## 6. Chạy & ghi log

```powershell
cd d:\RENTALMANAGEMENT-KCPM\server
npm run db:test:env -- --db-url "<DB-test-CUA-BAN>"; npm run db:test:init; npm run dev
# HTTP tay theo §3 (Postman folder Property / Room / Post / Favorite / Admin - Post & Category)
# Khung log: docs\Report\_logs\F2_dang-tin-kiem-duyet-tim-kiem.md -> copy ..._<YYYY-MM-DD>.md rồi điền
```

## 7. Checklist độc lập của luồng

- [ ] Có DB test riêng; nếu dùng chung thì chạy **so le** sau F1.
- [ ] Tự dựng KYC `APPROVED` cho landlord bằng API (§5.3 của `MAIN_FLOWS.md`) — không chờ F1.
- [ ] Chạy hết 36 endpoint, ghi kết quả theo từng endpoint vào file log.
- [ ] Kiểm 2 lần: **không có KYC** (403) và **có KYC** (201) cho `FIND_ROOMMATE`.
- [ ] Case không chạy được (thiếu Cloudinary) ⇒ `Blocked` + lý do, không đánh `Passed`.

