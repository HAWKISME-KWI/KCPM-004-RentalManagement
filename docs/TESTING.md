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
  normalize-lcov.mjs      # chuẩn hoá SF: của lcov cho SonarQube (server/src/..., client/lib/...)
  normalize-lcov.test.mjs # test cho script chuẩn hoá lcov (npm run test:scripts)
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

**CI:** `.github/workflows/codeceptjs-e2e.yml` tự dựng service container
`postgres:16` (DB `rental_test`) → `npm run db:test:init` → `npm run build` +
`node dist/server.js` → chờ `/health` → `npx codeceptjs run --steps`
(`E2E_BASE_URL=http://localhost:3000`), rồi upload artifact
`codeceptjs-output` (`tests/output` + log server). Job này **không** dùng DB test
Supabase để không giành DB với Backend CI / SonarQube và không cần secret.

## 2. Unit test + Coverage (Vitest)

```bash
npm run test:client         # client/tests/**
npm run test:server         # server/tests/**
npm run coverage:client     # -> client/coverage/lcov.info (+ chuẩn hoá đường dẫn)
npm run coverage:server     # -> server/coverage/lcov.info (+ chuẩn hoá đường dẫn)
npm run coverage            # chạy cả server rồi client
npm run coverage:normalize  # chỉ chuẩn hoá lại lcov đã có (node scripts/normalize-lcov.mjs all)
```

- Client: cấu hình ở `client/vitest.config.ts` (alias `@` trỏ về `client/`,
  coverage v8 + lcov).
- Server: `server/vitest.config.ts` đã bật coverage v8 + lcov; có thể chạy
  1 file cụ thể: `cd server && npx vitest run tests/utils/geo.test.ts --coverage`.
- `--coverage` cần `@vitest/coverage-v8` khai báo **trong `devDependencies`** của
  từng package (`server/` và `client/`, hiện `5.0.5` — khớp `vitest`). Nếu thiếu
  khai báo, máy local vẫn chạy được (do `node_modules` có sẵn) nhưng CI (`npm ci`)
  báo `MISSING DEPENDENCY Cannot find dependency '@vitest/coverage-v8'`.
- Sau khi vitest ghi lcov, `scripts/normalize-lcov.mjs` đổi `SF:` từ đường dẫn
  tương đối theo package + backslash (`src\app.ts`, `lib\api.ts`) thành đường dẫn
  tương đối theo repo root, forward slash (`server/src/app.ts`, `client/lib/api.ts`)
  — xem mục 3. Muốn chạy riêng vitest (không qua `npm run coverage`) thì gọi
  `npm run coverage:normalize` trước khi scan SonarQube.
- Coverage mới nhất (26/12/2026): server **62,6%** (3221/5147 dòng, 134 file),
  client **4,5%** (56/1251 dòng, 17 file trong `client/lib/**`).

### Test cần DB (integration) — chạy trên **DB test riêng**

Từ 26/12/2026 dự án có **DB test riêng** (project Supabase `cfmitdwalbqolhjjtxle`,
trước đó để trống, chỉ được khởi tạo bằng `prisma db push` + seed) — tách hẳn khỏi
DB dev (`hgckzmvllhddmgjqqmvm`) để test không ghi bẩn dữ liệu dev.

`server/scripts/test-env.js` (`loadTestEnv`) chọn `DB_URL` theo thứ tự ưu tiên:

1. `DATABASE_URL_TEST` — CI truyền từ GitHub Secrets;
2. `server/.env.test` — file local (đã gitignore), sinh bằng `npm run db:test:env`;
3. `server/.env` — chỉ dùng cho biến **không** phải DB (`JWT_SECRET`, `OTP_PEPPER`, …).

Chốt an toàn: nếu `DB_URL` sau khi nạp **trùng** `DB_URL` của DB dev trong
`server/.env` thì script **dừng ngay** (`[test-env] … trùng DB dev`) — test không
thể vô tình ghi vào DB dev.

```bash
cd server
# 1) Sinh server/.env.test (gitignored) với secret ngẫu nhiên cho DB test:
npm run db:test:env -- --db-url "postgresql://postgres.<ref>:<pw>@aws-0-<region>.pooler.supabase.com:5432/postgres"
# 2) Tạo schema + dữ liệu nền (chạy lẻ: db:test:push / db:test:seed):
npm run db:test:init
# 3) Chạy test (63 test cần DB + 4 suite harness):
npm test
node scripts/run-tests.js tests/integration tests/services/auth.session.db.test.ts
```

