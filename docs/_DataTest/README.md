# `_DataTest` — Dữ liệu kiểm thử dùng chung

Thư mục này chứa **dữ liệu test dạng JSON**, tách khỏi code test. Mỗi file mô tả
một nhóm test case (thường là một module/endpoint) để:

- **unit/integration test** của server (`server/tests/**`) và **unit test** của
  client (`client/tests/**`) cùng đọc một nguồn dữ liệu, không lặp lại fixture;
- **API E2E (CodeceptJS)** trong `tests/e2e/api/**` chạy lại đúng bộ dữ liệu đó;
- **Postman collection** (`docs/_Postman`) đối chiếu thủ công cùng input/expected;
- **file Excel** trong `docs/_Excel` tham chiếu tới `case_id` để làm test report.

> Quy ước: **code test nằm trong thư mục test của từng project**
> (`server/tests/`, `client/tests/`, `tests/e2e/`), còn `docs/_DataTest` chỉ chứa
> **dữ liệu**. Không đặt file `.test.ts`/`_test.ts` ở đây.

Các tài liệu **phân công & cách chạy** (không phải dữ liệu case, **không** tính vào 23 file / 302 case):

- [`MAIN_FLOWS.md`](./MAIN_FLOWS.md) — **chia 6 luồng chính theo backend thật**: 29 route file /
  **174 endpoint**, 6 người / 6 luồng (36 · 36 · 24 · 20 · 8 · 50), 117 FR + bản đồ route file,
  cổng chặn (KYC gate, `authorizeStaff`, …), cách dựng dữ liệu nền và kiểm chứng số endpoint.
- [`flows/`](./flows) — **6 file luồng** (F1…F6): endpoint + guard, chuỗi chạy chính, dữ liệu nền,
  mã lỗi phải kiểm, lệnh chạy và checklist độc lập.
- [`E2E_FLOWS.md`](./E2E_FLOWS.md) — chỉ mục lớp 2: bảng 6 luồng ↔ người ↔ file ↔ số bước chính
  ↔ file log.

> Bộ JSON trong thư mục này **không** tham gia vào cách chia luồng (không có bảng “case ↔ luồng”);
> nó vẫn giữ nguyên giá trị dùng cho harness/suite và cho `docs/_Excel`.

## Cấu trúc

```text
docs/_DataTest
├── _examples/
│   └── example.json                # MẪU ĐỊNH DẠNG (2 case thật, không chạy trực tiếp)
├── admin/                          # actor ADMIN
│   ├── kyc-approval.json           # 9 case duyệt/từ chối hồ sơ KYC
│   └── post-moderation.json        # 9 case kiểm duyệt tin đăng + RBAC admin
├── appointment/                    # module lịch hẹn & yêu cầu thuê (K0H2-11, K0H2-19)
│   ├── appointment-self-booking.json # 7 case nhánh chặn tự đặt lịch (4 HTTP + 3 unit test)
│   ├── appointment.json            # 24 case lịch hẹn xem phòng
│   └── rental-request.json         # 21 case yêu cầu thuê (duyệt → sinh hợp đồng nháp)
├── auth/
│   ├── auth-login.json             # 5 case đăng nhập
│   ├── auth-rbac.json              # 42 case phân quyền theo role & chống IDOR
│   ├── auth-refresh-logout.json    # 8 case refresh token rotation & logout
│   ├── auth-register.json          # 5 case đăng ký + validate
│   └── auth-verify.json            # 14 case xác thực OTP, resend, đặt mật khẩu
├── public/
│   ├── access-guard.json           # 3 case route bảo vệ khi thiếu token
│   ├── kyc-guard.json              # 2 case route KYC khi thiếu token
│   ├── post-search-bva.json        # 13 case biên bộ lọc tìm kiếm (BVA/RBVA)
│   ├── post-search.json            # 11 case danh sách / tìm kiếm / chi tiết tin
│   └── protected-attachments.json  # 12 case tải tệp đính kèm riêng tư (HMAC token, K0H2-14)
├── user/
│   ├── contract-lifecycle.json     # 24 case vòng đời hợp đồng (ký 2 bên, gia hạn, chấm dứt, hoàn cọc)
│   ├── invoice-flow.json           # 16 case chỉ số điện/nước, hoá đơn, xác nhận thanh toán
│   ├── kyc-flow.json               # 23 case nộp KYC, validate CCCD, KYC gate
│   ├── occupancy-flow.json         # 12 case khai báo tạm trú & xác nhận của chủ trọ
│   ├── post-lifecycle.json         # 11 case vòng đời tin đăng & từ khoá cấm
│   ├── staff-membership.json       # 20 case membership & phân quyền nhân viên (K0H2-14)
│   ├── user-favorites.json         # 5 case lưu/bỏ lưu tin yêu thích
│   └── user-profile.json           # 6 case hồ sơ cá nhân
└── README.md
```

