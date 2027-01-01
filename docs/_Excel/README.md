# `_Excel` — Bộ test case dạng bảng tính

`example-test-cases.xlsx` là bản "bảng" của dữ liệu test trong
[`../_DataTest`](../_DataTest/README.md): **sheet `INDEX`** tổng hợp toàn bộ và
**mỗi file JSON một sheet** để chạy, theo dõi trạng thái và ghi kết quả.

Workbook được sinh hoàn toàn tự động từ JSON — không sửa tay rồi sinh lại.

## File hiện có

| File | Nội dung |
| --- | --- |
| `example-test-cases.xlsx` | Sinh từ 23 file JSON (302 test case): sheet `INDEX` + 23 sheet test case `kyc-approval`, `post-moderation`, `appointment-self-booking`, `appointment`, `rental-request`, `auth-login`, `auth-rbac`, `auth-refresh-logout`, `auth-register`, `auth-verify`, `access-guard`, `kyc-guard`, `post-search-bva`, `post-search`, `protected-attachments`, `contract-lifecycle`, `invoice-flow`, `kyc-flow`, `occupancy-flow`, `post-lifecycle`, `staff-membership`, `user-favorites`, `user-profile`. |

Workbook được sinh bằng [`../../scripts/generate-testcase-excel.mjs`](../../scripts/generate-testcase-excel.mjs)
và có test tại [`../../scripts/generate-testcase-excel.test.mjs`](../../scripts/generate-testcase-excel.test.mjs).

## Sheet `INDEX`

Đầu sheet gồm:

- **Tiêu đề** `RENTALMANAGEMENT-KCPM API · TEST CASE CATALOG`, dòng phụ mô tả
  workbook, dòng nguồn dữ liệu (`docs/_DataTest`) + ngày sinh.
- **4 thẻ chỉ số**: Số file JSON, Tổng test case, Expected 2xx/3xx,
  Expected 4xx/5xx.
- **Bảng danh mục** (bộ lọc ở dòng tiêu đề, đóng băng 8 dòng đầu):

| Cột | Nội dung |
| --- | --- |
| `No.` | Số thứ tự file dữ liệu. |
| `Area` | Thư mục cấp 1 (`Admin`, `Appointment`, `Auth`, `Public`, `User`). |
| `Module` | Thư mục chứa file JSON. |
| `Feature` | Tên file JSON đã chuyển Title Case. |
| `Source file` | Đường dẫn tương đối, ví dụ `auth/auth-login.json`. |
| `Worksheet` | Tên sheet test case tương ứng. |
| `Cases` | Số test case trong file. |
| `2xx / 3xx` | Số case có `expected.status` từ 200 đến 399. |
| `4xx / 5xx` | Số case có `expected.status` từ 400 trở lên. |
| `Open` | Hyperlink mở thẳng sheet tương ứng. |

Cuối bảng có dòng **TOTAL** (tổng `Cases`, `2xx / 3xx`, `4xx / 5xx`).

## Sheet theo từng file JSON

Tên sheet = tên file JSON (bỏ đuôi, tối đa 31 ký tự, tự thêm hậu tố nếu trùng).
Dòng 1 là tiêu đề feature, dòng 2 ghi nguồn `QA execution sheet • Source: ...`,
dòng 3 là metadata (`AREA`, `MODULE`, `FEATURE`, `TEST CASES`, `STATUS`), dòng 5
là tiêu đề bảng (đóng băng + filter). 15 cột:

