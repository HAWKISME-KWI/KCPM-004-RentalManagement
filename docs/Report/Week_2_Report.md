# Báo cáo tuần 2 — Sprint 02 (19/12 → 25/12/2026)

> **Đọc nhanh:** 6/6 hạng mục Sprint 02 xong — `K0H2-10` (fix 11 bug module SEARCH), `K0H2-11` (lịch hẹn xem phòng + yêu cầu thuê), `K0H2-12` (vòng đời hợp đồng), `K0H2-13` (chỉ số điện/nước, hoá đơn, tạm trú), `K0H2-14` (chạy 42 case RBAC trên DB dev — làm chung commit `K0H2-15`), `K0H2-15` (hạ tầng kiểm thử + tài liệu). 4 PR `#19`–`#22` và nhánh `K0H2-15` (1 commit squash duy nhất) đã merge vào `Sprint-02`, sau đó `Sprint-02` đã merge vào `main`. **Bộ `_DataTest` lên 20 file / 263 case và đã chạy hết 263/263: 257 `Passed`, 6 `Failed`, 0 `Not Run`** — 6 case `Failed` còn lại là hợp đồng HTTP **422 vs 400** của `validate.middleware` (không sửa code, đưa về Backlog). **Test server: 70 file / 770 test — 726 pass, 6 expected fail, 38 skip** (63 test cần DB đã chạy thật trên DB dev); client 14/14; script 23/23; `typecheck` 0 lỗi; client lint 0 error / 17 warning.

## 1. Phân công & đóng góp (tất cả 100%)

