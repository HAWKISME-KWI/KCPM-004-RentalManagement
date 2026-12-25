# Testing & Code Quality (CodeceptJS + Vitest + SonarQube)

Tài liệu ngắn gọn về bộ test/coverage/scan chất lượng code của dự án.

## Cấu trúc thư mục

```
tests/
  e2e/
    api/                  # CodeceptJS API tests (REST + JSONResponse helper)
      auth_test.ts        # ví dụ: đăng nhập admin, gọi /auth/me
      system_test.ts      # ví dụ: /health, 401 khi thiếu token
  output/                 # log/report của CodeceptJS (không commit)
client/
  tests/unit/
    utils.test.ts         # ví dụ unit test cho client/lib/utils.ts
  vitest.config.ts        # alias @ + coverage lcov
server/
  tests/                  # bộ test vitest sẵn có (services, controllers, ...)
  vitest.config.ts        # coverage lcov -> server/coverage/lcov.info
scripts/
  sonar-scan.mjs          # chạy sonar-scanner trong Docker
  audit-client-img.mjs    # đếm thẻ <img> trong client, so với baseline
  client-img-baseline.json # baseline 17 thẻ <img> / 8 file (warning no-img-element)
  audit-client-img.test.mjs # test cho script audit (npm run test:scripts)
sonar-project.properties  # phạm vi quét + đường dẫn coverage
```

## 1. CodeceptJS (E2E API)

Yêu cầu: server đang chạy (`cd server && npm run dev`) và DB đã seed (`npm run db:seed`).

```bash
npm run test:e2e            # chạy tất cả test trong tests/e2e/**
npm run test:e2e:smoke      # chỉ các scenario gắn tag @smoke
npm run test:e2e:auth       # chỉ luồng đăng nhập (tag @auth)
```

Biến môi trường tuỳ chọn:

| Biến | Mặc định |
| --- | --- |
| `E2E_BASE_URL` | `http://localhost:3000` |
| `E2E_ADMIN_EMAIL` | `admin.test@rental.local` |
| `E2E_ADMIN_PASSWORD` | `TestPassword123!` |

Test mẫu dùng `I.sendGetRequest` / `I.sendPostRequest`, assert bằng
`I.seeResponseCodeIs` và `I.seeResponseContainsJson`; token được gắn bằng
`I.amBearerAuthenticated(token)`.

## 2. Unit test + Coverage (Vitest)

```bash
npm run test:client         # client/tests/**
npm run test:server         # server/tests/**
npm run coverage:client     # -> client/coverage/lcov.info
npm run coverage:server     # -> server/coverage/lcov.info
npm run coverage            # chạy cả server rồi client
```

- Client: cấu hình ở `client/vitest.config.ts` (alias `@` trỏ về `client/`,
  coverage v8 + lcov).
- Server: `server/vitest.config.ts` đã bật coverage v8 + lcov; có thể chạy
  1 file cụ thể: `cd server && npx vitest run tests/utils/geo.test.ts --coverage`.

### Test cần DB (integration) — chạy trên DB dev

Bộ test `tests/integration/**` và `tests/services/*.db.test.ts` đọc `DB_URL` trong
`server/.env` (DB Supabase **dev** — dự án không có DB test riêng), nên mỗi lần
chạy sẽ ghi dữ liệu thật vào DB dev. `server/prisma/seed.ts` chỉ dùng `upsert`
nên `npm run db:seed` chạy lại nhiều lần vẫn an toàn.

```bash
cd server
npm run db:seed        # bảo đảm có tenant.test@rental.local + post mẫu
node scripts/run-tests.js tests/integration tests/services/auth.session.db.test.ts
```

Lần chạy gần nhất (25/12/2026, toàn bộ `npm --prefix server test`): **70 file /
770 test** — 726 pass, 6 `expected fail`, 38 skip; trong đó phần cần DB là **7
file / 63 test** (`tests/integration/*.ts` + `tests/services/auth.session.db.test.ts`,
tất cả pass) và 4 suite DataTest (38 test) bị skip vì thiếu `DATATEST_HARNESS=1`.
Các test này chạy tuần tự (`fileParallelism: false`, `pool: 'forks'` trong
`server/vitest.config.ts`, timeout 30s) vì DB remote phản hồi 0.4–5 giây mỗi request.

