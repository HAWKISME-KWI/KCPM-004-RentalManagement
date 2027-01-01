# K0H2-20: Đối chiếu route backend và request Postman

## 1. Kết luận

Backend không thiếu endpoint nào so với collection Postman: **174 khai báo `router.<method>(` của 29 file route đều có request tương ứng**, cộng `GET /health` trong `app.ts`.

Theo tiêu chí của task, kết quả là **0 request thiếu**, không thêm request nào và đóng BL-10 kèm bảng đối chiếu này.

Đối chiếu trên nhánh `Sprint-02`, commit `4feb04e`.

**Nguồn:**
- `server/src/app.ts`
- `server/src/routes/*.route.ts`
- `docs/_Postman/collections/RENTALMANAGEMENT-KCPM API/**/*.request.yaml`

## 2. Số liệu trước và sau

Số request, folder và biến environment không đổi, nên `docs/_Postman/README.md` (203 request, 26 folder, 81 biến) vẫn đúng.

| Mục | Trước | Sau |
|---|---:|---:|
| Request | 203 | 203 (không thêm) |
| Folder nghiệp vụ | 26 | 26 |
| Biến environment | 81 | 81 |
| Khai báo `router.<method>(` | 174 | 174 |
| Endpoint backend chưa có request | — | **0** |

Ngoài 174 route trong router còn có `GET /health` trong `app.ts`; endpoint này cũng đã có request trong folder `00. System`.

## 3. Tổng hợp theo file route

Cả 29 file route đều có đủ request, không file nào thiếu.

| File route | Prefix | Số route | Có request |
|---|---|---:|---:|
| `maintenanceImage.route.ts` | `/api/v1/maintenance-images` | 1 | 1 |
| `chatAttachment.route.ts` | `/api/v1/chat-attachments` | 1 | 1 |
| `reportAttachment.route.ts` | `/api/v1/report-attachments` | 1 | 1 |
| `contractTerminationAttachment.route.ts` | `/api/v1/contract-termination-attachments` | 1 | 1 |
| `auth.route.ts` | `/api/v1/auth` | 13 | 13 |
| `property.route.ts` | `/api/v1/properties` | 4 | 4 |
| `room.route.ts` | `/api/v1/rooms` | 7 | 7 |
| `post.route.ts` | `/api/v1/posts` | 8 | 8 |
| `admin.route.ts` | `/api/v1/admin` | 24 | 24 |
| `appointment.route.ts` | `/api/v1/appointments` | 3 | 3 |
| `contract.route.ts` | `/api/v1/contracts` | 13 | 13 |
| `meterReading.route.ts` | `/api/v1/meter-readings` | 2 | 2 |
| `invoice.route.ts` | `/api/v1/invoices` | 4 | 4 |
| `chat.route.ts` | `/api/v1/chats` | 5 | 5 |
| `notification.route.ts` | `/api/v1/notifications` | 5 | 5 |
| `matching.route.ts` | `/api/v1/matching` | 9 | 9 |
| `review.route.ts` | `/api/v1/reviews` | 4 | 4 |
| `user.route.ts` | `/api/v1/users` | 4 | 4 |
| `favorite.route.ts` | `/api/v1/favorites` | 2 | 2 |
| `report.route.ts` | `/api/v1/reports` | 4 | 4 |
| `statistic.route.ts` | `/api/v1/statistics` | 2 | 2 |
| `support.route.ts` | `/api/v1/support` | 6 | 6 |
| `maintenance.route.ts` | `/api/v1/maintenance` | 6 | 6 |
| `rental-request.route.ts` | `/api/v1/rental-requests` | 3 | 3 |
| `roommate-invitation.route.ts` | `/api/v1/roommate-invitations` | 3 | 3 |
| `staff.route.ts` | `/api/v1/staff` | 5 | 5 |
| `staffProfile.route.ts` | `/api/v1/staff-marketplace` | 6 | 6 |
| `maintenanceTask.route.ts` | `/api/v1/maintenance-tasks` | 22 | 22 |
| `occupancy.route.ts` | `/api/v1/occupancy-declarations` | 6 | 6 |
| **Tổng** | | **174** | **174** |

## 4. Bảng chi tiết các nhóm Sprint-02 và admin

Mỗi route ở dưới đều có ít nhất một request; route dùng chung có thể có nhiều request (ví dụ phục vụ bước chuẩn bị dữ liệu).

### 4.1. Appointments: `/api/v1/appointments` (3/3)

| Route | Request Postman |
|---|---|
| `POST /api/v1/appointments` (`appointment.route.ts:11`) | `06. Appointments / Create appointment` |
| `GET /api/v1/appointments/my` (`appointment.route.ts:12`) | `06. Appointments / Get my appointments` |
| `PATCH /api/v1/appointments/:id/status` (`appointment.route.ts:13`) | `06. Appointments / Update appointment status` |

### 4.2. Rental requests: `/api/v1/rental-requests` (3/3)

