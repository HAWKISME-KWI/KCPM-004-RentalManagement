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
