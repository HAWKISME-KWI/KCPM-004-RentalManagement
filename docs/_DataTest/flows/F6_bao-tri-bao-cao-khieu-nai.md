# F6 — Bảo trì–báo cáo–khiếu nại

> Luồng **6/6** · chủ luồng **Nguyễn Quang Huy** · **50 endpoint** / 8 route file
> · tổng quan: [`../MAIN_FLOWS.md`](../MAIN_FLOWS.md)
> Log: `docs/Report/_logs/F6_bao-tri-bao-cao-khieu-nai_<YYYY-MM-DD>.md`

## 1. Phạm vi

| Route file | Prefix | Endpoint | FR |
| --- | --- | ---: | --- |
| `maintenance.route.ts` | `/api/v1/maintenance` | 6 | `FR-MNT-01…09` |
| `maintenanceTask.route.ts` | `/api/v1/maintenance-tasks` | 22 | `FR-MNT-01…09` |
| `maintenanceImage.route.ts` | `/api/v1/maintenance-images` | 1 | `FR-MNT-01…09`, `FR-FILE-01…03` |
| `staffProfile.route.ts` | `/api/v1/staff-marketplace` | 6 | `FR-STAFF-01/02` |
| `review.route.ts` | `/api/v1/reviews` | 4 | `FR-REV-01…04` |
| `report.route.ts` | `/api/v1/reports` | 4 | `FR-RPT-01…04`, `FR-ADM-08` |
| `reportAttachment.route.ts` | `/api/v1/report-attachments` | 1 | `FR-RPT-01…04`, `FR-FILE-01…03` |
| `support.route.ts` | `/api/v1/support` | 6 | `FR-SUP-01…04` |
| | **Tổng** | **50** | |

## 2. Endpoint (50)

**`/api/v1/maintenance` — 6** (`maintenanceRateLimiter` + `authenticate`)

| # | Method | Path | Cổng / lưu ý |
| ---: | --- | --- | --- |
| 1 | POST | `/maintenance` | `authorize('TENANT')` + `upload.array('images', 5)` — **tenant phải có HĐ `ACTIVE`** |
| 2 | GET | `/maintenance/my` | `authorizeStaffOr('MAINTENANCE','TENANT','LANDLORD','STAFF','ADMIN')` |
| 3 | PATCH | `/maintenance/:id/triage` | `authorizeStaffOr('MAINTENANCE','LANDLORD')` + `maintenanceTriageSchema` |
| 4 | POST | `/maintenance/:id/tasks` | như trên + `upload.array('images', 5)` — tách sự cố thành công việc (1 task đang hoạt động / phòng) |
| 5 | PATCH | `/maintenance/:id/status` | `authorizeStaff('MAINTENANCE')` + `maintenanceStatusSchema` |
| 6 | GET | `/maintenance/:id` | `authorizeStaffOr('MAINTENANCE','TENANT','LANDLORD')` |

**`/api/v1/maintenance-tasks` — 22** (`authenticate`; `taskWriteLimiter` ở các route ghi)

