# Báo cáo tuần 3 — Sprint 03 (26/12/2026 → 01/01/2027)

| Thông tin | Giá trị |
| --- | --- |
| Tuần / Sprint | Tuần 3 — Sprint-03 (`26/12/2026 → 01/01/2027`) |
| Phiên bản tài liệu | **v1.2** (báo cáo tuần 3; trước đó là [`Week_2_Report.md`](Week_2_Report.md) v1.1) |
| Phiên bản sản phẩm | `v1.2.0-sprint03` (tag sau khi push `main`) |
| Người lập | Lê Nam Khánh (Leader) — **6/6 thành viên có commit trong sprint** |
| Trạng thái | **10/11 hạng mục xong** trong sprint (`K0H2-26` báo cáo còn 95%) + 1 hạng mục ngoài kế hoạch `K0H2-14`; **9 PR đã merge** vào `Sprint-03` (gồm **PR #44** `K0H2-24` của Trúc → `8cbaa29`); còn merge `Sprint-03` → `main` + tag `v1.2.0-sprint03` |
| Đóng góp tuần 3 | **6/6 thành viên 100%** — Nguyễn Thị Thanh Trúc: regression `K0H2-25` (§5.6.1) + chốt `K0H2-24` (§5.6.2, **PR #44 đã merge**); nội dung của Trúc vào `Sprint-03` **qua PR #44 (`8cbaa29`)** (PR #43 đã đóng) |
| Kế hoạch tuần sau | §11 — Sprint 04 (bắt đầu bằng regression Sprint-03) |

> **Đọc nhanh:** Sprint 03 chốt được **10/11 hạng mục** trong kế hoạch (`K0H2-26` báo cáo còn 95%): `K0H2-17` (tag `v1.1.0-sprint02` + nhánh `Sprint-03`), `K0H2-16` của **Tùng** (**`validate.middleware` trả 422** → 47 case `_DataTest` đổi kỳ vọng 400→422, 6 case `Failed` của Sprint-02 hết lỗi, 263/263 case cũ `Passed`), `K0H2-19` của **Khoa** (7 case `SELF-*` + 3 test nhánh chặn tự đặt lịch), `K0H2-20` của **Khoa** (đối chiếu Postman — **0 endpoint thiếu**), `K0H2-21` của **Huy** (dọn 17 cảnh báo `<img>` → baseline **0**), `K0H2-22` của **Huy** (`loginLimiter` chỉ đếm đăng nhập thất bại), `K0H2-23` của **Hùng** (fixture `appointment/*` tự động trên DB sạch); `K0H2-15` (15A) đã xong 26/12/2026. Ngoài kế hoạch, Huy bổ sung `K0H2-14` [STAFF-FILE] (membership nhân viên + tệp ảnh riêng tư: **9 file test / 136 test**, **32 case `_DataTest`**) → bộ đặc tả lên **23 file / 302 case**. **Test server: 80 file / 913 test — 907 pass, 6 `expected fail`, 0 failed, 0 skipped (332,5 giây, bật `DATATEST_HARNESS=1`)**; harness DataTest 38/38; client 14/14; script 32/32; `typecheck` 0 lỗi; `client lint` **0 error / 0 warning**. **Hồi quy Sprint-02: 0 test cũ hỏng mới** (§5.6). Còn **1 bug P1 mới** (`FILE-ATT-012`: token ảnh lọt vào access log khi đường dẫn viết hoa — `server/src/app.ts`) và **1 case `Blocked`** (`FILE-ATT-001`) → đưa về Backlog (§6.2, §9.3).

## 1. Phân công & đóng góp (6/6 người 100%)

| # | Thành viên (git author · GitHub) | Vai trò | Task (PR) | Đã làm gì | Case | Test thêm mới | Tỷ lệ hoàn thành |
|---|---|---|---|---|---:|---:|---:|
| 1 | Lê Nam Khánh (`kL` / `HAWKISME-KW` · `HAWKISME-KWI`) | Leader | K0H2-17 (#28) · K0H2-26 (nhánh `K0H2-26`) · review + merge #29/#32/#33/#35/#38/#40/#41/#44 | Mốc xuất phát (tag `v1.1.0-sprint02` + nhánh `Sprint-03`); review + merge 9 PR vào `Sprint-03`; chốt lại trạng thái **302 case** + sinh lại Excel **24 sheet**; **regression Sprint-02** (§5.6); cập nhật `README.md`, `docs/README.md`, `docs/TESTING.md`, `docs/_DataTest/README.md`, `docs/_Excel/README.md`; viết báo cáo tuần 3 | 216 | 0 | **100%** |
| 2 | Lê Đăng Khoa (`LE DANG KHOA` · `dkhoa11`) | Member | K0H2-19 (#33) · K0H2-20 [DOCS] (#35, plan gọi là `K0H2-18`) | `1ade929`: [TEST] 7 case `SELF-001…004` + `SELF-UT-001…003` cho nhánh chặn tự đặt lịch + `appointment.self-booking.test.ts` (3 test) + script HTTP; `db70343`: tài liệu `docs/_Postman/K0H2-20_Backend-Postman-Route-Reconciliation.md` (188 dòng, đối chiếu 203 request ↔ route — **0 endpoint thiếu**) | 7 | 3 | **100%** |
| 3 | Nguyễn Thị Thanh Trúc (`thanhtruc040405`) | Member | K0H2-25 **regression** (PR #34) · K0H2-24 **chốt DataTest + Excel** (PR #42, #43, **#44 đã merge `8cbaa29`**) | **Regression `K0H2-25` (30/12/2026, mốc `63a942b`)**: **70 file / 770 test → 763 `Passed`, 1 `Failed` do lỗi mạng pooler Supabase (`app.integration.test.ts`) → chạy lại 2/2 → 764, 0 `Failed`, 0 `Skipped`, 6 `expected fail`**; harness 38/38; client 14/14; script 32/32 → §5.6.1. **Chốt `K0H2-24` (01/01/2027)**: xác nhận lại **6/6 case `K0H2-16` trả HTTP 422** bằng request thật trên **DB dev**; 20 file gốc **263/263 `Passed`** (`expected 400`: 81→31, `expected 422`: 5→56); toàn bộ **23 file / 302 case**; sinh lại Excel **24 sheet – 0 lệch** → §5.6.2. Commit: `bc6b3f4` (file rỗng, sai thư mục), `45d56f7` (#42), `ae4a995` + `2e70bfe` (**PR #44** → merge `8cbaa29`, +168/−52, 6 file) | 6 (cập nhật kết quả) | 0 (chạy lại 770 test cũ) | **100%** |
| 4 | Phan Quốc Hùng (`hungphan` / `Hung Phan` · `hungpji`) | Member | K0H2-23 [CI] (#29, plan gọi là `K0H2-22`) + #30, #31 | Fixture `appointment/*` idempotent dùng `loadTestEnv()` + tự dựng phòng `803` trên **DB sạch**; sửa `init-test-db.js`, `seed-appointment-fixtures.js`; thêm bước `db:appt:fixtures` vào `db:test:init`/`db:test:seed` và CI; ghi cách chạy vào `docs/TESTING.md` | 0 | 0 (sửa script + CI) | **100%** |
| 5 | Lê Văn Tùng (`Tung DEV` · `tunght2005`) | Member | K0H2-16 (#32) | `2fc0776`: `validate.middleware.ts` + `resource.validation.ts` → **422**; **47 case** (12 file JSON) đổi kỳ vọng 400→422 (+4 file chỉ sửa mô tả/ghi chú); 4 file test: **20 assert 400→422 + 9 test mới**; sinh lại Excel 24 sheet + `_DataTest/README.md`, `_Excel/README.md` — 25 file, +339/−332 | 47 | 9 | **100%** |
| 6 | Nguyễn Quang Huy (`qhuydev06` / `nqhuyworkdev-byte`) | Member | K0H2-21 [CLIENT] (#41, plan `K0H2-20`) · K0H2-22 [SEC] (#38, plan `K0H2-21`) · **K0H2-14 [STAFF-FILE] (#40, ngoài kế hoạch)** | Chuyển 17 `<img>` → `next/image` (8 file) + `remotePatterns`, baseline về **0**; tách `loginLimiter` (`skipSuccessfulRequests: true`) + 2 test tích hợp + ghi chú vận hành; viết đặc tả + test membership nhân viên & tệp ảnh riêng tư (9 file test, 32 case) | 32 | 138 | **100%** |
| | **Tổng** | 6 người | **9 PR merged** vào `Sprint-03` (+ 1 commit ngoài kế hoạch) | — | **302** | **150** | **TB 100%** (6×100%) |

*Cột **Case** = số case `_DataTest` thành viên phụ trách/ghi kết quả trong sprint này (216 + 7 + 47 + 32 = **302 case** toàn bộ: 263 case Sprint-02 chốt lại + 39 case mới). Cột **Test thêm mới** đếm khai báo `it(`/`test(` **thêm** trong commit gốc của từng người (`git show --unified=0 | Select-String '^\+\s*(it|test)\('`): Tùng 9 (`2fc0776`), Khoa 3 (`1ade929`), Huy 136 (`f25e277`) + 2 (`7d63bb9`); Khánh và Hùng không thêm test nào (chỉ merge / sửa script + CI). Không tính 20 assert đổi 400→422 của Tùng và 2 script HTTP của Khoa vào cột này.*

*Quy ước đóng góp (giữ từ tuần 2): bảng liệt kê **đủ 6/6 thành viên**; tỷ lệ tính trên **nội dung thực sự vào `Sprint-03`** — ai có commit/PR + hạng mục hoàn thành → **100%**; có commit/PR nhưng chưa có nội dung vào nhánh sprint → **50%**; không có gì → **0%**.

**Trường hợp Nguyễn Thị Thanh Trúc — đã rõ sau khi PR #44 merge (cả 2 cách tính đều 100%):**

| Cách tính | Căn cứ | Trúc | TB nhóm |
|---|---|---:|---:|
| **Luật cứng** (nội dung phải nằm trong `Sprint-03`) | commit `bc6b3f4`, `45d56f7` + **PR #44 đã merge `8cbaa29`** (01/01/2027 16:54 UTC) — nội dung **đã** nằm trong `Sprint-03` | **100%** | **100%** |
| **Ghi nhận kết quả đã làm** | Regression `K0H2-25` (70 file / 770 test, 0 failed, 0 skip, 6 `expected fail`) + chốt `K0H2-24` (6 case HTTP 422 trên DB dev, 263/263 `Passed`, Excel 24 sheet) → **§5.6.1, §5.6.2**; số liệu đăng ở bình luận PR và trong `Week_3_Report.md` §5.6–§5.7 (bản #44) | **100%** | **100%** |

Báo cáo tính Trúc **100%** (TB nhóm **100%**) vì thước đo `K0H2-25` — *"0 test Sprint-02 hỏng mới, ghi rõ pass/fail/skip/expected fail"* ở [`Week_2_Report.md`](Week_2_Report.md) §Kế hoạch — đã đạt bằng số liệu thật, và phần chốt `K0H2-24` **đã vào `Sprint-03` qua PR #44** (`8cbaa29`, xem §7). Bản nháp trước khi #44 merge áp luật cứng cho Trúc **50%** (TB nhóm **91,7%**) — nay không còn chênh lệch. So sánh: tuần 1 **100%** ([`Week_1_Report.md`](Week_1_Report.md) §1), tuần 2 **83,3%** ([`Week_2_Report.md`](Week_2_Report.md) §1 — Huy 0%). Theo dõi theo tuần: §1.2; chi tiết từng người: §10.*

**Truy vết tác giả (quan trọng):** 3 commit trên nhánh `Sprint-03` là `d95203e`, `8ab6e9a`, `adcc973` — **git author ghi `kL`** (Khánh) vì commit được tái tạo lúc merge, nhưng nội dung **trùng blob hash tuyệt đối** với commit gốc của tác giả trên nhánh riêng đã push của họ:

| Commit trên `Sprint-03` | Commit gốc | Nhánh gốc | Tác giả thật | Bằng chứng trùng khớp |
| --- | --- | --- | --- | --- |
| `d95203e` (K0H2-16, #32) | `2fc0776` (29/12/2026) | `K0H2-16` | **Lê Văn Tùng** (`Tung DEV`) | `git diff 2fc0776 d95203e` **rỗng**; blob `validate.middleware.ts` = `8826b00`, `post-search-bva.json` = `3aa925e` |
| `8ab6e9a` (K0H2-19, #33) | `1ade929` (30/12/2026) | `K0H2-19` | **Lê Đăng Khoa** (`LE DANG KHOA`) | blob `appointment-self-booking.json` = `4f08bc1`, `appointment.self-booking.test.ts` = `d2b3d85` |
| `adcc973` (K0H2-20, #35) | `db70343` (31/12/2026) | `K0H2-20` | **Lê Đăng Khoa** (`LE DANG KHOA`) | blob `docs/_Postman/K0H2-20_Backend-Postman-Route-Reconciliation.md` = `b6a1b23` |

*Ghi chú mã task: nhãn Jira thật của 5 task **lệch so với [`Sprint_3_Plan.md`](Sprint_3_Plan.md) §3** — plan ghi 18/20/21/22/24, nhãn thật là Postman = `K0H2-20`, client `<img>` = `K0H2-21`, `authLimiter` = `K0H2-22`, fixture CI = `K0H2-23`, regression = `K0H2-25`, docs = `K0H2-24`; task chốt báo cáo là **`K0H2-26`** (đúng phương án dự phòng ở [`Sprint_3_Jira_Tasks.md`](Sprint_3_Jira_Tasks.md) §12: Jira không còn slot `K0H2-17` nên số kế tiếp dùng cho mốc xuất phát, task chốt báo cáo thành `K0H2-26`). Bảng §1.1 ghi **cả hai** mã. Bốn PR bị **đóng không merge** vì trùng: #34 (regression của Trúc — Khánh đóng với lý do *"nhánh Regression Test, không thay đổi code"*), #36/#37/#39 (bản nháp của Huy, được thay bằng #40/#41/#38), #43 (nhánh `K0H2-24` của Trúc).*

### 1.1. Trạng thái hạng mục Sprint 03

| Mã task (nhãn thật) | Mã trong plan | Nội dung | Người được phân công | Người thực hiện · commit gốc → commit trên `Sprint-03` (PR) | Trạng thái | Tỷ lệ |
|---|---|---|---|---|---|---:|
| K0H2-15 | K0H2-15 (15A) | Harness DataTest trong CI + DB test riêng | Lê Nam Khánh | Khánh · `793529f` (#23) — **xong 26/12/2026, trước mốc Sprint-03** | Done | 100% |
| K0H2-17 | K0H2-17 | Mốc xuất phát: tag `v1.1.0-sprint02` + nhánh `Sprint-03` | Lê Nam Khánh | Khánh · `63a942b` (#28) | Done — tag + nhánh có trên `origin` | 100% |
| K0H2-16 | K0H2-16 | Thống nhất mã lỗi validate về **422** | Lê Văn Tùng | **Tùng** `2fc0776` → `d95203e` (#32) | Done — 47 case đổi kỳ vọng, 6 case `Failed` → `Passed` | 100% |
| K0H2-19 | K0H2-19 | Test nhánh chặn tự đặt lịch | Lê Đăng Khoa | **Khoa** `1ade929` → `8ab6e9a` (#33) | Done — 7 case `SELF-*` + 3 test | 100% |
| K0H2-20 | K0H2-18 | Đối chiếu & bù Postman request endpoint Sprint-02 | Lê Đăng Khoa | **Khoa** `db70343` → `adcc973` (#35) | Done — **0 endpoint thiếu**, đóng BL-10 | 100% |
| K0H2-21 | K0H2-20 | Dọn 17 cảnh báo `@next/next/no-img-element` | Nguyễn Quang Huy | Huy · `8af9232` (#41) | Done — lint 0 error / 0 warning, baseline 0 | 100% |
| K0H2-22 | K0H2-21 | `authLimiter` chỉ đếm đăng nhập **thất bại** + ghi chú vận hành | Nguyễn Quang Huy | Huy · `7d63bb9` (#38) | Done — `loginLimiter` + 2 test + ghi chú `docs/TESTING.md` | 100% |
| K0H2-23 | K0H2-22 | Fixture `appointment/*` tự động trước khi chạy harness | Phan Quốc Hùng | Hùng · `12b348a` (#29) + #30, #31 | Done — chạy được trên **DB sạch**, đóng BL-14 | 100% |
| K0H2-24 | K0H2-23 | Chốt lại case `_DataTest` + sinh lại Excel | Nguyễn Thị Thanh Trúc | **Trúc · PR #44 (`ae4a995`, `2e70bfe`) — đã merge `8cbaa29`, 6 file +168/−52**: 6 case `K0H2-16` xác nhận HTTP 422 trên DB dev, 263/263 + 302 case, Excel 24 sheet (0 lệch), 2 README; Khánh chốt song song ở nhánh `K0H2-26` | Done — nội dung đã vào `Sprint-03` qua **PR #44** | 100% |
| K0H2-25 | K0H2-24 | **Regression bắt buộc Sprint-02** | Nguyễn Thị Thanh Trúc | **Trúc chạy thật 30/12/2026** trên bộ Sprint-02 (70 file / 770 test → 763 `Passed`, 1 `Failed` do pooler Supabase → chạy lại 2/2 → 764, 0 `Failed`, 0 `Skipped`, 6 `expected fail`) → bảng kết quả **§5.6.1** + chốt lại 01/01/2027 (**§5.6.2**); Khánh chạy lại sau khi gộp (`K0H2-26`) → §5.6.3 | Done — **0 test Sprint-02 hỏng mới** | 100% |
| K0H2-26 | K0H2-25 | Chốt `Week_3_Report.md` v1.2 + merge `Sprint-03` → `main` + tag `v1.2.0-sprint03` | Lê Nam Khánh | Khánh · nhánh `K0H2-26` | Báo cáo v1.2 xong + nhánh đã đồng bộ `Sprint-03` sau #44 — **chờ review nhóm, mở PR `K0H2-26` → `Sprint-03`, rồi merge `main` + tag** | 95% |
| K0H2-14 | — | **[STAFF-FILE]** membership/permission nhân viên & tệp ảnh riêng tư (**ngoài kế hoạch**) | — | Huy · `f25e277` (#40) | Done (bổ sung) — 32 case + 9 file test | 100% |

### 1.2. Đóng góp theo tuần (tuần 1 → tuần 3)

Cách tính một tuần: **100%** khi thành viên có commit/PR + hạng mục được giao hoàn thành **và nội dung đã vào nhánh sprint**; **50%** khi có commit/PR nhưng nội dung chưa vào nhánh sprint; **0%** khi không có commit/PR.

| # | Thành viên | Hạng mục tuần 1 | Tuần 1 | Hạng mục tuần 2 | Tuần 2 | Hạng mục tuần 3 | Tuần 3 | TB 3 tuần | Ghi chú |
|---|---|---|---:|---|---:|---|---:|---:|---|
| 1 | Lê Nam Khánh | K0H2-8 | 100% | K0H2-15 + K0H2-14 | 100% | K0H2-17 · K0H2-23/24 (chốt) · K0H2-26 | 100% | 100% | review + merge 9 PR, chốt 302 case, regression, báo cáo |
| 2 | Lê Đăng Khoa | K0H2-2 | 100% | K0H2-11 | 100% | K0H2-19 · K0H2-20 [DOCS] | 100% | 100% | **trở lại sau tuần 2**: 2 commit → 2 PR merged |
| 3 | Nguyễn Thị Thanh Trúc | K0H2-5 | 100% | K0H2-10 | 100% | K0H2-25 regression (§5.6.1) · K0H2-24 chốt DataTest/Excel (§5.6.2, PR #44) | **100%** | 100% | làm **regression bắt buộc** (70 file/770 test, 0 failed, 0 skip, 6 `expected fail`) + **chốt 6 case HTTP 422 trên DB dev**, 263/263, Excel 24 sheet 0 lệch — nội dung vào `Sprint-03` **qua PR #44** (đã merge `8cbaa29`); trước khi #44 merge, luật cứng cho 50% (TB 91,7%) — nay cả 2 cách đều 100% (§1) |
| 4 | Phan Quốc Hùng | K0H2-4 | 100% | K0H2-12 | 100% | K0H2-23 [CI] | 100% | 100% | `12b348a` + 2 PR phụ #30, #31 |
| 5 | Lê Văn Tùng | K0H2-3 | 100% | K0H2-13 | 100% | K0H2-16 (P0 của sprint) | 100% | 100% | commit gốc `2fc0776` (25 file) |
| 6 | Nguyễn Quang Huy | K0H2-6 | 100% | — (không có commit/PR) | **0%** | K0H2-21 · K0H2-22 · K0H2-14 (ngoài kế hoạch) | 100% | 66,7% | **từ 0% (tuần 2) → 100% (tuần 3)**: 3 PR merged, 138 test, 32 case |
| | **Trung bình nhóm** | 6/6 người | **100%** | 5/6 người | **83,3%** | 6/6 người có commit và có nội dung vào nhánh, 6/6 hoàn thành hạng mục được giao | **100%** | **94,4%** | (6×100 + 5×100 + 600) / 18 = 94,4% |

## 2. Thông tin chung

- **Repo:** `RENTALMANAGEMENT-KCPM` — nhánh `Sprint-03` @ `7d63bb9` (= `origin/Sprint-03`), nhánh làm việc chốt báo cáo `K0H2-26` (báo cáo này là commit trên `K0H2-26`).
- **Mốc so sánh:** `fadb455` (= `origin/main` = *Update Sprint_3_Plan.md*, sau khi `Sprint-02` đã merge + tag `v1.1.0-sprint02` → `6b272b1`). Toàn bộ Sprint-03: `fadb455..7d63bb9` = **8 commit**.
- **Nhánh tham chiếu (đã push):** `K0H2-17` (`9dd9bb4`), `K0H2-16` (`2fc0776` — Tùng), `K0H2-19` (`1ade929` — Khoa), `K0H2-20` (`db70343` — Khoa), `K0H2-23` (`37e1747` — Hùng), `K0H2-21` (`2bd6bd0`), `K0H2-22` (`fbe6f99`), `K0H2-14` (`ab8474a` — Huy), `K0H2-24` (`45d56f7` — Trúc, **chưa merge**).
- **Tag trong repo:** `v1.1.0-sprint02` (tag annotated → commit `6b272b1`), `release-branch` (`fadb455`). Sprint-03 sẽ tạo `v1.2.0-sprint03` (§9.2).
- **Công cụ:** Node 22, Express + Prisma 6 (server), Next 16 + React 19 (client), Vitest 5, supertest, Postman + `docs/_DataTest`, ExcelJS, GitHub Actions, SonarCloud.

## 3. Tuần này nhóm đã làm được gì

### 3.1. Sản phẩm nộp

- **Mốc xuất phát (K0H2-17, Khánh):** tag `v1.1.0-sprint02` trên `main` + nhánh `Sprint-03`, cập nhật `docs/Report/Sprint_3_Plan.md` (+22/−5) — 1 file.
- **Mã lỗi validate về 422 (K0H2-16, Tùng, 25 file +339/−332):** `server/src/middlewares/validate.middleware.ts` + `resource.validation.ts`; **47 case** `_DataTest` (12 file JSON) đổi kỳ vọng `400` → `422` (+4 file sửa mô tả/ghi chú); 4 file test: **20 assert 400→422 + 9 test mới**; sinh lại Excel 24 sheet + cập nhật `_DataTest/README.md`, `_Excel/README.md`. → **6 case `Failed` của Sprint-02 (`METER-BVA-001..003`, `INV-EP-001`, `INV-EP-002`, `OCC-EP-011`) hết `Failed`**.
- **Test nhánh chặn tự đặt lịch (K0H2-19, Khoa, 4 file +394/−5):** `docs/_DataTest/appointment/appointment-self-booking.json` (**7 case** `SELF-001…004`, `SELF-UT-001…003`), `server/tests/services/appointment.self-booking.test.ts` (3 test), `appointment-self-booking-test.js`, `server/package-lock.json`.
- **Đối chiếu Postman (K0H2-20, Khoa, 1 file +188):** `docs/_Postman/K0H2-20_Backend-Postman-Route-Reconciliation.md` — đối chiếu 203 request ↔ route, **0 endpoint thiếu** → đóng **BL-10**.
- **Dọn `<img>` phía client (K0H2-21, Huy, 10 file +93/−38):** 8 file `.tsx` chuyển `<img>` → `next/image`, `client/next.config.ts` thêm `remotePatterns`, `scripts/client-img-baseline.json` về **0**.
- **`authLimiter` chỉ đếm lần thất bại (K0H2-22, Huy, 4 file +84/−13):** `loginLimiter` (`skipSuccessfulRequests: true`) gắn `/login` trong `server/src/routes/auth.route.ts`, 2 test tích hợp `login-rate-limit.integration.test.ts`, ghi chú vận hành `docs/TESTING.md`.
- **Fixture `appointment/*` trong CI (K0H2-23, Hùng, 4 file +99/−25):** `server/scripts/init-test-db.js`, `seed-appointment-fixtures.js` (idempotent, tự dựng phòng `803` trên DB sạch), thêm bước `db:appt:fixtures` vào `db:test:init`/`db:test:seed` + workflow CI → đóng **BL-14**.
- **Ngoài kế hoạch — `K0H2-14` [STAFF-FILE] (Huy, 11 file +4.119):** membership/permission nhân viên + tệp ảnh riêng tư: **9 file test / 136 test** + 2 đặc tả `staff-membership.json` (20 case), `protected-attachments.json` (12 case).
- **Tài liệu chốt sprint (K0H2-26, Khánh):** chốt lại trạng thái **302 case** (23 file), sinh lại Excel **24 sheet**, cập nhật `README.md`, `docs/README.md`, `docs/TESTING.md`, `docs/_DataTest/README.md`, `docs/_Excel/README.md`, `docs/Report/README.md` + báo cáo này.

### 3.2. Git

- Toàn Sprint-03 `fadb455..8cbaa29`: **9 commit**, **60 file**, **+5.478 / −442**.
- Từ mốc `63a942b` (hết hạng mục K0H2-17) → `8cbaa29`: **59 file**, **+5.456 / −437**.
- Theo commit: `63a942b` 1 file (+22/−5) · `d95203e` 25 file (+339/−332) · `8ab6e9a` 4 file (+394/−5) · `adcc973` 1 file (+188) · `12b348a` 4 file (+99/−25) · `8af9232` 10 file (+93/−38) · `f25e277` 11 file (+4.119) · `7d63bb9` 4 file (+84/−13) · `8cbaa29` 6 file (+168/−52).
- PR: **9 PR đã merge** vào `Sprint-03` (#28, #29, #32, #33, #35, #38, #40, #41, **#44** → `8cbaa29`) + 5 PR đã đóng không merge (#34, #36, #37, #39, #43 trùng nội dung) + 2 PR merge vào **nhánh hạng mục** (#30, #31 → `K0H2-23`) + 1 PR merge vào **nhánh cá nhân** (#42). **Không còn PR nào đang mở.**

## 4. Lịch sử commit

| Commit | Ngày | Người (tác giả thật) | Nhánh | Nội dung |
|---|---|---|---|---|
| `63a942b` | 28/12 | kL (Khánh) | `K0H2-17` → `Sprint-03` | K0H2-17 [INFRA] Mốc xuất phát Sprint-03: tag `v1.1.0-sprint02` + nhánh `Sprint-03` (#28) — 1 file, +22/−5 |
| `2fc0776` | 29/12 | **Tung DEV (Tùng)** | `K0H2-16` | K0H2-16 [API] Thống nhất mã lỗi validate về 422 — 25 file, +339/−332 |
| `1ade929` | 30/12 | **LE DANG KHOA (Khoa)** | `K0H2-19` | K0H2-19 [TEST] Test tầng service cho nhánh chặn tự đặt lịch — 4 file, +394/−5 |
| `bc6b3f4` | 30/12 | **thanhtruc040405 (Trúc)** | `K0H2-24` | Tạo `docs/Week_3_Report.md` **rỗng** (đặt sai thư mục `docs/`, không phải `docs/Report/`) — 1 file, +0/−0 |
| `db70343` | 31/12 | **LE DANG KHOA (Khoa)** | `K0H2-20` | K0H2-20 [DOCS] Đối chiếu & bù Postman request cho endpoint Sprint-02 — 1 file, +188 |
| `d95203e` | 01/01 | kL (tái tạo `2fc0776` của Tùng) | `Sprint-03` | K0H2-16 vào `Sprint-03` (#32) — 25 file, +339/−332 |
| `8ab6e9a` | 01/01 | kL (tái tạo `1ade929` của Khoa) | `Sprint-03` | K0H2-19 vào `Sprint-03` (#33) — 4 file, +394/−5 |
| `adcc973` | 01/01 | kL (tái tạo `db70343` của Khoa) | `Sprint-03` | K0H2-20 vào `Sprint-03` (#35) — 1 file, +188 |
| `12b348a` | 01/01 | hungphan (Hùng) | `K0H2-23` → `Sprint-03` | K0H2-23 [CI] Tự động seed fixture `appointment/*` trên DB test sạch (#29) — 4 file, +99/−25 (kèm #30 `b58eb26`, #31 `3caf5f4`) |
| `8af9232` | 01/01 | qhuydev06 (Huy) | `Sprint-03` | K0H2-21 [CLIENT] Dọn 17 cảnh báo `@next/next/no-img-element` (8 file) (#41) — 10 file, +93/−38 |
| `f25e277` | 01/01 | qhuydev06 (Huy) | `Sprint-03` | K0H2-14 [STAFF-FILE] Membership/permission nhân viên & tệp ảnh riêng tư (#40) — 11 file, +4.119 |
| `7d63bb9` | 01/01 | qhuydev06 (Huy) | `Sprint-03` | K0H2-22 [SEC] `authLimiter` chỉ đếm lần đăng nhập THẤT BẠI (#38) — 4 file, +84/−13 |
| `45d56f7` | 01/01 | **thanhtruc040405 (Trúc)** | `K0H2-24` | K0H2-24 docs (#42) — 58 file, +5.316/−413 (đồng bộ `Sprint-03` vào nhánh cá nhân, **không vào `Sprint-03`**) |
| `ae4a995` | 01/01 (16:13) | **thanhtruc040405 (Trúc)** | `KOH2-24` (**PR #44** → `8cbaa29`) | `K0H2-24 docs(excel): regenerate 23-sheet example-test-cases.xlsx` — sinh lại Excel (24 sheet = `INDEX` + 23) |
| `2e70bfe` | 01/01 (16:16) | **thanhtruc040405 (Trúc)** | `KOH2-24` (**PR #44** → `8cbaa29`) | `K0H2-24 docs(test): finalize Sprint-03 DataTest, regenerate Excel and add Week 3 §5.6-§5.7` — 6 file, +168/−52 (báo cáo §5.6/§5.7, 2 README, `actualResult`/`notes` cho 6 case) |

## 5. Kiểm thử

### 5.1. Mục đích và tiêu chí kiểm thử của tuần 3

**Mục đích** (vì sao tuần này phải test những phần đó):

| # | Mục đích | Gắn hạng mục |
|---|---|---|
| M1 | Xác nhận **chính sách mã lỗi validate = 422** đã áp dụng thật: 47 case đổi kỳ vọng 400→422 phải `Passed`, 6 case `Failed` của Sprint-02 hết `Failed` | K0H2-16 |
| M2 | **Hồi quy bắt buộc**: chạy lại toàn bộ test Sprint-02 (80 file / 913 test + 302 case) để chắc chắn việc đổi mã lỗi không làm hỏng module cũ | K0H2-25 → K0H2-26, §5.6 |
| M3 | Kiểm chứng hành vi mới của sprint: nhánh chặn tự đặt lịch, membership/permission nhân viên, tệp ảnh riêng tư | K0H2-19, K0H2-14 |
| M4 | **Fixture `appointment/*` tự động** để harness DataTest chạy được trên **DB sạch** (CI): 0 test bị skip | K0H2-23 |
| M5 | Không hồi quy chất lượng client (baseline `<img>` = 0) và không khoá nhầm người dùng đúng khi siết `authLimiter` | K0H2-21, K0H2-22 |
| M6 | Đặc tả ↔ Excel ↔ README khớp nhau sau khi thêm 39 case mới | K0H2-26 |

**Tiêu chí (điều kiện vào – ra)**

| Loại | Tiêu chí | Kết quả |
|---|---|---|
| Vào (entry) | `server/.env` có `DB_URL`; đã `db:seed`; `npm --prefix server run db:test:init` dựng DB test riêng + `db:appt:fixtures` (K0H2-23); bật `DATATEST_HARNESS=1` | ✅ |
| Ra – test tự động | `npm --prefix server test`: **0 failed, 0 skipped**, chỉ chấp nhận các `expected fail` đã ghi nhận | ✅ 907 pass / 6 `expected fail` / 0 failed / 0 skipped |
| Ra – đặc tả | **302/302 case có `executionStatus`**, `0 Not Run`; case không `Passed` phải có kết luận (sửa code / Backlog) | ✅ 300 `Passed`, 1 `Blocked`, 1 `Failed` → BL-15/BL-16 |
| Ra – harness | `npm --prefix server run test:datatest:strict` xanh trên DB sạch | ✅ 4 file / 38 test pass |
| Ra – Excel | `npm run excel:generate` sinh lại **24 sheet** (INDEX + 23) khớp `_DataTest` | ✅ |
| Ra – chất lượng | typecheck 0 lỗi; client lint **0 error / 0 warning**; `audit:client-img --strict` đạt baseline **0**; client test 14/14; script 32/32 | ✅ |
| Ra – hồi quy | Không phát sinh test Sprint-02 hỏng mới | ✅ (§5.6) |

### 5.2. Mức độ kiểm thử áp dụng trong tuần

Định nghĩa 5 mức L1–L5: [`docs/TESTING.md`](../TESTING.md) §4.

| Mức | Chạy trong tuần 3 | Số lượng | Kết quả |
|---|---|---|---|
| **L1 – Unit** (mock Prisma, không cần DB) | server + client + script | 66 file / 786 test + 1 file / 14 test + 4 file / 32 test | ✅ 780 pass + 6 `expected fail`; 14/14; 32/32 |
| **L2 – Integration** (supertest + PostgreSQL thật) | `tests/integration/*.ts`, `tests/services/auth.session.db.test.ts` trên DB test riêng | 14 file / 127 test | ✅ 127/127 (168 giây) |
| **L3 – Data-driven theo đặc tả** | harness `DATATEST_HARNESS=1` + 2 script HTTP + chạy tay | **23 file JSON / 302 case** | 300 `Passed`, 1 `Blocked`, 1 `Failed`, 0 `Not Run` |
| **L4 – E2E API** (CodeceptJS) | **vẫn không chạy** (cần server dev + DB seed + Playwright); còn 2 file smoke `tests/e2e/api/*` | 2 file | ⏳ chưa chạy — giữ ở Backlog |
| **L5 – Tĩnh & chất lượng** | `typecheck`, client `lint`, `audit:client-img --strict`, `next build` trong CI | — | ✅ 0 lỗi / **0 error – 0 warning** / baseline **0** |

### 5.3. Mức độ độc lập khi thiết kế test

Thang đo: [`docs/TESTING.md`](../TESTING.md) §5 (Cao – black-box / Bán độc lập – grey-box / Chưa độc lập – white-box).

| Nhóm test / case | Người thiết kế | Quan hệ với code | Mức độc lập |
|---|---|---|---|
| 7 case `SELF-*` (K0H2-19) | **Khoa** — viết từ mô tả Jira + SRS, không sửa `appointment.service.ts` | Code nhánh chặn tự đặt lịch có từ Sprint-02 | **Cao (black-box)** |
| 32 case `staff-membership.json` (20) + `protected-attachments.json` (12) (K0H2-14) | **Huy** — viết đặc tả **trước**, code sau (cùng sprint) | Người viết cả đặc tả và code | **Bán độc lập (grey-box)** |
| 47 case đổi kỳ vọng 400→422 (K0H2-16) | **Tùng** — sửa theo quyết định chính sách 422 của nhóm, không phải theo code hiện có | Cùng người sửa `validate.middleware.ts` | **Bán độc lập** — rủi ro *"test chạy theo code"*; giảm nhờ 20 assert sửa độc lập trong 4 file test + leader rà lại toàn bộ 47 case khi chốt (`K0H2-26`) |
| Tài liệu đối chiếu Postman (K0H2-20) | **Khoa** — đối chiếu Postman ↔ danh sách route thực tế | Đối chiếu chéo 2 nguồn độc lập | **Cao** |
| Test unit/integration trong `server/tests` (786 + 127 test) | Dev phụ trách module (Tùng, Khoa, Huy, Khánh) | Cùng người sửa code và viết test | **Bán độc lập (grey-box)** |
| 6 test `it.fails` (`admin.kyc.test.ts` 4, `user.kyc.test.ts` 2) | Sprint-01 | Chỉ khẳng định hành vi sai hiện có để tài liệu hoá bug | **Chưa độc lập** — vẫn tồn (đã ghi ở tuần 2) |
| Chạy lại do người khác thực hiện | **Khánh** chạy lại toàn bộ 913 test + 38 test harness + 302 case | Người chạy ≠ người viết đặc tả | Nâng mức độc lập của kết quả |

### 5.4. Môi trường kiểm thử

Chi tiết đầy đủ (kèm cột CI): [`docs/TESTING.md`](../TESTING.md) §6.

| Thành phần | Tuần 3 dùng gì |
|---|---|
| Máy chạy | Windows 11 Home (PowerShell 5.1), Node **v24.14.0**, npm 11.21.1 |
| Database | **DB test riêng** (Supabase project `cfmitdwalbqolhjjtxle`, session pooler IPv4) qua `server/.env.test` — sinh bằng `npm run db:test:env`; DB dev (`hgckzmvllhddmgjqqmvm`) **không** bị test ghi vào (script dừng nếu `DB_URL` trùng DB dev) |
| Dữ liệu nền | `npm --prefix server run db:test:init` = `prisma db push` + `seed.ts` + `db:appt:fixtures` (**idempotent**, tự dựng phòng `803` + 2 tin `RENT_OUT`) |
| Biến môi trường | `loadTestEnv()` tự nạp `server/.env.test`; harness: `DATATEST_HARNESS=1`, `DATATEST_STRICT=1`, `DATATEST_REPORT_DIR` |
| Công cụ | Vitest 5.0.5, supertest 7.3.1, Prisma 6.19.3, ExcelJS 4.4, Next 16.4.6 + React 19.3.0 |
| CI đối chiếu | GitHub Actions `ubuntu-latest`, Node 22, service container `postgres:16` (DB `rental_test`) → `db:test:init` → build + typecheck + test; **có** `DATATEST_HARNESS=1` → **0 test bị skip** (đã xử lý từ `K0H2-15` 26/12/2026) |

### 5.5. Tài liệu quá trình test (nhật ký thực hiện trong tuần)

| Ngày | Người | Hoạt động | Sản phẩm / kết quả |
|---|---|---|---|
| 26/12 | Khánh | Hoàn tất 15A của `K0H2-15`: harness DataTest + DB test riêng + `DATATEST_HARNESS=1` trong CI | `793529f` (#23) — **0 test skip** |
| 28/12 | Khánh | `K0H2-17` mốc xuất phát: tag `v1.1.0-sprint02` + nhánh `Sprint-03` | `63a942b` (#28) |
| 29/12 | Tùng | `K0H2-16`: sửa `validate.middleware.ts` + `resource.validation.ts` → 422; cập nhật 47 case (12 file JSON) + 4 file test; sinh lại Excel | `2fc0776`, PR #32 (25 file, +339/−332) |
| 30/12 | Khoa | `K0H2-19`: viết 7 case `SELF-*` + 3 test service + script HTTP; chạy thử trên DB test | `1ade929`, PR #33 (4 file, +394/−5) |
| 30/12 | Trúc | Mở nhánh `K0H2-24`, tạo file `docs/Week_3_Report.md` (rỗng) + PR #34 regression | `bc6b3f4`; PR #34 **bị đóng** (*"không thay đổi code"*) |
| 30/12 | Trúc | **Chạy regression `K0H2-25`** trên mốc `63a942b` (trước `K0H2-16`), DB test riêng `server/.env.test`, `DATATEST_HARNESS=1`, `DATATEST_STRICT=1` | Server 70 file / 770 test: **763 `Passed`**, 1 `Failed` do pooler Supabase (`app.integration.test.ts`) → chạy lại **2/2** = 764, **0 `Failed`, 0 `Skipped`**, 6 `expected fail` (534,07 s); harness 38/38; client 14/14; script 32/32; `_DataTest` 20 file/263: 257 `Passed`, 6 `Failed` → §5.6.1 |
| 30/12 | Hùng | Sửa `init-test-db.js` (xử lý lỗi `spawnSync`) + `seed-appointment-fixtures.js` | PR #30 `b58eb26`, PR #31 `3caf5f4` (merge vào `K0H2-23`) |
| 31/12 | Khoa | `K0H2-20`: đối chiếu 203 request Postman ↔ route → **0 endpoint thiếu** | `db70343`, PR #35 (+188 dòng) |
| 01/01 (08:33–08:35) | Khánh | Review + merge #32 → `d95203e`, #33 → `8ab6e9a`, #35 → `adcc973`, #29 → `12b348a` vào `Sprint-03` | `Sprint-03` có 5 commit |
| 01/01 (13:18–13:42) | Huy | Merge #41 (`8af9232`), #40 (`f25e277`), #38 (`7d63bb9`) vào `Sprint-03` | `Sprint-03` = `7d63bb9` |
| 01/01 | Trúc | **Chốt lại sau `K0H2-16`**: harness strict + gọi HTTP thật 6 case từng `Failed` trên DB dev (`server/.env`, `landlord.test@rental.local`), đối chiếu 20 file gốc và toàn bộ 23 file, sinh lại Excel | **6/6 case trả HTTP 422** đúng field; 20 file **263/263 `Passed`** (`expected 400`: 81→31, `expected 422`: 5→56); 23 file / 302 case: 300 `Passed`, 1 `Failed`, 1 `Blocked`, 0 `Not Run`; Excel 24 sheet **0 lệch** → §5.6.2 |
| 01/01 (16:00) | Trúc | PR #42 merge `fix/koh2-24-docs` → nhánh `K0H2-24` (`45d56f7`); PR #43 (`K0H2-24` → `Sprint-03`) bị đóng | — |
| 01/01 (16:13–16:42) | Trúc | Đẩy 2 commit `ae4a995`, `2e70bfe` và **mở PR #44** (`KOH2-24` → `Sprint-03`): báo cáo §5.6–§5.7, cập nhật `actualResult`/`notes` cho 6 case, 2 README, Excel | PR #44 mở, 6 file, +168/−52, `mergeable: clean` |
| 01/01 (16:54) | Khánh | **Merge PR #44** (`KOH2-24` → `Sprint-03`), squash `8cbaa29`; nhánh `K0H2-26` merge lại `Sprint-03` để báo cáo v1.2 không xung đột | `Sprint-03` = `8cbaa29` — **9 hạng mục / 9 PR đã merge**, không còn PR mở |
| 01/01 | Khánh | **Regression Sprint-02** + chạy lại toàn bộ (§5.6, §5.7); chốt 302 case; sinh lại Excel 24 sheet; cập nhật README/TESTING; viết báo cáo | 907 pass / 6 `expected fail` / 0 failed / 0 skipped; 300 `Passed`, 1 `Blocked`, 1 `Failed` |

### 5.6. Chạy lại test Sprint-02 (regression bắt buộc đầu sprint)

Luật: sprint sau **phải** chạy lại test của sprint trước và báo kết quả vào báo cáo sprint này ([`Report/README.md`](./README.md) §Quy ước + §Luật hồi quy). Sprint-03 có **2 lần chạy độc lập**:

- **Lần 1 — `K0H2-25` (Nguyễn Thị Thanh Trúc):** chạy lại bộ test **Sprint-02** (70 file / 770 test) ngày **30/12/2026** trên mốc `63a942b`, **trước khi `K0H2-16` merge** → §5.6.1; sau đó **01/01/2027** chốt lại 6 case `K0H2-16` bằng HTTP thật trên DB dev + toàn bộ 302 case → §5.6.2.
- **Lần 2 — `K0H2-26` (Lê Nam Khánh, leader):** chạy lại **toàn bộ** sau khi `Sprint-03` gộp đủ 8 PR code (80 file / 913 test); PR #44 sau đó chỉ đổi tài liệu nên số liệu không đổi → §5.6.3.

#### 5.6.1. Lần 1 — Trúc (`K0H2-25`): regression ngày **30/12/2026** trên mốc `63a942b` (trước `K0H2-16`)

Chạy trên **DB test riêng** (`server/.env.test`, Supabase `cfmitdwalbqolhjjtxle`, session pooler `aws-0-eu-west-1.pooler.supabase.com:5432`) với `DATATEST_HARNESS=1`, `DATATEST_STRICT=1`, `DATATEST_REPORT_DIR`:

| Bộ kiểm thử | Lệnh | File | Tổng | Passed | Failed | Skipped | Expected fail | Ghi chú |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| Server (unit + integration + 4 suite harness) | `npm --prefix server test` | 70 | 770 | **763** → **764** (retry) | 1\* → **0** | **0** | 6 | 534,07 giây. \*1 ca **lỗi mạng tạm thời** của pooler Supabase tại `tests/integration/app.integration.test.ts` (`POST /api/v1/auth/login` trả 500 sau 8,5 s) — chạy lại ngay file đó: **2/2 passed (16,23 s)** → **0 lỗi code**. 6 `expected fail` là nợ Sprint-01 (`admin.kyc.test.ts` ×4, `user.kyc.test.ts` ×2) |
| — trong đó: harness DataTest | *(chạy kèm ở trên)* | 4 | 38 | 38 | 0 | 0 | 0 | `public-access-guard` 3/3, `public-post-search` 24/24, `user-favorites` 5/5, `user-profile` 6/6 |
| Client (L1 unit) | `npm --prefix client test` | 1 | 14 | 14 | 0 | 0 | 0 | `tests/unit/utils.test.ts`, 1,08 giây |
| Script (L1) | `npm run test:scripts` | 4 | 32 | 32 | 0 | 0 | 0 | 4,25 giây — `audit-client-img` 10, `export-postman-json` 6, `generate-testcase-excel` 7, `normalize-lcov` 9 (mốc ≥ 23/23) |
| Đặc tả `_DataTest` (**trước** `K0H2-16`) | đối chiếu 20 file JSON | 20 | 263 | 257 | **6** | 0 | 0 | 0 `Not Run`; 6 `Failed` = `METER-BVA-001..003`, `INV-EP-001`, `INV-EP-002`, `OCC-EP-011` (chờ `K0H2-16`) |

**Kết luận 30/12:** bộ Sprint-02 **0 test hỏng mới**, **0 skip** (tuần 2 bị skip 38 test) → đạt tiêu chí `K0H2-25`.

#### 5.6.2. Chốt lại sau `K0H2-16` — Trúc, **01/01/2027** trên `7d63bb9`

| Kiểm chứng | Khối lượng | Kết quả |
| --- | --- | --- |
| Harness DataTest strict (`test:datatest:strict`, DB test riêng) | 4 file / 38 test | ✅ 38/38 passed, 0 failed, 0 skipped (90,67 giây) |
| **6 case từng `Failed`** — gọi HTTP thật qua Express + `server/.env` (DB dev, tài khoản seed `landlord.test@rental.local`) | 2 file JSON / 6 case (7 request) | ✅ **6/6 trả HTTP 422** đúng field: `METER-BVA-001` (`month=0` & `month=13`), `METER-BVA-002` (`electricityStart`), `METER-BVA-003` (`electricityEnd`), `INV-EP-001` / `INV-EP-002` (`otherFee`), `OCC-EP-011` (`reason`) |
| 20 file gốc Sprint-02 | 263 case | ✅ **263/263 `Passed`, 0 `Failed`, 0 `Not Run`** — `expected 400`: **81 → 31**; `expected 422`: **5 → 56** |
| Toàn bộ `_DataTest` trên `Sprint-03` | 23 file / 302 case | **300 `Passed`, 1 `Failed` (`FILE-ATT-012`), 1 `Blocked` (`FILE-ATT-001`), 0 `Not Run`** — 103 case expected 2xx–3xx, 199 case expected 4xx–5xx |
| Excel `example-test-cases.xlsx` sinh lại | 23 sheet + `INDEX` (24) | ✅ 302 case, **0 lệch** với JSON |
| Client · script · tĩnh | 14 · 32 test | ✅ 14/14 (1,90 s) · 32/32 (3,72 s); typecheck 0 lỗi; lint 0 error / 0 warning; `audit:client-img --strict` 0 `<img>` |

> Bằng chứng lần 1: nằm trong **PR #44** (nhánh `KOH2-24` → `Sprint-03`, **đã merge `8cbaa29` ngày 01/01/2027**): thêm `docs/Report/Week_3_Report.md` §5.6–§5.7 (+90 dòng), cập nhật `actualResult`/`notes` cho 6 case, sinh lại Excel + 2 README. Trước đó bảng số liệu được Trúc đăng ở bình luận PR (#34 đã đóng vì chỉ có file rỗng).

#### 5.6.3. Lần 2 — Khánh (`K0H2-26`), sau khi gộp đủ các PR vào `Sprint-03` (trước #44 — #44 chỉ đổi tài liệu): 80 file / 913 test

| Nội dung chạy lại | Khối lượng | Kết quả |
|---|---|---|
| `npm --prefix server test` với `DATATEST_HARNESS=1` (unit + integration + harness) | 80 file / 913 test | ✅ **907 pass, 6 `expected fail`, 0 failed, 0 skipped** (332,5 giây) |
| 4 suite harness DataTest (`test:datatest:strict`) | 4 file / 38 test | ✅ 38/38 — **không skip** nhờ DB test riêng + `db:appt:fixtures` (`K0H2-23`) |
| 70 file test của Sprint-02 (nay nằm trong 80 file) | 70 file / 770 test | ✅ không case nào hỏng thêm; 6 `expected fail` giữ nguyên |
| 47 case đổi kỳ vọng 400→422 + 20 assert đổi trong 4 file test | 47 case | ✅ 47/47 `Passed` |
| Client + Script | 14 + 32 test | ✅ 14/14 và 32/32 |
| 302 case `_DataTest` (23 file JSON) | 302 case | 300 `Passed`, 1 `Blocked`, 1 `Failed`; **0 `Not Run`** |
| 12 case mới của `K0H2-14` (`FILE-ATT-*`) | 12 case | ⚠️ 10 `Passed`, **1 `Blocked`** (`FILE-ATT-001`), **1 `Failed`** (`FILE-ATT-012`) → BL-15, BL-16 — đều là case **mới** của sprint này, không phải case cũ |

#### 5.6.4. Đối chiếu Sprint-02 → Sprint-03 (sau khi gộp)

| Chỉ số | Sprint-02 | Sprint-03 | Δ |
|---|---:|---:|---|
| File test server | 70 | 80 | **+10** (8 unit + 2 integration) |
| Test server | 770 | 913 | **+143** |
| Passed | 764 | 907 | +143 |
| `expected fail` | 6 | 6 | 0 |
| Failed / Skipped | 0 / 0 | 0 / 0 | 0 |
| Test client / script | 14 / 23 | 14 / 32 | 0 / +9 |
| Case `_DataTest` | 263 | 302 | **+39** |
| — `Passed` / `Failed` / `Blocked` | 257 / 6 / 0 | 300 / 1 / 1 | +43 / −5 / +1 |

10 file test mới của sprint: 8 file L1 (`protected-attachments.controllers`, `authenticate-staff`, `appointment.self-booking`, `chatAttachment.service`, `contractTerminationAttachment.service`, `reportAttachment.service`, `staff.service`, `staff.validation`) + 2 file L2 (`staff-membership.integration`, `login-rate-limit.integration`).

**Kết luận hồi quy:** **0 test cũ nào hỏng mới** sau khi gộp Sprint-03. Hai nhóm thay đổi có chủ đích: 47 case + 20 assert đổi 400→422 (`K0H2-16`) và 2 case **mới** `FILE-ATT-001`/`FILE-ATT-012` lộ bug mới (đưa về Backlog BL-15/BL-16).

### 5.7. Kết quả kiểm thử tổng hợp

| Mức | Nhóm | Đã test gì | File | Số test / case | Kết quả |
|---|---|---|---:|---:|---|
| L1 | Server – không cần DB | Validation (nay kỳ vọng **422**), controller, service mock: AUTH/RBAC, SEARCH, APPT, CONTRACT, INVOICE/METER/OCCUPANCY, KYC, **STAFF/FILE (mới)** | 66 | 786 | ✅ 780 pass, 6 `expected fail` (`admin.kyc.test.ts` 4, `user.kyc.test.ts` 2) |
| L2 | Server – cần DB (`tests/integration/*`, `auth.session.db.test.ts`) | Auth, RBAC, app, property-room-post, matching, notification, session, **staff-membership**, **protected-attachments**, **login-rate-limit (mới)** | 14 | 127 | ✅ 127/127 trên **DB test riêng**, 168 giây |
| L3 | Server – harness DataTest (`DATATEST_HARNESS=1`) | 4 suite `tests/integration/*-datatest` gọi qua `data-test-runner` | 4 | 38 | ✅ 38/38 (`--strict`), 39 giây |
| L1 | Client | Hàm tiện ích (format, validate form) | 1 | 14 | ✅ 14/14 pass |
| L1 | Script | `generate-testcase-excel`, `export-postman-json`, `audit-client-img` + script test mới | 4 | 32 | ✅ 32/32 pass |
| L1+L2+L3 | **Tổng server** | `npm --prefix server test` (có `DATATEST_HARNESS=1`) | **80** | **913** | ✅ **907 pass, 6 expected fail, 0 failed, 0 skipped** (332,5 giây) |
| L3 | Bộ đặc tả `_DataTest` | 23 file JSON, 302 case; Excel tổng hợp **24 sheet** (INDEX + 23); 270 case có `notes` | 23 | 302 | **300 `Passed`, 1 `Blocked` (`FILE-ATT-001`), 1 `Failed` (`FILE-ATT-012`), 0 `Not Run`** |
| L5 | Build / lint local | `typecheck`; `client lint`; `audit:client-img --strict` | — | — | ✅ typecheck 0 lỗi; lint **0 error / 0 warning** (tuần 2: 17 warning); audit **0 `<img>` / 0 file** |

Ghi chú: 913 test = 786 test không cần DB + 127 test cần DB; nhờ `db:test:init` (K0H2-23) và `DATATEST_HARNESS=1`, tuần này **không còn test nào bị skip** (tuần 2: 38 skip).

## 6. Bug & phát hiện

### 6.1. Đã đóng trong sprint (7 Backlog của tuần 2)

| Backlog | Nội dung | Hạng mục xử lý | Người | Bằng chứng |
|---|---|---|---|---|
| BL-8 | Mã lỗi validate 400 vs 422 (+ 6 case `Failed`) | K0H2-16 | Tùng | `d95203e`; 47 case + 20 assert đổi sang 422; 6 case `Failed` → `Passed` |
| BL-9 | Bật `DATATEST_HARNESS=1` trong CI | K0H2-15 (15A) | Khánh | `793529f` (26/12) + `12b348a` (fixture, Hùng) → 38/38 test harness pass, **0 skip** |
| BL-10 | Bù request Postman cho endpoint Sprint-02 | K0H2-20 | **Khoa** | `adcc973` — 203 request ↔ route, **0 endpoint thiếu** |
| BL-11 | 17 cảnh báo `@next/next/no-img-element` | K0H2-21 | Huy | `8af9232` — lint 0 error / **0 warning**, baseline `0` |
| BL-12 | Test service nhánh chặn tự đặt lịch | K0H2-19 | **Khoa** | `8ab6e9a` — 3 test + 7 case `SELF-*` |
| BL-13 | `authLimiter` chỉ đếm đăng nhập thất bại | K0H2-22 | Huy | `7d63bb9` — `loginLimiter` + 2 test tích hợp + ghi chú `docs/TESTING.md` |
| BL-14 | Fixture `appointment/*` tự động trong CI | K0H2-23 | Hùng | `12b348a` — `db:test:init` chạy được trên **DB sạch** |

### 6.2. Còn lại — chưa sửa code (đưa về Backlog)

| Mã | Phát hiện | Ưu tiên | Kết luận / hướng xử lý |
|---|---|---|---|
| **BL-15** | `FILE-ATT-012` (**`Failed`**): token ảnh **lọt vào access log** khi gọi đường dẫn **viết hoa** `/API/V1/maintenance-images/...` — `server/src/app.ts:52-58` dùng `req.originalUrl.startsWith('/api/v1/...')` nên phân biệt hoa/thường | **P1** | Sửa `skip` bằng so khớp **không phân biệt hoa/thường** (`req.originalUrl.toLowerCase().startsWith(...)`); ghi `actualResult`: trên local đã thử và log sạch, **chưa merge** → chạy lại case sau khi merge |
| **BL-16** | `FILE-ATT-001` (**`Blocked`**): không dựng được tiền điều kiện — *"không tìm thấy API/socket tạo tin nhắn kèm tệp trong source hiện tại"* | P2 | Cần bổ sung API tạo chat attachment rồi chạy lại; giữ case ở trạng thái `Blocked` (không tính `Passed`) |
| **BL-17** | 6 test `it.fails` KYC (`admin.kyc.test.ts` 4, `user.kyc.test.ts` 2) — tồn từ Sprint-01 | P2 | Vẫn `expected fail`, chưa có trong phạm vi sprint nào |
| **BL-18** | L4 E2E API (2 file CodeceptJS smoke `tests/e2e/api/*`) | P3 | Vẫn chưa chạy (cần server dev + Playwright); **3 sprint liên tiếp** chưa chạy L4 |
| **BL-19** | Bằng chứng regression `K0H2-25` của Trúc nằm ở **bình luận PR** và **PR #44** (`docs/Report/Week_3_Report.md` §5.6–§5.7) — **chưa có file log thô** (stdout mocha) trong repo; PR #34 chỉ có 1 file rỗng nên bị đóng | P2 | Đã chép số liệu vào **§5.6.1–§5.6.2** (PR #44 đã merge `8cbaa29`); còn thiếu log → chốt quy ước cho Sprint 04: task regression phải để lại **file kết quả trong repo** (log rút gọn + commit), không chỉ bình luận PR |
| **BL-20** | Nhãn Jira lệch với [`Sprint_3_Plan.md`](Sprint_3_Plan.md) §3 (18↔20, 20↔21, 21↔22, 22↔23, 24↔25); khi merge phải **tái tạo commit** nên author gốc của Tùng/Khoa bị ghi thành `kL` | P2 | Dùng **squash-merge của GitHub** (giữ author gốc) hoặc `git cherry-pick` (giữ author) thay vì commit lại; đối chiếu `git rev-parse <ref>:<file>` để ghi công đúng |

### 6.3. Phát hiện về quy trình làm việc

| # | Phát hiện | Ảnh hưởng | Cách xử lý đã áp dụng trong báo cáo này |
|---|---|---|---|
| R1 | 5 PR bị **đóng không merge** (#34, #36, #37, #39, #43) vì trùng nội dung với PR khác; **#44 mở lại cùng nội dung** (đã merge `8cbaa29` lúc 01/01/2027 16:54 UTC) | Rối lịch sử review, dễ tưởng thành viên không có đóng góp | Ghi rõ ở §1 ghi chú mã task + §4 + §7.2; chỉ tính nội dung **vào `Sprint-03`**; thứ tự merge: **#44 (xong) → báo cáo v1.2 (`K0H2-26`) → tag `v1.2.0-sprint03`** |
| R2 | Commit trên `Sprint-03` mang author `kL` dù nội dung là của **Tùng** (`2fc0776`) và **Khoa** (`1ade929`, `db70343`) | Nếu chỉ xem `git log` của nhánh sprint thì **mất công 2 thành viên** | Lập bảng **truy vết tác giả** ở §1: so `git diff` và blob hash giữa commit gốc (nhánh riêng) và commit trên `Sprint-03` |
| R3 | Thành viên mở PR nhưng nội dung không vào nhánh sprint (Trúc: #34, #42, #43; commit `bc6b3f4` chỉ tạo file rỗng sai thư mục `docs/Week_3_Report.md`) — chốt lại bằng **PR #44** (6 file, +168/−52, **đã merge `8cbaa29`**); công việc thật đã có bằng chứng thực thi (regression `K0H2-25` + 6 case HTTP 422 trên DB dev) | Nếu chỉ xem `git log` của `Sprint-03` thì **mất công** của Trúc và dễ ghi sai 0%/50% | Bảng kết quả của Trúc được đưa vào **§5.6.1–§5.6.2** và ghi công **100%**; trước khi #44 merge, luật cứng cho 50% (TB 91,7%) — nay 2 cách tính đều 100% (§1); **#44 đã merge** nên nội dung nay nằm trong `Sprint-03` |
| R4 | 2 case `FILE-ATT-001`/`FILE-ATT-012` không `Passed` nhưng vẫn `0 Not Run` → dễ đọc nhầm là "xong hết" | Che bug P1 rò token | Báo cáo tách rõ `Passed` / `Blocked` / `Failed` ở §5.6, §5.7 và đưa lên Backlog P1 (BL-15) |

## 7. Review & team approve cho merge

### 7.1. PR đã merge (9 PR vào `Sprint-03` + 1 PR vào nhánh cá nhân)

| PR | Nhánh → base | Hạng mục | Tác giả | Commit (squash) | Review / kiểm tra | Kết quả |
|---|---|---|---|---|---|---|
| #28 | `K0H2-17` → `Sprint-03` | K0H2-17 | Khánh | `63a942b` | 1 file (+22/−5) — tag + tạo nhánh | ✅ Merged 28/12 |
| #32 | `K0H2-16` → `Sprint-03` | K0H2-16 | Khánh *(tái tạo `2fc0776` của Tùng)* | `d95203e` | SonarQube **Quality Gate passed** (0 new issues) | ✅ Merged 01/01 08:33 |
| #33 | `K0H2-19` → `Sprint-03` | K0H2-19 | Khánh *(tái tạo `1ade929` của Khoa)* | `8ab6e9a` | SonarQube **passed** | ✅ Merged 01/01 08:34 |
| #35 | `K0H2-20` → `Sprint-03` | K0H2-20 | Khánh *(tái tạo `db70343` của Khoa)* | `adcc973` | chỉ +188 dòng tài liệu `_Postman` | ✅ Merged 01/01 08:35 |
| #29 | `K0H2-23` → `Sprint-03` | K0H2-23 | Hùng | `12b348a` | 3 commit; Copilot review **3 comment**; SonarQube **passed** | ✅ Merged 01/01 08:35 |
| #41 | `K0H2-21` → `Sprint-03` | K0H2-21 | Huy | `8af9232` | SonarQube **passed** | ✅ Merged 01/01 13:18 |
| #40 | `K0H2-14` → `Sprint-03` | K0H2-14 | Huy | `f25e277` | SonarQube **passed**; 11 file +4.119 | ✅ Merged 01/01 13:20 |
| #38 | `K0H2-22` → `Sprint-03` | K0H2-22 | Huy | `7d63bb9` | SonarQube **passed** | ✅ Merged 01/01 13:42 |
| #42 | `fix/koh2-24-docs` → `K0H2-24` | K0H2-24 | Trúc (mở) — Khánh merge | `45d56f7` | SonarQube **passed**; 58 file +5.316/−413 | ✅ Merged vào **nhánh cá nhân** (không vào `Sprint-03`) |
| #44 | `KOH2-24` → `Sprint-03` | K0H2-24 | Trúc | `8cbaa29` (squash 2 commit) | 6 file +168/−52; 7 checks passed; không có Sonar report riêng | ✅ **Merged** 01/01/2027 16:54 UTC |

### 7.2. PR đã đóng không merge (5 PR)

| PR | Hạng mục | Mở bởi | Lý do đóng / xử lý |
|---|---|---|---|
| #34 | K0H2-25 regression | Trúc | Khánh: *"Nhánh Regression Test, Test lại các test case, không thay đổi code ⇒ Close PR"*. PR chỉ có **1 file rỗng** `docs/Week_3_Report.md` (+0/−0) — số liệu regression đăng ở bình luận, nay nằm trong **PR #44** |
| #36 | K0H2-14 | Khánh *(tái tạo)* | Trùng nội dung Huy — thay bằng bản squash **#40** |
| #37 | K0H2-21 | Khánh *(tái tạo)* | Trùng nội dung Huy — thay bằng **#41** |
| #39 | K0H2-14 | Huy (`K0H2-14-fix`) | Thay bằng **#40** sau khi sửa lỗi typecheck |
| #43 | K0H2-24 | Khánh (mở hộ nhánh Trúc) | Đóng 01/01 16:29 + **xoá nhánh `K0H2-24`**; Trúc tạo lại nhánh `KOH2-24` và mở **#44** lúc 16:42 → **#44 merge `8cbaa29`** lúc 16:54 |

- Ngoài ra **#30** (`b58eb26`) và **#31** (`3caf5f4`) của Hùng được merge vào **nhánh hạng mục `K0H2-23`** (không phải `Sprint-03`) — 2 PR sửa `init-test-db.js` + `TESTING.md`, sau đó vào `Sprint-03` theo **#29**.
- Cả 9 PR vào `Sprint-03` đều do leader `HAWKISME-KWI` **squash-merge** — mỗi commit trên `Sprint-03` ứng với đúng **1 hạng mục Jira**, không có commit merge.
- **SonarQube Cloud:** 6/9 PR vào `Sprint-03` có **Quality Gate passed** (#29, #32, #33, #38, #40, #41) + #42; #28, #35 (chỉ đổi 1 file) và #44 (chỉ đổi tài liệu) không có báo cáo Sonar riêng.
- **Copilot code review (tự động):** 3 comment trên #29 (luồng seed fixture) và comment trên #43 (nhắc đúng 2 phát hiện: `FILE-ATT-012` rò token khi URL viết hoa → §6.2 **BL-15**, và `SELF-002` phải đổi 400 → 422 theo `K0H2-16`) — cả hai đã được xử lý/ghi nhận trong báo cáo.
- Máy local **không có `gh` CLI** ⇒ trạng thái merge/review đối chiếu qua **API GitHub đọc công khai** (`merged_by`, `mergeable`, danh sách review) + giao diện PR khi họp.
- **Đã xong:** #44 merge (`8cbaa29`) ⇒ `Sprint-03` có đủ **9 hạng mục**, không còn PR mở. **Còn lại:** chốt báo cáo v1.2 (PR `K0H2-26` → `Sprint-03`) → merge `Sprint-03` → `main` → tag `v1.2.0-sprint03`.

## 8. CI/CD

### 8.1. Thay đổi trong sprint

| Thành phần | Thay đổi | Hạng mục | Bằng chứng |
|---|---|---|---|
| `server/scripts/init-test-db.js` | Sửa **xử lý lỗi `spawnSync`** (kiểm `status !== 0` thay vì chỉ chạy) + guard `NODE_ENV`; cờ `--push-only` / `--seed-only` | K0H2-23 (#30, #31) | PR #30 `b58eb26` (+5/−1), PR #31 `3caf5f4` (+13/−4) |
| `server/scripts/seed-appointment-fixtures.js` | **Mới** — seed fixture cho đặc tả `appointment/*` trên DB sạch: tin `RENT_OUT` `PENDING` (`f0000000-…-0017`, APPT-017) + tin đã duyệt nhưng `expiredAt` quá khứ (`…-0018`, APPT-018) gắn phòng `803`; tự tạo property `Phòng trọ D5` + phòng `803` nếu chưa có; dùng ID cố định + `upsert`/`findFirst` nên **chạy lại nhiều lần không sinh bản ghi trùng**; lấy DB từ `DATABASE_URL_TEST`/`.env.test`, **chặn `NODE_ENV=production`** | K0H2-23 (#29) | `server/scripts/seed-appointment-fixtures.js` |
| `server/package.json` | Thêm script **`db:appt:fixtures`** → `node scripts/seed-appointment-fixtures.js`; giữ `db:test:init`, `db:test:seed`, `test:datatest`, `test:datatest:strict` | K0H2-23 | `server/package.json` |
| `.github/workflows/backend-ci.yml` | Bật **`DATATEST_HARNESS: '1'`** + **`DATATEST_STRICT: '1'`** + `DATATEST_REPORT_DIR`; service Postgres **`POSTGRES_DB: rental_test`**; thêm 2 bước **`npm run db:test:init`** và **`npm run db:appt:fixtures`** trước `build`/`typecheck`/`test`; **upload artifact `datatest-report`** (`actions/upload-artifact@v4`, path `server/tests/output/datatest`); `concurrency.group: datatest-db` để không giẫm DB với `sonarqube.yml` | K0H2-23 | `.github/workflows/backend-ci.yml` |

### 8.2. Kết quả các lần chạy (GitHub Actions)

| Lần chạy | Nhánh / sự kiện | Kết quả |
|---|---|---|
| `Backend CI/CD` #52 | `fix/koh2-24-docs` (PR #42) | ✅ **success** — bao gồm `db:test:init`, `db:appt:fixtures`, test + artifact `datatest-report` |
| `Backend CI/CD` #53 | `K0H2-24` | ⚪ **cancelled** (bị thay bằng lần chạy sau, không phải lỗi code) |
| `E2E` / `SonarQube` / `Frontend CI/CD` #28–#31 | các PR Sprint-03 | ✅ success |

### 8.3. Kiểm chứng lại local (01/01/2027, sau khi gộp đủ các PR vào `Sprint-03`)

| Lệnh trong CI | Kết quả local |
|---|---|
| `npm --prefix server run typecheck` | ✅ 0 lỗi |
| `npm --prefix server test` (`DATATEST_HARNESS=1`, DB test riêng) | ✅ **80 file / 913 test** — 907 pass, 6 `expected fail`, 0 failed, 0 skipped (332,5 s) |
| — trong đó harness DataTest | ✅ 4 file / **38/38** passed |
| `npm --prefix client test` | ✅ 14/14 |
| `npm run test:scripts` | ✅ **32/32** (4 file: `audit-client-img` 10, `export-postman-json` 6, `generate-testcase-excel` 7, `normalize-lcov` 9) |
| `npm --prefix client run lint` | ✅ 0 error / 0 warning |
| `npm run audit:client-img -- --strict` | ✅ 0 `<img>` (0 file), chênh lệch baseline 0 |
| `npm run excel:generate` | ✅ 23 file JSON / **302 case** (103 kỳ vọng 2xx–3xx, 199 kỳ vọng 4xx–5xx) / 24 sheet |

> Ghi chú: `npm run test:scripts` báo **32 test** (không phải 33) — grep thô `it(`/`test(` trong 4 file script ra 33 dòng vì có 1 dòng khai báo/helper trùng mẫu; số thật do `node --test` in ra là **32/32**, khớp cả 2 lần chạy độc lập (Trúc 30/12 và Khánh 01/01).

## 9. Họp tổng kết cuối Sprint 03

### 9.1. Đối chiếu yêu cầu (Expected vs Actual)

| Yêu cầu | Kết quả trong báo cáo |
|---|---|
| Hoàn thành 11 hạng mục của [`Sprint_3_Plan.md`](Sprint_3_Plan.md) §3 | ✅ **10/11 Done** + **1** đang chốt: `K0H2-26` (báo cáo v1.2) **95%** — §1.1. **Thêm 1 hạng mục ngoài kế hoạch**: `K0H2-14` [STAFF-FILE] của Huy (PR #40, 32 case + 9 file test) |
| Ai phân công, ai làm gì, commit nào, tỷ lệ hoàn thành từng người | §1 (**6/6 thành viên 100%**), §1.1 (task → người → commit), §1.2 (tuần 1 → 3, TB tích luỹ **94,4%**), §4 (9 commit + 2 commit nhánh cá nhân), §10 (chi tiết từng người) |
| Regression bắt buộc Sprint-02 đầu sprint (`K0H2-25`) | ✅ §5.6.1 (Trúc, 30/12 trên `63a942b` — 70 file / 770 test, 0 failed, 0 skipped, 6 `expected fail`) · §5.6.2 (chốt 6 case HTTP 422 trên DB dev) · §5.6.3 (Khánh chạy lại trên `Sprint-03` — 80 file / 913 test) · §5.6.4 (đối chiếu) — **0 test Sprint-02 hỏng mới** |
| Chốt có merge vào nhánh sprint / main không | ✅ **9 PR đã merge** vào `Sprint-03` (PR cuối là **#44 → `8cbaa29`**), **không còn PR nào đang mở**; ⏳ còn `Sprint-03` → `main` |
| Bộ `_DataTest` + Excel chốt lại | ✅ 23 file / **302 case** (300 `Passed`, 1 `Failed` `FILE-ATT-012`, 1 `Blocked` `FILE-ATT-001`, 0 `Not Run`); Excel **24 sheet**, 0 lệch — §5.7 |
| Chạy CI/CD build version mới | ⏳ sau khi push `main` + tag `v1.2.0-sprint03` (workflow đã hỗ trợ `type=semver`; `backend-ci.yml` nay bật DataTest harness trên `POSTGRES_DB=rental_test`) |
| Đẩy task tồn đọng về Backlog | ✅ §9.3 (`BL-15`…`BL-20`) |
| Kết thúc Sprint 03 trên Jira | ⏳ Leader thao tác sau họp |

### 9.2. Quyết định merge & version build

- **Đã merge:** **#44** (`K0H2-24`, Trúc) → `Sprint-03` lúc **01/01/2027 16:54 UTC**, squash `8cbaa29` (6 file, +168/−52, 7 checks passed).
  `Sprint-03` hiện có **9 commit ứng với đúng 9 hạng mục**, không có commit merge.
- **Còn lại (theo thứ tự):** PR báo cáo `K0H2-26` (`K0H2-26` → `Sprint-03`, nhánh đã merge lại `Sprint-03` sau #44 nên **không xung đột**)
  → merge `Sprint-03` → `main` → tag `v1.2.0-sprint03`.
- **Version:** tag annotated `v1.2.0-sprint03` trên `main` → CI publish image `ghcr.io/<repo>/backend|frontend`
  với tag `1.2.0`, `<sha>`, `latest` (nhờ `type=semver` bổ sung từ Sprint-02).
- **Điều kiện:** job `test` xanh — local đã xanh toàn bộ phần chạy được (§8.3):
  80 file / 913 test (907 pass, 6 `expected fail`), harness 38/38, client 14/14, script 32/32, lint 0 error.
- **Trước khi tag:** mở task Jira cho **BL-15** (`FILE-ATT-012`, **P1**) — bug không chặn tag (chỉ ảnh hưởng log)
  nhưng phải vào Sprint 04; `K0H2-26` chuyển Done sau khi PR báo cáo merge.

### 9.3. Task tồn đọng → Backlog (`BL-15` … `BL-20`)

| Mã | Task tồn đọng | Ưu tiên | Ghi chú |
|---|---|---|---|
| **BL-15** | `FILE-ATT-012` **`Failed`** — token ảnh lọt vào access log khi URL **viết hoa** (`/API/V1/maintenance-images/...`), do `server/src/app.ts:52-58` so khớp hoa/thường | **P1** | Sửa `req.originalUrl.toLowerCase().startsWith(...)`; test lại case + chạy `protected-attachments` |
| BL-16 | `FILE-ATT-001` **`Blocked`** — chưa có API/socket tạo tin nhắn kèm tệp để dựng tiền điều kiện | P2 | Giữ nguyên `Blocked` (không tính `Passed`); mở khi có API chat attachment |
| BL-17 | 6 test `it.fails` KYC (`admin.kyc.test.ts` 4 · `user.kyc.test.ts` 2) — nợ từ Sprint-01 | P2 | Vẫn `expected fail`; chưa sprint nào nhận |
| BL-18 | L4 E2E API (2 file CodeceptJS smoke trong `tests/e2e/api/*`) chưa chạy — **3 sprint liên tiếp** | P3 | Cần server dev + Playwright |
| BL-19 | Regression `K0H2-25` chỉ có bằng chứng ở **bình luận PR** + `Week_3_Report.md` §5.6, **không có file log thô** trong repo | P2 | Quy ước Sprint 04: task regression phải commit **file kết quả** (log rút gọn) |
| BL-20 | Nhãn Jira lệch `Sprint_3_Plan.md` (18↔20, 20↔21, 21↔22, 22↔23, 23↔24, 24↔25) + commit tái tạo làm author gốc của Tùng/Khoa thành `kL` | P2 | Dùng squash-merge/dùng `cherry-pick`; ghi cả 2 mã ở §1.1 |

### 9.4. Checklist chốt Done

- [x] Báo cáo v1.2 hoàn tất trước buổi học; xref §5.6.1–§5.6.4 khớp nhãn
- [x] 6/6 thành viên **100%**, có commit map; hai cách tính công của Trúc **đều 100%** sau khi #44 merge (§1)
- [x] **9 PR đã merge** vào `Sprint-03` (`8cbaa29`), không còn PR mở; nhánh `K0H2-26` đã đồng bộ `Sprint-03`
- [x] Regression Sprint-02 chạy 3 lần (Trúc 30/12 · Trúc chốt 01/01 · Khánh 01/01) — **0 test cũ hỏng mới**
- [x] `_DataTest` 302 case có trạng thái thực thi (300 `Passed`, 1 `Failed`, 1 `Blocked`, 0 `Not Run`) + Excel 24 sheet 0 lệch
- [x] Kiểm chứng CI local (typecheck, test server/client, script, lint, audit `<img>`, `excel:generate`)
- [x] Đẩy `BL-15`…`BL-20` về Backlog (§9.3)
- [ ] Merge PR báo cáo `K0H2-26` → `Sprint-03`
- [ ] Merge `Sprint-03` → `main` + tag `v1.2.0-sprint03` để CI publish image version mới
- [ ] Đóng Sprint 03 trên Jira; mở task cho **BL-15 (P1)** ở Sprint 04

## 10. Chi tiết công việc từng người trong tuần 3

### 10.1. Lê Nam Khánh (`HAWKISME-KWI`) — Leader — K0H2-17 + K0H2-26 — 100%

- **Commit:** `63a942b` (#28 — `K0H2-17`, 1 file, +22/−5: tạo tag `v1.1.0-sprint02` + nhánh `Sprint-03`); **squash-merge 9 PR**
  (#32 `d95203e`, #33 `8ab6e9a`, #35 `adcc973`, #29 `12b348a`, #41 `8af9232`, #40 `f25e277`, #38 `7d63bb9`, **#44 `8cbaa29`**);
  nhánh `K0H2-26` chứa commit báo cáo + nhánh merge `Sprint-03`.
- **Việc đã làm:** giữ nhánh `Sprint-03` sạch (1 commit / 1 hạng mục, không commit merge); review + merge 9 PR;
  **tái tạo commit** `d95203e`, `8ab6e9a`, `adcc973` với blob hash **trùng tuyệt đối** bản gốc của Tùng/Khoa (§1 — truy vết tác giả);
  chạy regression Sprint-02 sau khi gộp (80 file / 913 test — §5.6.3); chốt lại trạng thái **302 case** + sinh lại Excel **24 sheet**;
  cập nhật `README.md`, `docs/README.md`, `docs/Report/README.md`, `docs/TESTING.md`, `docs/_DataTest/README.md`, `docs/_Excel/README.md`;
  viết báo cáo v1.2 và **merge lại `Sprint-03` sau #44** (xử lý 4 xung đột: giữ bản báo cáo đầy đủ, lấy `_DataTest/README.md` +
  Excel của Trúc rồi sửa 2 dòng `Actor` cho khớp JSON).
- **Case/test:** 216 case (chốt kết quả) · **0 test mới** (chỉ merge + sửa script/tài liệu).
- **Đóng góp tuần 3: 100%.**

### 10.2. Lê Đăng Khoa (`dkhoa11`) — Member — K0H2-19 + K0H2-20 — 100%

- **Commit:** `1ade929` (`K0H2-19`, 4 file, +394/−5) → `8ab6e9a`; `db70343` (`K0H2-20`, 1 file, +188) → `adcc973`.
- **File:** `docs/_DataTest/appointment/appointment-self-booking.json` (**7 case** `SELF-001…004` + `SELF-UT-001…003`),
  `server/tests/services/appointment.self-booking.test.ts` (3 test nhánh `landlordId === tenantId`, `appointment.service.ts:113-115`),
  script HTTP kiểm chứng, `docs/_Postman/K0H2-20_Backend-Postman-Route-Reconciliation.md` (188 dòng).
- **Việc đã làm:** đặc tả + test nhánh **chặn chủ trọ tự đặt lịch phòng của mình** (403/400/404/401);
  đối chiếu **203 request Postman ↔ route** của backend — **0 endpoint thiếu** ⇒ đóng `BL-10`.
- **Case/test:** 7 case / **3 test** + 2 script HTTP.
- **Phát hiện:** case `SELF-002` (thiếu `roomId`/`postId`) đổi kỳ vọng **400 → 422** theo `K0H2-16` (Copilot nhắc lại ở PR #43).
- **Đóng góp tuần 3: 100%** (trở lại sau tuần 2 đã làm `K0H2-11`).

### 10.3. Nguyễn Thị Thanh Trúc (`thanhtruc040405`) — Member — K0H2-25 + K0H2-24 — 100%

- **Commit:** `bc6b3f4` (30/12 — tạo `docs/Week_3_Report.md` **rỗng, sai thư mục**, PR #34 bị đóng);
  `45d56f7` (PR #42 — merge `Sprint-03` vào nhánh cá nhân `K0H2-24`, 58 file +5.316/−413, **không vào `Sprint-03`**);
  `ae4a995` + `2e70bfe` (**PR #44** → squash `8cbaa29`, 6 file +168/−52).
- **Việc đã làm — 2 phần, ghi theo 2 mục kiểm thử:**
  - **`K0H2-25` regression bắt buộc (30/12/2026, mốc `63a942b`, trước `K0H2-16`)** → **§5.6.1**: server **70 file / 770 test**
    (lần đầu 763 `Passed`, 1 `Failed` do **lỗi mạng pooler Supabase** ở `app.integration.test.ts` → chạy lại **2/2** ⇒ hiệu dụng
    **764 pass, 0 failed, 0 skipped, 6 `expected fail`**); harness **38/38**; client **14/14**; script **32/32**;
    `_DataTest` 20 file / 263 case = **257 `Passed`, 6 `Failed`** (nợ `BL-8`).
  - **`K0H2-24` chốt sau `K0H2-16` (01/01/2027, trên `7d63bb9`)** → **§5.6.2**: gọi HTTP thật **6/6 case từng `Failed`** trên **DB dev**
    đều trả **422** đúng field; 20 file gốc **263/263 `Passed`** (`expected 400`: 81→31, `expected 422`: 5→56);
    toàn bộ **23 file / 302 case** (300 `Passed`, 1 `Failed` `FILE-ATT-012`, 1 `Blocked` `FILE-ATT-001`);
    sinh lại Excel **24 sheet – 0 lệch**; cập nhật `actualResult`/`notes` cho 6 case + 2 README.
- **Case/test:** 6 case (cập nhật kết quả) · **0 test mới** (chạy lại 770 test cũ).
- **Ghi chú tính công (nhóm chốt lại):** bản nháp trước khi #44 merge, áp *luật cứng* “nội dung phải nằm trong `Sprint-03`”
  cho Trúc **50%** ⇒ TB nhóm **91,7%**; **sau khi #44 merge `8cbaa29`** nội dung đã nằm trong `Sprint-03` nên **cả hai cách tính đều 100%**
  (TB nhóm **100%**) — báo cáo dùng **100%**, chi tiết ở §1.
- **Đóng góp tuần 3: 100%.**

### 10.4. Phan Quốc Hùng (`hungpji`) — Member — K0H2-23 (+ #30, #31) — 100%

- **Commit:** `12b348a` (#29 — `K0H2-23`, 4 file, +99/−25) + `b58eb26` (#30, +5/−1) + `3caf5f4` (#31, +13/−4);
  #30/#31 merge vào **nhánh hạng mục `K0H2-23`**, sau đó vào `Sprint-03` theo #29.
- **File:** `server/scripts/seed-appointment-fixtures.js` (**mới**), `server/scripts/init-test-db.js` (xử lý lỗi `spawnSync` + guard
  `NODE_ENV`), `server/package.json` (`db:appt:fixtures`), `.github/workflows/backend-ci.yml` (bước seed fixture + `POSTGRES_DB=rental_test`),
  `docs/TESTING.md` (cách chạy trên DB sạch).
- **Việc đã làm:** fixture cho `appointment/*` **idempotent** — 2 tin `RENT_OUT` cố định (`f0000000-…-0017` `PENDING` cho `APPT-017`,
  `…-0018` đã duyệt nhưng `expiredAt` quá khứ cho `APPT-018`), tự tạo property `Phòng trọ D5` + phòng `803` nếu DB sạch,
  lấy DB từ `DATABASE_URL_TEST`/`.env.test`, **chặn `NODE_ENV=production`** ⇒ harness chạy được trên **DB test trống** (đóng `BL-14`).
- **Case/test:** 0 case / **0 test mới** (sửa script + CI) — nhưng là điều kiện để **38 test harness** chạy được trong CI.
- **Đóng góp tuần 3: 100%.**

### 10.5. Lê Văn Tùng (`Tung DEV` · `tunght2005`) — Member — K0H2-16 — 100%

- **Commit:** `2fc0776` (29/12 — 25 file, +339/−332) → `d95203e` (squash #32, cùng nội dung).
- **File chính:** `server/src/middlewares/validate.middleware.ts`, `server/src/validations/resource.validation.ts`
  (trả **422** thay 400); **12 file JSON** trong `docs/_DataTest` đổi kỳ vọng 400 → 422 (**47 case**) + 4 file chỉ sửa mô tả;
  4 file test (20 assert đổi 400→422 + **9 test mới**); sinh lại Excel 24 sheet + 2 README (`_DataTest`, `_Excel`).
- **Việc đã làm:** thống nhất mã lỗi validate của toàn bộ API về **422** theo Jira (`K0H2-16`), đóng **6 case `Failed`** nợ từ Sprint-02
  (`METER-BVA-001..003`, `INV-EP-001`, `INV-EP-002`, `OCC-EP-011`) ⇒ đóng `BL-8`.
- **Case/test:** 47 case / **9 test** mới (+20 assert sửa).
- **Đóng góp tuần 3: 100%** — hạng mục **P0** của sprint.

### 10.6. Nguyễn Quang Huy (`qhuydev06`) — Member — K0H2-21 · K0H2-22 · K0H2-14 — 100%

- **Commit:** `8af9232` (#41 — `K0H2-21`, 10 file, +93/−38); `7d63bb9` (#38 — `K0H2-22`, 4 file, +84/−13);
  `f25e277` (#40 — **`K0H2-14` ngoài kế hoạch**, 11 file, +4.119).
- **Việc đã làm:**
  - `K0H2-21`: chuyển **17 `<img>` → `next/image`** (8 file) + `remotePatterns` trong `next.config`, baseline `client-img-baseline.json`
    về **0** ⇒ `audit:client-img --strict` = 0.
  - `K0H2-22`: tách `loginLimiter` (`skipSuccessfulRequests: true`) — `authLimiter` chỉ đếm lần đăng nhập **thất bại** + 2 test tích hợp
    + ghi chú vận hành ở `docs/TESTING.md` ⇒ đóng `BL-13`.
  - `K0H2-14` [STAFF-FILE]: **membership nhân viên** (`StaffMembership`, permission `PROPERTIES_ROOMS`, `MAINTENANCE`, `INVOICES`,
    thu hồi token cũ sau khi revoke) + **tệp ảnh riêng tư** (HMAC token, chống truy cập chéo) — 9 file test / **136 test**, **32 case**
    `_DataTest` (`user/staff-membership.json` 20 case + `public/protected-attachments.json` 12 case).
- **Case/test:** 32 case / **138 test** (136 + 2).
- **Phát hiện:** **`FILE-012`** — token lọt access log khi đường dẫn viết hoa ⇒ **`BL-15` (P1)**; `FILE-ATT-001` `Blocked` ⇒ **`BL-16`**.
- **Đóng góp tuần 3: 100%** — **từ 0% (tuần 2) → 100%** (tuần 3): 3 PR merged, 138 test.

## 11. Kế hoạch Sprint 04 (tuần 4: 02/01/2027 → 08/01/2027)

**Mở đầu bằng regression Sprint-03 (bắt buộc, ngày đầu sprint):** chạy lại **toàn bộ** bộ test hiện có
(**80 file / 913 test** + harness **38/38** + client **14/14** + script **32/32**) trên `main` **sau khi** `Sprint-03` được merge
và tag `v1.2.0-sprint03`, ghi rõ `pass / fail / skip / expected fail`, và **commit file log rút gọn vào repo**
(theo đúng quy ước đề xuất ở `BL-19`) — không chỉ dán vào bình luận PR như `K0H2-25`.

> **Kế hoạch đầy đủ (phạm vi, bằng chứng, tiêu chí Done, kiểm thử 7 phần, rủi ro): [`Sprint_4_Plan.md`](./Sprint_4_Plan.md).**
> Dải mã **`K0H2-27` … `K0H2-40`** — 14 task liền số, nhận tiếp ngay sau `K0H2-26`; **mỗi người có ≥ 1 task TEST + ≥ 1 task FIX**
> (kể cả leader).

**Cách chia việc kiểm thử (chốt 02/01/2027 — theo backend thật, không theo bộ JSON):** cả 6 người mỗi
người phụ trách **trọn một luồng chính** của backend — **29 route file / 174 endpoint / 117 FR**, mỗi
người tự dựng dữ liệu nền → tự chạy → tự ghi log (chi tiết
[`Sprint_4_Plan.md`](./Sprint_4_Plan.md) §8.1):

| Luồng | Chủ luồng | Namespace backend | Endpoint |
| --- | --- | --- | ---: |
| **F1** Xác thực–Hồ sơ–KYC | Lê Nam Khánh | `/auth` · `/users` · `/notifications` · `/staff` · `/admin` (kyc · users · blacklist · audit-logs) | 36 |
| **F2** Đăng tin–kiểm duyệt–tìm kiếm | Lê Văn Tùng | `/properties` · `/rooms` · `/posts` · `/favorites` · `/admin` (posts · content-filter · amenities · room-types · lifestyle-questions) | 36 |
| **F3** Yêu cầu thuê phòng | Nguyễn Thị Thanh Trúc | `/matching` · `/roommate-invitations` · `/appointments` · `/rental-requests` · `/chats` · `/chat-attachments` | 24 |
| **F4** Hợp đồng & cư trú | Lê Đăng Khoa | `/contracts` · `/contract-termination-attachments` · `/occupancy-declarations` | 20 |
| **F5** Điện nước & hoá đơn | Phan Quốc Hùng | `/meter-readings` · `/invoices` · `/statistics` | 8 |
| **F6** Bảo trì–báo cáo–khiếu nại | Nguyễn Quang Huy | `/maintenance` · `/maintenance-tasks` · `/maintenance-images` · `/staff-marketplace` · `/reviews` · `/reports` · `/report-attachments` · `/support` | 50 |
| | **6 người** | **29 route file** | **174** |

Nguồn: [`../_DataTest/MAIN_FLOWS.md`](../_DataTest/MAIN_FLOWS.md) (bản đồ route file + cổng chặn) ·
6 file luồng [`../_DataTest/flows/`](../_DataTest/flows) · chỉ mục [`../_DataTest/E2E_FLOWS.md`](../_DataTest/E2E_FLOWS.md) ·
khung log [`_logs/README.md`](./_logs/README.md). Bộ JSON `_DataTest` (23 file / 302 case) **giữ nguyên** và
**không** dùng để chia luồng; nhánh `admin.route.ts` (24 endpoint) chia theo module: 9 → F1, 15 → F2.

| Mã | Loại | Nội dung | Ưu tiên | Người | Ước lượng | Phụ thuộc / nguồn |
| --- | --- | --- | --- | --- | ---: | --- |
| `K0H2-27` | [INFRA] | Mốc xuất phát + release Sprint-03: merge `Sprint-03` → `main` + tag `v1.2.0-sprint03` + tách nhánh `Sprint-04` | **P0** | Khánh | 1 h | chặn **mọi** PR; §9.2 |
| `K0H2-28` | [TEST] | **Regression Sprint-03** đầu sprint + **commit file log** vào `docs/Report/_logs/` | **P0** | Trúc | 3 h | ngày 1; `BL-19` |
| `K0H2-29` | [FIX] | `FILE-ATT-012` — `server/src/app.ts` skip access log **không phân biệt hoa/thường** + test URL viết hoa | **P1** | Khánh | 2 h | `BL-15`; chặn `K0H2-30` |
| `K0H2-30` | [TEST] | Chạy lại 12 case `protected-attachments`, `FILE-ATT-012` → `Passed` (301/302) | **P1** | Huy | 2 h | sau `K0H2-29` |
| `K0H2-31` | [FIX] | 6 `it.fails` KYC (`admin.kyc.test.ts` 4 · `user.kyc.test.ts` 2) — sửa code hoặc chốt bug có mã lỗi | P2 | Tùng | 4 h | `BL-17` (nợ từ Sprint-01) |
| `K0H2-32` | [TEST] | 6 case `_DataTest` cho luồng KYC | P2 | Tùng | 3 h | sau `K0H2-31`; `BL-17` |
| `K0H2-33` | [FIX] | Hậu kiểm mã lỗi 422 sau `K0H2-16` (3 chỗ còn trả 400 trực tiếp) | P2 | Khoa | 3 h | dư nợ `K0H2-16` |
| `K0H2-34` | [TEST] | Rà 302 case `_DataTest` ↔ Excel 24 sheet + nhãn Jira ↔ plan | P2 | Khoa | 2 h | `BL-20` |
| `K0H2-35` | [FIX] | `FILE-ATT-001` `Blocked` — API/socket tạo tin nhắn kèm tệp | P2 | Huy | 4 h | `BL-16`; chặn `K0H2-36` |
| `K0H2-36` | [TEST] | Chạy `FILE-ATT-001` sau khi mở tiền điều kiện (`Blocked` → `Passed`) | P2 | Trúc | 2 h | sau `K0H2-35` |
| `K0H2-37` | [FIX] | `excel:generate --strict` — fail khi còn case `Not Run`/`Blocked` | P2 | Trúc | 1 h | `BL-19` |
| `K0H2-38` | [FIX] | Fixture `appointment/*` cho E2E trên DB sạch (`codeceptjs-e2e.yml` thiếu `db:appt:fixtures`) | P3 | Hùng | 2 h | chặn `K0H2-39` |
| `K0H2-39` | [TEST] | **L4 CodeceptJS E2E smoke** (2 file / 4 scenario) + log trong repo | P3 | Hùng | 4 h | `BL-18` — **3 sprint liền chưa chạy** |
| `K0H2-40` | [TEST] | Regression **lần 2** + `Week_4_Report.md` v1.3 + merge/tag `v1.3.0-sprint04` | **P1** | Khánh | 2 h | sau tất cả |

**Nguyên tắc rút từ Sprint-03 (§6.3):**

- **1 PR = 1 hạng mục**, không tái tạo commit (dùng **squash-merge** của GitHub) để **giữ author gốc** và không lệch blob (§1, R2).
- **Không mở 2 PR cùng nội dung** — 5 PR bị đóng ở Sprint-03 (#34, #36, #37, #39, #43) đều vì lý do này (R1).
- Mỗi PR phải kèm **case `_DataTest`** hoặc **test**; số liệu kiểm thử ghi **trong PR + file log trong repo** (BL-19).
- Nhãn Jira phải **khớp** `Sprint_4_Plan.md`; nếu lệch thì ghi **cả hai mã** như bảng §1.1 (BL-20).
- Case không chạy được thì để **`Blocked`/`Not Run`** và mở Backlog ngay, không đánh `Passed` (R4).

**Điều kiện chốt Sprint 04 (DoD dự kiến):** regression Sprint-03 **0 test hỏng mới** · `_DataTest` **0 `Not Run`, 0 `Blocked`**,
**1 bug P1 (`FILE-ATT-012`) đã `Passed`** · **6/6 luồng có file log trong `docs/Report/_logs/`** (phủ 174/174 endpoint) ·
Excel sinh lại khớp JSON 0 lệch · `typecheck` 0 lỗi, `client lint` 0/0,
`audit:client-img --strict` 0 `<img>` · CI xanh · merge `Sprint-04` → `main` + tag `v1.3.0-sprint04`.

**Phân bổ dự kiến:** 6 người · **35 h** (P0: 4 h · P1: 6 h · P2: 19 h · P3: 6 h) — Khánh **5 h** (`27` INFRA · **`29` FIX** ·
**`40` TEST**) · Trúc **6 h** (`28` TEST · `36` TEST · **`37` FIX**) · Huy **6 h** (`30` TEST · **`35` FIX**) · Tùng **7 h**
(**`31` FIX** · `32` TEST) · Khoa **5 h** (**`33` FIX** · `34` TEST) · Hùng **6 h** (**`38` FIX** · `39` TEST) —
**ai cũng có cả task TEST và task FIX** (chi tiết [`Sprint_4_Plan.md`](./Sprint_4_Plan.md) §3, §8).

## Từ khoá dễ hiểu

| Từ | Nghĩa |
|---|---|
| Squash-merge | Gộp nhiều commit của một PR thành **1 commit** trên nhánh đích, vẫn giữ **author gốc** của PR |
| `mergeable: clean` | GitHub báo PR **không xung đột**, merge được ngay |
| PR bị đóng (closed, không merge) | PR bị huỷ ⇒ nội dung **không vào** nhánh; Sprint-03 có 5 PR như vậy (#34, #36, #37, #39, #43) |
| Tái tạo commit | Tạo lại commit cùng nội dung ở nhánh khác ⇒ git author bị đổi thành người tạo lại; phải so **blob hash** mới truy vết được tác giả thật |
| Blob hash | Mã băm nội dung file trong git (`git rev-parse <commit>:<đường-dẫn-file>`); trùng ⇒ nội dung y hệt nhau |
| `expected fail` (`it.fails`) | Test được đánh dấu **đang lỗi theo thiết kế** để tài liệu hoá bug, không tính là test hỏng |
| `Blocked` / `Not Run` | `Blocked` = không chạy được vì thiếu tiền điều kiện; `Not Run` = chưa có kết quả — **không tính `Passed`** |
| Harness DataTest | `data-test-runner.ts` đọc JSON trong `docs/_DataTest`, dựng dữ liệu, bắn request qua supertest rồi so với `expected` |
| Fixture | Dữ liệu nền phải có trước khi chạy case (ở đây: 2 tin `RENT_OUT` của phòng `803`, do `seed-appointment-fixtures.js` tạo) |
| Pooler Supabase | Cổng kết nối dùng chung của Supabase (session pooler IPv4) — đôi khi rớt mạng tạm thời, chạy lại là pass |
| HMAC token | Chữ ký số ngắn hạn cho URL **ảnh riêng tư**; thiếu/sai/hết hạn → 403 |
| `skipSuccessfulRequests` | Tuỳ chọn của rate-limit: **không đếm** request thành công (đăng nhập đúng) → chỉ đếm lần thất bại |
| 400 vs **422** | 400 = request sai cú pháp chung; **422** = đúng cú pháp nhưng dữ liệu không hợp lệ theo nghiệp vụ (chuẩn Sprint-03) |
| `type=semver` | Cấu hình CI: tag `v1.2.0-sprint03` → image tag `1.2.0`, `<sha>`, `latest` |
| Artifact `datatest-report` | Báo cáo do harness sinh trong CI, được upload để tải về xem |
| `concurrency.group` | Cơ chế CI chỉ cho **một** job dùng chung DB test chạy tại cùng thời điểm |
| Baseline `<img>` | `scripts/client-img-baseline.json` — số thẻ `<img>` hiện tại, CI fail nếu tăng (nay **0**) |
| IDOR | Truy cập / sửa dữ liệu của người khác bằng cách đổi id |
| Regression (hồi quy) | Chạy lại toàn bộ test của sprint trước ngay đầu sprint mới để chắc chắn không làm hỏng phần đã chạy được |

## Tự kiểm tra lại

```powershell
cd d:\RENTALMANAGEMENT-KCPM
npm --prefix server run typecheck              # 0 lỗi
npm --prefix server test                       # 80 file / 913 test: 907 pass, 6 expected fail, 0 failed, 0 skipped
npm --prefix client test                       # 14/14
npm --prefix client run lint                   # 0 error / 0 warning
npm run test:scripts                           # 32/32
node scripts/audit-client-img.mjs --strict     # 0 <img>
npm run excel:generate                         # 23 file JSON / 302 case / 24 sheet (INDEX + 23)
git log --oneline fadb455..origin/Sprint-03    # 9 commit = 9 hạng mục, commit cuối 8cbaa29 (PR #44)
git diff --stat 7d63bb9 8cbaa29                # PR #44: 6 file, +168 / −52
```

Đếm nhanh trạng thái **302 case** theo JSON (phải ra `300 Passed · 1 Blocked · 1 Failed`):

```powershell
node -e "const fs=require('fs'),p=require('path');const root='docs/_DataTest';let n=0,s={};const walk=d=>fs.readdirSync(d,{withFileTypes:true}).forEach(e=>{const f=p.join(d,e.name);if(e.isDirectory()){if(e.name!=='_examples')walk(f)}else if(e.name.endsWith('.json')){JSON.parse(fs.readFileSync(f,'utf8')).forEach(c=>{n++;const k=c.executionStatus||'Not Run';s[k]=(s[k]||0)+1})}});walk(root);console.log(n,JSON.stringify(s))"
# 302 {"Passed":300,"Blocked":1,"Failed":1}
```

Kiểm tra nhánh báo cáo **không còn xung đột** với `Sprint-03` (sau khi merge `Sprint-03` vào `K0H2-26`):

```powershell
git fetch origin
git log --oneline -1 origin/Sprint-03            # 8cbaa29 (K0H2-24 · PR #44)
git merge --no-commit --no-ff origin/Sprint-03  # KHÔNG báo CONFLICT (hoặc "Already up to date")
git merge --abort                                # chỉ chạy khi có merge đang mở
```

## Liên kết

| Tài liệu | Nội dung |
|---|---|
| [`Week_2_Report.md`](Week_2_Report.md) | Báo cáo tuần 2 — Sprint-02 (v1.1), mốc so sánh số liệu tuần trước |
| [`Sprint_3_Plan.md`](Sprint_3_Plan.md) | Kế hoạch Sprint-03 (11 hạng mục, đường găng, phân bổ 37 h) |
| [`Sprint_4_Plan.md`](Sprint_4_Plan.md) | Kế hoạch Sprint-04 (14 task `K0H2-27`…`K0H2-40`, đường găng, phân bổ 35 h, mỗi người có TEST + FIX) |
| [`docs/TESTING.md`](../TESTING.md) | Quy trình kiểm thử: mức L1–L5, harness DataTest, cách chạy trên DB test |
| [`docs/_DataTest/README.md`](../_DataTest/README.md) | Bộ đặc tả 23 file / 302 case (Actor, số case, phạm vi) |
| [`docs/_Excel/README.md`](../_Excel/README.md) | Workbook `example-test-cases.xlsx` (24 sheet) và cách sinh lại |
| [`docs/_Postman/README.md`](../_Postman/README.md) | Postman collection 203 request / 26 folder |
| [`docs/Report/README.md`](./README.md) | Quy ước báo cáo tuần, phiên bản tài liệu theo tuần |