### Bộ dữ liệu hiện có (23 file · 302 case)

| File | Actor | Số case | 2xx/3xx | 4xx/5xx | Phạm vi |
| --- | --- | ---: | ---: | ---: | --- |
| `admin/kyc-approval.json` | `admin` | 9 | 6 | 3 | Duyệt/từ chối hồ sơ KYC, khoá ảnh CCCD sau khi duyệt, chặn duyệt lại, danh sách KYC theo filter, signed URL ảnh. |
| `admin/post-moderation.json` | `user`, `admin` | 9 | 4 | 5 | RBAC route admin (LANDLORD/TENANT bị 403), hàng đợi tin `PENDING`, duyệt/từ chối tin, từ khoá content filter. |
| `appointment/appointment-self-booking.json` | `landlord`, `tenant`, `public` | 7 | 0 | 7 | Nhánh chặn tự đặt lịch phòng của chính mình (4 case HTTP + 3 unit test `appointmentService.createAppointment`, K0H2-19). |
| `appointment/appointment.json` | `tenant`, `landlord`, `tenant_other`, `staff` | 24 | 8 | 16 | Đặt lịch xem phòng (validate thời gian, roomId, tin không hợp lệ), chuyển trạng thái `PENDING → CONFIRMED → COMPLETED`/`CANCELLED`, RBAC & chống truy cập chéo lịch hẹn. |
| `appointment/rental-request.json` | `tenant`, `tenant02`, `landlord`, `landlord_other` | 21 | 7 | 14 | Gửi yêu cầu thuê (KYC gate, chặn khi còn hoá đơn `UNPAID`, biên `leaseTermMonths`), trùng yêu cầu 409, duyệt/từ chối của chủ trọ, sinh hợp đồng nháp, RBAC/IDOR. |
| `auth/auth-login.json` | `auth` | 5 | 1 | 4 | Đăng nhập thành công, sai mật khẩu, validate email/password, email không tồn tại. |
| `auth/auth-rbac.json` | `tenant`, `landlord`, `staff`, `public`, `admin`, `landlord_other`, `tenant_other` | 42 | 9 | 33 | Phân quyền theo role (ADMIN/LANDLORD/STAFF/TENANT) và chống truy cập chéo (IDOR) giữa các tenant/landlord. |
| `auth/auth-refresh-logout.json` | `auth` | 8 | 2 | 6 | Refresh token hợp lệ (xoay vòng token), dùng lại token cũ đã xoay vòng, token đã thu hồi sau logout. |
| `auth/auth-register.json` | `auth` | 5 | 1 | 4 | Biên `fullName` 50/51, email trùng, password 5 ký tự, SĐT sai định dạng. |
| `auth/auth-verify.json` | `auth` | 14 | 3 | 11 | Xác thực OTP (sai/đúng/hết hạn/đã dùng/khoá sau 5 lần sai), resend OTP, đặt mật khẩu bằng `passwordSetupGrant`. |
| `public/access-guard.json` | `public` | 3 | 0 | 3 | `/auth/me`, `/posts/my-posts`, `/users/kyc` khi thiếu Bearer token. |
| `public/kyc-guard.json` | `public` | 2 | 0 | 2 | Route KYC (`/users/kyc`, danh sách KYC admin) khi thiếu Bearer token. |
| `public/post-search-bva.json` | `public` | 13 | 5 | 8 | Biên `minPrice`/`maxPrice`/`minArea`/`maxArea`, toạ độ `lat`/`lng`, bán kính, `roomTypeId`, từ khoá kỳ lạ (BVA/RBVA). |
| `public/post-search.json` | `public` | 11 | 5 | 6 | Danh sách tin, lọc `postType`, tìm kiếm + meta, tìm theo bản đồ, validate `page`/`limit`/`radius`/`roomTypeId`, chi tiết tin 200/404. |
| `public/protected-attachments.json` | `public` | 12 | 6 | 6 | Tải tệp đính kèm riêng tư (chat, report, chấm dứt hợp đồng, bảo trì) bằng HMAC token, header bảo mật, chặn token sai/hết hạn/chéo (K0H2-14). |
| `user/contract-lifecycle.json` | `user`, `admin` | 24 | 11 | 13 | Tạo hợp đồng `PENDING` (phòng chuyển `RENTED`), ký 2 bên, biên `startDate`/`endDate`/`depositPaid`, gia hạn & yêu cầu chấm dứt, xác nhận hoàn cọc, `forceTerminate` của ADMIN, RBAC/IDOR hợp đồng. |
| `user/invoice-flow.json` | `user` | 16 | 7 | 9 | Ghi chỉ số điện/nước theo kỳ (`month` 1–12, chỉ số đầu ≤ cuối), xem trước/sinh hoá đơn, xác nhận thanh toán `UNPAID → PAID`, RBAC & IDOR hoá đơn. |
| `user/kyc-flow.json` | `user` | 23 | 5 | 18 | Nộp KYC (CCCD 9–20 số, 2 ảnh), biên `idNumber`/`permanentAddress`, nộp lại hồ sơ `REJECTED`, trùng CCCD, xem KYC của mình, KYC gate, RBAC route admin KYC. |
| `user/occupancy-flow.json` | `user` | 12 | 7 | 5 | Khai báo tạm trú của người thuê có hợp đồng `ACTIVE`, xác nhận/từ chối của chủ trọ, RBAC & chống khai báo thay người khác. |
| `user/post-lifecycle.json` | `user`, `public` | 11 | 4 | 7 | Vòng đời tin `PENDING → APPROVED → CLOSED → APPROVED`, từ khoá cấm, RBAC tác giả, KYC gate khi đăng tin ở ghép. |
| `user/staff-membership.json` | `user` | 20 | 7 | 13 | Quản lý `StaffMembership` & phân quyền nhân viên (`PROPERTIES_ROOMS`, `MAINTENANCE`, `INVOICES`), RBAC và chống IDOR giữa chủ trọ (K0H2-14). |
| `user/user-favorites.json` | `user`, `public` | 5 | 3 | 2 | Lưu/bỏ lưu tin yêu thích, danh sách yêu thích, `postId` không tồn tại, guard khi thiếu token. |
| `user/user-profile.json` | `user` | 6 | 2 | 4 | `/auth/me`, cập nhật hồ sơ hợp lệ, validate `fullName`/`bio`/`phone`/`dob`. |

