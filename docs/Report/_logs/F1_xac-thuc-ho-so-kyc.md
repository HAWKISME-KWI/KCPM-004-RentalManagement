# F1 — Xác thực–Hồ sơ–KYC — log chạy lại

> ⚠️ **KHUNG CHỜ ĐIỀN — chưa có kết quả chạy.** Chỉ chủ luồng điền sau khi chạy thật trên DB test, và
> thêm `_<YYYY-MM-DD>` vào cuối tên file (vd `F1_xac-thuc-ho-so-kyc_2027-01-05.md`).
> Không điền số ước lượng, không đánh `Passed` khi chưa chạy (R4 — `Sprint_4_Plan.md` §9).

| Hạng mục | Giá trị |
| --- | --- |
| Chủ luồng | Lê Nam Khánh |
| Ngày chạy | _(điền)_ |
| Commit đang test | _(điền `git log --oneline -1`)_ |
| DB | DB test riêng (`npm --prefix server run db:test:init`) |
| Môi trường | `npm run dev` — cần **SMTP + Cloudinary** thật cho OTP/ảnh |
| Task liên quan | `K0H2-31` (FIX KYC) · `K0H2-32` (TEST KYC) · `K0H2-33` (422) · `K0H2-39` (L4 E2E auth) |

## 1. Phạm vi luồng — 36 endpoint / 5 nhóm

| Nhóm | Prefix | Endpoint |
| --- | --- | ---: |
| Xác thực | `/api/v1/auth` | 13 |
| Hồ sơ + KYC | `/api/v1/users` | 4 |
| Thông báo | `/api/v1/notifications` | 5 |
| Nhân viên chủ trọ | `/api/v1/staff` | 5 |
| Quản trị (kyc · users · blacklist · audit-logs) | `/api/v1/admin/*` | 9 |
| **Tổng** | | **36** |

Đặc tả: `docs/_DataTest/flows/F1_xac-thuc-ho-so-kyc.md`.

## 2. Lệnh đã chạy

```powershell
cd d:\RENTALMANAGEMENT-KCPM\server
npm run db:test:env -- --db-url "<DB-test-CUA-BAN>"; npm run db:test:init; npm run dev
# chuỗi HTTP theo §3 của file luồng (register/OTP -> login -> refresh -> KYC -> admin duyệt -> staff)
```

## 3. Kết quả theo endpoint

| Endpoint | Passed | Failed | Blocked | Not Run | Ghi chú |
| --- | :---: | :---: | :---: | :---: | --- |
| `POST /auth/register` | _(điền)_ | | | | |
| `POST /auth/verify-email` | | | | | cần SMTP thật |
| `POST /auth/login` | | | | | |
| `POST /auth/refresh` | | | | | rotate token |
| `GET /auth/me` | | | | | |
| `POST /users/kyc` | | | | | cần Cloudinary |
| `PATCH /admin/kyc/:id/status` | | | | | |
| `/staff` (5) | | | | | |
| _(… điền đủ 36 endpoint)_ | | | | | |

## 4. Case lệch / rào cản

_(điền endpoint + `case_id` nếu có + `actualResult` + nguyên nhân + mã `BL-*`; thiếu SMTP/Cloudinary ⇒ `Blocked` + lý do)_

## 5. Kết luận

_(điền: đạt/không đạt tiêu chí, việc tiếp theo)_
