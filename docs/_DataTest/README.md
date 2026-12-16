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

## Cấu trúc

```text
docs/_DataTest
├── _examples/
│   └── example.json           # MẪU ĐỊNH DẠNG (2 case thật, không chạy trực tiếp)
├── admin/                     # actor ADMIN (chưa có file dữ liệu)
├── auth/
│   ├── auth-login.json        # 5 case đăng nhập
│   └── auth-register.json     # 5 case đăng ký + validate
├── public/
│   ├── access-guard.json      # 3 case route bảo vệ khi thiếu token
│   └── post-search.json       # 11 case danh sách / tìm kiếm / chi tiết tin
├── user/
│   └── user-profile.json      # 6 case hồ sơ cá nhân
└── README.md
```

### Bộ dữ liệu hiện có (30 case)

| File | Actor | Số case | Phạm vi |
| --- | --- | ---: | --- |
| `auth/auth-login.json` | `auth` | 5 | Đăng nhập thành công, sai mật khẩu, validate email/password, email không tồn tại. |
| `auth/auth-register.json` | `auth` | 5 | Biên `fullName` 50/51, email trùng, password 5 ký tự, SĐT sai định dạng. |
| `public/access-guard.json` | `public` | 3 | `/auth/me`, `/posts/my-posts`, `/users/kyc` khi thiếu Bearer token. |
| `public/post-search.json` | `public` | 11 | Danh sách tin, lọc `postType`, tìm kiếm + meta, tìm theo bản đồ, validate `page`/`limit`/`radius`/`roomTypeId`, chi tiết tin 200/404. |
| `user/user-profile.json` | `user` | 6 | `/auth/me`, cập nhật hồ sơ hợp lệ, validate `fullName`/`bio`/`phone`/`dob`. |

Tổng: **30 case** (9 case expected 2xx–3xx, 21 case expected 4xx–5xx), chưa tính
2 case mẫu trong `_examples/example.json`.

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
| `actor` | ✅ | `admin` \| `auth` \| `public` \| `user` — quyết định thư mục và token dùng khi chạy. |
| `preconditions` | ✅ | Danh sách điều kiện dữ liệu phải có trước (xem bảng bên dưới). Mảng rỗng nếu không cần. |
| `request` | ✅ | `method`, `endpoint`, `headers`, `path`, `query`, `body`. |
| `expected` | ✅ | `status`, `json_paths`, `json_absent`, `validation_errors`, `database_change`. |
| `capture` | ✅ | Map `tên_biến` → JSON path của response để case sau dùng lại. `{}` nếu không cần. |

### `request`

- `endpoint` là **đường dẫn tương đối** trên API server, luôn bắt đầu bằng
  `/api/v1/...` (hoặc `/health`).
- `path` / `query` / `headers` là object; `{}` nếu không có.
- `body` là object JSON. Có thể dùng **placeholder**:
  - `@<resource>.<field>` — tham chiếu dữ liệu đã seed/khởi tạo trước, ví dụ
    `@tenant.id`, `@post.id`;
  - `@captured.<tên_biến>` — tham chiếu giá trị do case trước `capture`.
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

Seed chuẩn: [`server/prisma/seed.ts`](../../server/prisma/seed.ts) và
[`server/docs/SEED-DATA.md`](../../server/docs/SEED-DATA.md). Test phải **tra
theo email/tên**, không hardcode UUID (UUID đổi sau mỗi lần reset DB).

## Liên kết với test và tài liệu

| Nơi dùng | Cách tham chiếu |
| --- | --- |
| `server/tests/**/*.test.ts` | `import cases from '../../docs/_DataTest/auth/auth-login.json'` (Vitest hỗ trợ JSON import) hoặc đọc qua `fs.readFileSync`. |
| `tests/e2e/api/**/*_test.ts` | Đọc JSON bằng `fs` + `JSON.parse`, truyền trực tiếp vào `I.sendPostRequest(endpoint, body)`. |
| `docs/_Excel/example-test-cases.xlsx` | Mỗi file JSON = 1 sheet (15 cột) + sheet `INDEX`; cột **Test Case ID** = `case_id`; `Execution Status` / `Actual Result` / `Notes` dùng để ghi kết quả chạy. |
| `docs/_Postman` | Dùng để tái hiện thủ công; đổi `{{baseUrl}}` và body theo case tương ứng. |

## Quy tắc khi thêm case mới

1. Copy case trong `_examples/example.json`, đổi `case_id` và `description`.
2. Đặt vào đúng thư mục actor; nếu file chưa có thì tạo mới với mảng `[]` rồi append.
3. `case_id` không trùng bất kỳ case nào khác
   (`Select-String -Path docs/_DataTest/**/*.json -Pattern <id>`).
4. Chỉ dùng dữ liệu giả (`@rental.local`, `0901234567`); **không** đưa secret,
   token thật, CCCD thật, email/phone thật vào file.
5. Nếu case thuộc phạm vi báo cáo, sinh lại workbook Excel:
   `npm run excel:generate` (xem [`../_Excel/README.md`](../_Excel/README.md)).
6. Chạy lại test liên quan trước khi commit:
   `cd server && npm test`, `cd client && npm test`, `npm run test:e2e`.