### Chạy case mô tả trong `docs/_DataTest`

`server/tests/helpers/data-test-runner.ts` (`describeDataCases`) đọc JSON trong
`docs/_DataTest`, dựng tài nguyên theo `preconditions` / placeholder, bắn request
thật qua supertest tới `src/app`, so `expected` và (tuỳ chọn) ghi response thật ra
báo cáo để điền `executionStatus` / `actualResult`. Mỗi spec chỉ khai báo JSON:

| Spec | JSON |
| --- | --- |
| `tests/integration/public-access-guard.integration.test.ts` | `public/access-guard.json` |
| `tests/integration/public-post-search.integration.test.ts` | `public/post-search.json`, `public/post-search-bva.json` |
| `tests/integration/user-profile.integration.test.ts` | `user/user-profile.json` |
| `tests/integration/user-favorites.integration.test.ts` | `user/user-favorites.json` |

```powershell
cd server
$env:DATATEST_HARNESS='1'                             # bắt buộc, mặc định suite bị skip
$env:DATATEST_REPORT_DIR="$env:TEMP\datatest-report"  # mỗi suite 1 file <suite>.json
$env:DATATEST_STRICT='1'                              # tuỳ chọn: fail test khi lệch kỳ vọng
node scripts/run-tests.js tests/integration/public-post-search.integration.test.ts
```

Để mặc định không bật `DATATEST_STRICT` vì module SEARCH còn bug mở (B1/B3/B4/B6/B7
trong [`Report/Week_1_Report.md`](Report/Week_1_Report.md)), 6 case
`PUBLIC-POST-BVA-*` sẽ lệch kỳ vọng cho tới khi bug được fix. Lần chạy lại
25/12/2026 (sau fix K0H2-10) cả 24 test của suite này đều pass — 6 case đó đã
chuyển sang `Passed` trong `docs/_DataTest/public/post-search-bva.json`.

### Module lịch hẹn / yêu cầu thuê — script HTTP + fixture

`docs/_DataTest/appointment/*` (45 case) chạy bằng 2 script Node độc lập, gọi API
thật nên cần server đang chạy (`npm --prefix server run dev`) và DB dev:

```powershell
npm --prefix server run db:appt:fixtures   # 2 tin RENT_OUT của phòng 803: PENDING + APPROVED hết hạn
$env:baseUrl = 'http://localhost:3000'
$env:tenantToken = '<token tenant.test>'; $env:landlordToken = '<token landlord.test>'
$env:tenant02Token = '<token tenant02.test>'; $env:spareRoomId = '<roomId phòng 803>'
$env:appointmentTime = '<ISO cách hiện tại >= 1 giờ>'
node server/tests/services/appointment-test.js

$env:landlordEmail = 'landlord.test@rental.local'; $env:landlordPassword = '<pw>'
$env:tenant02Email = 'tenant02.test@rental.local'; $env:tenant02Password = '<pw>'
$env:tenantEmail = 'tenant.test@rental.local'; $env:tenantPassword = '<pw>'
$env:moveInDate = '<YYYY-MM-DD sau hôm nay>'
node server/tests/services/rental-request-test.js
```

- `server/scripts/seed-appointment-fixtures.js` (`db:appt:fixtures`) chỉ `upsert`
  2 tin theo id cố định trên phòng `803` nên chạy lại nhiều lần vẫn an toàn; script
  dừng nếu phòng `803` không còn `AVAILABLE` hoặc đã có hợp đồng `ACTIVE`.
- Đăng nhập quá 3 lần/phút sẽ dính `authLimiter` (10 request / 15 phút / IP) — chạy
  lại runner nhiều lần thì khởi động lại server dev để reset bộ đếm trong bộ nhớ.
- 23 case còn lại của 2 file JSON (không nằm trong script) đã chạy tay qua HTTP
  ngày 25/12/2026 và ghi kết quả vào `executionStatus` / `actualResult` / `notes`.

