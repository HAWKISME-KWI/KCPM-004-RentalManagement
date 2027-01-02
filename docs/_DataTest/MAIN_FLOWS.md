# `_DataTest` — 6 luồng chính của backend (Sprint 04 · 6 người · 6 luồng)

Tài liệu này **không** đặc tả test case. Nó trả lời đúng một câu hỏi:

> **Chia công việc kiểm thử backend cho 6 người, mỗi người một luồng độc lập
> (tự dựng dữ liệu → tự chạy → tự ghi log), không phải chờ người khác.**

Căn cứ chia là **code backend thật** — `server/src/routes/*.route.ts` (29 file,
**174 endpoint**), `server/src/services/*`, `server/src/middlewares/auth.middleware.ts`
(`authorize`, `authorizeStaff`, `authorizeStaffOr`, `authorizeStaffAny`) — **không** căn cứ vào
bộ JSON test case nào. Bộ JSON trong thư mục này vẫn giữ nguyên giá trị sử dụng (`admin/`,
`appointment/`, `auth/`, `public/`, `user/`, `_examples/`), nhưng **không** tham gia vào cách
chia luồng: không có bảng “case ↔ luồng”, không tách file JSON.

Chia luồng **chỉ để chia task** cho 6 người — **cách viết test không đổi**: case vẫn bỏ vào file
`.json` ở đúng thư mục actor (`admin/` · `appointment/` · `auth/` · `public/` · `user/`), test vẫn
là file `.ts`/`.js` trong thư mục test của project (`server/tests/**`, `tests/e2e/api/**`).

| Nguyên tắc chia | Nội dung |
| --- | --- |
| **1 luồng = 1 nhóm namespace nghiệp vụ của backend** | Mỗi luồng sở hữu trọn một nhóm `*.route.ts` (và controller/service tương ứng). Không endpoint nào thuộc 2 luồng. |
| **Chia theo chuỗi nghiệp vụ** | Luồng đi theo *dữ liệu*: ai tạo – ai duyệt – ai tiêu thụ (F2 tạo tin → F3 đặt lịch & yêu cầu thuê → F4 hợp đồng → F5 hoá đơn). |
| **Độc lập khi chạy** | Mỗi luồng dựng dữ liệu **của mình** bằng chính API của luồng (hoặc seed có sẵn) rồi chạy; không mượn dữ liệu người khác ⇒ 6 người chạy song song được. |
| **Phụ thuộc chéo chỉ là dữ liệu nền** | Chỗ nào luồng B *bắt buộc* dữ liệu của luồng A (vd F3 cần KYC `APPROVED`), ghi rõ ở §4 và luồng B **tự dựng lại** dữ liệu đó (2–3 lệnh `curl`), không chờ A chạy xong. |
| **Mỗi người một DB test** | Xem §5. Chạy trên DB riêng ⇒ mọi luồng đều toàn quyền ghi/xoá dữ liệu của chính nó. |
| **Kết quả ghi tại luồng** | Log ở `docs/Report/_logs/F{n}_<slug>_<YYYY-MM-DD>.md` (§6). |

## 1. Sáu luồng

Tên luồng giữ **đúng như nhóm chốt**; số endpoint là số thật đếm từ `server/src/routes`.

| Luồng | Tên luồng | Chủ luồng | Namespace backend (số endpoint) | Tổng | FR (SRS §1.7) |
| --- | --- | --- | --- | ---: | --- |
| **F1** | **Xác thực–Hồ sơ–KYC** | **Lê Nam Khánh** | `/api/v1/auth` (13) · `/api/v1/users` (4) · `/api/v1/notifications` (5) · `/api/v1/staff` (5) · `/api/v1/admin` phần `kyc`–`users`–`blacklist`–`audit-logs` (9) | **36** | `FR-AUTH-01…11`, `FR-USER-01…07`, `FR-NOTI-01…03`, `FR-STAFF-03…06`, `FR-ADM-01/03/04/07` |
| **F2** | **Đăng tin–kiểm duyệt–tìm kiếm** | **Lê Văn Tùng** | `/api/v1/properties` (4) · `/api/v1/rooms` (7) · `/api/v1/posts` (8) · `/api/v1/favorites` (2) · `/api/v1/admin` phần `posts`–`content-filter`–`amenities`–`room-types`–`lifestyle-questions` (15) | **36** | `FR-PROP-01…03`, `FR-ROOM-01…04`, `FR-POST-01…07`, `FR-FAV-01/02`, `FR-ADM-02/05/06` |
| **F3** | **Yêu cầu thuê phòng** | **Nguyễn Thị Thanh Trúc** | `/api/v1/matching` (9) · `/api/v1/roommate-invitations` (3) · `/api/v1/appointments` (3) · `/api/v1/rental-requests` (3) · `/api/v1/chats` (5) · `/api/v1/chat-attachments` (1) | **24** | `FR-MATCH-01…05`, `FR-APPT-01…05`, `FR-REQ-01…05`, `FR-CHAT-01…05` |
| **F4** | **Hợp đồng & cư trú** | **Lê Đăng Khoa** | `/api/v1/contracts` (13) · `/api/v1/contract-termination-attachments` (1) · `/api/v1/occupancy-declarations` (6) | **20** | `FR-CTR-01…08`, `FR-OCC-01…05` |
| **F5** | **Điện nước & hoá đơn** | **Phan Quốc Hùng** | `/api/v1/meter-readings` (2) · `/api/v1/invoices` (4) · `/api/v1/statistics` (2) | **8** | `FR-INV-01…05`, `FR-STAT-01…03`, `FR-ADM-09` |
| **F6** | **Bảo trì–báo cáo–khiếu nại** | **Nguyễn Quang Huy** | `/api/v1/maintenance` (6) · `/api/v1/maintenance-tasks` (22) · `/api/v1/maintenance-images` (1) · `/api/v1/staff-marketplace` (6) · `/api/v1/reviews` (4) · `/api/v1/reports` (4) · `/api/v1/report-attachments` (1) · `/api/v1/support` (6) | **50** | `FR-MNT-01…09`, `FR-STAFF-01/02`, `FR-REV-01…04`, `FR-RPT-01…04`, `FR-SUP-01…04`, `FR-ADM-08` |
| | **6 luồng** | **6 người** | **29 route file** | **174** | **114 FR riêng luồng + 3 `FR-FILE` = 117 FR** |

