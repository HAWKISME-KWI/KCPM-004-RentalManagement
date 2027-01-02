# F1 — Xác thực–Hồ sơ–KYC

> Luồng **1/6** · chủ luồng **Lê Nam Khánh** · **36 endpoint** / 4 route file + 9 endpoint
> `admin` (module `kyc`, `users`, `blacklist`, `audit-logs`) · tổng quan: [`../MAIN_FLOWS.md`](../MAIN_FLOWS.md)
> Log: `docs/Report/_logs/F1_xac-thuc-ho-so-kyc_<YYYY-MM-DD>.md` (khung: `_logs/F1_xac-thuc-ho-so-kyc.md`)

## 1. Phạm vi

| Route file | Prefix | Endpoint | FR |
| --- | --- | ---: | --- |
| `auth.route.ts` | `/api/v1/auth` | 13 | `FR-AUTH-01…11` |
| `user.route.ts` | `/api/v1/users` | 4 | `FR-USER-01…07` |
| `notification.route.ts` | `/api/v1/notifications` | 5 | `FR-NOTI-01…03` |
| `staff.route.ts` | `/api/v1/staff` | 5 | `FR-STAFF-03…06` |
| `admin.route.ts` (module `kyc` 3 · `users` 2 · `blacklist` 3 · `audit-logs` 1) | `/api/v1/admin/*` | 9 | `FR-ADM-01/03/04/07` |
| | **Tổng** | **36** | |

## 2. Endpoint (36)

**`/api/v1/auth` — 13** (10 route public, 3 route cần `authenticate`)

| # | Method | Path | Cổng / lưu ý |
| ---: | --- | --- | --- |
| 1 | POST | `/auth/register` | `authLimiter` + `validate(registerSchema)` |
| 2 | POST | `/auth/login` | `loginLimiter` (chỉ đếm lần **thất bại**, 10/15 phút/IP) |
| 3 | POST | `/auth/refresh` | refresh token **rotate** (dùng lại token cũ ⇒ 401) |
| 4 | POST | `/auth/logout` | thu hồi refresh token |
| 5 | POST | `/auth/forgot-password` | `authLimiter` |
| 6 | POST | `/auth/reset-password` | `authLimiter` + OTP |
| 7 | POST | `/auth/verify-email` | OTP email |
| 8 | POST | `/auth/password/set` | đặt mật khẩu sau khi xác thực (tài khoản Google) |
| 9 | POST | `/auth/resend-verification` | `authLimiter` |
| 10 | GET | `/auth/google` | redirect OAuth |
| 11 | GET | `/auth/google/callback` | callback OAuth |
| 12 | POST | `/auth/change-password` | `authenticate` |
| 13 | GET | `/auth/me` | `authenticate` — trả user + `staffPermissions` |

**`/api/v1/users` — 4** (`router.use(authenticate, authorize('TENANT','LANDLORD','STAFF','ADMIN'))`)

| # | Method | Path | Cổng / lưu ý |
| ---: | --- | --- | --- |
| 14 | PUT | `/users/profile` | `upload.single('avatar')` + `validateUploadedImages` (thiếu Cloudinary ⇒ 503) |
| 15 | GET | `/users/kyc` | xem hồ sơ KYC **của chính mình** |
| 16 | GET | `/users/:id/public-profile` | hồ sơ công khai (vẫn cần đăng nhập) |
| 17 | POST | `/users/kyc` | `upload.fields([frontId, backId])` — nộp KYC |

**`/api/v1/notifications` — 5** · **`/api/v1/staff` — 5** · **`/api/v1/admin` (phần F1) — 9**

| # | Method | Path | Cổng / lưu ý |
| ---: | --- | --- | --- |
| 18 | GET | `/notifications` | chỉ thông báo của chính mình |
| 19 | GET | `/notifications/unread-count` | |
| 20 | GET | `/notifications/:id` | khác chủ ⇒ 403/404 |
| 21 | PATCH | `/notifications/read-all` | |
| 22 | PATCH | `/notifications/:id/read` | |
| 23 | GET | `/staff/membership/me` | **mọi user** đã đăng nhập (đứng trước `authorize('LANDLORD')`) |
| 24 | GET | `/staff` | `authorize('LANDLORD')` — danh sách nhân viên |
| 25 | POST | `/staff` | `authorize('LANDLORD')` + `staffInviteSchema` (không mời được `LANDLORD`/`STAFF`) |
| 26 | PATCH | `/staff/:id` | `authorize('LANDLORD')` — đổi quyền / trạng thái |
| 27 | DELETE | `/staff/:id` | `authorize('LANDLORD')` — gỡ nhân viên |
| 28 | GET | `/admin/users` | `authorize('ADMIN')` |
| 29 | PATCH | `/admin/users/:id/status` | khoá/mở tài khoản (`isActive` boolean) |
| 30 | GET | `/admin/kyc` | hàng chờ KYC |
| 31 | GET | `/admin/kyc/:id` | chi tiết (ảnh CCCD đã ký HMAC) |
| 32 | PATCH | `/admin/kyc/:id/status` | `APPROVED`/`REJECTED` (+`rejectionReason`); duyệt xong **xoá ảnh CCCD** |
| 33 | GET | `/admin/audit-logs` | **không** được chứa số CCCD dạng rõ (`NFR-LEG-01`) |
| 34 | GET | `/admin/blacklist` | |
| 35 | POST | `/admin/blacklist` | |
| 36 | DELETE | `/admin/blacklist/:id` | |


## 3. Chuỗi chạy chính (tự dựng – tự chạy, không chờ luồng khác)