| # | Method | Path | Cổng / lưu ý |
| ---: | --- | --- | --- |
| 7 | POST | `/maintenance-tasks/browse` | `authorize('STAFF')` + `maintenanceTaskBrowseBodySchema` — thợ tìm việc |
| 8 | GET | `/maintenance-tasks` | `authorize('STAFF')` + `maintenanceTaskGetQuerySchema` (query) |
| 9 | GET | `/maintenance-tasks/applications/mine` | `authorize('STAFF')` — đơn ứng tuyển của tôi |
| 10 | GET | `/maintenance-tasks/assigned` | `authorize('STAFF')` — việc đang được phân |
| 11 | POST | `/maintenance-tasks/:id/start` | `authorize('STAFF')` — cần KYC `APPROVED` (`maintenanceWorkflow.service.ts:111`) |
| 12 | POST | `/maintenance-tasks/:id/completion` | `authorize('STAFF')` — nộp nghiệm thu (kèm ảnh) |
| 13 | POST | `/maintenance-tasks/:id/completion/confirm` | `authorizeStaffOr('MAINTENANCE','LANDLORD')` |
| 14 | POST | `/maintenance-tasks/:id/completion/reject` | như trên (bắt buộc lý do) |
| 15 | GET | `/maintenance-tasks/:id/offers` | `authorize('LANDLORD','STAFF')` |
| 16 | POST | `/maintenance-tasks/:id/offers` | `maintenanceOfferProposeSchema` — đề xuất giá |
| 17 | POST | `/maintenance-tasks/:id/offers/:offerId/accept` | |
| 18 | POST | `/maintenance-tasks/:id/offers/:offerId/reject` | |
| 19 | DELETE | `/maintenance-tasks/:id/offers/:offerId` | rút đề xuất |
| 20 | GET | `/maintenance-tasks/mine` | `authorizeStaffOr('MAINTENANCE','LANDLORD')` + `maintenanceTaskListQuerySchema` |
| 21 | PATCH | `/maintenance-tasks/:id` | `authorizeStaffOr('MAINTENANCE','LANDLORD')` + `upload.array('images', 5)` |
| 22 | POST | `/maintenance-tasks/:id/cancel` | `authorizeStaffOr('MAINTENANCE','LANDLORD')` |
| 23 | GET | `/maintenance-tasks/:id/applications` | `authorizeStaffOr('MAINTENANCE','LANDLORD')` |
| 24 | POST | `/maintenance-tasks/:id/applications/:applicationId/accept` | duyệt thợ |
| 25 | POST | `/maintenance-tasks/:id/applications/:applicationId/reject` | từ chối thợ |
| 26 | DELETE | `/maintenance-tasks/:id/applications/me` | `authorize('STAFF')` — rút đơn (cần KYC, `maintenanceApplication.service.ts:353`) |
| 27 | POST | `/maintenance-tasks/:id/applications` | `authorize('STAFF')` + `maintenanceApplicationCreateSchema` — ứng tuyển (cần KYC, `:70`) |
| 28 | GET | `/maintenance-tasks/:id` | không khai báo guard ở route (service tự kiểm) |

**`/api/v1/maintenance-images` — 1** · **`/api/v1/staff-marketplace` — 6** · **`/api/v1/reviews` — 4**

| # | Method | Path | Cổng / lưu ý |
| ---: | --- | --- | --- |
| 29 | GET | `/maintenance-images/:kind/:id?token=<hmac>` | HMAC token + `imageLimiter`; thiếu/sai/hết hạn ⇒ 403; **không** ghi token vào access log |
| 30 | GET | `/staff-marketplace/me` | `authorize('STAFF')` — hồ sơ thợ của tôi |
| 31 | PUT | `/staff-marketplace/me` | `authorize('STAFF')` + `staffProfileUpsertSchema` — **cần KYC `APPROVED`** (`staffProfile.service.ts:101/143`) |
| 32 | PATCH | `/staff-marketplace/me/availability` | `authorize('STAFF')` + `staffAvailabilitySchema` |
| 33 | POST | `/staff-marketplace/browse` | `authorize('LANDLORD','ADMIN')` + `staffBrowseBodySchema` — tìm thợ theo vị trí |
| 34 | GET | `/staff-marketplace` | `authorize('LANDLORD','ADMIN')` + `staffBrowseGetQuerySchema` |
| 35 | GET | `/staff-marketplace/:userId` | hồ sơ công khai của thợ (cần đăng nhập) |
| 36 | GET | `/reviews/task/:taskId/state` | `authenticate` — trạng thái “đã đánh giá chưa” |
| 37 | GET | `/reviews/staff/:staffId/summary` | công khai — điểm trung bình của thợ |
| 38 | GET | `/reviews/:targetType/:targetId` | công khai — `targetType` ∈ `POST`/`USER`/`ROOM`/`TASK` |
| 39 | POST | `/reviews` | `authenticate` + `reviewSchema` |