> `FR-FILE-01…03` là **luật chung** cho tệp/ảnh riêng tư: `FR-FILE-01` `?token=` HMAC còn hạn +
> giới hạn quyền theo tài nguyên · `FR-FILE-02` limiter riêng và **không** ghi token vào access
> log · `FR-FILE-03` xoá asset Cloudinary tương ứng khi xoá tài nguyên (bỏ qua asset local
> `/uploads/`). Luồng nào có route tệp riêng thì tự kiểm trên route đó — F3 `chat-attachments`,
> F4 `contract-termination-attachments`, F6 `maintenance-images` + `report-attachments`. Không
> luồng nào phải chờ luồng khác.

Chi tiết từng luồng (endpoint · chuỗi chạy · dữ liệu nền · mã lỗi · lệnh · checklist):
[`flows/F1_xac-thuc-ho-so-kyc.md`](./flows/F1_xac-thuc-ho-so-kyc.md) ·
[`flows/F2_dang-tin-kiem-duyet-tim-kiem.md`](./flows/F2_dang-tin-kiem-duyet-tim-kiem.md) ·
[`flows/F3_yeu-cau-thue-phong.md`](./flows/F3_yeu-cau-thue-phong.md) ·
[`flows/F4_hop-dong-va-cu-tru.md`](./flows/F4_hop-dong-va-cu-tru.md) ·
[`flows/F5_dien-nuoc-va-hoa-don.md`](./flows/F5_dien-nuoc-va-hoa-don.md) ·
[`flows/F6_bao-tri-bao-cao-khieu-nai.md`](./flows/F6_bao-tri-bao-cao-khieu-nai.md)


## 2. Bản đồ 29 route file → luồng (không sót endpoint nào)

Cổng quyền ghi theo **đúng code** (`router.use(...)` ở đầu file + guard từng route).