Tổng: **23 file / 302 case** (103 case expected 2xx–3xx, 199 case expected 4xx–5xx), chưa tính
2 case mẫu trong `_examples/example.json`. Theo actor: `admin` 27, `auth` 32,
`public` 46, `user` 114; các file khai báo actor theo vai trò cụ thể (`auth-rbac`,
`appointment/*`): `tenant` 32, `landlord` 23, `tenant02` 12, `staff` 8,
`tenant_other` 4, `landlord_other` 4.

- Chọn thư mục theo **actor gọi API**, không theo role của người dùng cuối.
- Tên file: `<module>-<loại-test>.json` viết thường, nối bằng `-`, ví dụ:
  `auth-login.json`, `invoice-bva.json`, `maintenance-task-flow.json`.
- Một file là **một mảng JSON** các case; `case_id` phải **duy nhất toàn repo**.

## Định dạng một case

Xem mẫu đầy đủ tại [`_examples/example.json`](_examples/example.json). Các field:

| Field | Bắt buộc | Ý nghĩa |
| --- | --- | --- |
| `case_id` | ✅ | ID duy nhất, quy ước `<MODULE>-<LOẠI>-<SỐ>`, ví dụ `AUTH-DATA-BVA-001`. |
| `description` | ✅ | Mô tả ngắn của case (tiếng Việt hoặc tiếng Anh đều được). |
| `actor` | ✅ | `admin` \| `auth` \| `public` \| `user` — quyết định thư mục và token dùng khi chạy. Riêng `appointment/*` (K0H2-11) khai báo actor theo vai trò cụ thể đang gọi API: `tenant`, `tenant02`, `tenant_other`, `landlord`, `landlord_other`, `staff` (dùng cho case RBAC/IDOR). |
| `preconditions` | ✅ | Danh sách điều kiện dữ liệu phải có trước (xem bảng bên dưới). Mảng rỗng nếu không cần. |
| `request` | ✅ | `method`, `endpoint`, `headers`, `path`, `query`, `body`. |
| `expected` | ✅ | `status`, `json_paths`, `json_absent`, `validation_errors`, `database_change`. |
| `capture` | ✅ | Map `tên_biến` → JSON path của response để case sau dùng lại. `{}` nếu không cần. |
| `executionStatus` | — | Tuỳ chọn. Kết quả lần chạy gần nhất: `Not Run` (mặc định) \| `Passed` \| `Failed` \| `Blocked` \| `Skipped`. |
| `actualResult` | — | Tuỳ chọn. Kết quả thực tế quan sát được (HTTP code + message) khi chạy case. |
| `notes` | — | Tuỳ chọn. Ghi chú kiểm chứng / bug ID / tên test file đã phủ case này. |