| Cột | Nội dung |
| --- | --- |
| `No.` | Đánh lại từ 1 trong từng sheet. |
| `Test Case ID` | = `case_id` trong JSON (duy nhất toàn repo). |
| `Test Type` | Suy ra từ token trong `case_id` (`BVA`, `RBVA`, `EP`, `GUARD`...), từ `description` (từ khoá biên) hoặc status/`validation_errors`. |
| `Scenario` | = `description` của case. |
| `Actor` | `Auth` / `Public` / `User` / `Admin`... |
| `Preconditions` | Danh sách `preconditions`, mỗi dòng một nhãn. |
| `Method` | HTTP method viết hoa. |
| `Endpoint` | = `request.endpoint`. |
| `Test Data` | `HEADERS`, `PATH PARAMETERS`, `QUERY PARAMETERS`, `REQUEST BODY` (flatten object; generator `repeat` hiển thị `repeat("b", 201)`). |
| `Execution Steps` | Các bước chạy: chuẩn bị dữ liệu → xác thực → gửi request → kiểm tra status/contract → kiểm tra DB → capture. |
| `Expected HTTP` | = `expected.status` (200, 201, 400, 401, 404...). |
| `Expected Result` | `RESPONSE JSON`, `ABSENT FIELDS`, `VALIDATION ERRORS`, `DATABASE CHANGE`, `CAPTURE`. |
| `Execution Status` | Dropdown: `Not Run`, `Passed`, `Failed`, `Blocked`, `Skipped`; tự đổi màu. Lấy từ `executionStatus` của JSON nếu có, thiếu thì `Not Run`. |
| `Actual Result` | Lấy từ `actualResult` của JSON nếu có; để trống thì điền HTTP code + `message`/JSON thực tế khi chạy. |
| `Notes` | Lấy từ `notes` của JSON (bug ID, test file đã phủ, ghi chú kiểm chứng); có thể bổ sung người chạy/ghi chú thêm. |

Quy tắc suy ra `Test Type`:

| Dấu hiệu | Test Type |
| --- | --- |
| Token `RBAC`, `GUARD`, `AUTHZ` hoặc status 401/403 | Access Control |
| Token `BVA` / `RBVA`, hoặc `description` có `vượt biên`, `ký tự`, `min(`, `max(`, `độ dài` | Boundary Value |
| Token `EP` / `EQ` | Equivalence Partition |
| Token `BUS` | Business Rule |
| Status 2xx/3xx | Happy Path |
| Có `validation_errors` | Validation |
| Còn lại | Negative |

`Expected HTTP` tô xanh cho 200–399 và đỏ cho ≥ 400; `Execution Status` tô màu
theo `Passed` / `Failed` / `Blocked`.

Ba cột cuối được **điền sẵn từ JSON** (`executionStatus`, `actualResult`, `notes`)
để kết quả kiểm chứng đi kèm case; case chưa có `executionStatus` hiển thị
`Not Run`. Với workbook hiện tại (`K0H2-24`, sinh ngày 01/01/2027 sau `K0H2-16` và
các PR Sprint-03):

- **Phạm vi 20 file gốc (263 case sau `K0H2-16`):** **263/263 `Passed`**, **0 `Failed`**,
  **0 `Not Run`** (expected HTTP 400: 31 case; expected HTTP 422: 56 case).
- **Toàn bộ 23 file / 302 case:** **300 `Passed`**, **1 `Failed`** (`FILE-ATT-012` —
  bug P1 `[FILE-FIX]`), **1 `Blocked`** (`FILE-ATT-001` — thiếu API/socket tạo tin nhắn
  kèm tệp), **0 `Not Run`** (expected HTTP 400: 37 case; expected HTTP 422: 59 case).
  Đối chiếu Excel ↔ JSON: **23 sheet test case + `INDEX` = 24 sheet / 302 case, 0 lệch**.

## Số liệu tại lần sinh gần nhất (01/01/2027)

