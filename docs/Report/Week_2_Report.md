# Báo cáo tuần 2 — Sprint 02 (19/12 → 25/12/2026)

| Thông tin | Giá trị |
| --- | --- |
| Tuần / Sprint | Tuần 2 — Sprint-02 (`19/12 → 25/12/2026`) |
| Phiên bản tài liệu | **v1.1** (báo cáo tuần 2; trước đó là [`Week_1_Report.md`](Week_1_Report.md) v1.0) |
| Phiên bản sản phẩm | `v1.1.0-sprint02` (tag sau khi push `main`) |
| Người lập | Lê Nam Khánh (Leader) — 5/6 thành viên có bàn giao trong tuần |
| Trạng thái | 6/6 hạng mục Done → `K0H2-15` → `Sprint-02` → `main` |
| Đóng góp tuần 2 | 5/6 thành viên 100% — **Nguyễn Quang Huy 0% (không có commit/task)** |
| Kế hoạch tuần sau | §11 — Sprint 03 (tuần 3, `26/12/2026 → 01/01/2027`), tài liệu v1.2 |

> **Đọc nhanh:** 6/6 hạng mục Sprint 02 xong — `K0H2-10` (fix 11 bug module SEARCH), `K0H2-11` (lịch hẹn xem phòng + yêu cầu thuê), `K0H2-12` (vòng đời hợp đồng), `K0H2-13` (chỉ số điện/nước, hoá đơn, tạm trú), `K0H2-14` (chạy 42 case RBAC trên DB dev — làm chung commit `K0H2-15`), `K0H2-15` (hạ tầng kiểm thử + tài liệu). 4 PR `#19`–`#22` và nhánh `K0H2-15` (1 commit squash duy nhất) đã merge vào `Sprint-02`, sau đó `Sprint-02` đã merge vào `main`. **Bộ `_DataTest` lên 20 file / 263 case và đã chạy hết 263/263: 257 `Passed`, 6 `Failed`, 0 `Not Run`** — 6 case `Failed` còn lại là hợp đồng HTTP **422 vs 400** của `validate.middleware` (không sửa code, đưa về Backlog). **Test server: 70 file / 770 test — 726 pass, 6 expected fail, 38 skip** (63 test cần DB đã chạy thật trên DB dev); client 14/14; script 23/23; `typecheck` 0 lỗi; client lint 0 error / 17 warning. **Hồi quy Sprint-01: 0 test cũ hỏng mới** (§5.6).

## 1. Phân công & đóng góp (5/6 người 100%, 1 người 0%)