Theo trạng thái lưu trong JSON sau đợt chốt Sprint-03 (`K0H2-24`, ngày 01/01/2027,
Nguyễn Thị Thanh Trúc xác nhận lại sau khi `K0H2-16` merge):

- **Phạm vi 20 file gốc Sprint-02 (263 case):** **263/263 `Passed`**, **0 `Failed`**,
  **0 `Not Run`** (`expected.status = 400`: 31 case, `expected.status = 422`: 56 case).
  Cả 6 case từng `Failed` (`METER-BVA-001`, `METER-BVA-002`, `METER-BVA-003`,
  `INV-EP-001`, `INV-EP-002`, `OCC-EP-011`) đã được xác nhận lại qua HTTP trên DB dev
  (đều trả HTTP 422 đúng đặc tả); `INV-EP-001` đã chốt kỳ vọng `422` theo `K0H2-16`;
  harness strict (`npm --prefix server run test:datatest:strict`) pass **38/38** trên DB test riêng.
- **Toàn bộ 23 file hiện có trên `Sprint-03` (302 case — cộng thêm 3 file mới của
  `K0H2-19` & `K0H2-14`):** **300 `Passed`**, **1 `Failed`**, **1 `Blocked`**,
  **0 `Not Run`** (`expected.status = 400`: 37 case, `expected.status = 422`: 59 case;
  274 case có `actualResult`, 216 case có `notes`):
  - `FILE-ATT-012` (`public/protected-attachments.json`): **`Failed`** — bug P1 `[FILE-FIX]`
    (access log ghi token khi đường dẫn viết hoa `/API/V1/...`, đang chờ review/merge bản sửa).
  - `FILE-ATT-001` (`public/protected-attachments.json`): **`Blocked`** — chưa có
    API/socket tạo tin nhắn kèm tệp trong source hiện tại.

Kết quả tổng hợp từ các đợt kiểm thử gồm:

- 86 case của các commit K0H2-2…K0H2-6 (service/controller test + Postman tay);
- 42 case `auth/auth-rbac.json` — `server/tests/integration/auth-rbac.integration.test.ts`;
- 38 case (`public/access-guard.json`, `public/post-search.json`, `public/post-search-bva.json`,
  `user/user-profile.json`, `user/user-favorites.json`) — bộ chạy `describeDataCases`
  trong `server/tests/helpers/data-test-runner.ts` (`npm --prefix server run test:datatest:strict`,
  38/38 `Passed`, xem [`docs/TESTING.md`](../TESTING.md));
- 24 case `user/contract-lifecycle.json` — Postman tay trên DB dev + test
  `server/tests/services/contract.*.test.ts` (K0H2-12);
- 28 case `user/invoice-flow.json` + `user/occupancy-flow.json` — Postman tay +
  `invoice.service.test.ts`, `meterReading.service.test.ts`,
  `occupancy.service.test.ts`, `occupancy.validation.test.ts` (K0H2-13) + xác nhận
  lại 6 case HTTP 422 trên DB dev sau `K0H2-16` (`K0H2-24`, 01/01/2027);
- 45 case `appointment/appointment.json` + `appointment/rental-request.json` —
  script `appointment-test.js`, `rental-request-test.js` (K0H2-11) + chạy HTTP trên
  API local sau khi dựng fixture `npm --prefix server run db:appt:fixtures`;
- 7 case `appointment/appointment-self-booking.json` — `appointment-self-booking-test.js`
  + 3 unit test `server/tests/services/appointment.self-booking.test.ts` (K0H2-19);