| Sheet | File JSON | Actor | Số case | 2xx/3xx | 4xx/5xx |
| --- | --- | --- | ---: | ---: | ---: |
| `kyc-approval` | `admin/kyc-approval.json` | admin | 9 | 6 | 3 |
| `post-moderation` | `admin/post-moderation.json` | admin | 9 | 4 | 5 |
| `appointment-self-booking` | `appointment/appointment-self-booking.json` | landlord | 7 | 0 | 7 |
| `appointment` | `appointment/appointment.json` | tenant | 24 | 8 | 16 |
| `rental-request` | `appointment/rental-request.json` | tenant | 21 | 7 | 14 |
| `auth-login` | `auth/auth-login.json` | auth | 5 | 1 | 4 |
| `auth-rbac` | `auth/auth-rbac.json` | auth | 42 | 9 | 33 |
| `auth-refresh-logout` | `auth/auth-refresh-logout.json` | auth | 8 | 2 | 6 |
| `auth-register` | `auth/auth-register.json` | auth | 5 | 1 | 4 |
| `auth-verify` | `auth/auth-verify.json` | auth | 14 | 3 | 11 |
| `access-guard` | `public/access-guard.json` | public | 3 | 0 | 3 |
| `kyc-guard` | `public/kyc-guard.json` | public | 2 | 0 | 2 |
| `post-search-bva` | `public/post-search-bva.json` | public | 13 | 5 | 8 |
| `post-search` | `public/post-search.json` | public | 11 | 5 | 6 |
| `protected-attachments` | `public/protected-attachments.json` | public | 12 | 6 | 6 |
| `contract-lifecycle` | `user/contract-lifecycle.json` | user | 24 | 11 | 13 |
| `invoice-flow` | `user/invoice-flow.json` | user | 16 | 7 | 9 |
| `kyc-flow` | `user/kyc-flow.json` | user | 23 | 5 | 18 |
| `occupancy-flow` | `user/occupancy-flow.json` | user | 12 | 7 | 5 |
| `post-lifecycle` | `user/post-lifecycle.json` | user | 11 | 4 | 7 |
| `staff-membership` | `user/staff-membership.json` | user | 20 | 7 | 13 |
| `user-favorites` | `user/user-favorites.json` | user | 5 | 3 | 2 |
| `user-profile` | `user/user-profile.json` | user | 6 | 2 | 4 |
| **Tổng** | **23 file** | | **302** | **103** | **199** |

Không tính `_examples/example.json` (2 case minh hoạ định dạng, không chạy trực tiếp).
Dòng `Generated:` trên sheet `INDEX` lấy theo ngày UTC nên có thể lệch 1 ngày so
với giờ Việt Nam.

## Sinh lại workbook

```bash
# từ thư mục gốc repo (exceljs nằm trong devDependencies)
npm install
npm run excel:generate
```

- Script đọc mọi file `docs/_DataTest/**/*.json` (bỏ qua `_examples`), kiểm tra
  `case_id` duy nhất + `expected.status` là số, tính lại chỉ số và **ghi đè**
  `docs/_Excel/example-test-cases.xlsx`.
- Chọn input/output khác:

  ```bash
  npm run excel:generate -- --input docs/_DataTest --output docs/_Excel/TestCases-Sprint1.xlsx
  ```

  `--out` là alias của `--output`; biến môi trường `OUT` cũng được hỗ trợ:

  ```powershell
  $env:OUT='docs/_Excel/TestCases-Sprint1.xlsx'; npm run excel:generate
  ```

- Chạy test của script:

  ```bash
  npm run test:scripts
  ```

- Không sửa tay nội dung sheet rồi sinh lại (lần sinh sau sẽ ghi đè). Muốn lưu
  kết quả một đợt chạy, copy workbook thành `TestCases-<Sprint/Đợt>.xlsx` rồi
  điền `Execution Status` / `Actual Result` trên bản copy.

## Quy ước sử dụng

1. **JSON là nguồn duy nhất** — workbook chỉ là view; mọi thay đổi case (thêm/xoá,
   sửa status mong đợi) phải sửa trong `docs/_DataTest` rồi sinh lại.
2. `Test Case ID` phải trùng `case_id`; khi cần truy vết sang Postman hoặc code test,
   tìm theo ID này.
3. `Execution Status` cuối cùng phải khớp kết quả chạy thật:
   `npm run coverage` (server + client) và `npm run test:e2e`.
4. `Actual Result` ghi ngắn gọn: HTTP code + `message` hoặc JSON path sai lệch;
   **không** dán token, mật khẩu, CCCD hay dữ liệu cá nhân thật.
5. Mỗi dòng chỉ mô tả **một** test case; case nhiều bước ghi các bước vào
   `Execution Steps`/`Notes`, không tách thành nhiều dòng.
6. File trong `_Excel` không chứa code test; code test vẫn ở `server/tests`,
   `client/tests`, `tests/e2e`.

## Liên kết

- Hướng dẫn kiểm thử tổng thể: [`../TESTING.md`](../TESTING.md)
- Dữ liệu test: [`../_DataTest/README.md`](../_DataTest/README.md)
- Đặc tả yêu cầu: [`../_SRS/SRS-RENTALMANAGEMENT-KCPM.md`](../_SRS/SRS-RENTALMANAGEMENT-KCPM.md)
- Mục lục tài liệu: [`../README.md`](../README.md)