### Audit cảnh báo lint của client (script + baseline, không sửa code)

`npm --prefix client run lint` hiện **0 error / 17 warning** — toàn bộ là
`@next/next/no-img-element` (8 file, xem bảng trong `client/README.md`). Vì là
warning nên CI vẫn xanh dù số thẻ `<img>` tăng. Để chặn regression mà không phải
sửa code sản phẩm, dùng script + baseline:

```bash
npm run audit:client-img                              # in bảng đếm + chênh lệch so với baseline
node scripts/audit-client-img.mjs --strict            # exit 1 nếu vượt baseline (CI frontend dùng lệnh này)
node scripts/audit-client-img.mjs --write-baseline    # ghi lại baseline sau khi giảm warning
node scripts/audit-client-img.mjs --json              # xuất JSON cho tooling khác
```

- Baseline: `scripts/client-img-baseline.json` (17 thẻ `<img>` / 8 file).
- Script bỏ qua `node_modules`, `.next`, `coverage`, `out`, `build`, `.git` và bỏ qua
  `<img>` đã có `eslint-disable ... no-img-element` ở dòng trước.
- Test: `scripts/audit-client-img.test.mjs` (fixture + test hồi quy trên repo thật),
  chạy cùng `npm run test:scripts` (hiện 23 test: 13 của Excel/Postman + 10 của audit).
- Báo cáo coverage sinh tự động (`client/coverage/**`) đã được thêm vào
  `globalIgnores` trong `client/eslint.config.mjs` nên không còn bị lint.

## 3. SonarQube

Điều kiện: SonarQube đang chạy (mặc định `http://localhost:9000`) và có token.

```bash
# .env.sonar (đã gitignore)
# SONAR_HOST_URL=http://localhost:9000
# SONAR_TOKEN=***

npm run coverage   # sinh lcov trước
npm run sonar      # quét bằng Docker image sonarsource/sonar-scanner-cli
```

Script `scripts/sonar-scan.mjs`:

- tự đọc `.env.sonar` (biến môi trường thật sẽ được ưu tiên),
- tự đổi `localhost` -> `host.docker.internal` khi scanner chạy trong container,
- mount toàn bộ repo vào `/usr/src` và chạy `sonar-scanner-cli`,
- truyền thêm cờ được: `npm run sonar -- -X`.

Phạm vi quét (`sonar-project.properties`): toàn bộ repo (`sonar.sources=.`),
test ở `tests/`, `client/tests/`, `server/tests/`; loại trừ `node_modules`,
`.next`, `dist`, `build`, `coverage`, `.scannerwork`, `public`, `uploads`,
`prisma/generated`, `package-lock.json`, `tests/output`.

## Tài liệu & dữ liệu kiểm thử liên quan

| Tài liệu | Vị trí | Dùng để |
| --- | --- | --- |
| Mục lục docs | [`README.md`](README.md) | Điểm bắt đầu cho toàn bộ tài liệu |
| Đặc tả yêu cầu | [`_SRS/SRS-RENTALMANAGEMENT-KCPM.md`](_SRS/SRS-RENTALMANAGEMENT-KCPM.md) | Sinh test case theo FR/NFR, đối chiếu ma trận truy vết |
| Dữ liệu test JSON | [`_DataTest/README.md`](_DataTest/README.md) | Quy ước `case_id`, `preconditions`, `request`, `expected`, `capture` |
| Test case Excel | [`_Excel/example-test-cases.xlsx`](_Excel/example-test-cases.xlsx) | Theo dõi trạng thái test case theo từng file JSON (sheet `INDEX` + sheet/file 15 cột) |
| Postman | [`_Postman/README.md`](_Postman/README.md) | Tái hiện request thủ công; import file `*.postman_collection.json` (v2.1) để Postman hiển thị request thay vì raw YAML |

Quy ước: **code test** đặt trong `tests/`, `client/tests/`, `server/tests/`;
`docs/_DataTest` chỉ chứa dữ liệu; `docs/_Excel` chỉ chứa bảng theo dõi test case.
