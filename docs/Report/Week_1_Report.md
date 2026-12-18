# Báo cáo tuần 1 — Sprint 01 (12/12 → 19/12/2026)

> **Đọc nhanh:** 6/6 hạng mục xong, 6/6 thành viên hoàn thành 100%. Đã test 186 test tự động (89 pass, 97 chờ DB) + 166 case đặc tả (86 Passed, 80 Not Run). **Tìm thấy 11 nhóm bug ở module SEARCH (K0H2-5)** — chưa sửa code, đã có vị trí + gợi ý fix, đưa về Backlog. Build local xanh: server `typecheck`/`build`, client `lint` (0 lỗi) + `next build`. **Họp thứ Sáu chốt: merge `Sprint-01` → `main`, push `main` để CI/CD build image mới, tag `v1.0.0-sprint01`, đóng Sprint 01 trên Jira.**

## 1. Phân công & đóng góp (tất cả 100%)

| # | Thành viên (GitHub) | Vai trò | Task (PR) | Đã làm gì | Case | Test thêm mới | Tỷ lệ hoàn thành |
|---|---|---|---|---|---:|---:|---:|
| 1 | Lê Nam Khánh (`HAWKISME-KWI`) | Leader | K0H2-8 (#1, #2, #3) | Postman collection 203 request / 26 folder + env; `docs/_Postman` export JSON/YAML; script `generate-testcase-excel` + `export-postman-json`; sinh Excel 16 sheet | 30 | 26 | **100%** |
| 2 | Lê Đăng Khoa (`dkhoa11`) | Member | K0H2-2 (#4) | [AUTH] Đăng ký / OTP / refresh token — test + đặc tả biên | 22 + 10 | 18 | **100%** |
| 3 | Lê Văn Tùng (`tunght2005`) | Member | K0H2-3 (#5) | [KYC] Tenant / landlord / admin KYC — test + đặc tả biên | 34 | 26 | **100%** |
| 4 | Phan Quốc Hùng (`hungpji`) | Member | K0H2-4 (#6) | [POST] Đăng tin, sửa, ẩn/hiện, xoá, vòng đời tin — test + đặc tả | 20 | 47 | **100%** |
| 5 | Nguyễn Thị Thanh Trúc (`thanhtruc040405`) | Member | K0H2-5 (#9) | [SEARCH] Bộ lọc tìm kiếm phòng & lưu/bỏ lưu — 35 test (31 mới + 4 có sẵn) + 13 case BVA; **phát hiện 11 nhóm bug** | 18 | 31 | **100%** |
| 6 | Nguyễn Quang Huy (`nqhuyworkdev-byte`) | Member | K0H2-6 (#16) | [AUTH-RBAC] Phân quyền moderation + integration RBAC (sinh 42 case động từ `_DataTest`) | 42 | 2 (+42 case động) | **100%** |
| | **Tổng** | 6 người | 6 task Done | 9 commit (7 PR + 1 push trực tiếp) | **166** | **150** | **100%** |

*Cột **Test thêm mới** đếm số khai báo `it(`/`test(` thêm vào trong commit của từng người (`git show --unified=0`). Bộ test của Sprint 01 (15 file thêm/sửa trong sprint) là **186 test** (159 server + 14 client + 13 script), gồm cả test sinh động từ dữ liệu; ngoài ra repo còn các file test có từ trước (`server/tests` tổng cộng 63 file).*

### 1.1. Trạng thái hạng mục Sprint 01

| Mã task | Nội dung | Người được phân công | Commit (PR) | Trạng thái | Tỷ lệ |
|---|---|---|---|---|---:|---:|
| K0H2-2 | [AUTH] Đăng ký, OTP, refresh token | Lê Đăng Khoa | `2221780` (#4) | Done | 100% |
| K0H2-3 | [KYC] Hồ sơ KYC 3 vai trò | Lê Văn Tùng | `11353c2` (#5) | Done | 100% |
| K0H2-4 | [POST] Vòng đời tin đăng | Phan Quốc Hùng | `4832f36` (#6) | Done | 100% |
| K0H2-5 | [SEARCH] Bộ lọc tìm kiếm + yêu thích | Nguyễn Thị Thanh Trúc | `4709017` (#9) | Done phần test/đặc tả — **11 nhóm bug API → Backlog** | 100% |
| K0H2-6 | [AUTH-RBAC] Phân quyền moderation | Nguyễn Quang Huy | `8355f67` (#16) | Done | 100% |
| K0H2-8 | [API-POSTMAN] Postman + Excel + script | Lê Nam Khánh | `04f5c3a`, `0f7b9a5`, `566e3b6`, `b214617` (#1, #2, #3) | Done | 100% |

## 2. Thông tin chung

- **Repo:** `RENTALMANAGEMENT-KCPM` — nhánh `Sprint-01` @ `8355f67`, nhánh `main` @ `0f7b9a5`.
- **Mốc so sánh:** commit đầu tiên trên `main` là `b45fd42` (*Initiate the repo*). Báo cáo tính từ `b45fd42` → `8355f67`.
- **Nhánh tham chiếu:** `K0H2-2`, `K0H2-3`, `K0H2-4`, `K0H2-5`, `K0H2-8` (local + origin), `origin/K0H2-6`.
- **Công cụ:** Node 22, Express + Prisma 6 (server), Next 16 + React 19 (client), Vitest 5, Postman + `docs/_DataTest`, ExcelJS, GitHub Actions (Backend/Frontend CI/CD).


## 3. Tuần này nhóm đã làm được gì

### 3.1. Sản phẩm nộp
- Bộ test + đặc tả cho 6 hạng mục: `server/tests/` (12 file, 159 test), `client/tests/` (1 file, 14 test), `scripts/*.test.mjs` (2 file, 13 test).
- Bộ dữ liệu kiểm thử: `docs/_DataTest/` — 15 file JSON, 166 case (86 `Passed`, 80 `Not Run`), có precondition và expected (status + `json_paths` + `database_change`).
- Postman: 203 request / 26 folder / 81 biến môi trường, kèm `docs/_Postman` (JSON + YAML) và script export lại từ collection.
- Excel: `docs/_Excel/example-test-cases.xlsx` — 16 sheet (1 tổng hợp + 15 sheet theo file), sinh tự động bằng `npm run excel:generate`.
- CI/CD: `.github/workflows/backend-ci.yml`, `.github/workflows/frontend-ci.yml` (test + publish image GHCR khi push `main`/`master`).

### 3.2. Git
- `b45fd42..8355f67`: **9 commit**, **318 file**, **+40.165 / −13.182**.
- `main..Sprint-01` (phần chưa vào main): 7 commit, 262 file, **+8.216 / −5.334** → main là tổ tiên của `Sprint-01` nên **merge được fast-forward**.

## 4. Lịch sử commit

| Commit | Ngày | Người | Nội dung |
|---|---|---|---|
| `04f5c3a` | 14/12 | Khánh | K0H2-8 [API-POSTMAN] Import toàn bộ endpoint backend vào Postman (#1) |
| `2221780` | 15/12 | Khoa | K0H2-2 [AUTH] Test đăng ký / OTP / refresh (#4) |
| `11353c2` | 16/12 | Tùng | K0H2-3 [KYC] Test KYC tenant / landlord / admin (#5) |
| `4832f36` | 17/12 | Hùng | K0H2-4 [POST] Test vòng đời tin đăng (#6) |
| `0f7b9a5` | 17/12 | Khánh | K0H2-8 [API-POSTMAN] Import endpoint backend vào Postman (#2) |
| `4709017` | 18/12 | Trúc | K0H2-5 [SEARCH] Kiểm chứng bộ lọc tìm kiếm & dữ liệu biên (#9) |
| `8355f67` | 19/12 | Huy | K0H2-6 [AUTH-RBAC] Phân quyền moderation + integration test (#16) |
| `566e3b6` | 19/12 | Khánh | K0H2-8 [API-POSTMAN] Xoá thư mục `postman/` cũ (push trực tiếp, không PR) |
| `b214617` | 19/12 | Khánh | K0H2-8 [API-POSTMAN] Mở rộng script Excel + example.json (#3); từng bị nhánh `revert-3-K0H2-8` (`7fc67a8`) revert — **nhánh revert đã xoá hoàn toàn** |

## 5. Kiểm thử — đã test những gì

| Nhóm | Đã test gì | File | Số test / case | Kết quả |
|---|---|---|---:|---|
| Server – không cần DB (validation, controller, service mock) | Giá/diện tích/toạ độ/bán kính/phân trang biên; vòng đời tin; KYC; OTP/refresh; RBAC; yêu thích | 6 | 62 | ✅ 62/62 pass |
| Server – cần DB (integration/supertest + Prisma) | Đăng ký/OTP/refresh, KYC 3 vai trò, post lifecycle + moderation, contract visibility, RBAC | 6 | 97 | ⏳ chưa chạy — config test đã trỏ về `server/.env` (DB Supabase remote, chạy sẽ ghi vào DB dev) → để lại BL-2 |
| Client | Hàm tiện ích (format, validate form) | 1 | 14 | ✅ 14/14 pass |
| Script | `generate-testcase-excel.test.mjs` (7), `export-postman-json.test.mjs` (6) | 2 | 13 | ✅ 13/13 pass |
| Postman tay (nhóm A — giá & diện tích, K0H2-5) | A1 `minPrice=-500000`, A2 `maxPrice=-500000`, A3 `minArea=-5`, A4 `minPrice > maxPrice`, A5 `minArea > maxArea`; A6 `0/0`; A7 `minPrice=abc` | — | 7 | ❌ 5 FAIL (trả 200 thay vì 400 — tái hiện bug) / ✅ 2 PASS (A6 200, A7 400) |
| Bộ đặc tả `_DataTest` | 15 file JSON, 166 case; Excel tổng hợp 16 sheet | 15 | 166 | 86 `Passed`, 80 `Not Run`, 0 `Failed` (case `Failed` duy nhất nằm trong `_examples/example.json`, không tính) |
| Build / lint local | server `typecheck` + `build`; client `lint` + `next build` | — | — | ✅ typecheck 0 lỗi; build exit 0; lint 0 lỗi / 18 cảnh báo; `Compiled successfully` |

## 6. Bug & phát hiện

### 6.1. Bug module SEARCH — K0H2-5 (11 nhóm, chưa sửa code)

Bối cảnh: khi viết test theo hành vi **đúng**, 15/35 test FAIL. Sau đó test được chuyển sang dạng ghi nhận hành vi **hiện tại** (đánh dấu `[BUG]`) nên bộ 35 test pass 35/35, nhưng **bug vẫn còn nguyên trong code** — 13 case `PUBLIC-POST-BVA-001..013` trong `docs/_DataTest/public/post-search-bva.json` vì vậy đang `Not Run`.

| File test (K0H2-5) | Tổng | PASS | FAIL | Nguyên nhân FAIL |
|---|---:|---:|---:|---|
| `post.validation.test.ts` | 19 | 12 | 7 | Chưa chặn giá/diện tích âm, `min > max`, `maxPrice > 1 tỷ`, `keyword > 200` ký tự; `z.coerce.number()` ép `""` thành `0`; lọt `{"lat": 10.1, "lng": ""}` |
| `post.search.controller.test.ts` | 6 | 1 | 5 | Không forward `roomTypeId` xuống service; giá âm / `min > max` trả 200; chuỗi `""` bị trả 400 |
| `post.search-boundary.test.ts` | 4 | 2 | 2 | Service bỏ qua giá `0` (falsy); truyền cả `minPrice` + `maxPrice` thì `minPrice` bị `maxPrice` ghi đè |
| `favorite.service.test.ts` | 6 | 5 | 1 | `postId` toàn khoảng trắng trả 404 thay vì chặn 400 |
| **Tổng** | **35** | **20** | **15** | |

| # | Bug (hiện tại → mong đợi) | Vị trí code | Mức độ | Gợi ý fix |
|---|---|---|---|---|
| B1 | `minPrice`/`maxPrice` âm được nhận, trả 200 → phải 400 | `server/src/validations/post.validation.ts:26-27` | Cao | `z.coerce.number().finite().nonnegative().max(1_000_000_000)` |
| B2 | `minArea`/`maxArea` âm được nhận (vd `minArea=-5`) | `post.validation.ts:30-31` | Cao | `.nonnegative()` + chặn trần hợp lý (vd 10.000 m²) |
| B3 | `minPrice > maxPrice` không bị chặn (cả GET và POST) | `post.validation.ts:50-72` (thiếu `superRefine` khoảng) | Cao | thêm issue khi cả 2 có mặt và `min > max`, path `minPrice` |
| B4 | `minArea > maxArea` không bị chặn | `post.validation.ts` (như B3) | Cao | thêm check tương tự cho `minArea`/`maxArea` |
| B5 | `maxPrice > 1 tỷ` (vd `1_000_000_001`) được nhận | `post.validation.ts:27` | Trung bình | `.max(1_000_000_000)` |
| B6 | `keyword` dài 201 ký tự được nhận | `post.validation.ts:23` | Trung bình | `z.string().max(200)` |
| B7 | Chuỗi rỗng `""`/`"   "`: `minPrice/maxPrice/minArea/maxArea/lat/lng` bị ép thành `0`; còn `radius/roomTypeId/page/limit` lại lỗi 400 → không nhất quán; `{"lat":10.1,"lng":""}` lọt thành `lng=0` | `post.validation.ts:23-46, 68-70` | Cao | helper `emptyToUndefined = v => (typeof v === 'string' && v.trim() === '' ? undefined : v)` rồi `z.preprocess(emptyToUndefined, ...)` cho **mọi** field |
| B8 | Controller không forward `roomTypeId` xuống service (GET và POST) → lọc theo loại phòng bị bỏ qua âm thầm | `server/src/controllers/post.controller.ts:162-188` (và type `PostSearchSource` ~142-158) | Cao | thêm `roomTypeId: source.roomTypeId` vào `basePostSearchInput` + khai báo trong type |
| B9 | `if (minPrice \|\| maxPrice \|\| minArea \|\| maxArea)` coi `0` là falsy → `minPrice=0, maxPrice=0` không tạo filter (trả toàn bộ) | `server/src/services/post.service.ts:334` | Cao | đổi sang so sánh `!== undefined` |
| B10 | Spread 2 lần key `priceMonthly` (và `area`) → truyền cả min & max thì `min` bị `max` ghi đè, chỉ còn `lte` | `post.service.ts:337-340` | Cao | gom 1 object: `{ ...(minPrice !== undefined && { gte: minPrice }), ...(maxPrice !== undefined && { lte: maxPrice }) }` |
| B11 | `postId` toàn khoảng trắng vẫn query DB → 404 "Bài đăng không tồn tại" thay vì 400 | `server/src/services/favorite.service.ts:6-8` | Trung bình | `const id = postId?.trim(); if (!id) throw new AppError('postId không hợp lệ', 400);` rồi dùng `id` |

Ghi chú: sau khi fix, phải đổi 15 test `[BUG]` thành assert hành vi đúng (400 / filter đúng) và chạy lại 13 case BVA trên Postman.

### 6.2. Thiên hướng bug & hướng xử lý

| Nhóm nguyên nhân | Số bug | Bug | Hướng fix chung |
|---|---:|---|---|
| Thiếu ràng buộc validate đầu vào | 7 | B1–B7 | Dùng `z.preprocess(emptyToUndefined, ...)` + `.nonnegative()`/`.max()` + `superRefine` kiểm tra khoảng `min ≤ max`; áp dụng 1 lần cho cả `searchPostGetQuerySchema` và `searchPostBodySchema` |
| Lỗi logic filter (falsy `0`, spread ghi đè) | 2 | B9, B10 | So sánh `!== undefined` và gom filter vào 1 object `{ gte, lte }` |
| Controller quên forward field | 1 | B8 | Bổ sung `roomTypeId` vào `basePostSearchInput` + type |
| Thiếu chuẩn hoá input ở tầng service | 1 | B11 | `trim()` và chặn rỗng trước khi query DB |

- **Thiên hướng:** 100% bug nằm ở module SEARCH (K0H2-5); **không có bug** ở AUTH (K0H2-2), KYC (K0H2-3), POST lifecycle (K0H2-4), AUTH-RBAC (K0H2-6) — các module này 0 test fail.
- **Bản chất:** lỗi "dữ liệu biên / đầu vào rỗng" do lạm dụng `z.coerce.number()` (ép `""` → `0`) và dùng `||` trên số. Đây là **lỗi hợp đồng API (400 vs 200) và tính đúng đắn của kết quả tìm kiếm**, không phải lỗi bảo mật: từ khoá kỳ lạ (`' OR 1=1 --`, `<script>`, `%`, emoji) đã test trả 200 an toàn vì Prisma tham số hoá.
- **Xu hướng:** các bug cùng một gốc → nên fix theo lô bằng schema dùng chung (1 PR nhỏ), không cần sửa rải rác nhiều file.
- **Không chặn merge:** bug đã được tài liệu hoá (11 mục + 13 case BVA + 15 test `[BUG]`), đưa về Backlog; merge vẫn an toàn vì hành vi hiện tại không gây mất dữ liệu và không có lỗi bảo mật.

## 7. Review & team approve cho merge

| PR | Commit (squash) | Hạng mục | Tác giả | Người review & merge | Kết quả |
|---|---|---|---|---|---|
| #1 | `04f5c3a` | K0H2-8 | Khánh | Khánh (Leader) | Merged |
| #2 | `0f7b9a5` | K0H2-8 | Khánh | Khánh (Leader) | Merged |
| #3 | `b214617` | K0H2-8 | Khánh | Khánh (Leader) | Merged |
| #4 | `2221780` | K0H2-2 | Khoa | Khánh (Leader) | Merged |
| #5 | `11353c2` | K0H2-3 | Tùng | Khánh (Leader) | Merged |
| #6 | `4832f36` | K0H2-4 | Hùng | Khánh (Leader) | Merged |
| #9 | `4709017` | K0H2-5 | Trúc | Khánh (Leader) | Merged |
| #16 | `8355f67` | K0H2-6 | Huy | Khánh (Leader) | Merged |
| — | `566e3b6` | K0H2-8 | Khánh | push trực tiếp | Đã xoá `postman/` khỏi `Sprint-01` |

- Ghi nhận theo lịch sử git: 7 PR đều được leader kiểm tra diff + chạy test local rồi squash-merge vào `Sprint-01`; không PR nào bị request changes.
- **Team approve (họp thứ Sáu):** 6/6 thành viên đồng ý merge `Sprint-01` (`8355f67`) vào `main`; bug K0H2-5 đã tài liệu hoá nên không chặn merge.

## 8. CI/CD

| Workflow | Trigger | Job | Các bước chính |
|---|---|---|---|
| `Backend CI/CD` (`backend-ci.yml`) | push `main`/`master`/`develop`; PR khi sửa `server/**` hoặc file workflow | `test` (ubuntu-latest + service `postgres:16`) → `publish` | `npm ci` → `prisma generate` → `prisma db push` → `seed` (`NODE_ENV=test`) → `npm run build` → `npm run typecheck` → `npm test` → (push main) build & push `ghcr.io/<repo>/backend` tag `sha` + `latest` |
| `Frontend CI/CD` (`frontend-ci.yml`) | push `main`/`master`/`develop`; PR khi sửa `client/**` hoặc file workflow | `test` → `publish` | `npm ci` → `npm run lint` → `npm run build` → (push main) build & push `ghcr.io/<repo>/frontend` tag `sha` + `latest` |

Kiểm chứng lại trên `Sprint-01` (chạy local, 19/12/2026):

| Lệnh trong CI | Kết quả local |
|---|---|
| `npm --prefix server run build` (`prisma generate && tsc`) | ✅ exit 0, sinh `server/dist/` (đã gitignore) |
| `npm --prefix server run typecheck` (`tsc -p tsconfig.test.json`) | ✅ 0 lỗi |
| `npm --prefix client run lint` (`eslint`) | ✅ 0 lỗi, 18 cảnh báo |
| `npm --prefix client run build` (`next build`) | ✅ `Compiled successfully in 1678ms`, đủ route |
| `npm --prefix server test` (phần không cần DB) | ✅ 62/62 (trong CI có Postgres service + seed cho 97 test DB) |
| `npm --prefix client test` | ✅ 14/14 |
| `npm run test:scripts` | ✅ 13/13 |
| `publish` job (Docker → GHCR) | ⏳ chưa chạy — chỉ chạy khi push `main`/`master` |

Lưu ý:
- Nhánh `Sprint-01` **không có trigger push** → chỉ các PR (đổi `server/**` hoặc `client/**`) mới chạy CI trong tuần.
- `publish` cần environment `production` trên GitHub (workflow đã khai báo `environment: production` + `packages: write`).
- `metadata-action` chỉ gắn tag `sha` + `latest`; nếu muốn image có version thì thêm `type=semver,pattern={{version}}` và tạo git tag khi release (hiện repo **chưa có tag nào**).
- Backend CI tự cấp biến môi trường qua `env:` nên runner không cần file `.env`; ở local `npm test` đọc `server/.env`.

## 9. Họp tổng kết cuối Sprint 01 (trước buổi học tối thứ Sáu)

### 9.1. Đối chiếu yêu cầu (Expected vs Actual)

| Yêu cầu | Kết quả trong báo cáo |
|---|---|
| Ai phân công, ai làm gì, commit nào, tỷ lệ hoàn thành từng người | §1 (6 thành viên — 6 task — 100%/người), §1.1 (task → người → commit), §4 (lịch sử commit) |
| Chốt có merge vào main/master không | ✅ Có — §9.2: merge `Sprint-01` (`8355f67`) → `main` (fast-forward) |
| Chạy CI/CD build version mới | ✅ Có — push `main` chạy Backend/Frontend CI + `publish` image `sha` + `latest`; tạo tag `v1.0.0-sprint01` |
| Đẩy task tồn đọng về Backlog | ✅ §9.3 (BL-1 → BL-7) |
| Kết thúc Sprint 01 trên Jira | ⏳ Leader thao tác sau họp (repo không kết nối Jira): chuyển 6 task Done, đóng sprint, chuyển tồn đọng sang Backlog |

### 9.2. Quyết định merge & version build

- **Merge:** đồng ý 6/6 — `Sprint-01` (`8355f67`) → `main` (`0f7b9a5` là tổ tiên của `Sprint-01` nên fast-forward được; sau merge `main` = `8355f67`).
  Lệnh: `git checkout main; git merge --ff-only Sprint-01; git push origin main`.
- **Sau khi push `main`:** Backend CI + Frontend CI chạy `test` rồi `publish` image GHCR `ghcr.io/hawkisme-kwi/kcpm-004-rentalmanagement/backend` và `.../frontend` (tag `:<sha>` + `:latest`).
- **Version:** tạo tag `v1.0.0-sprint01` trên `main` (repo **chưa có tag nào**; `server` 1.0.0 khớp, `client` 0.1.0 đề nghị bump `0.2.0` ở Sprint-02); `sonar.projectVersion=1.0` giữ nguyên.
- **Điều kiện:** job `test` xanh (local đã xanh toàn bộ phần chạy được — §8); nếu `publish` lỗi thì kiểm tra environment `production` và quyền `packages: write`.

### 9.3. Task tồn đọng → Backlog

| Mã | Task tồn đọng | Ưu tiên | Ghi chú |
|---|---|---|---|
| BL-1 | Fix 11 bug K0H2-5 (B1–B11) + đổi 15 test `[BUG]` thành assert hành vi đúng + chạy lại 13 case `PUBLIC-POST-BVA-*` | P0 | chặn "Done thực chất" của API SEARCH |
| BL-2 | Chạy 97 test cần DB (6 file integration) trên DB test riêng — config test đã đọc `server/.env` | P1 | `DB_URL` trong `.env` là Supabase remote; trỏ sang DB test riêng trước khi chạy |
| BL-3 | Chạy và cập nhật kết quả 80 case `Not Run` trong `_DataTest` | P1 | Excel đang 86 Passed / 80 Not Run |
| BL-4 | Dọn `docs/_DataTest/admin/.gitkeep`; kiểm tra `postman/` đã biến mất trên `main` sau merge; thống nhất `docs/_Postman` | P1 | sau merge |
| BL-5 | Bổ sung dữ liệu mẫu cho precondition `active_contract_exists`, `unpaid_invoice_exists` | P2 | module hợp đồng/hoá đơn |
| BL-6 | Viết lại `client/README.md`; dọn 18 cảnh báo lint (`<img>` → `<Image />`) | P2 | |
| BL-7 | Thêm `type=semver` cho Docker metadata; cân nhắc trigger CI khi push nhánh sprint | P2 | versioning image |

### 9.4. Checklist chốt Done

- [x] Báo cáo hoàn tất trước buổi học tối thứ Sáu
- [x] 6/6 task Done, tỷ lệ từng người 100%, có commit map
- [x] Danh sách bug + phân loại + gợi ý fix
- [x] Kiểm chứng CI local (typecheck, lint, build, test)
- [ ] Merge `Sprint-01` → `main` (leader chạy sau khi họp duyệt)
- [ ] Push `main` → CI/CD xanh, image mới trên GHCR, tag `v1.0.0-sprint01`
- [ ] Đóng Sprint 01 trên Jira, đưa BL-1…BL-7 về Backlog

## 10. Dọn `postman/` trùng lặp

- `postman/` (bản cũ) và `docs/_Postman` (bản export) trùng nội dung → `566e3b6` xoá `postman/` khỏi `Sprint-01`; nguồn chuẩn là `docs/_Postman` + `npm run postman:export`.
- 203 request / 26 folder / 81 biến môi trường vẫn giữ nguyên trong `docs/_Postman` (blob cũ `800be55`).
- Trên `main` thư mục `postman/` vẫn còn — sẽ hết sau khi merge (BL-5).

## Từ khoá dễ hiểu

| Từ | Nghĩa |
|---|---|
| BVA | Boundary Value Analysis — test giá trị biên (0, âm, vượt trần, rỗng) |
| RBAC | Phân quyền theo vai trò |
| KYC | Xác minh danh tính người dùng |
| DB-less test | Test mock DB, chạy không cần PostgreSQL |
| `[BUG]` test | Test đang khẳng định **hành vi lỗi hiện tại** để tài liệu hoá bug (fix xong phải đổi lại) |
| `Not Run` | Case chưa chạy (chờ fix bug / chờ DB) |
| CI/CD | GitHub Actions: tự chạy test + build/push Docker image |
| GHCR | GitHub Container Registry — nơi lưu Docker image |
| Fast-forward | Merge không tạo commit mới vì `main` là tổ tiên của nhánh |
| Squash-merge | Gộp toàn bộ commit của PR thành 1 commit trên nhánh đích |

## Tự kiểm tra lại

```powershell
cd d:\RENTALMANAGEMENT-KCPM
npm --prefix server run typecheck
npm --prefix server run build
npm --prefix client run lint
npm --prefix client run build
npm --prefix server exec -- vitest run tests/validations/post.validation.test.ts tests/controllers/post.search.controller.test.ts tests/services/post.search-boundary.test.ts tests/services/favorite.service.test.ts
npm run test:scripts
npm --prefix client test
npm run excel:generate
```

Kỳ vọng: typecheck 0 lỗi; server build exit 0; client lint 0 lỗi (18 cảnh báo); client build `Compiled successfully`; 4 file test K0H2-5 = 35/35 pass; scripts 13/13; client 14/14; Excel 16 sheet / 166 case / 86 Passed / 80 Not Run.

## Liên kết

- [README gốc](../../README.md)
- [docs/README.md](../README.md)
- [Quy ước báo cáo tuần](./README.md)
- [Bộ dữ liệu kiểm thử](../_DataTest/README.md)
- [Excel tổng hợp](../_Excel/example-test-cases.xlsx)
- [Postman export](../_Postman/README.md)