| # | Thành viên (GitHub) | Vai trò | Task (PR) | Đã làm gì | Case | Test thêm mới | Tỷ lệ hoàn thành |
|---|---|---|---|---:|---:|---:|
| 1 | Lê Nam Khánh (`HAWKISME-KWI`) | Leader | K0H2-15 + K0H2-14 (nhánh `K0H2-15`) | Hạ tầng kiểm thử: chạy 63 test cần DB, dựng `data-test-runner` + 4 spec DataTest, chốt kết quả 67 case cũ, chạy nốt 23 case `appointment/*` còn `Not Run`, sinh lại Excel 20 sheet, audit `<img>` + `client/README.md`, CI semver + bước audit, viết báo cáo tuần 2 | 67 | 10 (+4 spec DataTest) | **100%** |
| 2 | Lê Đăng Khoa (`dkhoa11`) | Member | K0H2-11 (#20) | [APPT-REQ] Đặc tả 45 case + 2 script HTTP cho lịch hẹn xem phòng & yêu cầu thuê (đặt lịch → duyệt → sinh hợp đồng nháp) | 45 | 2 script HTTP | **100%** |
| 3 | Nguyễn Thị Thanh Trúc (`thanhtruc040405`) | Member | K0H2-10 (#21) | [SEARCH] Fix 11 bug validation/filter của K0H2-5, viết lại 15 test `[BUG]` thành assert hành vi đúng; 6 case BVA hết `Failed` | 13 | 15 (cập nhật) | **100%** |
| 4 | Phan Quốc Hùng (`hungpji`) | Member | K0H2-12 (#22) | [CONTRACT] Kiểm chứng vòng đời hợp đồng: ký 2 bên, gia hạn, chấm dứt, hoàn cọc | 24 | 45 | **100%** |
| 5 | Lê Văn Tùng (`tunght2005`) | Member | K0H2-13 (#19) | [INVOICE-OCC] Chỉ số điện/nước, hoá đơn & khai báo tạm trú + script seed BL-5 | 28 | 15 | **100%** |
| | | **Tổng** | 5 người | 6 task Done | 4 PR + 2 commit trực tiếp | **177** | **85** | **100%** |

*Cột **Case** = số case `_DataTest` thành viên phụ trách/ghi kết quả trong sprint này (13 + 45 + 24 + 28 + 67 = 177 case; cộng 86 case của Sprint-01 = **263 case** toàn bộ). Cột **Test thêm mới** đếm khai báo `it(`/`test(` thêm trong commit của từng người (`git show --unified=0`); riêng K0H2-11 dùng 2 script Node gọi HTTP thật (43 + 47 dòng) nên không tính vào cột này. 23 case `appointment/*` còn lại do Khánh chạy nốt ngày 25/12 nhưng vẫn thuộc hạng mục `K0H2-11` của Khoa.*

### 1.1. Trạng thái hạng mục Sprint 02

| Mã task | Nội dung | Người được phân công | Commit (PR) | Trạng thái | Tỷ lệ |
|---|---|---|---|---:|---:|
| K0H2-10 | [SEARCH] Fix 11 bug validate/filter + cập nhật kết quả BVA | Nguyễn Thị Thanh Trúc | `cdf8e0b` → squash `93d9333` (#21) | Done | 100% |
| K0H2-11 | [APPT-REQ] Lịch hẹn xem phòng & yêu cầu thuê | Lê Đăng Khoa | `8350836` → squash `965ce30` (#20) | Done | 100% |
| K0H2-12 | [CONTRACT] Vòng đời hợp đồng, gia hạn, chấm dứt, hoàn cọc | Phan Quốc Hùng | `fbebd8d` → squash `a9b0987` (#22) | Done | 100% |
| K0H2-13 | [INVOICE-OCC] Chỉ số điện/nước, hoá đơn, khai báo tạm trú | Lê Văn Tùng | `727c3ae` → squash `cb74d41` (#19) | Done | 100% |
| K0H2-14 | Chạy 42 case `auth/auth-rbac.json` trên DB dev | Lê Nam Khánh | gộp trong commit squash của `K0H2-15` | Done — gộp vào K0H2-15 | 100% |
| K0H2-15 | [INFRA] Chạy test cần DB + chốt case `Not Run` + Excel/DataTest + lint/README + CI semver | Lê Nam Khánh | 1 commit squash `K0H2-15 [INFRA] …` (trên `Sprint-02`) | Done — **đã merge vào `Sprint-02` → `main`** | 100% |

*Ghi chú: Nguyễn Quang Huy (`nqhuyworkdev-byte`) **chưa hoàn thành task trước giờ họp** và không có commit nào trong Sprint 02 → không tính trong bảng đóng góp trên (sẽ theo dõi ở sprint sau).*

## 2. Thông tin chung

- **Repo:** `RENTALMANAGEMENT-KCPM` — nhánh `Sprint-02` @ `cb74d41` (đã merge vào `main`); nhánh `K0H2-15` gộp thành **1 commit squash duy nhất** trên `Sprint-02`.
- **Mốc so sánh:** `8cd3e5b` (= `origin/Sprint-02` đầu tuần = `main` = *Release: Merge Sprint-01 into main*). Số liệu tính từ `8cd3e5b` → `cb74d41` (4 PR) và commit squash của `K0H2-15`.
- **Nhánh tham chiếu:** `K0H2-10` (`cdf8e0b`), `K0H2-11` (`8350836`), `K0H2-12` (`fbebd8d`), `K0H2-13` (`727c3ae`), `K0H2-15` (1 commit squash `K0H2-15 [INFRA] …`).
- **Công cụ:** Node 22, Express + Prisma 6 (server), Next 16 + React 19 (client), Vitest 5, Postman + `docs/_DataTest`, ExcelJS, GitHub Actions.

## 3. Tuần này nhóm đã làm được gì

### 3.1. Sản phẩm nộp

- **Fix 11 bug SEARCH (K0H2-10):** sửa 4 file nguồn (`post.validation.ts`, `post.service.ts`, `favorite.service.ts`, `post.controller.ts`); 15 test `[BUG]` chuyển thành assert hành vi đúng → 6 case `PUBLIC-POST-BVA-*` từ `Failed` (ghi ngày 22/12) chuyển `Passed` khi chạy lại 25/12.
- **Đặc tả lịch hẹn & yêu cầu thuê (K0H2-11):** `docs/_DataTest/appointment/appointment.json` (24 case) + `rental-request.json` (21 case); 2 script HTTP `server/tests/services/appointment-test.js` và `rental-request-test.js`.
- **Đặc tả + test hợp đồng (K0H2-12):** `docs/_DataTest/user/contract-lifecycle.json` (24 case); 3 file test / 45 test (`contract.lifecycle-validation`, `contract.rbac-http`, `contract.termination-renewal`).
- **Đặc tả + test hoá đơn/tạm trú (K0H2-13):** `invoice-flow.json` (16 case), `occupancy-flow.json` (12 case); 4 file test / 15 test; script `server/scripts/seed-bl5-dev.js`.
- **Hạ tầng kiểm thử (K0H2-15):** `server/tests/helpers/data-test-runner.ts` + 4 spec DataTest; `scripts/audit-client-img.mjs` + baseline + 10 test; 4 integration test bổ sung; `type=semver` cho Docker metadata + bước `audit:client-img --strict` trong CI; viết lại `client/README.md`; mở rộng `docs/TESTING.md`.
- **Tài liệu tuần 2 (commit kèm báo cáo này):** chạy nốt 23 case `appointment/*`, thêm `server/scripts/seed-appointment-fixtures.js` (`npm --prefix server run db:appt:fixtures`), cập nhật `_DataTest/README.md`, `_Excel/README.md`, `docs/README.md`, `README.md`, `docs/TESTING.md`, sinh lại Excel (20 sheet / 263 case).

### 3.2. Git

- `8cd3e5b..cb74d41` (`Sprint-02`): **4 commit** (squash PR), **23 file**, **+5.233 / −97**.
- `K0H2-15`: gộp còn **1 commit squash duy nhất** trên đầu `Sprint-02` (`cb74d41`) — **32 file, +2.549 / −423**
  (hạ tầng kiểm thử + DataTest 20 file/263 case + Excel + README/TESTING + `Week_2_Report` + `db:appt:fixtures`).
- Theo nhánh: `K0H2-10` 8 file (+107/−97), `K0H2-11` 4 file (+1.804), `K0H2-12` 4 file (+1.928), `K0H2-13` 7 file (+1.394).
- Trước khi merge đã kiểm tra bằng `git merge-tree --write-tree Sprint-02 <nhánh>`: cả 5 nhánh đều **CLEAN** (không xung đột).

## 4. Lịch sử commit

| Commit | Ngày | Người | Nội dung |
|---|---|---|---|
| `cdf8e0b` | 24/12 | Trúc | K0H2-10 fix(search): fix 11 validation bugs and update BVA test results |
| `8350836` | 24/12 | Khoa | K0H2-11 [APPT-REQ] Lịch hẹn xem phòng & yêu cầu thuê |
| `fbebd8d` | 24/12 | Hùng | K0H2-12 [CONTRACT] Kiểm chứng vòng đời hợp đồng, gia hạn, chấm dứt, hoàn cọc |
| `727c3ae` | 24/12 | Tùng | K0H2-13 [INVOICE-OCC] Chỉ số điện/nước, hoá đơn & khai báo tạm trú |
| squash `K0H2-15` | 25/12 | Khánh | K0H2-15 [INFRA] Chạy 97 test cần DB + chốt 80 case `Not Run` + dọn DataTest/Postman + Excel + client lint/README + CI semver |
| `93d9333` | 25/12 | Trúc | Squash PR #21 — K0H2-10 (vào `Sprint-02`) |
| `965ce30` | 25/12 | kL | Squash PR #20 — K0H2-11 (vào `Sprint-02`) |
| `a9b0987` | 25/12 | kL | Squash PR #22 — K0H2-12 (vào `Sprint-02`) |
| `cb74d41` | 25/12 | kL | Squash PR #19 — K0H2-13 (vào `Sprint-02`) |


## 5. Kiểm thử — đã test những gì

| Nhóm | Đã test gì | File | Số test / case | Kết quả |
|---|---|---|---:|---|
| Server – không cần DB | Validation, controller, service mock: SEARCH (sau fix), CONTRACT (vòng đời, chấm dứt, gia hạn, RBAC HTTP), INVOICE/METER/OCCUPANCY, hồ sơ/KYC, phân quyền staff | 59 | 669 | ✅ 663 pass, 6 `expected fail` (đã ghi nhận trong `admin.kyc.test.ts` / `user.kyc.test.ts`) |
| Server – cần DB (`tests/integration/*`, `auth.session.db.test.ts`) | Auth, RBAC 42 case, app, property-room-post, matching, admin notification queues, session | 7 | 63 | ✅ 63/63 pass trên DB dev (Supabase), ~120 giây |
| Server – harness DataTest (`DATATEST_HARNESS=1`) | `public/post-search.json` + `public/post-search-bva.json` qua `data-test-runner` | 1 | 24 | ✅ 24/24 pass (chạy lại 25/12, ghi `DATATEST_REPORT_DIR`) |
| Client | Hàm tiện ích (format, validate form) | 1 | 14 | ✅ 14/14 pass |
| Script | `generate-testcase-excel.test.mjs` + `export-postman-json.test.mjs` (13), `audit-client-img.test.mjs` (10) | 3 | 23 | ✅ 23/23 pass |
| Tổng server | `npm --prefix server test` | 70 | 770 | ✅ 66 file pass / 4 skip; **726 pass, 6 expected fail, 38 skip** (38 skip = 4 suite DataTest thiếu `DATATEST_HARNESS=1`), 139 giây |
| Bộ đặc tả `_DataTest` | 20 file JSON, 263 case; Excel tổng hợp 20 sheet | 20 | 263 | **257 `Passed`, 6 `Failed`, 0 `Not Run`** |
| Chạy tay qua HTTP (DB dev) | 23 case còn `Not Run` của `appointment/*` (RBAC, IDOR, trạng thái lịch hẹn, yêu cầu thuê, duyệt → hợp đồng nháp) | — | 23 | ✅ 23/23 khớp mong đợi |
| Build / lint local | `typecheck`; `client lint`; `audit:client-img --strict` | — | — | ✅ typecheck 0 lỗi; lint 0 error / 17 warning (baseline 17 `<img>` / 8 file); audit đạt baseline |

Ghi chú: 38 test DataTest bị skip mặc định vì harness cần `DATATEST_HARNESS=1`; khi bật, 24 test của
`public-post-search.integration.test.ts` pass 24/24 trong ~10 giây.

## 6. Bug & phát hiện

### 6.1. Đã fix trong sprint — 11 bug SEARCH (K0H2-10)

| Nhóm nguyên nhân | Bug (Week 1) | Fix |
|---|---|---|
| Thiếu ràng buộc validate đầu vào | B1–B7 | `post.validation.ts`: `z.preprocess(emptyToUndefined, …)` cho mọi field, `.nonnegative()`/`.max(1_000_000_000)` cho giá, `.max(200)` cho `keyword`, `superRefine` chặn `min > max` cho cả giá và diện tích |
| Lỗi logic filter (falsy `0`, spread ghi đè) | B9, B10 | `post.service.ts`: so sánh `!== undefined` và gom filter vào 1 object `{ gte, lte }` |
| Controller quên forward field | B8 | `post.controller.ts`: thêm `roomTypeId` vào `basePostSearchInput` + type |
| Thiếu chuẩn hoá input ở service | B11 | `favorite.service.ts`: `trim()` và chặn `postId` rỗng trước khi query DB |

Kết quả kiểm chứng: 15 test `[BUG]` đã đổi thành assert hành vi đúng (pass 15/15); 13 case
`PUBLIC-POST-BVA-*` chạy lại 25/12 pass **13/13** (trước đó 6 case `Failed`).

### 6.2. Còn lại — chưa sửa code (đưa về Backlog)

| # | Hiện tượng | Case | Vị trí | Hướng fix |
|---|---|---|---|---|
| R1 | Middleware `validate` trả **HTTP 400** cho lỗi dữ liệu vào, trong khi Jira đặc tả **422** | `METER-BVA-001..003`, `INV-EP-001`, `INV-EP-002` (5 case `Failed`) | `server/src/middlewares/validate.middleware.ts:22` | Ánh xạ lỗi validate sang 422 (hoặc thống nhất lại đặc tả Jira); khi đổi phải cập nhật toàn bộ test/DataTest đang kỳ vọng 400 |
| R2 | Cùng lỗi R1 ở module tạm trú | `OCC-EP-011` (1 case `Failed`) | như R1 | như R1 |
| R3 | `POST /appointments` chỉ mở cho `TENANT` nên nhánh chặn "tự đặt lịch phòng của mình" (`landlordId === tenantId`) trong `appointment.service` không thể chạm tới; case `APPT-020` thực tế chặn bằng "Phòng hiện không sẵn sàng để xem" | `APPT-020` | `server/src/services/appointment.service.ts:112-115` | Ghi chú lại trong đặc tả (đã cập nhật precondition `own_room_exists`) hoặc bổ sung test ở tầng service |
| R4 | Đặc tả `REQ-021` ghi `actor: tenant` trong khi yêu cầu thuộc `tenant02` (chạy đúng phải trả 403) | `REQ-021` | `docs/_DataTest/appointment/rental-request.json` | Đã sửa `actor` → `tenant02` trong đợt này; kết quả 400 đúng mong đợi |
| R5 | `authLimiter` 10 request / 15 phút / IP áp cho cả đăng nhập hợp lệ → chạy script test lặp lại dễ dính 429 | — | `server/src/middlewares/rateLimit.middleware.ts` | Ghi chú trong `docs/TESTING.md`; cân nhắc chỉ đếm request thất bại |


## 7. Review & team approve cho merge

| PR | Commit (squash) | Hạng mục | Tác giả | Kết quả |
|---|---|---|---|---|
| #19 | `cb74d41` | K0H2-13 | Tùng | Merged vào `Sprint-02` |
| #20 | `965ce30` | K0H2-11 | Khoa | Merged vào `Sprint-02` |
| #21 | `93d9333` | K0H2-10 | Trúc | Merged vào `Sprint-02` |
| #22 | `a9b0987` | K0H2-12 | Hùng | Merged vào `Sprint-02` |
| — | squash `K0H2-15` | K0H2-15 | Khánh | **Merged** vào `Sprint-02` → `main` |

- Cả 4 PR đều được squash-merge vào `Sprint-02` ngày 25/12; trước khi merge, leader kiểm tra
  `git merge-tree --write-tree Sprint-02 <nhánh>` cho **CLEAN** (không xung đột) và chạy lại test local.
- Máy local không có `gh` CLI nên trạng thái review/approve của từng PR **không trích được từ
  terminal** — đối chiếu trên giao diện GitHub khi họp.
- `K0H2-15` sau khi dọn lịch sử còn **1 commit squash duy nhất** trên đầu `Sprint-02` (`cb74d41`),
  message theo đúng tên hạng mục Jira (`K0H2-15 [INFRA] …`); không còn commit lẻ/commit merge nào.
  Xung đột **add/add** ở `docs/_DataTest/appointment/{appointment,rental-request}.json` đã xử lý theo
  bản `K0H2-15` (bản trên `Sprint-02` còn trạng thái cũ `PASS`/`NOT_RUN`).

## 8. CI/CD

| Workflow | Thay đổi trong sprint | Trigger |
|---|---|---|
| `Backend CI/CD` (`backend-ci.yml`) | Publish image khi push `main`/`master` **hoặc tag `v*`**; `docker/metadata-action` thêm `type=semver,pattern={{version}}` | push `main`/`master`, push tag `v*`, PR sửa `server/**` |
| `Frontend CI/CD` (`frontend-ci.yml`) | Như trên + bước `node scripts/audit-client-img.mjs --strict` (chặn phát sinh `<img>`) | push `main`/`master`, push tag `v*`, PR sửa `client/**` |

Kiểm chứng lại local ngày 25/12/2026:

| Lệnh trong CI | Kết quả local |
|---|---|
| `npm --prefix server run typecheck` | ✅ 0 lỗi |
| `npm --prefix server test` | ✅ 726 pass / 6 expected fail / 38 skip (70 file) |
| `npm --prefix client run lint` | ✅ 0 error, 17 warning |
| `npm --prefix client test` | ✅ 14/14 |
| `npm run test:scripts` | ✅ 23/23 |
| `node scripts/audit-client-img.mjs --strict` | ✅ đạt baseline (17 `<img>` / 8 file) |
| `npm run excel:generate` | ✅ 20 file JSON / 263 case / 91 kỳ vọng 2xx–3xx / 172 kỳ vọng 4xx–5xx |

## 9. Họp tổng kết cuối Sprint 02

### 9.1. Đối chiếu yêu cầu (Expected vs Actual)

| Yêu cầu | Kết quả trong báo cáo |
|---|---|
| Ai phân công, ai làm gì, commit nào, tỷ lệ hoàn thành từng người | §1 (5 thành viên — 6 task — 100%/người), §1.1 (task → người → commit), §4 (lịch sử commit) |
| Chốt có merge vào nhánh sprint/main không | ✅ `K0H2-10..13` (`cb74d41`) + `K0H2-15` (1 commit squash) đã merge vào `Sprint-02`, và `Sprint-02` đã merge vào `main` |
| Chạy CI/CD build version mới | ⏳ Sau khi push `main` + tag `v1.1.0-sprint02` (workflow đã hỗ trợ `type=semver`) |
| Đẩy task tồn đọng về Backlog | ✅ §9.3 (BL-8 → BL-14) |
| Kết thúc Sprint 02 trên Jira | ⏳ Leader thao tác sau họp |

### 9.2. Quyết định merge & version build

- **Merge:** ✅ `K0H2-15` (1 commit squash trên `Sprint-02`) → `Sprint-02` → `main`.
  Nhánh `K0H2-15` không còn commit lẻ, không còn commit merge.
- **Version:** tạo tag `v1.1.0-sprint02` trên `main`; CI publish image `ghcr.io/<repo>/backend|frontend`
  với tag `1.1.0`, `<sha>`, `latest` (nhờ `type=semver` bổ sung ở K0H2-15).
- **Điều kiện:** job `test` xanh — local đã xanh toàn bộ phần chạy được (§8).

### 9.3. Task tồn đọng → Backlog

| Mã | Task tồn đọng | Ưu tiên | Ghi chú |
|---|---|---|---|
| BL-8 | Thống nhất mã lỗi validate: middleware trả **400** vs Jira yêu cầu **422** (6 case `Failed`: `METER-BVA-001..003`, `INV-EP-001`, `INV-EP-002`, `OCC-EP-011`) | P1 | Sửa `validate.middleware.ts` rồi cập nhật lại test/DataTest đang kỳ vọng 400 |
| BL-9 | Bật `DATATEST_HARNESS=1` trong CI để 4 suite DataTest (38 test) không bị skip | P1 | Hiện chỉ chạy tay; cần DB test riêng để tránh ghi DB dev |
| BL-10 | Bổ sung request cho các endpoint mới của Sprint 02 vào `docs/_Postman` | P1 | Collection hiện chưa có `appointments`, `rental-requests`, `meter-readings`, `invoices`, `occupancy` |
| BL-11 | Dọn 17 cảnh báo lint `@next/next/no-img-element` (8 file) | P3 | Đã có script + baseline chặn phát sinh mới |
| BL-12 | Bổ sung test tầng service cho nhánh chặn tự đặt lịch (`appointment.service.ts:112-115`) | P3 | Xem §6.2 R3 |
| BL-13 | Cân nhắc `authLimiter` chỉ đếm đăng nhập thất bại; tách DB test riêng cho bộ test cần DB | P3 | Xem §6.2 R5 |
| BL-14 | Bot/script tạo lại fixture cho `appointment/*` trong CI | P3 | Đã có `npm --prefix server run db:appt:fixtures` (id cố định, chỉ chạy DB dev) |


### 9.4. Checklist chốt Done

- [x] Báo cáo hoàn tất trước buổi học tối thứ Sáu
- [x] 6/6 task Done, tỷ lệ từng người 100%, có commit map
- [x] 263/263 case `_DataTest` có trạng thái thực thi (257 `Passed`, 6 `Failed`) và Excel 20 sheet khớp lại
- [x] Kiểm chứng CI local (typecheck, test server/client, script, lint, audit `<img>`)
- [x] Merge `K0H2-15` → `Sprint-02` (1 commit squash) và `Sprint-02` → `main`
- [ ] Push `main` + tag `v1.1.0-sprint02` để CI publish image version mới
- [ ] Đóng Sprint 02 trên Jira, đưa BL-8…BL-14 về Backlog

## Từ khoá dễ hiểu

| Từ | Nghĩa |
|---|---|
| `Not Run` | Case chưa chạy (không có `executionStatus` hoặc chưa ghi kết quả) |
| `Passed` / `Failed` | Case chạy khớp / lệch kỳ vọng đặc tả |
| `expected fail` | Test được đánh dấu là **đang lỗi theo thiết kế** (`.fails`) để tài liệu hoá bug, không tính là test hỏng |
| Harness DataTest | `data-test-runner.ts` đọc JSON trong `docs/_DataTest`, dựng dữ liệu, bắn request qua supertest rồi so với `expected` |
| Fixture | Dữ liệu nền phải có trước khi chạy case (ở đây: 2 tin `RENT_OUT` của phòng `803`) |
| `DATATEST_HARNESS` / `DATATEST_REPORT_DIR` | Biến môi trường bật harness và nơi ghi báo cáo response thật |
| Semver tag | Tag `v1.2.3` để CI publish image kèm tag version (`type=semver`) |
| Baseline `<img>` | `scripts/client-img-baseline.json` — số thẻ `<img>` hiện tại, CI fail nếu tăng |
| IDOR | Truy cập/sửa dữ liệu của người khác bằng cách đổi id |

## Tự kiểm tra lại

```powershell
cd d:\RENTALMANAGEMENT-KCPM
npm --prefix server run typecheck
npm --prefix server test                      # 70 file / 770 test: 726 pass, 6 expected fail, 38 skip
npm --prefix client test                      # 14/14
npm --prefix client run lint                  # 0 error / 17 warning
npm run test:scripts                          # 23/23
node scripts/audit-client-img.mjs --strict    # đạt baseline 17 <img> / 8 file
npm run excel:generate                        # 20 file JSON / 263 case / 91 + 172
git log --oneline 8cd3e5b..cb74d41            # 4 commit squash của K0H2-10..13
git log --oneline cb74d41..origin/K0H2-15     # 1 commit squash duy nhất của K0H2-15
```

Muốn chạy lại 24 test DataTest của module SEARCH (cần DB dev):

```powershell
cd server
$env:DATATEST_HARNESS='1'; $env:DATATEST_REPORT_DIR="$env:TEMP\datatest-report"
node scripts/run-tests.js tests/integration/public-post-search.integration.test.ts
```

Muốn chạy lại 23 case `appointment/*` đã chạy tay: xem hướng dẫn ở
[`docs/TESTING.md`](../TESTING.md) mục *Module lịch hẹn / yêu cầu thuê — script HTTP + fixture*
(`npm --prefix server run db:appt:fixtures` rồi gọi API local).

## Liên kết

- [README gốc](../../README.md)
- [docs/README.md](../README.md)
- [Quy ước báo cáo tuần](./README.md)
- [Báo cáo tuần 1](./Week_1_Report.md)
- [Bộ dữ liệu kiểm thử](../_DataTest/README.md)
- [Excel tổng hợp](../_Excel/example-test-cases.xlsx)
- [Hướng dẫn kiểm thử](../TESTING.md)