**`/api/v1/reports` — 4** · **`/api/v1/report-attachments` — 1** · **`/api/v1/support` — 6**

| # | Method | Path | Cổng / lưu ý |
| ---: | --- | --- | --- |
| 40 | POST | `/reports` | `authenticate` + `authorize('TENANT','LANDLORD','STAFF','ADMIN')` + `upload.array('images', 5)` |
| 41 | GET | `/reports/my` | báo cáo của chính mình |
| 42 | GET | `/reports` | `authorize('ADMIN')` — toàn bộ |
| 43 | PATCH | `/reports/:id/resolve` | `authorize('ADMIN')` + `reportStatusSchema` |
| 44 | GET | `/report-attachments/:id?token=<hmac>` | HMAC token + `attachmentLimiter`; token sai/hết hạn ⇒ 403 |
| 45 | POST | `/support/public` | **công khai** (không cần đăng nhập) |
| 46 | POST | `/support` | `authenticate` + `supportCreateSchema` |
| 47 | GET | `/support/my` | ticket của chính mình |
| 48 | GET | `/support/admin` | `authorize('ADMIN')` |
| 49 | GET | `/support/:id` | chỉ chủ ticket hoặc ADMIN |
| 50 | PATCH | `/support/:id` | `authorize('ADMIN')` + `supportUpdateSchema` |

## 3. Chuỗi chạy chính (tự dựng – tự chạy)

| Bước | Gọi | Kỳ vọng |
| ---: | --- | --- |
| 1 | _(tiền đề tự dựng)_ KYC `APPROVED` cho tenant, landlord, `staff01` → HĐ `ACTIVE` cho tenant | đủ 3 cổng KYC + HĐ `ACTIVE` |
| 2 | `staff01` `PUT /staff-marketplace/me` (khu vực, kỹ năng, giá) | 200 |
| 3 | landlord `GET /staff-marketplace` · `POST /staff-marketplace/browse` | 200, thấy `staff01` |
| 4 | tenant `POST /maintenance` (multipart ảnh sự cố) | 201, `OPEN` |
| 5 | tenant `POST /maintenance` khi **không có HĐ `ACTIVE`** | **403** |
| 6 | landlord `GET /maintenance/my` → `PATCH /maintenance/:id/triage` | 200 |
| 7 | landlord `POST /maintenance/:id/tasks` (tạo task) | 201 |
| 8 | landlord `POST /maintenance/:id/tasks` lần 2 cho **cùng phòng** khi task cũ còn hoạt động | **chặn** (1 task đang hoạt động / phòng) |
| 9 | `staff01` `POST /maintenance-tasks/browse` · `GET /maintenance-tasks` · `POST /maintenance-tasks/:id/applications` | 200/201 |
| 10 | landlord `GET /maintenance-tasks/:id/applications` → `POST …/applications/:applicationId/accept` | 200, thợ được nhận việc |
| 11 | `staff01` `POST /maintenance-tasks/:id/start` → `POST /maintenance-tasks/:id/completion` | 200 |
| 12 | landlord `POST /maintenance-tasks/:id/completion/confirm` | 200, task `COMPLETED` |
| 13 | landlord `POST /reviews` (target `TASK`) → `GET /reviews/task/:taskId/state` · `GET /reviews/staff/:staffId/summary` | 201 → 200 |
| 14 | `GET /maintenance-images/:kind/:id?token=<hmac>` (token thật / token sai) | 200 → **403**; log không chứa `?token=` |
| 15 | tenant `POST /reports` → `GET /reports/my` → admin `GET /reports` → `PATCH /reports/:id/resolve` | 201/200 |
| 16 | `GET /report-attachments/:id?token=<hmac>` (thật / sai) | 200 → 403 |
| 17 | khách `POST /support/public` (không token) → `POST /support` → `GET /support/my` → admin `GET /support/admin` → `PATCH /support/:id` | 201/200; tenant gọi `/support/admin` ⇒ **403** |