| Route file (`server/src/routes/`) | Prefix | Endpoint | Luồng | Cổng quyền chính |
| --- | --- | ---: | --- | --- |
| `auth.route.ts` | `/api/v1/auth` | 13 | **F1** | public (10 route, có `authLimiter`/`loginLimiter`) + `authenticate` (3) |
| `user.route.ts` | `/api/v1/users` | 4 | **F1** | `router.use(authenticate, authorize('TENANT','LANDLORD','STAFF','ADMIN'))` |
| `notification.route.ts` | `/api/v1/notifications` | 5 | **F1** | `router.use(authenticate)` |
| `staff.route.ts` | `/api/v1/staff` | 5 | **F1** | `authenticate`; `/membership/me` mọi user; 4 route còn lại `authorize('LANDLORD')` |
| `admin.route.ts` — `kyc`, `users`, `blacklist`, `audit-logs` | `/api/v1/admin/*` | 9 | **F1** | `router.use(authenticate, authorize('ADMIN'))` |
| `property.route.ts` | `/api/v1/properties` | 4 | **F2** | `router.use(authenticate, authorizeStaff('PROPERTIES_ROOMS'))` |
| `room.route.ts` | `/api/v1/rooms` | 7 | **F2** | `router.use(authenticate, authorizeStaff('PROPERTIES_ROOMS'))` |
| `post.route.ts` | `/api/v1/posts` | 8 | **F2** | 5 route public · `authenticate` (`/my-posts`) · `authenticate` + `requireStaffPostPermission` + `postWriteLimiter` (POST/PUT/DELETE) |
| `favorite.route.ts` | `/api/v1/favorites` | 2 | **F2** | `router.use(authenticate)` |
| `admin.route.ts` — `posts`, `content-filter`, `amenities`, `room-types`, `lifestyle-questions` | `/api/v1/admin/*` | 15 | **F2** | `router.use(authenticate, authorize('ADMIN'))` |
| `matching.route.ts` | `/api/v1/matching` | 9 | **F3** | `authenticate` · `authenticateOptional` (2 route xem bài ở ghép) |
| `roommate-invitation.route.ts` | `/api/v1/roommate-invitations` | 3 | **F3** | `authenticate` + `authorize('TENANT','ADMIN','STAFF','LANDLORD')` |
| `appointment.route.ts` | `/api/v1/appointments` | 3 | **F3** | `authenticate` + `authorize('TENANT')` (tạo) · `authorizeStaffOr('APPOINTMENTS', 'TENANT', 'LANDLORD')` |
| `rental-request.route.ts` | `/api/v1/rental-requests` | 3 | **F3** | `authenticate` + `authorize('TENANT')` (tạo) · `authorizeStaffOr('APPOINTMENTS', 'TENANT', 'LANDLORD')` |
| `chat.route.ts` | `/api/v1/chats` | 5 | **F3** | `router.use(authenticate)` (service kiểm thành viên hội thoại) |
| `chatAttachment.route.ts` | `/api/v1/chat-attachments` | 1 | **F3** | HMAC token `?token=` + `attachmentLimiter` (không dùng Bearer) |
| `contract.route.ts` | `/api/v1/contracts` | 13 | **F4** | `router.use(authenticate)` + `authorizeStaffOr('APPOINTMENTS','LANDLORD')` / `authorize('TENANT')` / `authorize('ADMIN')` |
| `contractTerminationAttachment.route.ts` | `/api/v1/contract-termination-attachments` | 1 | **F4** | HMAC token + `attachmentLimiter` |
| `occupancy.route.ts` | `/api/v1/occupancy-declarations` | 6 | **F4** | `authenticate` + `authorize('TENANT')` (khai) · `authorizeStaffOr('PROPERTIES_ROOMS','LANDLORD')` (duyệt) |
| `meterReading.route.ts` | `/api/v1/meter-readings` | 2 | **F5** | `router.use(authenticate, authorizeStaff('INVOICES'))` |
| `invoice.route.ts` | `/api/v1/invoices` | 4 | **F5** | `authenticate` + `authorizeStaff('INVOICES')` (3) · `authorizeStaffOr('INVOICES','TENANT','LANDLORD')` (`/my`) |
| `statistic.route.ts` | `/api/v1/statistics` | 2 | **F5** | `authenticate` + `authorize('ADMIN')` (`/admin`) · `authorizeStaffAny()` (`/landlord`) |
| `maintenance.route.ts` | `/api/v1/maintenance` | 6 | **F6** | `maintenanceRateLimiter` + `authenticate`; tạo sự cố `authorize('TENANT')`; còn lại `authorizeStaffOr('MAINTENANCE','LANDLORD')` |
| `maintenanceTask.route.ts` | `/api/v1/maintenance-tasks` | 22 | **F6** | `authenticate` + `authorize('STAFF')` / `authorizeStaffOr('MAINTENANCE','LANDLORD')` + `taskWriteLimiter` |
| `maintenanceImage.route.ts` | `/api/v1/maintenance-images` | 1 | **F6** | HMAC token `/:kind/:id` + `imageLimiter` |
| `staffProfile.route.ts` | `/api/v1/staff-marketplace` | 6 | **F6** | `authenticate` + `authorize('STAFF')` (3) / `authorize('LANDLORD','ADMIN')` (2) / 1 route công khai |
| `review.route.ts` | `/api/v1/reviews` | 4 | **F6** | 3 GET công khai · `authenticate` (POST) |

## 3. Chuỗi nghiệp vụ của từng luồng (một dòng/luồng)