> **Vì sao dùng session pooler?** Host `db.<ref>.supabase.co` chỉ có bản ghi AAAA
> (IPv6) nên máy không có IPv6 / GitHub runner báo `P1001`. Endpoint IPv4 là
> `aws-0-<region>.pooler.supabase.com:5432` với user `postgres.<ref>`.

`server/prisma/seed.ts` chỉ dùng `upsert` nên chạy lại nhiều lần vẫn an toàn; seed
tạo 4 role hệ thống + `<role>01…10.test@rental.local` (khi `NODE_ENV` là
`development`/`test`), 1 property, 1 `RoomType` (`Phòng trọ tiêu chuẩn` — harness
DataTest cần), 1 phòng `T-101` và 1 tin `postId` mẫu.

Lần chạy gần nhất (01/01/2027 — chốt **Sprint-03**, `node scripts/run-tests.js` với
`DATATEST_HARNESS=1` trên DB test riêng `server/.env.test`): **80 file / 913 test** —
**907 passed, 6 `expected fail`, 0 failed, 0 skipped**, 332,5 giây (4 báo cáo JSON của
harness ghi ra `DATATEST_REPORT_DIR`). Trước đó (26/12/2026, chốt Sprint-02) là
**70 file / 770 test — 764 passed**; chạy lại ngày 30/12/2026 trên mốc `63a942b`
(`K0H2-25`, `DATATEST_HARNESS=1` + `DATATEST_STRICT=1`) vẫn 70 file / 770 test —
763 passed, 1 ca lỗi mạng pooler Supabase ở `app.integration.test.ts` chạy lại 2/2 →
764 passed. Chi tiết cả 2 lần: [`Report/Week_3_Report.md`](Report/Week_3_Report.md) §5.6.
`npm test` và `npm run test:coverage` đều gọi
`scripts/run-tests.js` nên `DATABASE_URL_TEST` / `.env.test` → `DB_URL` được áp
dụng tự động; `npm run test:datatest*` gọi `scripts/run-datatest.js` và luôn bật
harness.

> **Bẫy PowerShell:** phải đặt `$env:DATATEST_HARNESS='1'` (cú pháp PowerShell),
> **không** dùng tiền tố kiểu `DATATEST_HARNESS=1 node ...` (cú pháp bash/cmd) —
> biến sẽ không vào tiến trình và 38 test harness lại bị skip trong im lặng.
> `scripts/run-tests.js` in ra `[test-env] harness=1 strict=1 report=...` ngay đầu
> log để phát hiện ngay; CI đặt các biến này ở `env:` của job nên luôn đúng.

Các test này chạy tuần tự (`fileParallelism: false`, `pool: 'forks'` trong
`server/vitest.config.ts`, timeout 30s) vì DB remote phản hồi 0.4–5 giây mỗi request.

> **Ghi chú timeout transaction & test khoá hàng:** `src/config/db.ts` đặt
> `transactionOptions: { maxWait: 15000, timeout: 25000 }` (mặc định Prisma là 2s/5s)
> cùng `connection_limit=5`. Trên DB remote, `timeout` 5s làm
> `adminService.updateUserStatus` bị hủy khi đang xếp hàng sau khoá row `users` →
> `R4a` báo `expected 'rejected' to be 'fulfilled'` (không phải lỗi nghiệp vụ).
> `tests/services/auth.session.db.test.ts` cũng tự đặt `DB_TEST_TIMEOUT = 90000`
> cho từng `it` + `afterAll` (mặc định vitest 30s không đủ cho ~25 round trip tới
> Supabase), barrier chờ waiter 25s và transaction giữ khoá 45s.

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
npm run test:datatest            # harness=1, ghi báo cáo JSON, KHÔNG fail khi lệch kỳ vọng
npm run test:datatest:strict     # thêm DATATEST_STRICT=1 -> fail test khi lệch kỳ vọng
node scripts/run-datatest.js --strict tests/integration/user-profile.integration.test.ts