| # | Thành viên (GitHub) | Vai trò | Task (PR) | Đã làm gì | Case | Test thêm mới | Tỷ lệ hoàn thành |
|---|---|---|---|---|---:|---:|---:|
| 1 | Lê Nam Khánh (`HAWKISME-KWI`) | Leader | K0H2-15 + K0H2-14 (nhánh `K0H2-15`) | Hạ tầng kiểm thử: chạy 63 test cần DB, dựng `data-test-runner` + 4 spec DataTest, chốt kết quả 67 case cũ, chạy nốt 23 case `appointment/*` còn `Not Run`, sinh lại Excel 20 sheet, audit `<img>` + `client/README.md`, CI semver + bước audit, viết báo cáo tuần 2 | 67 | 10 (+4 spec DataTest) | **100%** |
| 2 | Lê Đăng Khoa (`dkhoa11`) | Member | K0H2-11 (#20) | [APPT-REQ] Đặc tả 45 case + 2 script HTTP cho lịch hẹn xem phòng & yêu cầu thuê (đặt lịch → duyệt → sinh hợp đồng nháp) | 45 | 2 script HTTP | **100%** |
| 3 | Nguyễn Thị Thanh Trúc (`thanhtruc040405`) | Member | K0H2-10 (#21) | [SEARCH] Fix 11 bug validation/filter của K0H2-5, viết lại 15 test `[BUG]` thành assert hành vi đúng; 6 case BVA hết `Failed` | 13 | 15 (cập nhật) | **100%** |
| 4 | Phan Quốc Hùng (`hungpji`) | Member | K0H2-12 (#22) | [CONTRACT] Kiểm chứng vòng đời hợp đồng: ký 2 bên, gia hạn, chấm dứt, hoàn cọc | 24 | 45 | **100%** |
| 5 | Lê Văn Tùng (`tunght2005`) | Member | K0H2-13 (#19) | [INVOICE-OCC] Chỉ số điện/nước, hoá đơn & khai báo tạm trú + script seed BL-5 | 28 | 15 | **100%** |
| 6 | Nguyễn Quang Huy (`nqhuyworkdev-byte`) | Member | — (không có task/PR trong Sprint 02) | Không có commit, PR, case hay test nào trong tuần 2 → **đóng góp = 0** | 0 | 0 | **0%** |
| | **Tổng** | 6 người | 6 task Done (5 người bàn giao) | 4 PR squash + 1 commit squash `K0H2-15` | **177** | **85** | **TB 83,3%** (5×100% + 1×0%) |

*Cột **Case** = số case `_DataTest` thành viên phụ trách/ghi kết quả trong sprint này (13 + 45 + 24 + 28 + 67 = 177 case; cộng 86 case của Sprint-01 = **263 case** toàn bộ). Cột **Test thêm mới** đếm khai báo `it(`/`test(` thêm trong commit của từng người (`git show --unified=0`); riêng K0H2-11 dùng 2 script Node gọi HTTP thật (43 + 47 dòng) nên không tính vào cột này. 23 case `appointment/*` còn lại do Khánh chạy nốt ngày 25/12 nhưng vẫn thuộc hạng mục `K0H2-11` của Khoa.*

*Quy ước đóng góp (áp dụng từ tuần 2): bảng liệt kê **đủ 6/6 thành viên**; ai không có commit/PR hay không hoàn thành task trong tuần → tỷ lệ **0%** và ghi rõ **đóng góp = 0** — **không lược khỏi bảng**, không cộng bù bằng việc của người khác. Tuần này Nguyễn Quang Huy rơi vào trường hợp đó (0 commit trong `8cd3e5b..f3510cd`). Tỷ lệ trung bình nhóm tuần 2 = (5×100% + 1×0%) / 6 = **83,3%**. So sánh tuần 1: [`Week_1_Report.md`](Week_1_Report.md) §1 (6/6 người 100%). Theo dõi theo tuần: §1.2; chi tiết việc từng người: §10.*

### 1.1. Trạng thái hạng mục Sprint 02

| Mã task | Nội dung | Người được phân công | Commit (PR) | Trạng thái | Tỷ lệ |
|---|---|---|---|---:|---:|
| K0H2-10 | [SEARCH] Fix 11 bug validate/filter + cập nhật kết quả BVA | Nguyễn Thị Thanh Trúc | `cdf8e0b` → squash `93d9333` (#21) | Done | 100% |
| K0H2-11 | [APPT-REQ] Lịch hẹn xem phòng & yêu cầu thuê | Lê Đăng Khoa | `8350836` → squash `965ce30` (#20) | Done | 100% |
| K0H2-12 | [CONTRACT] Vòng đời hợp đồng, gia hạn, chấm dứt, hoàn cọc | Phan Quốc Hùng | `fbebd8d` → squash `a9b0987` (#22) | Done | 100% |
| K0H2-13 | [INVOICE-OCC] Chỉ số điện/nước, hoá đơn, khai báo tạm trú | Lê Văn Tùng | `727c3ae` → squash `cb74d41` (#19) | Done | 100% |
| K0H2-14 | Chạy 42 case `auth/auth-rbac.json` trên DB dev | Lê Nam Khánh | gộp trong commit squash của `K0H2-15` | Done — gộp vào K0H2-15 | 100% |
| K0H2-15 | [INFRA] Chạy test cần DB + chốt case `Not Run` + Excel/DataTest + lint/README + CI semver | Lê Nam Khánh | 1 commit squash `K0H2-15 [INFRA] …` (trên `Sprint-02`) | Done — **đã merge vào `Sprint-02` → `main`** | 100% |

*Ghi chú: Nguyễn Quang Huy (`nqhuyworkdev-byte`) **chưa hoàn thành task trước giờ họp** và không có commit nào trong Sprint 02 (`git log --author=nqhuyworkdev-byte 8cd3e5b..f3510cd` rỗng) → vẫn có tên ở dòng 6 của bảng trên với tỷ lệ **0% — đóng góp = 0** (theo quy ước ở [`Report/README.md`](./README.md)).*

### 1.2. Đóng góp theo tuần (tuần 1 → tuần 2)

Cách tính một tuần: **100%** khi thành viên có ít nhất 1 commit/PR + hạng mục được
giao hoàn thành (Done, kèm case `_DataTest`/test); **0%** nếu không có commit/PR hoặc
không hoàn thành task tuần đó.

| # | Thành viên | Hạng mục tuần 1 | Đóng góp tuần 1 | Hạng mục tuần 2 | Đóng góp tuần 2 | Trung bình 2 tuần | Ghi chú |
|---|---|---|---:|---|---:|---:|---|
| 1 | Lê Nam Khánh | K0H2-8 | 100% | K0H2-15 + K0H2-14 | 100% | 100% | 4 commit tuần 1 (3 PR + 1 push) + 1 commit squash tuần 2 |
| 2 | Lê Đăng Khoa | K0H2-2 | 100% | K0H2-11 | 100% | 100% | tuần 2 dùng 2 script HTTP thay vì unit test |
| 3 | Nguyễn Thị Thanh Trúc | K0H2-5 | 100% | K0H2-10 | 100% | 100% | tuần 1 phát hiện 11 bug → tuần 2 fix xong |
| 4 | Phan Quốc Hùng | K0H2-4 | 100% | K0H2-12 | 100% | 100% | 3 file test hợp đồng (45 test) |
| 5 | Lê Văn Tùng | K0H2-3 | 100% | K0H2-13 | 100% | 100% | 2 file đặc tả + 4 file test + script seed |
| 6 | Nguyễn Quang Huy | K0H2-6 | 100% | — (không có commit/PR) | **0%** | **50%** | **tuần 2 đóng góp = 0**; cần nhận task cụ thể ở tuần 3 (§11) |
| | **Trung bình nhóm** | 6/6 người có bàn giao | **100%** | 5/6 người có bàn giao | **83,3%** | **91,7%** | (6×100% + 5×100% + 1×0%) / 12 = 91,7% |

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


## 5. Kiểm thử

### 5.1. Mục đích và tiêu chí kiểm thử của tuần 2

**Mục đích** (vì sao tuần này phải test những phần đó):

| # | Mục đích | Gắn hạng mục |
|---|---|---|
| M1 | Xác nhận **11 bug SEARCH** của Sprint-01 đã hết: 15 test `[BUG]` đổi thành assert hành vi đúng, 6 case `PUBLIC-POST-BVA-*` hết `Failed` | K0H2-10 |
| M2 | Chuyển **80 case `Not Run`** còn lại thành có trạng thái thực thi → `0 Not Run` trên toàn bộ 263 case | K0H2-14, K0H2-15 |
| M3 | **Trả nợ kỹ thuật Sprint-01**: chạy thật 63 test cần DB (BL-2) trên DB dev | K0H2-15 |
| M4 | Kiểm chứng hành vi mới của Sprint-02: lịch hẹn/yêu cầu thuê, vòng đời hợp đồng, chỉ số – hoá đơn – tạm trú | K0H2-11, K0H2-12, K0H2-13 |
| M5 | **Hồi quy**: chạy lại toàn bộ test Sprint-01 để chắc chắn việc fix không làm hỏng module cũ | §5.6 |
| M6 | Chặn hồi quy chất lượng: baseline `<img>` + bước `audit:client-img --strict` trong CI | K0H2-15 |

**Tiêu chí (điều kiện vào – ra)**

| Loại | Tiêu chí | Kết quả |
|---|---|---|
| Vào (entry) | `server/.env` có `DB_URL` trỏ DB dev; đã chạy `npm --prefix server run db:seed`; có fixture `db:appt:fixtures` (2 tin `RENT_OUT` phòng `803`) cho module lịch hẹn | ✅ |
| Ra – test tự động | `npm --prefix server test`: **0 test fail**, chỉ chấp nhận các `expected fail` đã ghi nhận | ✅ 726 pass / 6 `expected fail` |
| Ra – đặc tả | **263/263 case có `executionStatus`**, `0 Not Run`; mọi case `Failed` phải có kết luận (sửa code / sửa đặc tả / về Backlog) | ✅ 257 `Passed`, 6 `Failed` → BL-8 |
| Ra – Excel | `npm run excel:generate` sinh lại 20 sheet khớp `_DataTest` | ✅ |
| Ra – chất lượng | typecheck 0 lỗi; client lint 0 error; `audit:client-img --strict` đạt baseline; client test 14/14; script 23/23 | ✅ |
| Ra – hồi quy | Không phát sinh test Sprint-01 hỏng mới | ✅ (§5.6) |

### 5.2. Mức độ kiểm thử áp dụng trong tuần

Định nghĩa 5 mức L1–L5: [`docs/TESTING.md`](../TESTING.md) §4.

| Mức | Chạy trong tuần 2 | Số lượng | Kết quả |
|---|---|---|---|
| **L1 – Unit** (mock Prisma, không cần DB) | server + client + script | 59 file / 669 test + 1 file / 14 test + 3 file / 23 test | ✅ 663 pass + 6 `expected fail`; 14/14; 23/23 |
| **L2 – Integration** (supertest + PostgreSQL thật) | `tests/integration/*.ts`, `tests/services/auth.session.db.test.ts` trên DB dev Supabase | 7 file / 63 test | ✅ 63/63 (~120 giây) |
| **L3 – Data-driven theo đặc tả** | harness 24 test + 2 script HTTP 45 case + 23 case chạy tay | 20 file JSON / 263 case | 257 `Passed`, 6 `Failed`, 0 `Not Run` |
| **L4 – E2E API** (CodeceptJS) | **không chạy** trong tuần này (cần server dev + DB seed); còn 2 file smoke `tests/e2e/api/*` | 2 file | ⏳ chưa chạy |
| **L5 – Tĩnh & chất lượng** | `typecheck`, client `lint`, `audit:client-img --strict`, `next build` trong CI | — | ✅ 0 lỗi / 0 error / đạt baseline |

### 5.3. Mức độ độc lập khi thiết kế test

Thang đo: [`docs/TESTING.md`](../TESTING.md) §5 (Cao – black-box / Bán độc lập – grey-box / Chưa độc lập – white-box).

| Nhóm test / case | Người thiết kế | Quan hệ với code | Mức độc lập |
|---|---|---|---|
| 97 case `_DataTest` mới của Sprint-02 (Khoa 45, Hùng 24, Tùng 28) + 166 case Sprint-01 | Thành viên viết đặc tả từ FR/NFR trong SRS + Jira | Các module backend đã có từ commit khởi tạo `b45fd42` → **không** đọc code khi viết kỳ vọng | **Cao (black-box)** |
| 2 script HTTP `appointment-test.js`, `rental-request-test.js` (45 case) | Khoa | Gọi API thật, assert theo `expected` của đặc tả | **Cao** |
| Unit + integration trong `server/tests` (669 + 63 test), client test, script test | Dev phụ trách module (Trúc, Hùng, Tùng, Khánh) | Cùng người sửa code và viết test | **Bán độc lập (grey-box)** |
| 6 test `it.fails` (`admin.kyc.test.ts` 4, `user.kyc.test.ts` 2) | Sprint-01 | Chỉ khẳng định hành vi sai hiện có để tài liệu hoá bug | **Chưa độc lập** — còn tồn, chưa xử lý trong Sprint-02 |
| Chạy lại do người khác thực hiện | Khánh chạy 42 case `auth-rbac.json` (K0H2-14), 23 case `appointment/*`, 24 test harness | Người chạy ≠ người viết đặc tả | Nâng mức độc lập của kết quả |

### 5.4. Môi trường kiểm thử

Chi tiết đầy đủ (kèm cột CI): [`docs/TESTING.md`](../TESTING.md) §6.

| Thành phần | Tuần 2 dùng gì |
|---|---|
| Máy chạy | Windows 11 Home (PowerShell), Node **v24.14.0**, npm 11.21.1 |
| Database | PostgreSQL trên **Supabase — DB dev dùng chung** (`DB_URL` trong `server/.env`); không có DB test riêng → test L2/L3 ghi dữ liệu thật vào DB dev |
| Tài khoản seed | `admin.test@rental.local`, `landlord.test@rental.local`, `tenant.test@rental.local` (mật khẩu `TestPassword123!`) + `<role>01…10.test@rental.local` cho 4 role `admin`/`landlord`/`tenant`/`staff` — **chỉ 4 role hệ thống** |
| Dữ liệu nền | `npm --prefix server run db:seed`, `npm --prefix server run db:appt:fixtures` (2 tin `RENT_OUT` phòng `803`) |
| Biến môi trường | `NODE_ENV=test`; harness: `DATATEST_HARNESS=1`, `DATATEST_REPORT_DIR` (tuỳ chọn `DATATEST_STRICT=1`); server dev `PORT=3000` |
| Công cụ | Vitest 5.0.5, supertest 7.3.1, Prisma 6.19.3, ExcelJS 4.4, Next 16.4.6 + React 19.3.0 |
| CI đối chiếu | GitHub Actions `ubuntu-latest`, Node 22, service container `postgres:16` (DB `rental_test`); CI **không** đặt `DATATEST_HARNESS` nên 38 test harness bị skip — **trạng thái tuần 2**, đã xử lý 26/12/2026 ở `K0H2-15` (`Sprint_3_Plan.md`): DB test riêng + `DATATEST_HARNESS=1` → **0 skip** |

### 5.5. Tài liệu quá trình test (nhật ký thực hiện trong tuần)

Ai làm gì, ngày nào, ra sản phẩm gì — đối chiếu lại được bằng lệnh ở mục
*Tự kiểm tra lại*:

| Ngày | Người | Hoạt động | Sản phẩm / kết quả |
|---|---|---|---|
| 19/12 (họp Sprint-01) | Cả nhóm | Chốt phạm vi test Sprint-02 (`K0H2-10`…`K0H2-15`), ghi nhận nợ **80 case `Not Run`** + phần test cần DB chưa chạy | [`Week_1_Report.md`](Week_1_Report.md) §12 |
| 22/12 | Trúc | Ghi kết quả chạy BVA SEARCH bằng tay (sau fix nháp): 6 case `PUBLIC-POST-BVA-*` **`Failed`** | `docs/_DataTest/public/post-search-bva.json` |
| 21–23/12 | Khoa, Hùng, Tùng | Viết đặc tả JSON từ SRS/Jira + test unit/integration cho appointment/rental-request, contract lifecycle, invoice/meter/occupancy | 9 file JSON + 3 file test hợp đồng + 4 file test invoice/meter/occupancy/validation |
| 24/12 | Khoa, Hùng, Trúc, Tùng | Commit nhánh riêng (4 commit); leader kiểm tra `git merge-tree --write-tree` → CLEAN | 4 nhánh `K0H2-10`…`K0H2-13` |
| 25/12 | Khánh | Chạy lại toàn bộ `npm --prefix server test` (70 file / 770 test), gồm 63 test cần DB và 24 test harness (`DATATEST_HARNESS=1`) | 726 pass / 6 `expected fail` / 38 skip; log trong `DATATEST_REPORT_DIR` |
| 25/12 | Khánh | Chạy nốt **23 case** `appointment/*` còn `Not Run` qua HTTP thật (server dev + `db:appt:fixtures`), ghi `executionStatus` / `actualResult` / `notes` | 23/23 khớp kỳ vọng → `0 Not Run` |
| 25/12 | Khánh | Sinh lại Excel 20 sheet; `audit:client-img --strict`; `typecheck`; `client lint`; `client test`; `test:scripts` | Excel khớp 263 case; lint 0 error / 17 warning; audit đạt baseline |
| 25/12 (họp tổng kết) | Cả nhóm | Chốt 263/263 case có trạng thái; 6 `Failed` → BL-8; R3–R5 → BL-12/13; thống nhất quy ước báo cáo + luật hồi quy đầu sprint | Tài liệu này + [`Report/README.md`](./README.md) §Quy ước |

### 5.6. Chạy lại test Sprint-01 (regression bắt buộc đầu sprint)

Luật: sprint sau **phải** chạy lại test của sprint trước và báo kết quả vào báo cáo
sprint này ([`Report/README.md`](./README.md) §Quy ước). Lần chạy 25/12 thực hiện
đúng luật đó:

| Nội dung chạy lại | Khối lượng | Kết quả |
|---|---|---|
| Toàn bộ test tự động có từ Sprint-01 (`server/tests` 63 file trước `8cd3e5b`) | 63 file | ✅ **0 test Sprint-01 hỏng mới** (nằm trong lần chạy 70 file / 770 test: 726 pass, 6 `expected fail`, 38 skip) |
| 15 test `[BUG]` của K0H2-5 đổi thành assert hành vi đúng (K0H2-10) | 4 file test SEARCH | ✅ 15/15 pass |
| 13 case `PUBLIC-POST-BVA-*` (Sprint-01, K0H2-5) | 13 case | ✅ 13/13 `Passed` (trước đó 6 `Failed`) |
| 42 case `auth-rbac.json` (Sprint-01, K0H2-6) chạy thật trên DB dev lần đầu (K0H2-14) | 42 case | ✅ 42/42 khớp mong đợi |
| 8 file test Sprint-01 bị sửa trong Sprint-02 (4 file SEARCH + 4 file invoice/meter/occupancy) | 8 file | ✅ tất cả pass sau khi sửa |
| Client test (Sprint-01) + script test Excel/Postman (Sprint-01) | 14 + 13 test | ✅ 14/14 và 13/13 |
| 6 test `it.fails` (`admin.kyc.test.ts` 4, `user.kyc.test.ts` 2) — bug tồn từ Sprint-01 | 6 test | ⚠️ vẫn `expected fail` (chưa xử lý; ngoài phạm vi Sprint-02) |

**Kết luận hồi quy:** không có test cũ nào chuyển sang fail do thay đổi của Sprint-02;
2 thay đổi là có chủ đích (15 test `[BUG]` → assert đúng; 8 file test cập nhật theo fix mới).

### 5.7. Kết quả kiểm thử tổng hợp

| Mức | Nhóm | Đã test gì | File | Số test / case | Kết quả |
|---|---|---|---|---:|---|
| L1 | Server – không cần DB | Validation, controller, service mock: SEARCH (sau fix), CONTRACT (vòng đời, chấm dứt, gia hạn, RBAC HTTP), INVOICE/METER/OCCUPANCY, hồ sơ/KYC, phân quyền staff | 59 | 669 | ✅ 663 pass, 6 `expected fail` (đã ghi nhận trong `admin.kyc.test.ts` / `user.kyc.test.ts`) |
| L2 | Server – cần DB (`tests/integration/*`, `auth.session.db.test.ts`) | Auth, RBAC 42 case, app, property-room-post, matching, admin notification queues, session | 7 | 63 | ✅ 63/63 pass trên DB dev (Supabase), ~120 giây |
| L3 | Server – harness DataTest (`DATATEST_HARNESS=1`) | `public/post-search.json` + `public/post-search-bva.json` qua `data-test-runner` | 1 | 24 | ✅ 24/24 pass (chạy lại 25/12, ghi `DATATEST_REPORT_DIR`) |
| L1 | Client | Hàm tiện ích (format, validate form) | 1 | 14 | ✅ 14/14 pass |
| L1 | Script | `generate-testcase-excel.test.mjs` + `export-postman-json.test.mjs` (13), `audit-client-img.test.mjs` (10) | 3 | 23 | ✅ 23/23 pass |
| L1+L2+L3 | Tổng server | `npm --prefix server test` | 70 | 770 | ✅ 66 file pass / 4 skip; **726 pass, 6 expected fail, 38 skip** (38 skip = 4 suite DataTest thiếu `DATATEST_HARNESS=1`), 139 giây |
| L3 | Bộ đặc tả `_DataTest` | 20 file JSON, 263 case; Excel tổng hợp 20 sheet | 20 | 263 | **257 `Passed`, 6 `Failed`, 0 `Not Run`** |
| L3 | Chạy tay qua HTTP (DB dev) | 23 case còn `Not Run` của `appointment/*` (RBAC, IDOR, trạng thái lịch hẹn, yêu cầu thuê, duyệt → hợp đồng nháp) | — | 23 | ✅ 23/23 khớp mong đợi |
| L5 | Build / lint local | `typecheck`; `client lint`; `audit:client-img --strict` | — | — | ✅ typecheck 0 lỗi; lint 0 error / 17 warning (baseline 17 `<img>` / 8 file); audit đạt baseline |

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
| Ai phân công, ai làm gì, commit nào, tỷ lệ hoàn thành từng người | §1 (**6 thành viên** — 5 người 100%, **Nguyễn Quang Huy 0%**), §1.1 (task → người → commit), §1.2 (đóng góp theo tuần 1 → tuần 2), §4 (lịch sử commit), §10 (chi tiết từng người) |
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
- [x] 6/6 task Done, có commit map; tỷ lệ từng người theo quy ước 0%: 5 người 100%, Nguyễn Quang Huy 0% (không có commit/task)
- [x] 263/263 case `_DataTest` có trạng thái thực thi (257 `Passed`, 6 `Failed`) và Excel 20 sheet khớp lại
- [x] Kiểm chứng CI local (typecheck, test server/client, script, lint, audit `<img>`)
- [x] Merge `K0H2-15` → `Sprint-02` (1 commit squash) và `Sprint-02` → `main`
- [ ] Push `main` + tag `v1.1.0-sprint02` để CI publish image version mới
- [ ] Đóng Sprint 02 trên Jira, đưa BL-8…BL-14 về Backlog

## 10. Chi tiết công việc từng người trong tuần 2

> Góc nhìn **người → việc → file → commit → case/test → đóng góp** (đối chiếu bảng
> §1, §1.1, §1.2). Commit trên nhánh riêng (`K0H2-10..13`) và commit squash tương ứng
> sau khi merge vào `Sprint-02` được ghi cạnh nhau.

### 10.1. Lê Nam Khánh (`HAWKISME-KWI`) — Leader — K0H2-15 + K0H2-14 — 100%

- **Commit:** `92a6524` — `K0H2-15 [INFRA] Chạy 97 test cần DB + chốt 80 case Not Run
  + dọn DataTest/Postman + Excel + client lint/README + CI semver` — **32 file,
  +2.549 / −423** (gộp cả K0H2-14 — chạy 42 case `auth-rbac.json` trên DB dev).
- **Hạ tầng kiểm thử:** `server/tests/helpers/data-test-runner.ts` (+279 dòng) + 4
  spec `tests/integration/public-access-guard|public-post-search|user-favorites|user-profile.integration.test.ts`
  (mở đúng chỗ để harness nạp JSON); `scripts/audit-client-img.mjs` (+261) +
  `audit-client-img.test.mjs` (+222, 10 test) + `scripts/client-img-baseline.json`.
- **CI/CD:** `backend-ci.yml` (+10 dòng) và `frontend-ci.yml` (+15 dòng) thêm
  `type=semver,pattern={{version}}` cho `docker/metadata-action` và bước
  `audit:client-img --strict`; `server/package.json` thêm `db:appt:fixtures`.
- **Dữ liệu & case:** dọn/chuẩn hoá 8 file `_DataTest` (`auth-rbac.json` +640,
  `post-search-bva.json`, `post-search.json`, `appointment/*`, `access-guard`,
  `user-favorites`, `user-profile`) → **80 case `Not Run` còn lại đều có trạng thái**,
  tổng **263/263 case** (257 `Passed`, 6 `Failed`); chạy nốt 23 case `appointment/*`
  qua HTTP; sinh lại `example-test-cases.xlsx` (20 sheet); thêm
  `server/scripts/seed-appointment-fixtures.js` (72 dòng).
- **Tài liệu:** `docs/TESTING.md` (+101), `client/README.md` (+142),
  `docs/_DataTest/README.md` (+77), `docs/_Excel/README.md`, `docs/README.md`,
  `README.md` (+31), `docs/Report/README.md`, `docs/Report/Week_2_Report.md` (+245).
- **Case/test:** 67 case (phần lớn là chốt trạng thái 80 case `Not Run`) / 26 test mới.
- **Đóng góp tuần 2: 100%.**

### 10.2. Lê Đăng Khoa (`dkhoa11`) — Member — K0H2-11 — 100%

- **Commit:** nhánh `K0H2-11` → `8350836` (4 file, **+1.804**) → squash PR #20 thành
  `965ce30` trên `Sprint-02`.
- **File:** `docs/_DataTest/appointment/appointment.json` (+889 — **24 case**),
  `docs/_DataTest/appointment/rental-request.json` (+825 — **21 case**),
  `server/tests/services/appointment-test.js` (+43), 
  `server/tests/services/rental-request-test.js` (+47).
- **Việc đã làm:** đặc tả đầy đủ vòng đời lịch hẹn xem phòng
  (`PENDING → CONFIRMED → COMPLETED / CANCELLED`) và yêu cầu thuê
  (`PENDING → APPROVED/REJECTED → sinh hợp đồng nháp`), gồm RBAC (TENANT tạo, LANDLORD/
  STAFF duyệt), IDOR (403), trạng thái không hợp lệ, thiếu `KYC` chặn gửi yêu cầu;
  2 script Node gọi HTTP thật để chạy 45 case trên DB dev (không dùng Vitest vì cần
  token nhiều vai trò).
- **Case/test:** 45 case / 2 script (43 + 47 dòng).
- **Phát hiện:** R3 (nhánh chặn "tự đặt lịch phòng của mình" không chạm tới được vì
  `POST /appointments` chỉ mở cho TENANT) và R4 (sai `actor: tenant` → `tenant02`
  trong `REQ-021`, đã sửa trong đợt này) — §6.2, đưa về BL-12.
- **Đóng góp tuần 2: 100%.**

### 10.3. Nguyễn Thị Thanh Trúc (`thanhtruc040405`) — Member — K0H2-10 — 100%

- **Commit:** nhánh `K0H2-10` → `cdf8e0b` (**8 file, +107 / −97**) → squash PR #21
  thành `93d9333` trên `Sprint-02` (commit squash mang đúng tài khoản
  `thanhtruc040405`).
- **File sửa (4 nguồn):** `server/src/validations/post.validation.ts` (+71/−…),
  `server/src/services/post.service.ts`, `server/src/services/favorite.service.ts`,
  `server/src/controllers/post.controller.ts`.
- **Việc đã làm:** fix **11 bug SEARCH B1–B11** phát hiện ở tuần 1 — `z.preprocess(emptyToUndefined, …)`
  cho mọi field, `.nonnegative()`/`.max(1_000_000_000)` cho giá, `.max(200)` cho
  `keyword`, `superRefine` chặn `min > max` (giá & diện tích), so sánh `!== undefined`
  thay vì truthy (fix falsy `0`), gom filter vào 1 object `{ gte, lte }`, forward
  `roomTypeId` ra controller, `trim()` + chặn `postId` rỗng ở `favorite.service`.
- **Test:** cập nhật 4 file test (`post.validation.test.ts`, `post.search.controller.test.ts`,
  `post.search-boundary.test.ts`, `favorite.service.test.ts`); **15 test `[BUG]` đổi
  thành assert hành vi đúng (15/15 pass)**; **13/13 case `PUBLIC-POST-BVA-*` `Passed`**
  (trước đó 6 case `Failed`).
- **Case/test:** 13 case / 37 test cập nhật.
- **Đóng góp tuần 2: 100%.**

### 10.4. Phan Quốc Hùng (`hungpji`) — Member — K0H2-12 — 100%

- **Commit:** nhánh `K0H2-12` → `fbebd8d` (**4 file, +1.928**) → squash PR #22 thành
  `a9b0987` trên `Sprint-02`.
- **File:** `docs/_DataTest/user/contract-lifecycle.json` (+755 — **24 case**),
  `server/tests/services/contract.lifecycle-validation.test.ts` (+476),
  `server/tests/services/contract.rbac-http.test.ts` (+189),
  `server/tests/services/contract.termination-renewal.test.ts` (+508).
- **Việc đã làm:** kiểm chứng vòng đời hợp đồng theo `ContractStatus`
  (`PENDING → ACTIVE → EXPIRED / TERMINATED / SUSPENDED`): ký 2 bên, điều kiện kích
  hoạt, gia hạn (`ContractRenewalStatus`), chấm dứt (`ContractTerminationStatus`),
  hoàn cọc (`DepositRefundStatus`), RBAC theo vai trò và HTTP-level 403/404.
- **Case/test:** 24 case / **45 test**.
- **Phát hiện:** không phát sinh bug mới ngoài R1/R2 (mã 400 vs 422 — §6.2).
- **Đóng góp tuần 2: 100%.**

### 10.5. Lê Văn Tùng (`tunght2005`) — Member — K0H2-13 — 100%

- **Commit:** nhánh `K0H2-13` → `727c3ae` (**7 file, +1.394**) → squash PR #19 thành
  `cb74d41` trên `Sprint-02`.
- **File:** `docs/_DataTest/user/invoice-flow.json` (+669 — **16 case**),
  `docs/_DataTest/user/occupancy-flow.json` (+447 — **12 case**),
  `server/scripts/seed-bl5-dev.js` (+145), `server/tests/services/invoice.service.test.ts`
  (+67), `server/tests/services/meterReading.service.test.ts` (+29),
  `server/tests/services/occupancy.service.test.ts` (+24),
  `server/tests/validations/occupancy.validation.test.ts` (+13).
- **Việc đã làm:** đặc tả + test chỉ số điện/nước (`MeterReading`), hoá đơn
  (`Invoice`) và khai báo tạm trú (`RoomOccupancyDeclaration`); script seed dữ liệu
  mẫu cho BL-5 chạy trên DB dev.
- **Case/test:** 28 case / **15 test**.
- **Phát hiện:** R1 (5 case `Failed` — `METER-BVA-001..003`, `INV-EP-001`, `INV-EP-002`)
  và R2 (`OCC-EP-011`) do middleware `validate` trả 400 thay vì 422 — §6.2, đưa về BL-8.
- **Đóng góp tuần 2: 100%.**

### 10.6. Nguyễn Quang Huy (`nqhuyworkdev-byte`) — Member — không có task/PR — **0%**

- **Task:** không có hạng mục nào trong `K0H2-10`…`K0H2-15`; không có PR, không có case
  hay test nào được ghi nhận cho tuần 2.
- **Commit đã merge vào `Sprint-02`/`main` trong khoảng `8cd3e5b..cb74d41`: 0.**
  (`git log --author=nqhuywork --oneline 8cd3e5b..cb74d41` → rỗng.)
- **Còn tồn trên nhánh riêng:** 1 commit `8604ded` (19/12/2026 01:05 +0700, cùng nội
  dung hạng mục Sprint-01 `K0H2-6`, sửa `docs/_DataTest/auth/auth-rbac.json`
  +9 / −15) nằm trên `K0H2-6`, **chưa tạo PR và chưa merge** → không tính vào
  sản phẩm Sprint-02; nhánh `origin/K0H2-6` cũng lệch `main` ở file này
  (`492 +/148 −`, phần lớn do K0H2-15 chuẩn hoá lại JSON). **Cập nhật 26/12/2026:** phần
  còn giá trị của `8604ded` — bỏ `capture` `data.0.*` ở `AUTH-RBAC-011/013/024/031` và ghi
  chú lý do — **đã được hợp nhất** vào `docs/_DataTest/auth/auth-rbac.json` (cùng với
  `capture: meta.total` cho `AUTH-RBAC-031`); các hunk còn lại đã có sẵn từ K0H2-15 nên
  nhánh `K0H2-6` **không còn nợ nội dung** — xem [`Sprint_3_Plan.md`](./Sprint_3_Plan.md) §2.
- **Việc tuần 1 của Huy vẫn được ghi nhận:** K0H2-6 — 42 case `auth-rbac.json` + test
  tích hợp RBAC (100% ở tuần 1, xem [`Week_1_Report.md`](Week_1_Report.md) §11.6);
  42 case đó được Khánh chạy thật trên DB dev trong K0H2-14.
- **Kết luận đóng góp tuần 2: 0% (đóng góp = 0)** — đúng quy ước
  [`Report/README.md`](./README.md); trung bình 2 tuần = 50% (§1.2). Tuần 3 phải
  nhận task cụ thể (§11: `K0H2-20`, `K0H2-21`) và có ít nhất 1 commit/PR.

## 11. Kế hoạch Sprint 03 (tuần 3: 26/12/2026 → 01/01/2027)

Chốt trong họp tổng kết Sprint 02 (thứ Sáu 25/12). Phiên bản mục tiêu: **tài liệu
v1.2**, sản phẩm **`v1.2.0-sprint03`**. Task `K0H2-15`, `K0H2-16`, `K0H2-18`…`K0H2-23` lấy từ Backlog
BL-8…BL-14 (§9.3); riêng **`K0H2-24` là task hồi quy bắt buộc** theo luật ở
[`Report/README.md`](./README.md) — sprint sau **phải** chạy lại test của sprint trước và
báo kết quả vào báo cáo sprint này.

> **Chi tiết kế hoạch: [`Sprint_3_Plan.md`](./Sprint_3_Plan.md)** — phạm vi từng task,
> đường găng, lịch theo ngày, kế hoạch kiểm thử 7 phần, truy vết FR/NFR. Đây **chỉ là
> kế hoạch**: Sprint-02 vẫn là sprint hiện tại, chưa có code/commit nào của Sprint-03.

| Mã task | Nội dung | Người phụ trách | Sản phẩm bàn giao | Tiêu chí Done | Ưu tiên | Nguồn |
| --- | --- | --- | --- | --- | --- | --- |
| K0H2-16 | Thống nhất mã lỗi validate: `validate.middleware.ts` trả **422** theo Jira + cập nhật toàn bộ test/DataTest đang kỳ vọng 400 | Lê Văn Tùng | 1 file middleware + 6 case `Failed` + test/DataTest liên quan | **263/263 case `Passed`, 0 `Failed`** | P0 | BL-8 (R1, R2) |
| K0H2-15 | Bật `DATATEST_HARNESS=1` trong CI + DB test riêng (`DATABASE_URL_TEST`) để 38 test harness hết skip | Lê Nam Khánh | `backend-ci.yml` + script `test:datatest` + `.env.test` mẫu | CI chạy harness xanh, 0 skip | P1 | BL-9, BL-13 |
| K0H2-18 | Bổ sung Postman request cho endpoint Sprint 02 (`appointments`, `rental-requests`, `meter-readings`, `invoices`, `occupancy`) | Lê Đăng Khoa | `docs/_Postman` (YAML v3 + JSON v2.1) | ≥ 25 request; `npm run postman:export` + `test:scripts` 23/23 | P1 | BL-10 |
| K0H2-19 | Test tầng service cho nhánh chặn tự đặt lịch (`appointment.service.ts:112-115`) | Lê Đăng Khoa | 1 file test (+3 test) | nhánh `landlordId === tenantId` được chạy thật | P3 | BL-12 (R3) |
| K0H2-20 | Dọn 17 cảnh báo `@next/next/no-img-element` (8 file) → `next/image`, hạ baseline `<img>` về 0 | Nguyễn Quang Huy | 8 file client + `scripts/client-img-baseline.json` | `npm --prefix client run lint` 0 error / 0 warning; `audit:client-img --strict` đạt baseline 0 | P3 | BL-11 |
| K0H2-21 | `authLimiter` chỉ đếm đăng nhập **thất bại** + bổ sung ghi chú vận hành | Nguyễn Quang Huy | `rateLimit.middleware.ts` + test | 20 lần đăng nhập hợp lệ liên tiếp không dính 429 | P3 | BL-13 (R5) |
| K0H2-22 | Script/CI tạo lại fixture `appointment/*` trước khi chạy harness | Phan Quốc Hùng | `seed-appointment-fixtures.js` + bước CI | harness chạy được trên DB sạch, không cần seed tay | P3 | BL-14 |
| K0H2-23 | Chạy lại toàn bộ 263 case trên DB dev + sinh lại Excel + chốt trạng thái cuối sprint | Nguyễn Thị Thanh Trúc | báo cáo `DATATEST_REPORT_DIR` + Excel 20 sheet | 263/263 có trạng thái, Excel khớp `_DataTest` | P1 | — |
| K0H2-24 | **Regression bắt buộc đầu sprint**: chạy lại toàn bộ test của Sprint 02 (70 file / 770 test server + 14 test client + 23 test script + 263 case `_DataTest`) và **ghi kết quả vào `Week_3_Report.md` §5.6** | Nguyễn Thị Thanh Trúc | log chạy + bảng regression trong báo cáo tuần 3 | `0` test Sprint-02 hỏng mới; ghi rõ pass / fail / skip / `expected fail`; ca hỏng có nguyên nhân + mã `BL-*` | P0 (luật hồi quy) | [`Report/README.md`](./README.md) §Luật hồi quy |

**Phân bổ theo người (tuần 3)**

| Thành viên | Task tuần 3 | Ghi chú |
| --- | --- | --- |
| Lê Nam Khánh | K0H2-15 | Hạ tầng CI + DB test; đồng thời review PR cho cả nhóm |
| Lê Đăng Khoa | K0H2-18, K0H2-19 | Tiếp tục module appointment/rental-request đã làm ở K0H2-11 |
| Nguyễn Thị Thanh Trúc | K0H2-23, K0H2-24 | Chốt lại toàn bộ trạng thái sau khi Tùng sửa 422 + chạy regression Sprint 02 ngay đầu sprint |
| Phan Quốc Hùng | K0H2-22 | Fixture cho harness — tiếp nối K0H2-12 |
| Lê Văn Tùng | K0H2-16 | P0 của sprint — chủ sở hữu 6 case `Failed` |
| Nguyễn Quang Huy | K0H2-20, K0H2-21 | **Bắt buộc có ≥ 1 commit/PR trong tuần 3**; nếu vẫn không có commit/PR thì báo cáo tuần 3 tiếp tục ghi **0%** |

**Tiêu chí Done của Sprint 03**

- `263/263` case `_DataTest` `Passed` (hiện 257), `0 Failed`, `0 Not Run`; Excel 20
  sheet sinh lại bằng `npm run excel:generate`.
- CI chạy cả harness DataTest; test server không còn 38 test skip vì thiếu biến môi
  trường.
- `npm --prefix client run lint` 0 error / 0 warning; `audit:client-img --strict` đạt
  baseline mới (0 `<img>`); `npm --prefix server test`, `npm --prefix client test`,
  `npm run test:scripts` xanh.
- **Đầu sprint đã chạy lại toàn bộ test Sprint 02** (`K0H2-24`) và ghi kết quả vào
  `Week_3_Report.md` §5.6: **0 test Sprint-02 hỏng mới**.
- Báo cáo tuần 3 (**v1.2**) có đủ bảng đóng góp **6/6 thành viên**, bảng đóng góp theo
  tuần (tuần 1 → tuần 3), chi tiết từng người, **mục Kiểm thử đủ 7 phần** theo
  [`Report/README.md`](./README.md) §Chuẩn kiểm thử (mục đích/tiêu chí, mức độ L1–L5,
  độc lập thiết kế, môi trường, quá trình test, **regression Sprint 02**, kết quả tổng
  hợp) và kế hoạch Sprint 04.
- Merge `Sprint-03` → `main`, tag `v1.2.0-sprint03`, đóng Sprint 03 trên Jira.

**Rủi ro & đối sách**

| Rủi ro | Đối sách |
| --- | --- |
| Đổi 400 → 422 làm hỏng nhiều test/DataTest đang kỳ vọng 400 (K0H2-16) | Làm P0 đầu sprint, chạy lại toàn bộ 770 test sau khi đổi; cập nhật đặc tả Jira nếu chọn giữ 400 |
| DB dev bị ghi bởi harness/seed | Tách DB test riêng (K0H2-15) trước khi bật harness trong CI |
| Thành viên tiếp tục không có bàn giao | Báo cáo ghi 0% đúng quy ước và báo leader trong họp giữa tuần (thứ Ba 29/12) |

**Định hướng Sprint 04 (tuần 4, dự kiến `02/01/2027 → 08/01/2027`)** — bản nháp, chốt
tại họp tổng kết Sprint 03 ngày 01/01/2027:

| Mã dự kiến | Nội dung | Căn cứ |
| --- | --- | --- |
| K0H2-26 | **Regression bắt buộc**: chạy lại toàn bộ test Sprint 03 và ghi kết quả vào `Week_4_Report.md` §5.6 | Luật hồi quy — việc đầu tiên của mọi sprint |
| K0H2-27 | Đưa **L4 E2E (CodeceptJS smoke)** vào CI và bật harness DataTest trên DB test riêng (`DATABASE_URL_TEST`) | L4 chưa chạy ở tuần 2 (`§5.2`); BL-9/K0H2-15 |
| K0H2-28 | Dọn cột legacy `agent_id` + giá trị enum `Role` cũ khỏi Prisma bằng migration | SRS v1.1 chỉ còn 4 role `ADMIN`/`LANDLORD`/`TENANT`/`STAFF` |
| K0H2-29 | Bổ sung đặc tả `_DataTest` + test cho các module chưa có: chat, bảo trì (request/task/offer), review, ticket & tranh chấp, ở ghép, quản lý nhân viên | Đối chiếu ma trận truy vết SRS §7 với 20 file `_DataTest` hiện có |
| K0H2-30 | Chốt báo cáo tuần 4 (v1.3) + kế hoạch Sprint 05 | Quy ước báo cáo |

> **Dải mã liền mạch:** Jira cấp key **tuần tự** (tăng liên tục, không "để dành" số trước) nên
> Sprint 04 nhận tiếp **`K0H2-26`…`K0H2-30`**; `K0H2-25` đã dùng cho task **chốt báo cáo + release**
> của Sprint 03 ([`Sprint_3_Plan.md`](./Sprint_3_Plan.md) §3). Sprint 03 = dải liền `K0H2-15`…`K0H2-25`.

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
| Regression (hồi quy) | Chạy lại toàn bộ test của sprint trước ngay đầu sprint mới để chắc chắn không làm hỏng phần đã chạy được |
| Mức độ kiểm thử L1–L5 | L1 unit (mock DB) · L2 integration (DB thật) · L3 data-driven theo đặc tả `_DataTest` · L4 E2E API (CodeceptJS) · L5 tĩnh & chất lượng — định nghĩa ở [`docs/TESTING.md`](../TESTING.md) §4 |
| Mức độ độc lập khi thiết kế test | Cao (black-box, viết từ SRS/Jira) · Bán độc lập (grey-box, đọc code) · Chưa độc lập (white-box, chỉ tả hành vi hiện có) — [`docs/TESTING.md`](../TESTING.md) §5 |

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

### Kiểm chứng tỷ lệ đóng góp từng người (§1, §1.2, §10)

```powershell
cd d:\RENTALMANAGEMENT-KCPM
git log --format='%h %an %ad %s' --date=short 8cd3e5b..cb74d41   # 4 squash PR: 93d9333 (Trúc), 965ce30, a9b0987, cb74d41
git log --format='%h %an' --author='nqhuywork' 8cd3e5b..cb74d41  # RỖNG → Huy 0 commit trong Sprint 02
git log --all --author='nqhuywork' --format='%h %ad %an' --date=short
#  = 7682123, 1c3f0e7, 07ba74f, 8604ded — tất cả 18–19/12 (Sprint-01), không có commit nào sau 19/12
git branch -a --contains 8604ded                                  # chỉ K0H2-6 / origin/K0H2-6 (chưa merge)
git shortlog -sne --all HEAD                                      # tác giả: HAWKISME-KW, kL, thanhtruc040405,
#   nqhuyworkdev-byte, Hung Phan, LE ĐĂNG KHOA, Tung DEV
git show --stat cdf8e0b 8350836 fbebd8d 727c3ae                   # 4 commit nhánh: 8 / 4 / 4 / 7 file
git show --stat 93d9333 965ce30 a9b0987 cb74d41                   # 4 commit squash: 8 / 4 / 4 / 7 file
git show --stat 92a6524                                           # K0H2-15: 32 file, +2549 / −423
```

| Thành viên | Nhánh | Commit nhánh | Commit squash trên `Sprint-02` | Số file / dòng | Đóng góp tuần 2 |
| --- | --- | --- | --- | --- | ---: |
| Lê Nam Khánh | `K0H2-15` | — (gộp sẵn) | `92a6524` | 32 file, +2.549 / −423 | 100% |
| Lê Đăng Khoa | `K0H2-11` | `8350836` | `965ce30` (PR #20) | 4 file, +1.804 | 100% |
| Nguyễn Thị Thanh Trúc | `K0H2-10` | `cdf8e0b` | `93d9333` (PR #21) | 8 file, +107 / −97 | 100% |
| Phan Quốc Hùng | `K0H2-12` | `fbebd8d` | `a9b0987` (PR #22) | 4 file, +1.928 | 100% |
| Lê Văn Tùng | `K0H2-13` | `727c3ae` | `cb74d41` (PR #19) | 7 file, +1.394 | 100% |
| Nguyễn Quang Huy | `K0H2-6` (cũ) | `8604ded` (chưa merge) | — | 1 file, +9 / −15 (chưa merge) | **0%** |

## Liên kết

- [README gốc](../../README.md)
- [docs/README.md](../README.md)
- [Quy ước báo cáo tuần](./README.md)
- [Báo cáo tuần 1](./Week_1_Report.md)
- [Bộ dữ liệu kiểm thử](../_DataTest/README.md)
- [Excel tổng hợp](../_Excel/example-test-cases.xlsx)
- [Hướng dẫn kiểm thử](../TESTING.md)