| Luồng | Chuỗi chính (dữ liệu đi qua các module) | Điểm vào | Điểm ra (dữ liệu luồng tạo ra) |
| --- | --- | --- | --- |
| **F1** | `register` → OTP email → `verify-email` → `password/set` → `login` → `/auth/me` → `refresh` (rotate) → `logout`; nhánh hồ sơ: `PUT /users/profile` → `POST /users/kyc` → admin `GET /admin/kyc` → `PATCH /admin/kyc/:id/status` → `GET /users/kyc`; nhánh quản trị: `POST /staff` (mời nhân viên) → `GET /staff/membership/me` · `PATCH /admin/users/:id/status` · `blacklist` · `audit-logs`; `notifications` | email mới | tài khoản `emailVerified` + phiên (access/refresh) + hồ sơ KYC `APPROVED` (**cổng cho F2–F6**) + membership nhân viên |
| **F2** | `POST /properties` → `POST /rooms` → `POST /posts` (`PENDING`) → admin `PATCH /admin/posts/:id/status` (`APPROVED`) → `GET /posts/search` (công khai) → `POST /favorites/:postId` → `GET /favorites`; quản trị danh mục: `amenities` · `room-types` · `lifestyle-questions` · `content-filter` | landlord | tin `APPROVED` + phòng `AVAILABLE` (**dữ liệu vào của F3**) |
| **F3** | `POST /matching/answers` + `PUT /matching/preferences` → `GET /matching/suggestions` → `POST /roommate-invitations` → `POST /appointments` → `PATCH /appointments/:id/status` (`CONFIRMED`) → `POST /rental-requests` → landlord `PATCH /rental-requests/:id/status` (`APPROVED`) → `POST /chats/conversations` → gửi tin nhắn | tenant | yêu cầu thuê `APPROVED` + phòng `RENTED` + tin `CLOSED` (**dữ liệu vào của F4**) |
| **F4** | `POST /contracts` → tenant `PATCH /contracts/:id/sign` → `PATCH /contracts/:id/status` (`ACTIVE`) → tenant `POST /occupancy-declarations` → landlord `PATCH /occupancy-declarations/:id/verify` → `POST /contracts/:id/termination-requests` (kèm ảnh) → `review`/`refund-paid`/`sign`/`force-terminate` → `renewal-requests` | landlord (từ yêu cầu thuê F3) | hợp đồng `ACTIVE` + tạm trú `VERIFIED` (**dữ liệu vào của F5**); hợp đồng `TERMINATED` → mở lại tin `RENT_OUT` (F2) |
| **F5** | `GET /meter-readings/latest` → `POST /meter-readings` → `GET /invoices/preview` → `POST /invoices/generate` → `PATCH /invoices/:id/pay` → `GET /invoices/my` · `GET /statistics/landlord` · `GET /statistics/admin` | landlord/staff `INVOICES` | hoá đơn `PAID`/`UNPAID`; thống kê doanh thu |
| **F6** | `PUT /staff-marketplace/me` → `POST /maintenance` (tenant khai sự cố) → landlord `PATCH /maintenance/:id/triage` → `POST /maintenance/:id/tasks` → `POST /maintenance-tasks/:id/applications` → `offers` → `start` → `completion` → landlord `completion/confirm` → `POST /reviews`; song song: `POST /reports` → admin `PATCH /reports/:id/resolve`; `POST /support` → admin `PATCH /support/:id` | tenant/landlord/staff | sự cố `COMPLETED` + đánh giá + ticket/report đã xử lý |

## 4. Cổng chặn & phụ thuộc chéo (lấy từ code, không phải từ tài liệu)

### 4.1 KYC gate — `services/kycGate.service.ts` (`assertKycApproved`, fail-closed)

Chưa có `kyc_submissions.status = APPROVED` ⇒ **403**. Các chỗ gọi trong code:

| File | Dòng | Chặn việc gì | Luồng bị ảnh hưởng |
| --- | --- | --- | --- |
| `services/contract.service.ts` | 31 | `POST /contracts` | **F4** |
| `services/rental-request.service.ts` | 13 | `POST /rental-requests` (tenant gửi) | **F3** |
| `services/rental-request.service.ts` | 163 | `PATCH /rental-requests/:id/status` (duyệt) | **F3** |
| `services/post.service.ts` | 75 | `POST /posts` loại `FIND_ROOMMATE` | **F2** |
| `services/roommate-invitation.service.ts` | 36, 234 | tạo / phản hồi lời mời ở ghép | **F3** |
| `services/maintenanceApplication.service.ts` | 70, 353 | thợ ứng tuyển / rút đơn | **F6** |
| `services/maintenanceWorkflow.service.ts` | 111 | thợ bắt đầu công việc | **F6** |
| `services/staffProfile.service.ts` | 101, 143 | tạo/cập nhật hồ sơ thợ (`/staff-marketplace`) | **F6** |

⇒ **F2, F3, F4, F6 đều cần `tenant` + `landlord` + `staff` có KYC `APPROVED`** (F5 cần nó
gián tiếp qua dữ liệu của F4). Seed (`server/prisma/seed.ts`) **chỉ tạo tài khoản, không tạo
KYC** ⇒ mỗi luồng tự tạo KYC bằng API thật (`POST /users/kyc` → admin
`PATCH /admin/kyc/:id/status`, §5.3). Đây là *dữ liệu nền*, không phải chờ F1.

| `report.route.ts` | `/api/v1/reports` | 4 | **F6** | `router.use(authenticate, authorize('TENANT','LANDLORD','STAFF','ADMIN'))` + `authorize('ADMIN')` (2) |
| `reportAttachment.route.ts` | `/api/v1/report-attachments` | 1 | **F6** | HMAC token + `attachmentLimiter` |
| `support.route.ts` | `/api/v1/support` | 6 | **F6** | `authenticate`; `/public` công khai; `/admin` + `PATCH /:id` `authorize('ADMIN')` |
| | **29 file** | **174** | **6 luồng** | |

