# F2 — Đăng tin–kiểm duyệt–tìm kiếm — log chạy lại

> ⚠️ **KHUNG CHỜ ĐIỀN — chưa có kết quả chạy.** Chỉ chủ luồng điền sau khi chạy thật trên DB test, và
> thêm `_<YYYY-MM-DD>` vào cuối tên file (vd `F2_dang-tin-kiem-duyet-tim-kiem_2027-01-06.md`).
> Không điền số ước lượng, không đánh `Passed` khi chưa chạy (R4 — `Sprint_4_Plan.md` §9).

| Hạng mục | Giá trị |
| --- | --- |
| Chủ luồng | Lê Văn Tùng |
| Ngày chạy | _(điền)_ |
| Commit đang test | _(điền `git log --oneline -1`)_ |
| DB | DB test riêng (`npm --prefix server run db:test:init`) |
| Môi trường | `npm run dev` — cần **Cloudinary** cho ảnh tin đăng |
| Task liên quan | không có task riêng; đối chiếu qua `K0H2-34` (rà `_DataTest` ↔ Excel ↔ plan) |

## 1. Phạm vi luồng — 36 endpoint / 5 nhóm

| Nhóm | Prefix | Endpoint |
| --- | --- | ---: |
| Cơ sở (property) | `/api/v1/properties` | 4 |
| Phòng | `/api/v1/rooms` | 7 |
| Tin đăng | `/api/v1/posts` | 8 |
| Yêu thích | `/api/v1/favorites` | 2 |
| Quản trị (posts · content-filter · amenities · room-types · lifestyle-questions) | `/api/v1/admin/*` | 15 |
| **Tổng** | | **36** |

Đặc tả: `docs/_DataTest/flows/F2_dang-tin-kiem-duyet-tim-kiem.md`.

## 2. Lệnh đã chạy

```powershell
cd d:\RENTALMANAGEMENT-KCPM\server
npm run db:test:env -- --db-url "<DB-test-CUA-BAN>"; npm run db:test:init; npm run dev
# chuỗi HTTP theo §3 của file luồng (property -> room -> post -> admin duyệt -> search -> favorite)
```

## 3. Kết quả theo endpoint

| Endpoint | Passed | Failed | Blocked | Not Run | Ghi chú |
| --- | :---: | :---: | :---: | :---: | --- |
| `POST /properties` | _(điền)_ | | | | |
| `POST /rooms` | | | | | |
| `POST /posts` | | | | | cần ảnh + `PROPERTIES_ROOMS` |
| `GET /posts` (public) | | | | | |
| `GET`/`POST /posts/search` | | | | | |
| `PATCH /admin/posts/:id/status` | | | | | |
| `POST /favorites/:postId` | | | | | |
| _(… điền đủ 36 endpoint)_ | | | | | |

## 4. Case lệch / rào cản

_(điền endpoint + `actualResult` + nguyên nhân + mã `BL-*`; thiếu Cloudinary ⇒ `Blocked` + lý do)_

## 5. Kết luận

_(điền: đạt/không đạt tiêu chí, việc tiếp theo)_