| Route | Request Postman |
|---|---|
| `POST /api/v1/rental-requests` (`rental-request.route.ts:9`) | `07. Rental requests / Create rental request` |
| `GET /api/v1/rental-requests/my` (`rental-request.route.ts:14`) | `07. Rental requests / Get my rental requests` |
| `PATCH /api/v1/rental-requests/:id/status` (`rental-request.route.ts:19`) | `07. Rental requests / Update rental request status`; `25. Cleanup / Cancel approved rental request (LANDLORD)` |

### 4.3. Contracts: `/api/v1/contracts` (13/13)

| Route | Request Postman |
|---|---|
| `POST /api/v1/contracts` (`contract.route.ts:22`) | `05. Contracts / Create contract` |
| `PATCH /api/v1/contracts/:id/sign` (`contract.route.ts:23`) | `05. Contracts / Sign contract (TENANT)` |
| `GET /api/v1/contracts/my` (`contract.route.ts:28`) | `05. Contracts / Get my contracts` |
| `GET /api/v1/contracts/termination-requests` (`contract.route.ts:35`) | `05. Contracts / List termination requests` |
| `POST /api/v1/contracts/:id/termination-requests` (`contract.route.ts:41`) | `05. Contracts / Create termination request` |
| `PATCH /api/v1/contracts/termination-requests/:requestId/review` (`contract.route.ts:49`) | `05. Contracts / Review termination request (ADMIN)` |
| `PATCH /api/v1/contracts/termination-requests/:requestId/refund-paid` (`contract.route.ts:55`) | `05. Contracts / Confirm deposit refund` |
| `PATCH /api/v1/contracts/termination-requests/:requestId/sign` (`contract.route.ts:60`) | `05. Contracts / Sign termination request` |
| `PATCH /api/v1/contracts/termination-requests/:requestId/force-terminate` (`contract.route.ts:65`) | `25. Cleanup / Force terminate (ADMIN)` |
| `GET /api/v1/contracts/renewal-requests` (`contract.route.ts:72`) | `05. Contracts / List renewal requests` |
| `POST /api/v1/contracts/:id/renewal-requests` (`contract.route.ts:78`) | `05. Contracts / Create renewal request` |
| `PATCH /api/v1/contracts/renewal-requests/:requestId/respond` (`contract.route.ts:84`) | `05. Contracts / Respond renewal request` |
| `PATCH /api/v1/contracts/:id/status` (`contract.route.ts:92`) | `05. Contracts / Update contract status` |

### 4.4. Invoices và meter readings (6/6)

| Route | Request Postman |
|---|---|
| `GET /api/v1/invoices/preview` (`invoice.route.ts:11`) | `08. Occupancy, meter readings & Invoices / Preview invoice` |
| `POST /api/v1/invoices/generate` (`invoice.route.ts:12`) | `08 / Generate invoice` |
| `PATCH /api/v1/invoices/:id/pay` (`invoice.route.ts:13`) | `08 / Mark invoice paid` |
| `GET /api/v1/invoices/my` (`invoice.route.ts:15`) | `08 / Get my invoices` |
| `GET /api/v1/meter-readings/latest` (`meterReading.route.ts:9`) | `08 / Get latest meter reading` |
| `POST /api/v1/meter-readings` (`meterReading.route.ts:10`) | `08 / Create meter reading` |

### 4.5. Occupancy declarations: `/api/v1/occupancy-declarations` (6/6)

| Route | Request Postman |
|---|---|
| `POST /api/v1/occupancy-declarations` (`occupancy.route.ts:18`) | `13. Occupancy declarations / Declare occupancy`; `Declare occupancy again (for reject)`; `08 / Declare occupancy (for invoice)` |
| `GET /api/v1/occupancy-declarations/my` (`occupancy.route.ts:19`) | `13 / Get my declarations` |
| `GET /api/v1/occupancy-declarations/room/:roomId` (`occupancy.route.ts:29`) | `13 / Get room occupancy` |
| `GET /api/v1/occupancy-declarations/pending` (`occupancy.route.ts:35`) | `13 / List pending declarations` |
| `PATCH /api/v1/occupancy-declarations/:id/verify` (`occupancy.route.ts:36`) | `13 / Verify declaration`; `08 / Verify occupancy (for invoice)` |
| `PATCH /api/v1/occupancy-declarations/:id/reject` (`occupancy.route.ts:37`) | `13 / Reject declaration` |

### 4.6. Staff management: `/api/v1/staff` (5/5)

| Route | Request Postman |
|---|---|
| `GET /api/v1/staff/membership/me` (`staff.route.ts:12`) | `12. Staff management (membership) / Get my membership` |
| `GET /api/v1/staff` (`staff.route.ts:17`) | `12 / List staff members` |
| `POST /api/v1/staff` (`staff.route.ts:18`) | `12 / Invite staff` |
| `PATCH /api/v1/staff/:id` (`staff.route.ts:19`) | `12 / Update staff permissions` |
| `DELETE /api/v1/staff/:id` (`staff.route.ts:20`) | `12 / Remove staff` |

### 4.7. Admin: `/api/v1/admin` (24/24)