> `admin.route.ts` (24 endpoint) là **ngoại lệ duy nhất** bị chia theo **module**: 9 endpoint
> tài khoản/KYC/blacklist/audit → **F1**, 15 endpoint tin đăng/lọc nội dung/danh mục → **F2**.
> Mọi file khác thuộc trọn 1 luồng. Ai thêm route vào `admin.route.ts` thì luồng sở hữu là
> luồng của **module**, không phải của file.
>
> Quyền hay bị hiểu sai: `authorizeStaff('X')` **không** cho `ADMIN` (chỉ `LANDLORD` hoặc
> `STAFF` có permission `X`) ⇒ `/properties`, `/rooms`, `/meter-readings`, `/invoices` trả
> **403** với `admin.test@rental.local`; phải dùng `landlord.test@rental.local`.

### 4.2 Các cổng khác trong service

| Cổng | Điều kiện bắt buộc | Luồng |
| --- | --- | --- |
| KYC một lần/tài khoản | đã `APPROVED` ⇒ `409 KYC_ALREADY_APPROVED`; đang chờ ⇒ `409 KYC_ALREADY_PENDING`; trùng CCCD ⇒ `409 KYC_ID_NUMBER_DUPLICATE`; đã bị xét ⇒ `409 KYC_ALREADY_REVIEWED`; `idNumber` 9 hoặc 12 chữ số; duyệt xong **xoá ảnh CCCD** | F1 |
| Tin hiển thị | `posts.status = APPROVED`, ≥ 1 ảnh, **1 tin đang hiệu lực / phòng** | F2 → F3 |
| Đặt lịch | role `TENANT`, phòng `AVAILABLE`, tin `RENT_OUT` + `APPROVED` còn hạn; chặn trùng khung giờ `CONFIRMED`; không tự đặt với chính mình (`FR-APPT-05`) | F3 |
| Yêu cầu thuê | tenant **không** còn hoá đơn `UNPAID`; chặn trùng yêu cầu đang mở; tenant + landlord đều phải KYC `APPROVED` | F3 (phụ thuộc F5) |
| Duyệt yêu cầu thuê | CAS `rooms.status AVAILABLE → RENTED`, tin `PENDING/APPROVED → CLOSED` | F3 → F2 |
| Tạo hợp đồng | cần yêu cầu thuê đã duyệt; đặt yêu cầu về `CONTRACT_READY` | F4 (từ F3) |
| Ký / kích hoạt HĐ | `sign` chỉ `TENANT`; `→ ACTIVE` cần `tenantSignedAt` (`TENANT_SIGNATURE_REQUIRED`); `ACTIVE → TERMINATED` bị chặn (phải qua `termination-requests`) | F4 |
| Chấm dứt HĐ | luồng `termination-requests` (review → refund → sign → force) → mở lại tin `RENT_OUT` mới nhất (`reopenLatestRentOutPost`: `CLOSED → APPROVED`) | F4 → F2 |
| Khai tạm trú | chỉ tenant có HĐ `ACTIVE`; bản mới ⇒ bản cũ `SUPERSEDED`; landlord verify CAS | F4 |
| Ghi chỉ số | HĐ `ACTIVE` (không có ⇒ `ROOM_NOT_RENTED`); chặn kỳ tương lai (`READING_FUTURE_DATE`) | F5 |
| Sinh hoá đơn | đủ `contract + reading + occupancy(VERIFIED) + fees`; thiếu cái nào ⇒ mã lỗi của cái đó | F5 |
| Báo sự cố | tenant phải có HĐ `ACTIVE` (không có ⇒ `403`) | F6 |
| Thợ | task `OPEN` + thợ KYC `APPROVED` + hồ sơ `staff-marketplace`; **1 task đang hoạt động / phòng** | F6 |
| Nhân viên chủ trọ | không mời được `LANDLORD`/`STAFF`; `authorizeStaff(permission)` · `authorizeStaffOr(permission, roles)` · `authorizeStaffAny()` là cổng thật | F3 `APPOINTMENTS` · F4/F6 · F5 `INVOICES` · F1 `/staff` |

### 4.3 Chỗ luồng A tạo dữ liệu cho luồng B (chỉ để biết, **không** phải chặn chạy)

`F1 KYC APPROVED` → mọi luồng · `F2 tạo tin` → F3 đặt lịch · `F3 duyệt yêu cầu thuê` → F4 tạo
hợp đồng · `F4 hợp đồng ACTIVE` → F5 ghi chỉ số & F6 báo sự cố · `F5 hoá đơn UNPAID` → F3 chặn
gửi yêu cầu thuê · `F1 membership` → cổng quyền của F3/F4/F5/F6. **Cách xử lý:** luồng nào cần
thì tự dựng lại bằng API của chính nó (§5.3) — mỗi người một DB riêng, không dùng chung gì
ngoài seed.

