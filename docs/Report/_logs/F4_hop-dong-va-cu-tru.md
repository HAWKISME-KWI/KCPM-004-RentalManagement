# F4 — Hợp đồng & cư trú — log chạy lại

> ⚠️ **KHUNG CHỜ ĐIỀN — chưa có kết quả chạy.** Chỉ chủ luồng điền sau khi chạy thật trên DB test, và
> thêm `_<YYYY-MM-DD>` vào cuối tên file (vd `F4_hop-dong-va-cu-tru_2027-01-07.md`).
> Không điền số ước lượng, không đánh `Passed` khi chưa chạy (R4 — `Sprint_4_Plan.md` §9).

| Hạng mục | Giá trị |
| --- | --- |
| Chủ luồng | Lê Đăng Khoa |
| Ngày chạy | _(điền)_ |
| Commit đang test | _(điền `git log --oneline -1`)_ |
| DB | DB test riêng (`npm --prefix server run db:test:init`) |
| Môi trường | `npm run dev` — cần **Cloudinary** cho ảnh chấm dứt hợp đồng |
| Task liên quan | `K0H2-33` (hậu kiểm mã lỗi 422 — dùng lại cho validate hợp đồng) |

## 1. Phạm vi luồng — 20 endpoint / 3 nhóm

| Nhóm | Prefix | Endpoint |
| --- | --- | ---: |
| Hợp đồng (kể cả chấm dứt & gia hạn) | `/api/v1/contracts` | 13 |
| Tệp chấm dứt (HMAC token) | `/api/v1/contract-termination-attachments` | 1 |
| Khai tạm trú | `/api/v1/occupancy-declarations` | 6 |
| **Tổng** | | **20** |

Đặc tả: `docs/_DataTest/flows/F4_hop-dong-va-cu-tru.md`.

## 2. Lệnh đã chạy

```powershell
cd d:\RENTALMANAGEMENT-KCPM\server
npm run db:test:env -- --db-url "<DB-test-CUA-BAN>"; npm run db:test:init; npm run dev
# chuỗi HTTP theo §3 của file luồng (contract -> tenant sign -> ACTIVE -> occupancy -> termination)
```

## 3. Kết quả theo endpoint

| Endpoint | Passed | Failed | Blocked | Not Run | Ghi chú |
| --- | :---: | :---: | :---: | :---: | --- |
| `POST /contracts` | _(điền)_ | | | | cần KYC + yêu cầu thuê đã duyệt |
| `PATCH /contracts/:id/sign` | | | | | chỉ `TENANT` |
| `PATCH /contracts/:id/status` | | | | | `→ ACTIVE` cần `tenantSignedAt` |
| `POST /occupancy-declarations` | | | | | cần HĐ `ACTIVE` |
| `PATCH /occupancy-declarations/:id/verify` | | | | | CAS |
| `POST /contracts/:id/termination-requests` | | | | | multipart ảnh |
| `PATCH …/termination-requests/:requestId/force-terminate` | | | | | `ADMIN` |
| `GET /contract-termination-attachments/:id` | | | | | HMAC token |
| _(… điền đủ 20 endpoint)_ | | | | | |

## 4. Case lệch / rào cản

_(điền endpoint + `actualResult` + nguyên nhân + mã `BL-*`; thiếu Cloudinary ⇒ `Blocked` + lý do)_

## 5. Kết luận

_(điền: đạt/không đạt tiêu chí, việc tiếp theo)_
