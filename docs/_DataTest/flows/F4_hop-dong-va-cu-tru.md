# F4 — Hợp đồng & cư trú

> Luồng **4/6** · chủ luồng **Lê Đăng Khoa** · **20 endpoint** / 3 route file
> · tổng quan: [`../MAIN_FLOWS.md`](../MAIN_FLOWS.md)
> Log: `docs/Report/_logs/F4_hop-dong-va-cu-tru_<YYYY-MM-DD>.md`

## 1. Phạm vi

| Route file | Prefix | Endpoint | FR |
| --- | --- | ---: | --- |
| `contract.route.ts` | `/api/v1/contracts` | 13 | `FR-CTR-01…08` |
| `contractTerminationAttachment.route.ts` | `/api/v1/contract-termination-attachments` | 1 | `FR-CTR-01…08`, `FR-FILE-01…03` |
| `occupancy.route.ts` | `/api/v1/occupancy-declarations` | 6 | `FR-OCC-01…05` |
| | **Tổng** | **20** | |

## 2. Endpoint (20)

**`/api/v1/contracts` — 13** (`router.use(authenticate)` toàn file)

| # | Method | Path | Cổng / lưu ý |
| ---: | --- | --- | --- |
| 1 | POST | `/contracts` | `authorizeStaffOr('APPOINTMENTS','LANDLORD')` + `contractSchema` — cần **KYC**, yêu cầu thuê đã duyệt |
| 2 | PATCH | `/contracts/:id/sign` | **chỉ `TENANT`** — ký phía khách |
| 3 | GET | `/contracts/my` | `authorizeStaffOr('APPOINTMENTS','ADMIN','LANDLORD','TENANT','STAFF')` |
| 4 | GET | `/contracts/termination-requests` | danh sách yêu cầu chấm dứt (lọc theo vai trò) |
| 5 | POST | `/contracts/:id/termination-requests` | `authorize('LANDLORD','TENANT')` + `upload.array('images', 5)` |
| 6 | PATCH | `/contracts/termination-requests/:requestId/review` | `authorize('ADMIN')` |
| 7 | PATCH | `/contracts/termination-requests/:requestId/refund-paid` | `authorizeStaffOr('APPOINTMENTS','LANDLORD')` |
| 8 | PATCH | `/contracts/termination-requests/:requestId/sign` | `authorize('LANDLORD','TENANT','STAFF','ADMIN')` |
| 9 | PATCH | `/contracts/termination-requests/:requestId/force-terminate` | `authorize('ADMIN')` |
| 10 | GET | `/contracts/renewal-requests` | |
| 11 | POST | `/contracts/:id/renewal-requests` | `authorize('LANDLORD','TENANT')` + `contractRenewalSchema` |
| 12 | PATCH | `/contracts/renewal-requests/:requestId/respond` | `authorize('LANDLORD','TENANT')` |
| 13 | PATCH | `/contracts/:id/status` | `authorizeStaffOr('APPOINTMENTS','LANDLORD')` — `→ ACTIVE` cần `tenantSignedAt`; **`ACTIVE → TERMINATED` bị chặn** |

**`/api/v1/occupancy-declarations` — 6** (`authenticate`) · **`/contract-termination-attachments` — 1**

| # | Method | Path | Cổng / lưu ý |
| ---: | --- | --- | --- |
| 14 | POST | `/occupancy-declarations` | `authorize('TENANT')` + `occupancyDeclarationSchema` — cần HĐ `ACTIVE` |
| 15 | GET | `/occupancy-declarations/my` | `authorize('TENANT','LANDLORD','STAFF','ADMIN')` |
| 16 | GET | `/occupancy-declarations/room/:roomId` | `authorizeStaffOr('PROPERTIES_ROOMS','TENANT','LANDLORD')` |
| 17 | GET | `/occupancy-declarations/pending` | `authorizeStaffOr('PROPERTIES_ROOMS','LANDLORD')` |
| 18 | PATCH | `/occupancy-declarations/:id/verify` | `authorizeStaffOr('PROPERTIES_ROOMS','LANDLORD')` — CAS |
| 19 | PATCH | `/occupancy-declarations/:id/reject` | như trên + `occupancyRejectionSchema` (bắt buộc lý do) |
| 20 | GET | `/contract-termination-attachments/:id?token=<hmac>` | HMAC token + `attachmentLimiter`; thiếu/sai/hết hạn ⇒ 403; **không** ghi token vào access log |

## 3. Chuỗi chạy chính (tự dựng – tự chạy)