## 5. Vận hành: DB riêng – dựng dữ liệu – chạy

### 5.1 Mỗi người một DB test (bắt buộc)

```powershell
cd d:\RENTALMANAGEMENT-KCPM\server
npm run db:test:env -- --db-url "<chuoi-ket-noi-DB-test-CUA-BAN>"   # sinh server/.env.test (gitignored)
npm run db:test:init      # prisma db push + prisma/seed.ts (+ seed-appointment-fixtures.js)
npm run dev               # http://localhost:3000, đọc server/.env
```

- `scripts/test-env.js` (`loadTestEnv`) ưu tiên `DATABASE_URL_TEST` > `.env.test` > `.env`, và
  **từ chối** chạy nếu trùng DB dev — đúng thiết kế, đừng lách.
- `.env.test` chỉ có `DB_URL`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `OTP_PEPPER`, `OTP_PEPPER_VERSION`,
  `CORS_ORIGIN` — **không** có Cloudinary/SMTP ⇒ chạy `npm run dev` (đọc `.env`) khi cần upload
  ảnh / gửi OTP.

### 5.2 Tài khoản seed có sẵn (`server/prisma/seed.ts`) — mật khẩu chung `TestPassword123!`

| Email | Role | Ghi chú |
| --- | --- | --- |
| `admin.test@rental.local` | ADMIN | duyệt KYC/tin, xử lý report/support, thống kê admin |
| `landlord.test@rental.local` | LANDLORD | chủ `Test Property` / phòng `T-101` / tin `Test Rental Post` (`APPROVED`, `RENT_OUT`) |
| `tenant.test@rental.local` | TENANT | khách thuê chính |
| `admin01…10`, `landlord01…10`, `tenant01…10`, `staff01…10` `.test@rental.local` | theo prefix | chống truy cập chéo (IDOR) |
| Danh mục | — | `roomType "Phòng trọ tiêu chuẩn"`, amenity `Wi-Fi`, `Air conditioning` |
| **Không có** | — | **KYC** (`kyc_submissions` rỗng), hợp đồng, hoá đơn, hồ sơ thợ, membership nhân viên |


### 5.3 Dựng dữ liệu nền bằng API thật (mỗi luồng tự làm, ~2 phút)

```powershell
# 1) đăng nhập lấy token (làm cho tenant / landlord / staff / admin)
$t = (curl.exe -s -X POST http://localhost:3000/api/v1/auth/login -H "Content-Type: application/json" `
      -d '{\"email\":\"tenant.test@rental.local\",\"password\":\"TestPassword123!\"}' | ConvertFrom-Json).data.token
# 2) nộp KYC (multipart, 2 ảnh CCCD thật, idNumber 9 hoặc 12 chữ số — duy nhất mỗi tài khoản)
curl.exe -s -X POST http://localhost:3000/api/v1/users/kyc -H "Authorization: Bearer $t" `
  -F "idNumber=079203001234" -F "permanentAddress=123 Test Street" `
  -F "frontId=@C:\fixtures\cccd-truoc.jpg" -F "backId=@C:\fixtures\cccd-sau.jpg"
# 3) admin duyệt  (GET /admin/kyc để lấy kycId)
$a = (curl.exe -s -X POST http://localhost:3000/api/v1/auth/login -H "Content-Type: application/json" `
      -d '{\"email\":\"admin.test@rental.local\",\"password\":\"TestPassword123!\"}' | ConvertFrom-Json).data.token
curl.exe -s -X PATCH http://localhost:3000/api/v1/admin/kyc/<kycId>/status -H "Authorization: Bearer $a" `
  -H "Content-Type: application/json" -d '{\"status\":\"APPROVED\"}'