| Bước | Gọi | Kỳ vọng |
| ---: | --- | --- |
| 1 | `POST /auth/register` (email mới + mật khẩu mạnh) | 201, gửi OTP email |
| 2 | `POST /auth/verify-email` (OTP lấy từ hộp thư / log SMTP) | 200, `emailVerified = true` |
| 3 | `POST /auth/login` | 200, `data.token` + refresh token |
| 4 | `GET /auth/me` | 200, đúng user, có `staffPermissions` |
| 5 | `POST /auth/refresh` rồi dùng lại refresh **cũ** | 200 (token mới) · lần 2 ⇒ **401** |
| 6 | `PUT /users/profile` (multipart `avatar`) | 200, cập nhật hồ sơ |
| 7 | `POST /users/kyc` (`frontId`,`backId`,`idNumber` 9/12 số, `permanentAddress`) | 201, `status = PENDING` |
| 8 | `POST /users/kyc` lần 2 | **409** `KYC_ALREADY_PENDING` |
| 9 | admin `GET /admin/kyc` → `PATCH /admin/kyc/:id/status` `{"status":"APPROVED"}` | 200; ảnh CCCD bị xoá khỏi hồ sơ |
| 10 | `GET /users/kyc` | `status = APPROVED` (**mở cổng cho F2–F6**) |
| 11 | `POST /users/kyc` lần 3 (tài khoản đã duyệt) | **409** `KYC_ALREADY_APPROVED` |
| 12 | `PATCH /admin/kyc/:id/status` lần 2 | **409** `KYC_ALREADY_REVIEWED` |
| 13 | landlord `POST /staff` (mời `staff01.test@rental.local`, permission `MAINTENANCE`) → staff `GET /staff/membership/me` | 201 → 200, có `staffPermissions` |
| 14 | `GET /notifications` sau bước 9 | có thông báo KYC được duyệt |
| 15 | `GET /admin/audit-logs` | có bản ghi duyệt KYC, **không** chứa số CCCD |
| 16 | `POST /auth/logout` rồi `POST /auth/refresh` | 200 → **401** |

## 4. Dữ liệu phải có trước

- Tài khoản seed: `admin.test@rental.local`, `landlord.test@rental.local`, `tenant.test@rental.local`,
  `staff01.test@rental.local` (mật khẩu `TestPassword123!`). Seed **không** có KYC, **không** có membership.
- **SMTP thật** (`server/.env`) cho OTP ở bước 1–2; thiếu ⇒ ghi `Blocked` + lý do (R4).
- **Cloudinary thật** cho `avatar` và 2 ảnh CCCD; thiếu ⇒ `503` ⇒ `Blocked`.
- Ảnh CCCD mẫu (jpg/png) ngoài repo; `idNumber` **duy nhất** từng tài khoản (9 hoặc 12 chữ số).
- Chạy `npm run dev` (đọc `server/.env`), **không** dùng `.env.test` (thiếu SMTP/Cloudinary).

## 5. Mã lỗi / cổng phải kiểm

| Nhóm | Mã / mã lỗi |
| --- | --- |
| Đăng nhập sai | 401; `loginLimiter` khoá sau **10 lần sai / 15 phút / IP** (`NFR-SEC-07`) |
| Chưa xác thực email | 403 khi login/refresh với tài khoản chưa `emailVerified` |
| Token | thiếu/sai/hết hạn ⇒ 401; refresh token **đã dùng** ⇒ 401 (rotate) |
| KYC | `409 KYC_ALREADY_PENDING` · `409 KYC_ALREADY_APPROVED` · `409 KYC_ALREADY_REVIEWED` · `409 KYC_ID_NUMBER_DUPLICATE` · thiếu ảnh ⇒ 422 |
| Duyệt KYC | `status` ∉ {`APPROVED`,`REJECTED`} ⇒ chặn; `REJECTED` thiếu `rejectionReason` ⇒ chặn (2 mục còn `it.fails` — `BL-17`) |
| Bảo mật dữ liệu | **không** trả `idNumberHash`, **không** ghi số CCCD vào `audit_logs` (`NFR-LEG-01`) |
| Phân quyền | tenant/landlord gọi `/admin/*` ⇒ 403; mọi user đọc `/staff/membership/me` ⇒ 200 |

## 6. Chạy & ghi log

```powershell
cd d:\RENTALMANAGEMENT-KCPM\server
npm run db:test:env -- --db-url "<DB-test-CUA-BAN>"; npm run db:test:init; npm run dev
# HTTP tay theo §3 (Postman folder 01. Auth / 02. User / 03. Admin - KYC)
# Khung log: docs\Report\_logs\F1_xac-thuc-ho-so-kyc.md -> copy thành ..._<YYYY-MM-DD>.md rồi điền
```

## 7. Checklist độc lập của luồng

- [ ] Có DB test riêng (`db:test:env` → `db:test:init`) hoặc chạy **so le** theo thứ tự F1 → F6.
- [ ] Tự tạo được tài khoản + KYC `APPROVED` bằng API của luồng này (bước 1–10) — **không** mượn dữ liệu luồng khác.
- [ ] Chạy hết 36 endpoint, ghi kết quả **theo từng endpoint** (Passed/Failed/Blocked/Not Run) vào file log.
- [ ] Case không chạy được (thiếu SMTP/Cloudinary) ⇒ để **`Blocked` + lý do**, không đánh `Passed`.
- [ ] Ghi rõ commit đang test, thời điểm chạy, tên DB đã dùng.