| Route | Request Postman |
|---|---|
| `GET /api/v1/admin/posts/pending` (`admin.route.ts:13`) | `22. Admin / Get pending posts` |
| `PATCH /api/v1/admin/posts/:id/status` (`admin.route.ts:14`) | `22 / Reject roommate post (ADMIN)`; `04. Posts / Approve roommate post (ADMIN, early)` |
| `DELETE /api/v1/admin/posts/:id` (`admin.route.ts:15`) | `25. Cleanup / Delete post (ADMIN)` |
| `GET /api/v1/admin/users` (`admin.route.ts:16`) | `22 / List users` |
| `PATCH /api/v1/admin/users/:id/status` (`admin.route.ts:17`) | `22 / Update user status` |
| `GET /api/v1/admin/kyc` (`admin.route.ts:18`) | `22 / List KYC submissions` |
| `GET /api/v1/admin/kyc/:id` (`admin.route.ts:19`) | `22 / Get KYC by id` |
| `PATCH /api/v1/admin/kyc/:id/status` (`admin.route.ts:20`) | `02. Users & KYC / Approve KYC (ADMIN)`; `Approve staff KYC (ADMIN)` |
| `GET /api/v1/admin/audit-logs` (`admin.route.ts:21`) | `22 / Get audit logs` |
| `GET /api/v1/admin/content-filter` (`admin.route.ts:22`) | `22 / List content filter keywords` |
| `POST /api/v1/admin/content-filter` (`admin.route.ts:23`) | `22 / Add content filter keyword` |
| `DELETE /api/v1/admin/content-filter/:id` (`admin.route.ts:24`) | `22 / Delete content filter keyword` |
| `GET /api/v1/admin/amenities` (`admin.route.ts:25`) | `22 / List amenities` |
| `POST /api/v1/admin/amenities` (`admin.route.ts:26`) | `22 / Create amenity` |
| `DELETE /api/v1/admin/amenities/:id` (`admin.route.ts:27`) | `22 / Delete amenity` |
| `GET /api/v1/admin/room-types` (`admin.route.ts:28`) | `22 / List room types` |
| `POST /api/v1/admin/room-types` (`admin.route.ts:29`) | `22 / Create room type` |
| `GET /api/v1/admin/lifestyle-questions` (`admin.route.ts:30`) | `22 / List lifestyle questions (ADMIN)` |
| `POST /api/v1/admin/lifestyle-questions` (`admin.route.ts:31`) | `22 / Create lifestyle question`; `14. Matching & Roommates / Create lifestyle question (bootstrap)` |
| `PATCH /api/v1/admin/lifestyle-questions/:id` (`admin.route.ts:32`) | `22 / Update lifestyle question` |
| `DELETE /api/v1/admin/lifestyle-questions/:id` (`admin.route.ts:33`) | `22 / Delete lifestyle question` |
| `GET /api/v1/admin/blacklist` (`admin.route.ts:35`) | `22 / List blacklist` |
| `POST /api/v1/admin/blacklist` (`admin.route.ts:36`) | `22 / Add to blacklist` |
| `DELETE /api/v1/admin/blacklist/:id` (`admin.route.ts:37`) | `22 / Remove from blacklist` |

**Quy ước tên ngắn:** số đứng trước dấu `/` là số thứ tự folder trong collection (`08` = Occupancy, meter readings & Invoices; `13` = Occupancy declarations; `12` = Staff management; `22` = Admin).

## 5. Ghi chú

- `GET /api/v1/maintenance-images/:kind/:id` có 2 request (`issue`, `task`) trong folder `24`.
- `GET /api/v1/reviews/:targetType/:targetId` được phủ bằng request `Get reviews of a post`. Route nhận thêm `USER`, `ROOM`, `TASK`, nhưng đây là cùng một endpoint nên không tính là thiếu; theo yêu cầu task không thêm request chỉ để đủ số.
- Hai request không thuộc `router.<method>`: Socket.IO handshake và Swagger UI (folder `00. System`).
- Quét `.request.yaml`: không có token (`eyJ…`) và không có UUID cố định; email chỉ xuất hiện trong phần mô tả.
- Ba request từng gắn cứng mật khẩu test:
  - Register (TENANT) và Set password (grant): `TestPassword123!`.
  - Reset password: `TestPassword456!`.

  Đã đổi cả ba sang `{{defaultPassword}}`; thay đổi nằm trong nhánh `K0H2-20`, kèm bản JSON xuất lại bằng `npm run postman:export`.

## 6. Cách kiểm tra lại

Hai tiêu chí về script được kiểm ở thư mục gốc repo, sau khi áp dụng thay đổi mật khẩu:

| Lệnh | Kết quả đạt |
|---|---|
| `npm ci` rồi `npm run test:scripts` | 32/32 test đạt, 0 lỗi (đã chạy trên nhánh `K0H2-20`, 31/12/2026) |
| `npm run postman:export` chạy hai lần | Lần hai không làm đổi thêm file nào so với lần một |
| Tìm `TestPassword` trong `docs/_Postman/collections` | Không còn kết quả |