```

> Cần Cloudinary thật (`CLOUDINARY_*` trong `server/.env`). Thiếu ⇒ ghi **`Blocked` + lý do**,
> **không** đánh `Passed` (R4 — `Sprint_4_Plan.md` §9). KYC là **1 lần/tài khoản**: đã `APPROVED`
> ⇒ `409 KYC_ALREADY_APPROVED` ⇒ muốn dựng lại thì `npm run db:test:init` hoặc dùng tài khoản
> khác (`tenant02…10`, `landlord02…10`, `staff02…10`, `admin02…10`).

### 5.4 Chạy

- **HTTP tay** (Postman `docs/_Postman` hoặc `curl.exe`/PowerShell) theo đúng chuỗi ở §3 — đây là
  cách chính, vì **mọi luồng đều dựng trên backend thật**.
- **Suite tự động** (chạy khi muốn chắc tay, không bắt buộc): `npm --prefix server test`,
  `npm --prefix server run test:datatest`, `node scripts/run-datatest.js --strict <file>`.
- Thứ tự khi 6 người dùng **chung** 1 DB test: **F1 → F2 → F3 → F4 → F5 → F6** (F4/F5 ghi đè
  mạnh: hợp đồng, hoá đơn, chấm dứt, chỉ số theo kỳ tháng hiện tại). Tốt nhất vẫn là 6 DB riêng.

## 6. Ghi log

Mỗi chủ luồng ghi **một** file theo mẫu BL-19 tại `docs/Report/_logs/`:
`F{n}_<slug>_<YYYY-MM-DD>.md` (xem [`../Report/_logs/README.md`](../Report/_logs/README.md)).

Nội dung tối thiểu: commit đang test · DB test đã dùng · lệnh/chuỗi đã gọi · bảng kết quả **theo
endpoint** (`Passed`/`Failed`/`Blocked`/`Not Run`) · mã `BL-*` cho case lệch · thời điểm chạy.
**Chưa chạy thật ⇒ không điền số, không đánh `Passed`** (R4).

## 7. Kiểm chứng bảng §1–§2 (PowerShell — tái lập được)

```powershell
cd d:\RENTALMANAGEMENT-KCPM
Get-ChildItem server\src\routes -File | ForEach-Object {
  $c = (Select-String -LiteralPath $_.FullName -Pattern 'router\.(get|post|put|patch|delete)\s*\(' | Measure-Object).Count
  '{0,-44} {1,3}' -f $_.Name, $c
}   # tổng phải ra 174 endpoint / 29 file
```

Đối chiếu số endpoint từng luồng (F1 36 · F2 36 · F3 24 · F4 20 · F5 8 · F6 50 = 174):

```powershell
$map = @{
  F1 = @('auth','user','notification','staff')                       # 13+4+5+5 = 27 (+9 admin) = 36
  F2 = @('property','room','post','favorite')                        # 4+7+8+2  = 21 (+15 admin) = 36
  F3 = @('matching','roommate-invitation','appointment','rental-request','chat','chatAttachment')
  F4 = @('contract','contractTerminationAttachment','occupancy')
  F5 = @('meterReading','invoice','statistic')
  F6 = @('maintenance','maintenanceTask','maintenanceImage','staffProfile','review','report','reportAttachment','support')
}
$map.Keys | Sort-Object | ForEach-Object {
  $sum = ($map[$_] | ForEach-Object {
    (Select-String -LiteralPath "server\src\routes\$_.route.ts" -Pattern 'router\.(get|post|put|patch|delete)\s*\(' | Measure-Object).Count
  } | Measure-Object -Sum).Sum
  '{0}: {1}' -f $_, $sum
}   # F3 24 · F4 20 · F5 8 · F6 50; F1 27 + 9 (admin) = 36 · F2 21 + 15 (admin) = 36
```

## 8. Bộ JSON test case vẫn ở đây nguyên vẹn (23 file · 302 case)

Chia luồng **không** thay thế bộ JSON: `docs/_DataTest/**/*.json` vẫn là **nơi lưu test case
chính thức** (23 file / 302 case + 2 case mẫu trong `_examples/example.json`), vẫn dùng cho
harness `test:datatest:strict`, `docs/_Excel` và Postman. Khi chạy một luồng thì **tra case theo
module** ở bảng dưới — bảng này là *chỉ dẫn tra cứu theo endpoint*, không phải bảng “case ↔ luồng”
và không dùng làm căn cứ chia luồng (§ đầu tài liệu).

| File JSON | Case | Endpoint trong file | Tra khi chạy |
| --- | ---: | --- | --- |
| `auth/auth-login.json` | 5 | `/auth/login` | F1 |
| `auth/auth-register.json` | 5 | `/auth/register` | F1 |
| `auth/auth-verify.json` | 14 | `/auth/verify-email`, `/auth/password/set`, `/auth/register` | F1 |
| `auth/auth-refresh-logout.json` | 8 | `/auth/refresh`, `/auth/logout` | F1 |
| `auth/auth-rbac.json` | 42 | 17 endpoint: `/admin/users`, `/staff`, `/staff-marketplace*`, `/statistics/*`, `/support/*`, `/reports*`, `/appointments*`, `/rental-requests`, `/posts/:id`, `/properties/:id`, `/properties/my`, `/rooms` | **dùng chung F1–F6** (RBAC/IDOR) |
| `user/user-profile.json` | 6 | `/auth/me`, `/users/profile` | F1 |
| `user/kyc-flow.json` | 23 | `/users/kyc`, `/admin/kyc*`, `/rental-requests` (KYC gate) | F1 (chạm F3) |
| `admin/kyc-approval.json` | 9 | `/admin/kyc`, `/admin/kyc/:id`, `/admin/kyc/:id/status` | F1 |
| `user/staff-membership.json` | 20 | `/staff`, `/staff/:id`, `/staff/membership/me` + `/invoices/generate`, `/maintenance/:id/status` | F1 (chạm F5, F6) |
| `public/access-guard.json` | 3 | `/auth/me`, `/posts/my-posts`, `/users/kyc` | F1 |
| `public/kyc-guard.json` | 2 | `/users/kyc`, `/admin/kyc` | F1 |
| `public/post-search.json` | 11 | `/posts`, `/posts/:id`, `/posts/search` | F2 |
| `public/post-search-bva.json` | 13 | `/posts/search` (biên BVA/RBVA) | F2 |
| `user/post-lifecycle.json` | 11 | `/posts`, `/posts/:id` + `/contracts`, `/contracts/:id/status` | F2 (chạm F4) |
| `admin/post-moderation.json` | 9 | `/admin/posts/pending`, `/admin/posts/:id/status`, `/admin/content-filter` | F2 |
| `user/user-favorites.json` | 5 | `/favorites`, `/favorites/:postId` | F2 |
| `appointment/appointment.json` | 24 | `/appointments`, `/appointments/:id/status`, `/appointments/my` | F3 |
| `appointment/appointment-self-booking.json` | 7 | `/appointments` + unit `appointmentService.createAppointment` | F3 |
| `appointment/rental-request.json` | 21 | `/rental-requests`, `/rental-requests/:id/status`, `/rental-requests/my` | F3 |
| `user/contract-lifecycle.json` | 24 | 11 endpoint `/contracts*` (ký, trạng thái, gia hạn, chấm dứt, hoàn cọc) | F4 |
| `user/occupancy-flow.json` | 12 | `/occupancy-declarations*` (tạo, `/my`, `/room/:roomId`, verify, reject) | F4 |
| `user/invoice-flow.json` | 16 | `/meter-readings`, `/meter-readings/latest`, `/invoices/preview`, `/invoices/generate`, `/invoices/my`, `/invoices/:id/pay` | F5 |
| `public/protected-attachments.json` | 12 | `/chat-attachments/*`, `/contract-termination-attachments/*`, `/maintenance-images/*`, `/report-attachments/*` (HMAC token) | **F3 · F4 · F6** |
| `_examples/example.json` | 2 mẫu | `/posts/search` | mẫu định dạng, không chạy |

### 8.1 Chỗ bộ JSON còn thiếu so với endpoint từng luồng (để chủ luồng bổ sung)

| Luồng | Chưa có file JSON nào cho |
| --- | --- |
| F1 | `/notifications` (5 endpoint), `/admin/blacklist`, `/admin/audit-logs` |
| F2 | `/properties` (4), `/rooms` (7) — chỉ có case RBAC trong `auth-rbac.json`; `/admin/amenities`, `/admin/room-types`, `/admin/lifestyle-questions` |
| F3 | `/matching` (9), `/roommate-invitations` (3), `/chats` (5) |
| F5 | `/statistics/landlord`, `/statistics/admin` (chỉ có case RBAC trong `auth-rbac.json`) |
| F6 | `/maintenance` (6), `/maintenance-tasks` (22), `/reviews` (4) — `/staff-marketplace` mới chỉ có case RBAC |

Thêm case mới **đúng thư mục actor + đúng quy tắc** ở [`README.md`](./README.md) (mục *Quy tắc khi
thêm case mới*: `case_id` duy nhất toàn repo, không secret, ghi `executionStatus`/`actualResult`/`notes`
vào chính case). **Không** bỏ JSON vào `flows/` — `flows/` chỉ là đặc tả để chia task; file JSON
luôn nằm ở `docs/_DataTest/<actor>/` (`admin/` · `appointment/` · `auth/` · `public/` · `user/`)
như trước giờ, và test vẫn là file `.ts`/`.js` trong thư mục test của project.

## Liên kết

- 6 file luồng: [`flows/`](./flows) · chỉ mục nhanh: [`E2E_FLOWS.md`](./E2E_FLOWS.md)
- Bộ dữ liệu case JSON + định dạng: [`README.md`](./README.md) (nơi lưu case chính thức — không dùng để chia luồng)
- Quy ước log kiểm thử: [`../Report/_logs/README.md`](../Report/_logs/README.md)
- Kế hoạch Sprint 04: [`../Report/Sprint_4_Plan.md`](../Report/Sprint_4_Plan.md) §8.1 · task Jira: [`../Report/Sprint_4_Jira_Tasks.md`](../Report/Sprint_4_Jira_Tasks.md)
- Mức độ kiểm thử L1–L5, độc lập thiết kế test, môi trường DB test: [`../TESTING.md`](../TESTING.md) §4–§6
- Yêu cầu & use case: [`../_SRS/SRS-RENTALMANAGEMENT-KCPM.md`](../_SRS/SRS-RENTALMANAGEMENT-KCPM.md) §1.7, §4, §8