- 32 case `user/staff-membership.json` (20) + `public/protected-attachments.json` (12) —
  unit/integration test + Postman tay của đợt `K0H2-14` (PR #40).

### `request`

- `endpoint` là **đường dẫn tương đối** trên API server, luôn bắt đầu bằng
  `/api/v1/...` (hoặc `/health`).
- `path` / `query` / `headers` là object; `{}` nếu không có.
- `body` là object JSON. Có thể dùng **placeholder**:
  - `@<resource>.<field>` — tham chiếu dữ liệu đã seed/khởi tạo trước, ví dụ
    `@tenant.id`, `@post.id`;
  - `@captured.<tên_biến>` — tham chiếu giá trị do case trước `capture`;
  - `@fixture.<tên_biến>` — dữ liệu dựng riêng cho bộ `appointment/*` (K0H2-11):
    `@fixture.roomId`, `@fixture.ownRoomId`, `@fixture.rentedRoomId`,
    `@fixture.activeContractRoomId`, `@fixture.appointmentTime`,
    `@fixture.moveInDate`, `@fixture.expiredPostId`, `@fixture.nonRentOutPostId`,
    `@fixture.pendingPostId`, `@fixture.confirmedAppointmentId`,
    `@fixture.submittedRentalRequestId`, `@fixture.contractReadyRentalRequestId`.
    Bộ này còn dùng `@capture.<tên_biến>` (không có `d`) cho case trước.
- **Generator** cho dữ liệu biên (boundary value analysis):

  ```json
  "note": { "generator": "repeat", "character": "a", "length": 255 }
  ```

  Quy ước generator: `repeat` (lặp ký tự với `length`), `timestamp` (giá trị duy
  nhất theo thời điểm chạy), `uuid` (UUID v4 ngẫu nhiên), `digits` (chuỗi
  `length` chữ số ngẫu nhiên — dùng cho số CCCD giả, tránh trùng `id_number_hash`),
  `image` (file upload multipart: `format` = `png` | `fake-png` (đuôi .png, nội dung
  không phải ảnh) | `pdf`, kèm `filename`, tuỳ chọn `size_bytes`). Test runner đọc dữ liệu
  thay object `{ "generator": ... }` bằng giá trị thật trước khi gửi request.

### `expected`

| Field | Ý nghĩa |
| --- | --- |
| `status` | HTTP status mong đợi (số). |
| `json_paths` | Map `đường.dẫn.json` → giá trị mong đợi (so sánh bằng). |
| `json_absent` | Danh sách JSON path **không được xuất hiện** (ví dụ field nội bộ, `passwordHash`). |
| `validation_errors` | Danh sách field phải xuất hiện trong lỗi validate (thường dùng với 400/422). |
| `database_change` | Nhãn mô tả thay đổi DB mong đợi (`budget_created`, `invoice_not_created`...). Test integration tự ánh xạ nhãn này sang query kiểm tra. |

### `capture`

```json
"capture": { "budget_id": "data.id" }
```

Case sau có thể dùng `"budget_id": "@captured.budget_id"`. Chỉ capture dữ liệu
**không nhạy cảm** (ID, trạng thái); **không** capture token, mật khẩu, số CCCD.

## Preconditions dùng chung

Các nhãn dưới đây được hiểu thống nhất giữa mọi test runner (danh sách sẽ mở
rộng khi thêm module mới):

| Nhãn | Dữ liệu phải có |
| --- | --- |
| `admin_exists` | Tài khoản ADMIN đã seed (`admin.test@rental.local`). |
| `landlord_exists` | Tài khoản LANDLORD đã seed (`landlord.test@rental.local`). |
| `tenant_exists` | Tài khoản TENANT đã seed (`tenant.test@rental.local`). |
| `staff_exists` | Tài khoản STAFF đã seed (`staff01.test@rental.local`). |
| `property_exists` | Property `Test Property` của landlord seed. |
| `room_exists` | Room `T-101` thuộc property trên. |
| `approved_post_exists` | Post `Test Rental Post` ở trạng thái `APPROVED`. |
| `active_contract_exists` | Hợp đồng `ACTIVE` giữa tenant và room trên. |
| `unpaid_invoice_exists` | Hoá đơn `UNPAID` của hợp đồng trên. |
| `email_not_registered` | Email dùng trong case chưa tồn tại trong DB (sau reset seed hoặc chưa đăng ký). |
| `mail_provider_configured` | SMTP/Resend của server đã cấu hình để gửi OTP — chỉ cần cho case đăng ký thành công. |
| `cloudinary_configured` | `CLOUDINARY_*` trong `server/.env` đã cấu hình — thiếu thì nộp KYC trả 503. |
| `tenant_kyc_none` | Tài khoản gọi API chưa từng nộp KYC (`GET /users/kyc` trả `data = null`). |
| `tenant_kyc_pending` | Tài khoản gọi API có hồ sơ KYC `PENDING`; `@captured.kyc_id` là id hồ sơ. |
| `tenant_kyc_approved` | Tài khoản gọi API có hồ sơ KYC `APPROVED`. |
| `tenant_kyc_rejected` | Tài khoản gọi API có hồ sơ KYC `REJECTED`. |
| `other_user_kyc_approved` / `other_user_kyc_pending` | Một tài khoản KHÁC đã có hồ sơ `APPROVED`/`PENDING`; số CCCD lưu ở `@captured.approved_id_number` / `@captured.pending_id_number`. |
| `tenant_kyc_not_approved` | Tài khoản gọi API chưa được duyệt KYC (không có hồ sơ hoặc `PENDING`/`REJECTED`) — dùng cho KYC gate. |
| `landlord_other_exists` | Một tài khoản LANDLORD khác (không phải tài khoản gọi API) đã seed — dùng cho case chống truy cập chéo. |
| `tenant_other_exists` | Một tài khoản TENANT khác đã seed — dùng cho case chống truy cập chéo. |
| `tenant_post_exists` | Tin đăng thuộc `tenant_other` (không thuộc tài khoản gọi API). |
| `appointment_exists` | Lịch hẹn xem phòng đã tồn tại của tenant/landlord seed — dùng cho các case chống truy cập chéo (IDOR) lịch hẹn. |
| `appointment_pending` | Lịch hẹn của tenant seed đang `PENDING` — case chặn xác nhận/hoàn tất sai quyền hoặc sai trạng thái. |
| `appointment_confirmed` | Lịch hẹn đã được chủ trọ xác nhận (`CONFIRMED`) — case hoàn tất/huỷ lịch đã xác nhận. |
| `appointment_cancelled` | Lịch hẹn đã bị huỷ (`CANCELLED`) — case chặn xác nhận lại lịch đã huỷ. |
| `other_appointment_exists` | Lịch hẹn của tài khoản KHÁC — case `GET /appointments/my` chỉ trả lịch của chính mình. |
| `room_rented_exists` | Phòng ở trạng thái `RENTED` — case chặn đặt lịch xem phòng đã cho thuê. |
| `room_active_contract_exists` | Phòng đang có hợp đồng `ACTIVE` — case chặn đặt lịch/yêu cầu thuê mới. |
| `own_room_exists` | Phòng tenant đang gọi API thuê (hợp đồng `ACTIVE`) — case chặn tự đặt lịch phòng của mình; service trả 400 "Phòng hiện không sẵn sàng để xem" (nhánh `landlordId === tenantId` trong `appointment.service` không tới được vì route chỉ mở cho `TENANT`). |
| `pendingPostId_exists` | Tin `RENT_OUT` đang `PENDING` — fixture `f0000000-0000-4000-8000-000000000017` của phòng `803`, dựng bằng `npm --prefix server run db:appt:fixtures`. |
| `expiredPostId_exists` | Tin `RENT_OUT` đã duyệt nhưng `expiredAt` trong quá khứ — fixture `f0000000-0000-4000-8000-000000000018` (cùng script trên). |
| `nonRentOutPostId_exists` | Tin không phải loại `RENT_OUT` — case chặn đặt lịch xem phòng. |
| `tenant_unpaid_invoice_exists` | Tenant gọi API còn hoá đơn `UNPAID` — case chặn gửi yêu cầu thuê (`UNPAID_INVOICES_EXIST`). |
| `rental_request_exists` | Tenant gọi API đã có yêu cầu thuê — case IDOR/huỷ yêu cầu. |
| `rental_request_submitted` | Yêu cầu thuê đang `SUBMITTED`/chờ chủ trọ xử lý — case gửi trùng và huỷ trước khi được duyệt. |
| `rental_request_rejected` | Yêu cầu thuê đã bị chủ trọ từ chối — case chặn huỷ lại yêu cầu đã xử lý. |
| `rental_request_contract_ready` | Yêu cầu thuê đã được duyệt và sinh hợp đồng nháp — case chặn huỷ sau khi đã có hợp đồng. |
| `pending_post_exists` | Một tin `PENDING` có sẵn trong hàng đợi kiểm duyệt. |
| `closed_post_exists` | Một tin `CLOSED` (đã ẩn do phòng có hợp đồng) — kiểm tra không hiển thị công khai. |
| `banned_keyword_exists` | Bộ lọc nội dung đã có từ khoá bị cấm để case đăng tin chứa từ khoá đó. |
| `pending_contract_exists` | Hợp đồng chưa kết thúc của phòng đang có tin `CLOSED` — dùng cho luồng chấm dứt hợp đồng. |
| `signup_otp_issued` | Email đã đăng ký và OTP đăng ký đã được phát hành (còn hiệu lực, chưa dùng); email lấy từ `@captured.otp_user_email` (AUTH-OTP-001). |
| `signup_otp_expired` | OTP đăng ký đã quá hạn 10 phút. |
| `signup_otp_already_used` | OTP đăng ký đã được dùng một lần trước đó. |
| `otp_attempts_exhausted` | OTP đã bị nhập sai đủ số lần tối đa nên bị khoá (`OTP_MAX_ATTEMPTS`). |
| `password_setup_grant_issued` | Tài khoản đã xác thực OTP và đang có `passwordSetupGrant` hợp lệ để đặt mật khẩu. |
| `refresh_token_valid` | Refresh token hợp lệ, chưa dùng của tài khoản gọi API. |
| `refresh_token_rotated` | Refresh token đã được dùng một lần (đã xoay sang cặp token mới). |
| `refresh_token_revoked` | Refresh token đã bị thu hồi sau logout. |

Seed chuẩn: [`server/prisma/seed.ts`](../../server/prisma/seed.ts) và
[`server/docs/SEED-DATA.md`](../../server/docs/SEED-DATA.md). Test phải **tra
theo email/tên**, không hardcode UUID (UUID đổi sau mỗi lần reset DB).

## Liên kết với test và tài liệu

| Nơi dùng | Cách tham chiếu |
| --- | --- |
| `server/tests/**/*.test.ts` | `import cases from '../../docs/_DataTest/auth/auth-login.json'` (Vitest hỗ trợ JSON import) hoặc đọc qua `fs.readFileSync`. |
| `tests/e2e/api/**/*_test.ts` | Đọc JSON bằng `fs` + `JSON.parse`, truyền trực tiếp vào `I.sendPostRequest(endpoint, body)`. |
| `docs/_Excel/example-test-cases.xlsx` | Mỗi file JSON = 1 sheet (15 cột) + sheet `INDEX`; cột **Test Case ID** = `case_id`; `Execution Status` / `Actual Result` / `Notes` được điền sẵn từ `executionStatus` / `actualResult` / `notes` của case (thiếu thì `Not Run`). |
| `docs/_Postman` | Dùng để tái hiện thủ công; đổi `{{baseUrl}}` và body theo case tương ứng. |

## Quy tắc khi thêm case mới

1. Copy case trong `_examples/example.json`, đổi `case_id` và `description`.
2. Đặt vào đúng thư mục actor; nếu file chưa có thì tạo mới với mảng `[]` rồi append.
3. `case_id` không trùng bất kỳ case nào khác
   (`Select-String -Path docs/_DataTest/**/*.json -Pattern <id>`).
4. Chỉ dùng dữ liệu giả (`@rental.local`, `0901234567`); **không** đưa secret,
   token thật, CCCD thật, email/phone thật vào file.
5. Ghi kết quả chạy (tuỳ chọn) ngay trong case: `executionStatus` (`Not Run` |
   `Passed` | `Failed` | `Blocked` | `Skipped`), `actualResult`, `notes` — không
   sửa tay trong file Excel vì lần sinh sau sẽ ghi đè.
6. Nếu case thuộc phạm vi báo cáo, sinh lại workbook Excel:
   `npm run excel:generate` (xem [`../_Excel/README.md`](../_Excel/README.md)).
7. Chạy lại test liên quan trước khi commit:
   `cd server && npm test`, `cd client && npm test`, `npm run test:e2e`.