# Tương đương chạy tay:
$env:DATATEST_HARNESS='1'                             # bắt buộc, mặc định suite bị skip
$env:DATATEST_REPORT_DIR="$env:TEMP\datatest-report"  # mỗi suite 1 file <suite>.json
$env:DATATEST_STRICT='1'                              # tuỳ chọn: fail test khi lệch kỳ vọng
node scripts/run-tests.js tests/integration/public-post-search.integration.test.ts
```

`npm run test:datatest*` dùng `loadTestEnv()` (DB test riêng) và chạy đúng 4 file
harness; mặc định báo cáo ghi vào `server/tests/output/datatest/<suite>.json`
(đã gitignore). **CI (`Backend CI/CD`) đặt sẵn `DATATEST_HARNESS=1` +
`DATATEST_STRICT=1` nên 4 suite / 38 case này chạy thật, không còn skip**; báo cáo
được upload thành artifact `datatest-report`.

Để mặc định không bật `DATATEST_STRICT` vì module SEARCH còn bug mở (B1/B3/B4/B6/B7
trong [`Report/Week_1_Report.md`](Report/Week_1_Report.md)), 6 case
`PUBLIC-POST-BVA-*` sẽ lệch kỳ vọng cho tới khi bug được fix. Lần chạy lại
25/12/2026 (sau fix K0H2-10) cả 24 test của suite này đều pass — 6 case đó đã
chuyển sang `Passed` trong `docs/_DataTest/public/post-search-bva.json`.

### Module lịch hẹn / yêu cầu thuê — script HTTP + fixture

`docs/_DataTest/appointment/*` (45 case) chạy bằng 2 script Node độc lập, gọi API
thật nên cần server đang chạy nối vào **DB test** (lưu ý: `npm --prefix server run dev`
mặc định chỉ đọc `server/.env`, nên phải đặt `$env:DB_URL` sang DB test và
`$env:NODE_ENV='test'` trước khi khởi động server để không nối vào DB dev):

```powershell
npm --prefix server run db:test:seed       # đã tự chạy prisma/seed.ts + db:appt:fixtures trên DB test
npm --prefix server run db:appt:fixtures   # chạy lẻ nếu chỉ cần dựng lại 2 tin RENT_OUT của phòng 803 (PENDING + APPROVED hết hạn)

# Terminal chạy server (đặt DB_URL trước khi run dev vì dotenv không ghi đè biến đã có sẵn):
$env:NODE_ENV = 'test'
$env:DB_URL = '<DB_URL từ server/.env.test>'
npm --prefix server run dev

# Terminal chạy script test:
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

- `server/scripts/seed-appointment-fixtures.js` (`db:appt:fixtures`) dùng
  `loadTestEnv()` (`DATABASE_URL_TEST` hoặc `server/.env.test`, tuyệt đối không ghi
  vào DB dev trong `server/.env`). Trên DB sạch (`prisma/seed.ts` chỉ tạo phòng
  `T-101`), script tự dựng `"Phòng trọ D5"` + phòng `803` (`AVAILABLE`) nếu chưa
  có, rồi `upsert` 2 tin theo id cố định (`...0017` `PENDING`, `...0018` `APPROVED`
  hết hạn) nên **idempotent** (chạy lại nhiều lần không nhân đôi dữ liệu); script
  dừng nếu phòng `803` không còn `AVAILABLE` hoặc đã có hợp đồng `ACTIVE`.
- `npm --prefix server run db:test:init` và `npm --prefix server run db:test:seed`
  đã tự động gọi `seed-appointment-fixtures.js` sau `prisma/seed.ts`. Trên CI
  (`backend-ci.yml`), bước `npm run db:appt:fixtures` được chạy tường minh ngay
  trước `npm test`.
- Endpoint đăng nhập dùng `loginLimiter` (10 lần đăng nhập thất bại / 15 phút / IP).
  Đăng nhập thành công không bị tính vào bộ đếm; limiter lưu bộ đếm trong bộ nhớ.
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
  chạy cùng `npm run test:scripts` (hiện 32 test: 13 của Excel/Postman + 10 của audit
  + 9 của `normalize-lcov`).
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
- **in tóm tắt lcov trước khi quét** (số file, dòng đã cover/tổng, %), cảnh báo khi
  lcov **thiếu**, **cũ > 24 giờ** hoặc `SF:` **chưa chuẩn hoá** (còn backslash /
  thiếu prefix `server/`–`client/`) — chính 2 lỗi này từng làm coverage trên
  SonarQube chỉ còn **0,8%** và Quality Gate fail dù test đã xanh,
- truyền thêm cờ được: `npm run sonar -- -X`.

### Chuẩn hoá đường dẫn lcov (`scripts/normalize-lcov.mjs`)

Vitest chạy trong `server/` hoặc `client/` nên lcov ghi `SF:` tương đối theo
package và dùng backslash trên Windows (`SF:src\app.ts`, `SF:lib\api.ts`), trong
khi `sonar.sources=.` khiến SonarQube lấy repo root làm gốc → **không file nào
khớp** → coverage ≈ 0%. Script này (được gọi tự động trong `npm run coverage:server`
/ `coverage:client` và trong CI ngay trước bước scan):

- đổi `\` → `/`, bỏ `./`, thêm prefix `server/` hoặc `client/` nếu thiếu, cắt
  đường dẫn tuyệt đối (`D:/.../server/src/app.ts`) về dạng tương đối,
- bỏ record có `SF:` trỏ tới file không tồn tại trong repo (tránh Sonar báo file lạ),
- idempotent, giữ nguyên CRLF/LF và mọi dòng `FN/FNDA/DA/BRDA/LF/LH`,
- in `[lcov] <file>: x/y file, a/b dòng (p%)`.

### Phạm vi quét & phạm vi đo coverage

Phạm vi quét (`sonar-project.properties`): toàn bộ repo (`sonar.sources=.`),
test ở `tests/`, `client/tests/`, `server/tests/`; loại trừ `node_modules`,
`.next`, `dist`, `build`, `coverage`, `.scannerwork`, `public`, `uploads`,
`prisma/generated`, `package-lock.json`, `tests/output`, `postman/`,
`docs/_Postman`, `docs/_Excel`.

`sonar.coverage.exclusions` chỉ loại khỏi **mẫu số coverage** (vẫn phân tích tĩnh
bình thường) những phần không đo bằng unit test:

- `client/app/**`, `client/components/**`, `client/context/**`, `client/hooks/**`,
  `client/types/**` — UI Next.js, kiểm bằng CodeceptJS E2E (tests/e2e);
- `server/src/server.ts` (bootstrap, vitest cũng exclude), `**/*.d.ts`;
- `scripts/**`, `server/scripts/**`, `server/prisma/**`, `**/*.config.*`,
  `codecept.conf.ts`, `steps_file.ts`, các thư mục test.

`sonar.issue.ignore.multicriteria` tắt riêng `typescript:S2187` cho
`server/tests/integration/*.integration.test.ts` — các file này chỉ khai báo danh
sách JSON cho `describeDataCases()` nên Sonar không thấy `it()` trực tiếp.

### Kết quả Quality Gate (26/12/2026, sau khi sửa)

| Điều kiện | Ngưỡng | Trước | Sau |
| --- | --- | --- | --- |
| `new_coverage` | ≥ 80% | 0,0% ❌ | **87,7%** ✅ |
| `new_duplicated_lines_density` | ≤ 3% | 1,17% ✅ | 1,10% ✅ |
| `new_violations` | 0 | 6 ❌ | **0** ✅ |
| Coverage toàn dự án | — | 0,8% | 49,2% |

6 issue new-code đã xử lý: `javascript:S2871` (`scripts/audit-client-img.mjs` —
`sort()` thiếu comparator), `javascript:S8786` (`scripts/generate-testcase-excel.mjs`
— regex `^'+|'+$` backtracking siêu tuyến tính, thay bằng vòng lặp), và 4 ×
`typescript:S2187` (ignore có ghi chú ở trên).

Lưu ý: new code period của project là `PREVIOUS_VERSION` nên `new_coverage` chỉ đo
phần thay đổi so với version trước; coverage toàn dự án vẫn ~49% (server 62,6% +
client 4,5%) — muốn tăng thì viết thêm unit test cho `client/lib/**` (16/17 file
chưa có test).

**CI:** `.github/workflows/sonarqube.yml` chạy trên `ubuntu-latest` (Node 22):
`npm ci` cho `server/` và `client/` → `npm run db:test:init` → `npm run
test:coverage` (server, `DATATEST_HARNESS=1`) + `npm run test:coverage` (client) →
`node scripts/normalize-lcov.mjs all` → `SonarSource/sonarqube-scan-action@v9` →
`SonarSource/sonarqube-quality-gate-action@v1`.
Bật bằng 2 secret: `SONAR_HOST_URL`, `SONAR_TOKEN`; **thiếu secret thì job vẫn
xanh** (bước scan/quality-gate được bỏ qua, chỉ in cảnh báo) để fork/PR không bị
đỏ giả. Dùng chung `concurrency: datatest-db` với `Backend CI/CD` nên không 2 job
cùng ghi vào DB test Supabase một lúc. Coverage được upload thành artifact
`coverage-lcov`.

## 4. Mức độ kiểm thử (test levels)

| Mức | Tầng kiểm thử | Công cụ / nơi chạy | Khối lượng (số liệu 01/01/2027, cuối Sprint-03) | Ai thiết kế |
| --- | --- | --- | --- | --- |
| **L1 – Unit** | Hàm thuần, validation, controller/service **mock** Prisma (không cần DB) | Vitest: `server/tests/**` (trừ phần cần DB), `client/tests/unit`, `scripts/*.test.mjs` | 66 file / 786 test server (780 pass + 6 `expected fail`) + 1 file / 14 test client + 4 file / 32 test script | Dev phụ trách module |
| **L2 – Integration** | supertest bắn vào `src/app` + **PostgreSQL thật** | Vitest: `server/tests/integration/*.test.ts` + `tests/services/auth.session.db.test.ts` | 14 file / 127 test (chạy tuần tự, `fileParallelism: false`), gồm 4 file / 38 test harness | Dev phụ trách module |
| **L3 – Data-driven theo đặc tả** | 23 file JSON `docs/_DataTest` → harness `data-test-runner` / script HTTP / chạy tay qua HTTP | `data-test-runner.ts`, 4 spec `*.integration.test.ts` (cần `DATATEST_HARNESS=1`), `server/tests/services/appointment*.js`, `rental-request-test.js` | **302 case** (38 case harness + 45 case qua script + 7 case tự đặt lịch + 12 case tệp riêng tư + 20 case membership + phần đã có trạng thái từ trước) | Người viết đặc tả từ SRS/Jira |
| **L4 – E2E API** | CodeceptJS + Playwright gọi API thật (server dev + DB seed) | `npm run test:e2e` (`tests/e2e/api/auth_test.ts`, `system_test.ts`) | 2 file smoke (`@smoke`, `@auth`) — **vẫn chưa chạy được** ở Sprint-03 | Nhóm QA/leader |
| **L5 – Kiểm tra tĩnh & chất lượng** | `npm --prefix server run typecheck`, `npm --prefix client run lint`, `audit:client-img --strict`, `next build`, SonarQube (Docker, tuỳ chọn) | local + CI | typecheck 0 lỗi; lint **0 error / 0 warning**; baseline **0 `<img>`** (K0H2-20/21) | Leader / CI |

Nguyên tắc áp dụng: thay đổi code chỉ coi là **xong** khi qua **L1 + L3** (case
`_DataTest` có `executionStatus` thực thi); thay đổi chạm DB/auth/quyền phải chạy thêm
**L2**; trước khi merge chạy lại **toàn bộ L1–L3** (regression, xem §5).

## 5. Mức độ độc lập khi thiết kế test

| Mức | Định nghĩa | Áp dụng trong dự án |
| --- | --- | --- |
| **Độc lập cao (black-box)** | Case viết từ SRS/Jira, không đọc code, chỉ dùng `request` + `expected` (status + `json_paths` + `database_change`) | Bộ `docs/_DataTest` (**23 file / 302 case**); harness và các script HTTP chỉ là **phương tiện chạy**, không phải nguồn kỳ vọng |
| **Bán độc lập (grey-box)** | Test viết sau khi code có sẵn, người viết đọc code để chọn nhánh/biên | Unit + integration trong `server/tests`, `client/tests`, `scripts/*.test.mjs` |
| **Chưa độc lập (white-box)** | Test chỉ khẳng định hành vi code hiện có (kể cả bug) | Chỉ dùng **tạm** để tài liệu hoá bug (`it.fails`, test `[BUG]` ở Sprint-01) và phải đổi thành kỳ vọng đúng khi fix (đã làm ở K0H2-10) |

Biện pháp tăng tính độc lập:

1. Đặc tả `_DataTest` do thành viên **khác** người viết code module đảm nhiệm, sinh từ FR/NFR trong SRS.
2. **Người khác chạy lại** test của tác giả: K0H2-14 (chạy 42 case `auth-rbac.json` của K0H2-6 trên DB dev), K0H2-24 (regression Sprint-02 đầu Sprint-03) và `K0H2-26` (chạy lại toàn bộ 80 file / 913 test + 302 case trước khi chốt báo cáo tuần 3 — `Week_3_Report.md` §5.6).
3. **Mỗi sprint chạy lại toàn bộ test của sprint trước** ngay đầu sprint và ghi kết quả vào báo cáo sprint mới (xem `Report/README.md`).
4. Kết quả do **người chạy** ghi vào JSON/Excel (không tự khai), leader kiểm chứng lại bằng lệnh ở mục *Tự kiểm tra lại* của báo cáo.
5. Case `Failed` phải có kết luận: sửa code, sửa đặc tả, hoặc đưa về Backlog kèm mã `BL-*`.

## 6. Môi trường kiểm thử

| Thành phần | Máy dev (local) | CI (`Backend CI/CD` job `test`) |
| --- | --- | --- |
| Hệ điều hành | Windows 11 Home (shell: PowerShell) | `ubuntu-latest` |
| Node / npm | Node v24.14.0, npm 11.21.1 (dự án yêu cầu ≥ 20, khuyến nghị 22 LTS) | Node 22 (`actions/setup-node@v4`, cache npm) |
| Database | **DB test riêng** (Supabase project `cfmitdwalbqolhjjtxle`, session pooler IPv4) qua `server/.env.test` — sinh bằng `npm run db:test:env`; DB dev (`server/.env`, project `hgckzmvllhddmgjqqmvm`) **không** bị test ghi vào (script dừng nếu `DB_URL` trùng DB dev) | `DATABASE_URL_TEST` secret (cùng DB test Supabase) → chưa có secret thì fallback service container `postgres:16`, DB `rental_test` |
| Chuẩn bị DB | `npm --prefix server run db:test:init` (= `prisma db push` + `seed.ts` + `db:appt:fixtures`, tất cả idempotent); hoặc chạy riêng `npm --prefix server run db:appt:fixtures` (2 tin `RENT_OUT` phòng `803`) | `npm run db:test:init` → `npm run db:appt:fixtures` (tạo sẵn fixture trước harness) → `npm run build`, `npm run typecheck`, `npm test` |
| Tài khoản seed | `admin.test@rental.local`, `landlord.test@rental.local`, `tenant.test@rental.local` (mật khẩu `TestPassword123!`) + `<role>01…10.test@rental.local` cho 4 role `admin`/`landlord`/`tenant`/`staff` khi `NODE_ENV` là `development`/`test` | như local (seed chạy với `NODE_ENV=test`). **Seed chỉ tạo 4 role hệ thống, không có tài khoản cho role đã bỏ** |
| Biến môi trường | `NODE_ENV=test`, `DB_URL` (từ `.env.test`), `JWT_SECRET`, `JWT_EXPIRES_IN`, `CORS_ORIGIN`, `OTP_PEPPER`, `OTP_PEPPER_VERSION` (mẫu: `server/.env.test.example`); harness: `DATATEST_HARNESS=1`, `DATATEST_REPORT_DIR`, `DATATEST_STRICT=1`; E2E: `E2E_BASE_URL`, `E2E_ADMIN_EMAIL`, `E2E_ADMIN_PASSWORD` | `DATABASE_URL_TEST` (secret), `JWT_SECRET`, `OTP_PEPPER`, `OTP_PEPPER_VERSION`, `CORS_ORIGIN`, **`DATATEST_HARNESS=1`**, **`DATATEST_STRICT=1`**, `DATATEST_REPORT_DIR=<workspace>/server/tests/output/datatest` → **không còn test bị skip** |
| Phiên bản công cụ | Vitest 5.0.5 (+ `@vitest/coverage-v8`), supertest 7.3.1, Prisma 6.19.3 / `@prisma/client` 6.19.3, Express 4.21, Next 16.4.6 + React 19.3.0, CodeceptJS 4.2.10 + Playwright 1.66, ExcelJS 4.4, SonarQube (Docker, tuỳ chọn) | như local (`npm ci` theo `package-lock.json`) |
| Cổng / URL | server `3000` (`/api/v1`, Swagger `/api-docs`), client `3001` khi dev | Backend CI: không mở cổng (supertest gọi trực tiếp `src/app`) · E2E: server `3000` + container `postgres:16` |
| Workflow | `npm run check` (= `coverage` + `sonar`) khi SonarQube local đang chạy | `backend-ci.yml` (test + publish GHCR) · `sonarqube.yml` (coverage + scan + quality gate) · `codeceptjs-e2e.yml` (E2E API) · `frontend-ci.yml` (lint/build/audit + publish) — 3 job chạm DB test dùng chung `concurrency: datatest-db` |
| Thời gian chạy tham chiếu | `npm --prefix server test` ≈ 139–377 giây (70 file / 770 test) do DB remote 0.4–5 s/request; lần chạy đủ harness 26/12/2026: **268,8 giây** | tương đương, DB local (container) nhanh hơn |

Ghi chú môi trường: endpoint đăng nhập dùng `loginLimiter` (10 lần đăng nhập thất bại /
15 phút / IP). Các request đăng nhập thành công được bỏ khỏi bộ đếm; limiter lưu bộ đếm
trong bộ nhớ nên có thể reset khi khởi động lại server.

Quyền `GITHUB_TOKEN`: cả 4 workflow khai báo `permissions: contents: read` ở **cấp workflow**
(job `publish` khai báo thêm `packages: write`, job `sonar` thêm `pull-requests: read`) để đóng
alert CodeQL `actions/missing-workflow-permissions` — thiếu block này GitHub mở alert mức Medium
("Workflow does not contain permissions") trên tab *Security and quality* và cảnh báo trong log job.

SonarQube trên CI (dùng **SonarCloud**, repo public nên miễn phí): workflow `sonarqube.yml`
**luôn** chạy coverage + chuẩn hoá lcov (artifact `coverage-lcov`), còn bước *SonarQube Scan* /
*Quality Gate* chỉ chạy khi có secret `SONAR_TOKEN` + `SONAR_HOST_URL` **và** runner GitHub gọi
được `${SONAR_HOST_URL}/api/system/status` (bước pre-check `Kiem tra SonarQube host co truy cap
duoc tu runner`). Runner GitHub không nối được SonarQube ở máy cá nhân (`http://localhost:9000`),
nên `SONAR_HOST_URL` phải là host công khai:

1. sonarcloud.io → *Log in with GitHub* → `+` → *Analyze new project* → chọn tổ chức
   `HAWKISME-KWI` + repo `KCPM-004-RentalManagement` → ở trang *Setup* chọn *With GitHub
   Actions* và copy token.
2. **Tắt Automatic Analysis** (bắt buộc, vì CI quét thủ công bằng `sonarqube-scan-action`):
   SonarCloud → project `KCPM-004-RentalManagement` → **Administration → Analysis Method →
   Automatic Analysis = Off**. Nếu để bật, lần scan trên CI sẽ báo lỗi
   *"You are running manual analysis while automatic analysis is enabled"* và job đỏ; sau khi
   tắt, mỗi push/pull request chỉ còn 1 lần phân tích do workflow `sonarqube.yml` gửi lên.
3. GitHub → Settings → Secrets and variables → **Actions**: `SONAR_HOST_URL=https://sonarcloud.io`,
   `SONAR_TOKEN=<token vừa copy>`.
4. Đối chiếu *Project Information* trên SonarCloud: `Project key` (mặc định
   `HAWKISME-KWI_KCPM-004-RentalManagement`), `Organization key` (mặc định `hawkisme-kwi`) và
   `Project name` (mặc định `KCPM-004-RentalManagement`); workflow truyền
   `-Dsonar.projectKey` / `-Dsonar.organization` / `-Dsonar.projectName` từ **Variables**
   `SONAR_PROJECT_KEY` / `SONAR_ORGANIZATION` / `SONAR_PROJECT_NAME` (không khai báo thì dùng
   giá trị mặc định trên) — lệch key/tên thì sửa biến trên GitHub, không cần sửa code.
5. Local vẫn quét SonarQube Docker `http://localhost:9000` với key `rentalmanagement-kcpm`
   và tên `RENTALMANAGEMENT-KCPM` trong `sonar-project.properties` — không bị ảnh hưởng.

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