## 4. Dữ liệu phải có trước

- `tenant.test@rental.local` · `landlord.test@rental.local` · `staff01.test@rental.local` ·
  `admin.test@rental.local` (mật khẩu `TestPassword123!`).
- **KYC `APPROVED`** cho tenant + landlord + **staff** (thợ bắt buộc KYC — 6 chỗ gọi `assertKycApproved`),
  tự dựng theo [`../MAIN_FLOWS.md`](../MAIN_FLOWS.md) §5.3.
- **Hợp đồng `ACTIVE`** cho tenant (chỉ tenant có HĐ `ACTIVE` mới báo sự cố được).
- **Hồ sơ thợ** ở `/staff-marketplace` (bước 2) — thiếu thì thợ không nhận việc.
- ≥ 1 ảnh thật cho `POST /maintenance` và `POST /reports` ⇒ cần Cloudinary (`503` nếu thiếu ⇒ `Blocked`).
- Nhân viên `MAINTENANCE`: dùng `landlord.test` (LANDLORD luôn qua `authorizeStaffOr`), hoặc mời
  `staff02` với permission `MAINTENANCE` qua `POST /staff` (F1).

## 5. Mã lỗi / cổng phải kiểm

| Nhóm | Mã / mã lỗi |
| --- | --- |
| KYC gate | thợ chưa KYC: `POST /maintenance-tasks/:id/applications` ⇒ 403 · `DELETE …/applications/me` ⇒ 403 · `POST …/:id/start` ⇒ 403 · `PUT /staff-marketplace/me` ⇒ 403 |
| Hợp đồng | tenant không có HĐ `ACTIVE` gọi `POST /maintenance` ⇒ **403** |
| Task | 1 task đang hoạt động / phòng ⇒ tạo task thứ 2 bị chặn; nhận thợ khi task không `OPEN` ⇒ chặn; `completion/reject` thiếu lý do ⇒ 422 |
| Đánh giá | đánh giá 2 lần cùng `target` ⇒ chặn; `targetType` sai ⇒ 422; `GET /reviews/task/:taskId/state` phản ánh đúng |
| Báo cáo | `GET /reports` / `PATCH /reports/:id/resolve` với tenant/landlord ⇒ **403**; `POST /reports` thiếu ảnh/nội dung ⇒ 422 |
| Hỗ trợ | `/support/public` không cần token ⇒ 201; tenant gọi `/support/admin` ⇒ 403; `GET /support/:id` của người khác ⇒ 403/404 |
| Tệp riêng tư | thẻ `?token=` thiếu/sai/hết hạn ⇒ 403; `imageLimiter`/`attachmentLimiter` bật; access log **không** ghi token (`FR-FILE-02`) |

## 6. Chạy & ghi log

```powershell
cd d:\RENTALMANAGEMENT-KCPM\server
npm run db:test:env -- --db-url "<DB-test-CUA-BAN>"; npm run db:test:init; npm run dev
# HTTP tay theo §3 (Postman folder Maintenance / Maintenance-task / Staff-marketplace / Review / Report / Support)
# Khung log: docs\Report\_logs\F6_bao-tri-bao-cao-khieu-nai.md -> copy ..._<YYYY-MM-DD>.md rồi điền
```

## 7. Checklist độc lập của luồng

- [ ] DB test riêng (nếu dùng chung: chạy **so le** sau F5).
- [ ] Tự dựng được HĐ `ACTIVE` + KYC cho thợ + hồ sơ `/staff-marketplace` trước khi vào nhánh task.
- [ ] Chạy hết 50 endpoint; nhánh nào thiếu ảnh/Cloudinary ⇒ ghi `Blocked` + lý do.
- [ ] Ghi rõ 4 cổng KYC của thợ + cổng HĐ `ACTIVE` của tenant đã kiểm hay chưa.
- [ ] Ghi kết quả theo từng endpoint + mã `BL-*`; không đánh `Passed` khi chưa chạy (R4).