| Bước | Gọi | Kỳ vọng |
| ---: | --- | --- |
| 1 | _(tiền đề tự dựng)_ KYC `APPROVED` tenant + landlord → tin `APPROVED`/phòng `AVAILABLE` → `POST /rental-requests` → landlord duyệt `APPROVED` | yêu cầu thuê đã duyệt |
| 2 | landlord `POST /contracts` (tenant, phòng, tiền thuê, tiền cọc, ngày bắt đầu/kết thúc) | 201, `status = PENDING`/nháp; yêu cầu thuê → `CONTRACT_READY` |
| 3 | landlord `PATCH /contracts/:id/status` `{"status":"ACTIVE"}` **trước khi tenant ký** | **chặn** `TENANT_SIGNATURE_REQUIRED` |
| 4 | tenant `PATCH /contracts/:id/sign` | 200, ghi `tenantSignedAt` |
| 5 | landlord gọi `PATCH /contracts/:id/sign` (sai vai trò) | **403** |
| 6 | landlord `PATCH /contracts/:id/status` `{"status":"ACTIVE"}` | 200, `status = ACTIVE` |
| 7 | `GET /contracts/my` (tenant và landlord) | thấy hợp đồng, đúng phạm vi |
| 8 | tenant `POST /occupancy-declarations` (khai tạm trú) | 201, `PENDING` |
| 9 | tenant `POST /occupancy-declarations` **lần 2** | bản cũ → `SUPERSEDED`, bản mới `PENDING` |
| 10 | landlord `GET /occupancy-declarations/pending` → `PATCH /:id/verify` | 200 → `VERIFIED` (CAS: bản đã xử lý ⇒ chặn) |
| 11 | `GET /occupancy-declarations/room/:roomId` · `GET /occupancy-declarations/my` | 200 |
| 12 | tenant `POST /contracts/:id/termination-requests` (multipart ảnh) | 201 ⇒ có `attachmentId` + HMAC token |
| 13 | `GET /contract-termination-attachments/:id?token=<hmac>` · token sai/hết hạn | 200 → **403**; log **không** chứa `?token=` |
| 14 | admin `PATCH …/review` → landlord `PATCH …/refund-paid` → `PATCH …/sign` → admin `PATCH …/force-terminate` | hợp đồng `TERMINATED`; tin `RENT_OUT` mới nhất được **mở lại** (`CLOSED → APPROVED`) |
| 15 | landlord `PATCH /contracts/:id/status` `{"status":"TERMINATED"}` trực tiếp trên HĐ `ACTIVE` | **chặn** (phải đi qua termination-request) |
| 16 | `POST /contracts/:id/renewal-requests` → `GET /contracts/renewal-requests` → `PATCH …/respond` | 201/200 |

## 4. Dữ liệu phải có trước

- `tenant.test@rental.local` · `landlord.test@rental.local` · `admin.test@rental.local` ·
  `staff01.test@rental.local` (kèm permission `APPOINTMENTS`/`PROPERTIES_ROOMS` nếu muốn test nhân viên).
- **KYC `APPROVED`** cho tenant + landlord (`/contracts` gọi `assertKycApproved` — `contract.service.ts:31`).
- **Yêu cầu thuê đã duyệt** + phòng `RENTED`: tự dựng nhanh theo F3 §3 bước 8–10 (hoặc dùng dữ liệu F3 để lại
  trên cùng DB — nhưng khi chạy độc lập thì **tự dựng lại**).
- ≥ 1 ảnh thật cho `termination-requests` (multipart); thiếu Cloudinary ⇒ `503` ⇒ `Blocked`.
- 2 ảnh CCCD để dựng KYC.

## 5. Mã lỗi / cổng phải kiểm

| Nhóm | Mã / mã lỗi |
| --- | --- |
| KYC gate | tạo hợp đồng khi chưa KYC ⇒ **403** |
| Ký / kích hoạt | `→ ACTIVE` khi thiếu `tenantSignedAt` ⇒ `TENANT_SIGNATURE_REQUIRED`; `sign` không phải tenant ⇒ 403 |
| Trạng thái | `ACTIVE → TERMINATED` trực tiếp ⇒ chặn; chuyển trạng thái sai luồng ⇒ 400/409 |
| Chấm dứt | chỉ chủ HĐ gửi được termination-request; `review`/`force-terminate` chỉ `ADMIN`; thiếu ảnh/validate ⇒ 422 |
| Tạm trú | khai khi không có HĐ `ACTIVE` ⇒ 403/400; verify bản đã xử lý ⇒ 409 (CAS); reject thiếu lý do ⇒ 422 |
| Tệp riêng tư | `?token=` thiếu/sai/hết hạn ⇒ 403; limiter bật; access log **không** ghi token |

## 6. Chạy & ghi log

```powershell
cd d:\RENTALMANAGEMENT-KCPM\server
npm run db:test:env -- --db-url "<DB-test-CUA-BAN>"; npm run db:test:init; npm run dev
# HTTP tay theo §3 (Postman folder Contract / Contract-termination / Occupancy)
# Khung log: docs\Report\_logs\F4_hop-dong-va-cu-tru.md -> copy ..._<YYYY-MM-DD>.md rồi điền
```

## 7. Checklist độc lập của luồng

- [ ] DB test riêng (nếu dùng chung: chạy **so le** sau F3 — F4 tiêu thụ yêu cầu thuê đã duyệt).
- [ ] Tự dựng lại được tiền đề (KYC → tin → phòng → yêu cầu thuê đã duyệt) bằng ~6 lệnh API.
- [ ] Chạy hết 20 endpoint; riêng route tệp riêng tư ghi rõ `Blocked` nếu không tạo được ảnh.
- [ ] Kiểm chứng "mở lại tin": sau bước 14, `GET /posts/:id` cho tin `RENT_OUT` mới nhất ⇒ `APPROVED`.
- [ ] Ghi kết quả theo từng endpoint; case lệch có mã `BL-*`; không tự đánh `Passed`.

