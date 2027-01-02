# Kế hoạch Sprint 04 (tuần 4) — RENTALMANAGEMENT-KCPM

> **Trạng thái: PLAN — chỉ là kế hoạch.** Tài liệu lập ngày 01/01/2027 tại họp tổng kết Sprint-03
> ([`Week_3_Report.md`](./Week_3_Report.md) §9). Nguồn task: **Backlog `BL-15`…`BL-20`**
> (`Week_3_Report.md` §9.3) + **luật hồi quy** của [`README.md`](./README.md) + **hạng mục release còn
> lại của Sprint-03** (`Sprint-03` → `main` + tag `v1.2.0-sprint03`, `Week_3_Report.md` §9.2).
> **Chưa có dòng code nào của Sprint 04.** Mọi con số ở §2 là số thật của Sprint-03, tái lập bằng
> lệnh ở §12.

## 0. Thông tin sprint

| Hạng mục | Nội dung |
| --- | --- |
| Sprint | **Sprint 04** — tuần 4 |
| Thời gian | `02/01/2027` (thứ Bảy) → `08/01/2027` (thứ Sáu) |
| Mốc họp | Giữa sprint: thứ Ba `05/01/2027`; tổng kết: thứ Sáu `08/01/2027` |
| Nhánh làm việc | `Sprint-04`, tách từ `main` **sau** khi merge `Sprint-03` → `main` + tag `v1.2.0-sprint03` (`K0H2-27`, P0, ngày đầu) |
| Phiên bản mục tiêu | tài liệu **v1.3**; sản phẩm **`v1.3.0-sprint04`** |
| Người lập | Lê Nam Khánh (leader) — chốt cùng nhóm tại họp 01/01/2027 |
| Đầu ra bắt buộc | `Week_4_Report.md` **v1.3**: 6/6 thành viên, mục Kiểm thử **đủ 7 phần**, §5.6 regression Sprint-03, kèm **file log trong repo** — chốt ở `K0H2-40` |
| Dải mã task | **`K0H2-27` … `K0H2-40`** — 14 task liền số, nhận tiếp ngay sau `K0H2-26` của Sprint-03 |
| Tài liệu liên quan | [`Week_3_Report.md`](./Week_3_Report.md) §6.2, §9, §11 · [`README.md`](./README.md) · [`../TESTING.md`](../TESTING.md) §4–§6 · [`../_SRS/SRS-RENTALMANAGEMENT-KCPM.md`](../_SRS/SRS-RENTALMANAGEMENT-KCPM.md) §1.7 |

## 1. Mục tiêu Sprint 04 (đo được)

| Mã | Mục tiêu | Đo bằng |
| --- | --- | --- |
| M1 | **Đóng bug P1 còn lại** của Sprint-03 | `FILE-ATT-012` → `Passed` ⇒ `_DataTest` **301/302 `Passed`, 0 `Failed`** |
| M2 | **Hết case `Blocked`** | `FILE-ATT-001` chạy được ⇒ **0 `Blocked`, 0 `Not Run`** (302/302 có kết quả) |
| M3 | **Không hồi quy** | `0` test Sprint-03 hỏng mới (§5.6); 80 file / 913 test giữ **907 pass + 6 `expected fail`**, 0 failed, 0 skipped |
| M4 | Nợ `it.fails` KYC có **quyết định** | 6 `it.fails` → **0** (sửa được code) **hoặc** chuyển thành case `Failed` có mã lỗi + Backlog |
| M5 | **L4 E2E có bằng chứng chạy** (nợ 3 sprint) | `codeceptjs-e2e.yml` chạy xanh + log/artifact được ghi lại (`BL-18`) |
| M6 | **Quy ước log regression vào repo** | `docs/Report/_logs/` có file log Sprint-03 đầu tiên, commit trong repo (`BL-19`) |

## 2. Điểm xuất phát (baseline cuối Sprint-03)

| Hạng mục | Giá trị | Kiểm chứng |
| --- | --- | --- |
| `main` | `fadb455` *Update Sprint_3_Plan.md* (tag `release-branch`) — **chưa có** commit nào của Sprint-03 | `git log --oneline -1 main` |
| Nhánh `Sprint-03` | `8cbaa29` (= `origin/Sprint-03`, PR `#44` `K0H2-24`) — 9 commit, 60 file, **+5.478 / −442** (`fadb455..8cbaa29`) | `git log --oneline fadb455..origin/Sprint-03` |
| Tag | chỉ có **`v1.1.0-sprint02`**; **`v1.2.0-sprint03` chưa tạo** ⇒ `K0H2-27` | `git tag --list` |
| Nhánh `Sprint-04` | **chưa tồn tại** ⇒ `K0H2-27` | `git branch -a --list 'Sprint-04'` |
| Nhánh báo cáo | `K0H2-26` @ `7d02c0e` (v1.2 draft → v1.2 chốt) — chưa merge vào `Sprint-03` | `git log --oneline -1 K0H2-26` |
| Test server | **80 file / 913 test — 907 pass, 6 `expected fail`, 0 failed, 0 skipped** (332,5 s, bật `DATATEST_HARNESS=1`) | `npm --prefix server test` |
| Harness DataTest | **38/38** (`public-access-guard` 3, `public-post-search` 24, `user-favorites` 5, `user-profile` 6) | `npm --prefix server run test:datatest:strict` |
| Test client / script | **14/14** · **32/32** | `npm --prefix client test`, `npm run test:scripts` |
| `_DataTest` | **23 file / 302 case — 300 `Passed`, 1 `Failed` (`FILE-ATT-012`, P1), 1 `Blocked` (`FILE-ATT-001`), 0 `Not Run`** | đếm `executionStatus` (§12) |
| Excel | `example-test-cases.xlsx` **24 sheet** (`INDEX` + 23) — khớp JSON **0 lệch** | `npm run excel:generate` |
| Tĩnh & chất lượng | `typecheck` **0 lỗi**; `client lint` **0 error / 0 warning**; baseline `<img>` = **0** | `npm --prefix client run lint`, `node scripts/audit-client-img.mjs --strict` |
| Nợ Sprint-01 | **6 test `it.fails` KYC** (`admin.kyc.test.ts` ×4, `user.kyc.test.ts` ×2) — vẫn `expected fail` | `server/tests` |
| Nợ L4 E2E | `.github/workflows/codeceptjs-e2e.yml` đã thêm 26/12/2026 nhưng **chưa có bằng chứng chạy xanh** (3 sprint liền) | `BL-18` |
| `docs/_Postman` | **203 request / 26 folder** — 0 endpoint thiếu (đóng `BL-10` ở `K0H2-20`) | đếm `*.request.yaml` |
| Quy trình PR | **5 PR bị đóng vì trùng nội dung** (#34, #36, #37, #39, #43) + 3 commit phải tái tạo để giữ author | `Week_3_Report.md` §7.2, §6.3 → `BL-20` |

## 3. Bảng task Sprint 04 (14 task · 6 người · 35 h)

Dải mã **`K0H2-27` … `K0H2-40`** — Jira cấp key **tuần tự**, nhận tiếp ngay sau `K0H2-26` (chốt báo cáo
tuần 3) nên **không nhảy số**. Bảng xếp **đúng thứ tự mã**: ai cũng có **≥ 1 task TEST** và **≥ 1 task FIX**.

| Mã | Loại | Nội dung | Người phụ trách | Ưu tiên | Ước lượng | Nguồn |
| --- | --- | --- | --- | --- | ---: | --- |
| **K0H2-27** | [INFRA] | **Mốc xuất phát + release Sprint-03**: merge `Sprint-03` → `main` (`Release: Merge Sprint 03 into main (#NN)`), tag **`v1.2.0-sprint03`**, tách nhánh `Sprint-04` từ `main`, xác nhận CI publish image semver | Lê Nam Khánh | **P0** | 1 h | `Week_3_Report.md` §9.2 |
| **K0H2-28** | [TEST] | **Regression bắt buộc Sprint-03 đầu Sprint-04**: chạy lại 80 file / 913 test + harness 38 + client 14 + script 32 + 302 case; **commit file log** vào `docs/Report/_logs/` | Nguyễn Thị Thanh Trúc | **P0** | 3 h | Luật hồi quy · BL-19 |
| **K0H2-29** | [FIX] | **`FILE-ATT-012` (P1)**: `server/src/app.ts` bỏ qua access log **không phân biệt hoa/thường** cho URL tệp riêng tư + unit test cho URL viết hoa | Lê Nam Khánh | **P1** | 2 h | BL-15 |
| **K0H2-30** | [TEST] | Chạy lại **12 case** `public/protected-attachments.json` sau fix → `FILE-ATT-012` = `Passed` (**301/302**) | Nguyễn Quang Huy | **P1** | 2 h | BL-15 |
| **K0H2-31** | [FIX] | **6 `it.fails` KYC**: xác nhận bug rồi **sửa code** (hoặc chốt thành case `Failed` có mã lỗi + Backlog) — `admin.kyc.test.ts` ×4, `user.kyc.test.ts` ×2 | Lê Văn Tùng | P2 | 4 h | BL-17 |
| **K0H2-32** | [TEST] | **6 case `_DataTest` cho luồng KYC** (bù đặc tả còn thiếu) + đối chiếu với test sau khi `K0H2-31` sửa | Lê Văn Tùng | P2 | 3 h | BL-17 |
| **K0H2-33** | [FIX] | **Hậu kiểm 422** sau `K0H2-16`: rà route còn trả **400/500** khi thiếu/sai body → sửa nốt + test | Lê Đăng Khoa | P2 | 3 h | dư nợ `K0H2-16` |
| **K0H2-34** | [TEST] | Rà **302 case `_DataTest` ↔ Excel 24 sheet** + đối chiếu **nhãn Jira ↔ plan** (`BL-20`), yêu cầu **0 lệch** | Lê Đăng Khoa | P2 | 2 h | BL-20 |
| **K0H2-35** | [FIX] | **`FILE-ATT-001` `Blocked`**: bổ sung API/socket **tạo tin nhắn kèm tệp** để case chạy được | Nguyễn Quang Huy | P2 | 4 h | BL-16 |
| **K0H2-36** | [TEST] | Chạy `FILE-ATT-001` sau `K0H2-35` (**`Blocked` → `Passed`**) + cập nhật Excel | Nguyễn Thị Thanh Trúc | P2 | 2 h | BL-16 |
| **K0H2-37** | [FIX] | `scripts/generate-testcase-excel.mjs`: thêm cờ **`--strict`** (fail khi còn case `Not Run`/`Blocked`) + test trong `scripts/generate-testcase-excel.test.mjs` | Nguyễn Thị Thanh Trúc | P2 | 1 h | BL-19 |
| **K0H2-38** | [FIX] | Fixture `appointment/*` cho E2E trên **DB sạch** (`codeceptjs-e2e.yml` thiếu bước `db:appt:fixtures`) | Phan Quốc Hùng | P3 | 2 h | dư nợ `BL-14` · `K0H2-23` |
| **K0H2-39** | [TEST] | **L4 CodeceptJS E2E smoke** (2 file / 4 scenario `tests/e2e/api/*`) — dựng server dev rồi `npm run test:e2e:smoke` + `test:e2e:auth`, commit log | Phan Quốc Hùng | P3 | 4 h | BL-18 |
| **K0H2-40** | [TEST] | **Chốt cuối sprint**: regression **lần 2** (913 test + 302 case + sinh lại Excel 24 sheet) + số liệu `Week_4_Report.md` §5.6/§5.7 + nhãn Jira/plan | Lê Nam Khánh | **P1** | 2 h | DoD §10 |
| | | **Tổng** | 6 người | | **35 h** | |

**Thứ tự bắt buộc (đường găng):** `K0H2-27` (merge + tag + tách nhánh, chặn **mọi** PR) →
`K0H2-28` (regression ngày 1, không phụ thuộc gì) → `K0H2-29` (P1, chặn `K0H2-30`) →
`K0H2-31` / `K0H2-33` / `K0H2-35` / `K0H2-37` / `K0H2-38` làm **song song** →
`K0H2-30`, `K0H2-32`, `K0H2-34`, `K0H2-36`, `K0H2-39` (chạy sau khi có fix/tính năng) →
`K0H2-40` (chốt báo cáo + merge `Sprint-04` → `main` + tag `v1.3.0-sprint04`).

**Nguyên tắc rút từ Sprint-03 (`Week_3_Report.md` §6.3) — áp cho cả sprint:**

- **1 PR = 1 hạng mục**, dùng **squash-merge** của GitHub để **giữ author gốc**; **không** tái tạo commit (R2).
- **Không mở 2 PR cùng nội dung** (Sprint-03 đóng 5 PR vì lý do này — R1).
- Số liệu kiểm thử ghi **trong PR *và* file log trong repo** (`BL-19`), không chỉ dán bình luận PR.
- Nhãn Jira phải **khớp** bảng §3; nếu lệch thì ghi **cả hai mã** (`BL-20`).
- Case không chạy được → để **`Blocked`/`Not Run`** + mở Backlog ngay, **không** đánh `Passed` (R4).

## 4. Làm rõ từng task (phạm vi, việc phải làm, tiêu chí Done)

### K0H2-27 — Mốc xuất phát + release Sprint-03 (P0, Khánh, ngày đầu sprint)

- **Vì sao:** `Sprint-03` đã chốt ở `8cbaa29` (`origin/Sprint-03`) nhưng **chưa vào `main`** (`main` @ `fadb455`) và **chưa có
  tag `v1.2.0-sprint03`** ⇒ nhóm chưa có mốc so sánh `v1.2`, cũng chưa có nhánh đích `Sprint-04` (§2).
- **Việc phải làm:** (1) PR `Sprint-03` → `main`, tiêu đề `Release: Merge Sprint 03 into main (#NN)` (đúng quy ước Sprint-02),
  merge; (2) `git tag -a v1.2.0-sprint03 <commit merge>` + `git push origin refs/tags/v1.2.0-sprint03`;
  (3) `git branch Sprint-04 main` + `git push -u origin Sprint-04` **sau** khi tag đã lên `origin`;
  (4) xác nhận CI xanh trên `main` và trên tag, image publish kèm tag semver (`type=semver,pattern={{version}}` đã bật ở
  cả `backend-ci.yml` và `frontend-ci.yml`; job `publish` chỉ chạy với `refs/heads/main` / `refs/tags/v*`).
- **Tiêu chí Done:** tag `v1.2.0-sprint03` **có trên `origin`**; nhánh `Sprint-04` **có trên `origin`**; `main` chứa đủ
  **9 commit** của Sprint-03 (`fadb455..8cbaa29`); CI xanh; **không** sửa code nghiệp vụ trong task này.

### K0H2-28 — Regression bắt buộc Sprint-03 đầu Sprint-04 (P0, Trúc, ngày đầu sprint)

- **Vì sao:** luật hồi quy — sprint mới phải chạy lại test sprint trước **trước khi** bắt đầu việc mới. Từ Sprint-03 có thêm
  yêu cầu `BL-19`: số liệu phải **nằm trong repo**, không chỉ dán vào bình luận PR.
- **Việc phải làm:** chạy 5 bộ trên `main` sau `K0H2-27` (hoặc trên `Sprint-04` ngay khi tách xong):
  `npm --prefix server test` (**80 file / 913 test**) · `npm --prefix server run test:datatest:strict` (**38**) ·
  `npm --prefix client test` (**14**) · `npm run test:scripts` (**32**) · đối chiếu **302 case** `_DataTest`;
  ghi bảng vào `Week_4_Report.md` **§5.6**; **commit file log rút gọn** `docs/Report/_logs/Sprint-03_regression_2027-01-02.md`
  (thư mục `docs/Report/_logs/` **đã có** khung 6 file log + `README.md` — chỉ việc điền số).
- **Tiêu chí Done:** ghi rõ số file/test + **pass / fail / skip / `expected fail`**; kết luận **`0` test Sprint-03 hỏng mới**;
  ca hỏng có nguyên nhân + mã `BL-*`; **file log đã commit** (link trong PR).
- **Lưu ý:** 6 `expected fail` KYC là **nợ cũ** (`BL-17`), không tính hỏng mới; nếu gặp lỗi mạng tạm thời của pooler
  Supabase thì chạy lại file đó và ghi rõ (tiền lệ 30/12/2026 — `Week_3_Report.md` §5.6.1).

### K0H2-29 — FIX `FILE-ATT-012`: token ảnh không lọt access log (P1, Khánh)

- **Bằng chứng (kiểm 01/01/2027):** `server/src/app.ts:52-57` — `morgan('dev', { skip: (req) =>
  req.originalUrl.startsWith('/api/v1/chat-attachments') || … })`; `startsWith` **phân biệt hoa/thường** nên
  `GET /API/V1/maintenance-images/...?token=…` **không** bị skip ⇒ token lọt vào log. Case `FILE-ATT-012`
  (`docs/_DataTest/public/protected-attachments.json:322-348`) đang `Failed`, `actualResult`: *“HTTP 200 nhưng access log
  ghi nguyên token”*.
- **Việc phải làm:** chuẩn hoá trước khi so khớp — `const url = req.originalUrl.toLowerCase()` rồi so với 3 prefix viết
  thường hiện có; thêm **unit test** cho cả URL viết hoa và viết thường; **không** đổi status trả về (200/301/302/403 giữ nguyên).
- **Tiêu chí Done:** test mới pass; 12 case `protected-attachments` chạy lại đều `Passed`; không còn `?token=` trong log với
  **mọi** cách viết hoa/thường.

### K0H2-30 — TEST chạy lại 12 case `protected-attachments` (P1, Huy)

- **Việc phải làm:** sau `K0H2-29`, chạy lại **12 case** `docs/_DataTest/public/protected-attachments.json`; cập nhật
  `executionStatus` / `actualResult` / `notes` của `FILE-ATT-012` → `Passed`; sinh lại Excel (`npm run excel:generate`);
  cập nhật bảng số liệu trong `docs/_DataTest/README.md` + `docs/_Excel/README.md`.
- **Tiêu chí Done:** 12/12 case trong file `Passed`; tổng **302 case = 301 `Passed` · 1 `Blocked` · 0 `Failed` · 0 `Not Run`**;
  Excel 24 sheet khớp JSON **0 lệch**; `npm run test:scripts` 32/32.

### K0H2-31 — FIX 6 `it.fails` KYC (P2, Tùng)

- **Bằng chứng (kiểm 01/01/2027 — nợ từ Sprint-01, `BL-17`):** 6 test được đánh dấu `it.fails` (đang fail **đúng như kỳ vọng**
  vì bug còn tồn tại; khi sửa xong phải đổi thành `it`):

  | # | File: dòng | Nội dung test |
  | ---: | --- | --- |
  | 1 | `server/tests/services/admin.kyc.test.ts:269` | từ chối `status` ∉ {`APPROVED`, `REJECTED`} (vd `PENDING`) bằng **400** |
  | 2 | `server/tests/services/admin.kyc.test.ts:275` | **không** gửi thông báo “đã bị từ chối” khi `status` ≠ `REJECTED` |
  | 3 | `server/tests/services/admin.kyc.test.ts:287` | bắt buộc `rejectionReason` khi từ chối (400 nếu thiếu) |
  | 4 | `server/tests/services/admin.kyc.test.ts:294` | `[FR-USER-05]` chống trùng CCCD lúc duyệt theo `idNumberHash` (cột `idNumber` đã mã hoá, IV ngẫu nhiên) |
  | 5 | `server/tests/services/user.kyc.test.ts:231` | **không** ghi số CCCD dạng rõ vào audit log (`NFR-LEG-01`) |
  | 6 | `server/tests/services/user.kyc.test.ts:307` | **không** trả `idNumberHash` về cho client |

- **Việc phải làm:** xác nhận từng bug bằng cách chạy riêng file (`npm --prefix server test -- admin.kyc` /
  `user.kyc`); sửa code (controller/service KYC) rồi **đổi `it.fails` → `it`**; nếu quyết định **chưa sửa** trong sprint thì
  phải chuyển thành case `_DataTest` `Failed` **có mã `BL-*` mới** + ghi rõ trong báo cáo, **không** để lửng lơ.
- **Tiêu chí Done:** **0 `it.fails`** còn trong `server/tests` (đã sửa → `it` và pass, hoặc đã có quyết định + Backlog);
  `npm --prefix server test` xanh, tổng test tăng tương ứng (913 + test mới), **0 failed / 0 skipped**.

### K0H2-32 — TEST 6 case `_DataTest` cho luồng KYC (P2, Tùng)

- **Bằng chứng:** đặc tả hiện có 3 file KYC — `docs/_DataTest/admin/kyc-approval.json`,
  `docs/_DataTest/user/kyc-flow.json`, `docs/_DataTest/public/kyc-guard.json` — **chưa** có case nào cho 6 tình huống ở
  `K0H2-31` (status lạ, thiếu `rejectionReason`, trùng CCCD, CCCD trong audit log, `idNumberHash` trong response).
- **Việc phải làm:** thêm **6 case** (đúng mẫu case hiện có: `case_id`, `description`, `actor`, `preconditions`, `request`,
  `expected`, `capture`) — nhóm duyệt/từ chối vào `admin/kyc-approval.json`, nhóm bảo mật dữ liệu vào `user/kyc-flow.json`;
  chạy thật rồi ghi `executionStatus`/`actualResult`/`notes`; cập nhật bảng số case trong `docs/_DataTest/README.md`;
  sinh lại Excel.
- **Tiêu chí Done:** 6 case mới có `expected` rõ ràng + trạng thái **thật** sau khi chạy (nếu code chưa sửa → để `Failed`
  kèm mã `BL-*`, **không** đánh `Passed`); tổng `_DataTest` **29 file / 308 case**; Excel khớp JSON **0 lệch**;
  `npm run test:scripts` 32/32.

### K0H2-33 — FIX hậu kiểm mã lỗi 422 sau `K0H2-16` (P2, Khoa)

- **Bằng chứng (kiểm 01/01/2027):** `validate.middleware` đã trả **422** (`K0H2-16`), nhưng còn **3 chỗ trả `400` trực tiếp**
  trong controller — `server/src/controllers/admin.controller.ts:23` (*“Trạng thái không hợp lệ”*),
  `admin.controller.ts:56` (*“Trạng thái isActive phải là giá trị boolean”*),
  `server/src/controllers/user.controller.ts:41` (*“Vui lòng tải lên đủ ảnh CCCD mặt trước và mặt sau”*).
- **Việc phải làm:** rà **toàn bộ** `res.status(400)` còn lại trong `server/src`, phân loại rõ **2 nhóm**:
  (a) *dữ liệu vào sai/thiếu* → **422** cho thống nhất với `K0H2-16`; (b) *trạng thái nghiệp vụ không hợp lệ* → giữ **400**;
  chốt bảng phân loại trong PR; nếu đổi mã thì cập nhật case `_DataTest` + assert test liên quan; thêm test cho mỗi chỗ đổi.
- **Tiêu chí Done:** bảng phân loại 3 chỗ (kèm quyết định) trong PR; **0** route trả `400`/`500` khi **thiếu body** (phải là 422);
  `npm --prefix server test` xanh, 0 failed; `_DataTest` khớp lại (0 lệch); ghi rõ “thay đổi có chủ đích” trong
  `Week_4_Report.md` §5.2.

### K0H2-34 — TEST rà 302 case ↔ Excel + nhãn Jira ↔ plan (P2, Khoa)

- **Việc phải làm:** (1) rà `docs/_DataTest` (**23 file / 302 case** trước khi `K0H2-32` thêm) ↔ Excel **24 sheet**: số case,
  `Actor`, `executionStatus` từng case (**0 lệch**); (2) lập **bảng đối chiếu** `Sprint_4_Plan.md` §3 (`K0H2-27`…`K0H2-40`) ↔
  key Jira thật + nhãn `sprint-04`, ghi rõ chỗ lệch (`BL-20`).
- **Tiêu chí Done:** 0 lệch JSON ↔ Excel; bảng đối chiếu đính trong PR; nếu lệch thì sửa `_DataTest`/README và sinh lại Excel;
  mọi task Jira có nhãn `sprint-04` và mô tả khớp §4.

### K0H2-35 — FIX `FILE-ATT-001` `Blocked`: API tạo tin nhắn kèm tệp (P2, Huy)

- **Bằng chứng:** `docs/_DataTest/public/protected-attachments.json:1-30` — case `FILE-ATT-001` (`GET
  /api/v1/chat-attachments/{{chatAttachmentId}}?token={{attachmentToken}}`, mong đợi `200`) đang
  **`Blocked`**, `actualResult`: *“Chưa chạy được: không tìm thấy API/socket tạo tin nhắn kèm tệp trong source hiện tại.”*
  ⇒ thiếu **tiền điều kiện**: không có cách tạo `ChatAttachment` qua API để lấy `chatAttachmentId` + HMAC token.
- **Việc phải làm:** bổ sung đường **tạo tin nhắn kèm tệp** (API `POST` multipart hoặc socket event có tệp) → lưu
  `ChatAttachment` + sinh **HMAC token** đúng hạn; giữ nguyên cơ chế bảo vệ hiện có (token hết hạn → 403, chống truy cập chéo);
  thêm **request Postman** cho endpoint mới (`npm run postman:export`, không sửa tay JSON); cập nhật SRS/đặc tả nếu hành vi mới.
- **Tiêu chí Done:** tạo được chat attachment qua API/socket và tải lại bằng token (`K0H2-36` chạy được case);
  test mới cho luồng tạo + phân quyền; `npm --prefix server test` xanh, **0 failed / 0 skipped**; Postman YAML ↔ JSON khớp.

### K0H2-36 — TEST chạy `FILE-ATT-001` sau khi mở tiền điều kiện (P2, Trúc)

- **Việc phải làm:** sau `K0H2-35`, chạy case `FILE-ATT-001` + đối chiếu lại 12 case `protected-attachments`; cập nhật
  `executionStatus` (`Blocked` → `Passed`) / `actualResult` / `notes`; sinh lại Excel; cập nhật bảng số liệu 2 README.
- **Tiêu chí Done:** **302/302 case có kết quả — 0 `Blocked`, 0 `Not Run`, 0 `Failed`** (nếu còn `Failed` thì phải có mã
  `BL-*` mới + Backlog); Excel 24 sheet khớp JSON 0 lệch.

### K0H2-37 — FIX `excel:generate --strict` (P2, Trúc)

- **Bằng chứng:** `scripts/generate-testcase-excel.mjs` hiện chỉ nhận `--input`, `--output`/`--out`, `--help` (`:1117-1146`);
  **chưa có** cờ nào chặn khi đặc tả còn case `Not Run`/`Blocked` ⇒ lỗi kiểu `FILE-ATT-001` chỉ bị phát hiện bằng mắt.
- **Việc phải làm:** thêm `--strict` (thiếu `executionStatus` hoặc có `Not Run`/`Blocked` → in danh sách case + **exit code ≠ 0**);
  thêm test trong `scripts/generate-testcase-excel.test.mjs` (hiện **7 test** của script này) với fixture tạm;
  ghi cách dùng vào `docs/_Excel/README.md`.
- **Tiêu chí Done:** `npm run test:scripts` xanh (**32 + test mới**); `--strict` chạy trên bộ hiện tại **pass** (Sprint-04 sẽ
  hết `Blocked`/`Not Run`); chạy với fixture có case `Not Run` → fail đúng như thiết kế.

### K0H2-38 — FIX fixture `appointment/*` phục vụ L4 E2E (P3, Hùng)

- **Bằng chứng (kiểm 01/01/2027):** `backend-ci.yml:74-76` chạy `npm run db:test:init` **rồi** `npm run db:appt:fixtures`,
  nhưng `codeceptjs-e2e.yml:78` và `sonarqube.yml:89` **chỉ** chạy `db:test:init` ⇒ trên **DB sạch**, E2E/SonarQube thiếu dữ
  liệu `appointment/*` (2 tin `RENT_OUT` của phòng `803`) — đúng thứ harness cần.
- **Việc phải làm:** thêm bước `npm run db:appt:fixtures` sau `db:test:init` trong `codeceptjs-e2e.yml` (và `sonarqube.yml`
  nếu cần) **hoặc** gộp fixture vào `server/scripts/init-test-db.js` cho **idempotent**; ghi cách chạy vào `docs/TESTING.md` §6.
- **Tiêu chí Done:** chạy lại 2 lần liên tiếp **không lỗi** (idempotent); E2E trên container sạch **không cần seed tay**;
  harness 38/38 vẫn xanh.

### K0H2-39 — TEST chạy L4 CodeceptJS E2E smoke (P3, Hùng)

- **Bằng chứng:** **L4 chưa có bằng chứng chạy xanh** trong 3 sprint (`BL-18`). Hạ tầng đã có sẵn:
  `.github/workflows/codeceptjs-e2e.yml` (service `postgres:16` DB `rental_test`, `npm run db:test:init`, build + start server,
  `npx codeceptjs run --steps`, upload artifact `codeceptjs-output`); bộ test **2 file / 4 scenario**:
  `tests/e2e/api/auth_test.ts` (`@auth` — đăng nhập admin trả token + gọi được `/auth/me`) và
  `tests/e2e/api/system_test.ts` (`@smoke` ×3 — `/health` 200, `/auth/me` không token 401, `login` sai mật khẩu 401);
  npm scripts `test:e2e`, `test:e2e:smoke`, `test:e2e:auth`; `codecept.conf.ts` đọc `E2E_BASE_URL`.
- **Việc phải làm:** chạy local theo đúng thứ tự `K0H2-38` → `npm run test:e2e:smoke` → `npm run test:e2e:auth`; ghi log
  (`npx codeceptjs run --steps` + `tests/output/`) và **commit log rút gọn** vào `docs/Report/_logs/`; xác nhận workflow E2E
  **xanh** trên PR (tab Checks + artifact); nếu scenario lệch endpoint/selector thì **sửa test**, không xoá scenario cho xanh.
- **Tiêu chí Done:** **4/4 scenario pass**, log/artifact được ghi lại **trong repo**; `Week_4_Report.md` §5.2 ghi **L4 = đã
  chạy** kèm bằng chứng; nếu workflow đỏ thì ghi rõ nguyên nhân + mã `BL-*` mới.

### K0H2-40 — TEST chốt cuối sprint + release Sprint-04 (P1, Khánh)

- **Việc phải làm:** (1) **regression lần 2** sau khi gộp hết PR: `npm --prefix server test` · `test:datatest:strict` ·
  `npm --prefix client test` · `npm run test:scripts` · `npm run excel:generate` (24 sheet, 0 lệch) · `--strict` của `K0H2-37`;
  (2) điền số thật vào `Week_4_Report.md` **v1.3** §5.6/§5.7 + bảng đóng góp 6 người + §10 chi tiết từng người;
  (3) đối chiếu nhãn Jira ↔ §3 (`BL-20`); (4) merge `Sprint-04` → `main` (`Release: Merge Sprint 04 into main (#NN)`) +
  tag **`v1.3.0-sprint04`**; (5) cập nhật `docs/Report/README.md` (bảng file + *Phiên bản tài liệu theo tuần*: Tuần 4 →
  `v1.3`, tag `v1.3.0-sprint04`, 08/01/2027) và 2 README nếu số liệu đổi; (6) đóng Sprint 04 trên Jira.
- **Tiêu chí Done:** `M1`–`M6` (§1) ghi rõ **đạt/không**; số liệu trong báo cáo **khớp số thật** và tái lập được bằng lệnh (§12);
  log kiểm thử **nằm trong repo**; tag `v1.3.0-sprint04` có trên `origin`; báo cáo được **review nhóm trước khi merge**.

## 5. Lịch thực hiện theo ngày (dự kiến)

| Ngày | Việc chính | Ai |
| --- | --- | --- |
| 02/01 (T7) | **`K0H2-27`** merge `Sprint-03` → `main` + tag `v1.2.0-sprint03` + tách `Sprint-04` (P0, chặn mọi PR) → **`K0H2-28`** regression Sprint-03 + commit log (P0) | Khánh, Trúc |
| 03–04/01 (CN–T2) | `K0H2-29` fix `FILE-ATT-012` (P1) · `K0H2-31` 6 `it.fails` KYC · `K0H2-33` hậu kiểm 422 · `K0H2-35` API tạo tin nhắn kèm tệp · `K0H2-37` `--strict` · `K0H2-38` fixture cho E2E | Khánh, Tùng, Khoa, Huy, Trúc, Hùng |
| 05/01 (T3) | **Họp giữa sprint**: kiểm đường găng, ai chưa có commit/PR, chốt danh sách test chạy lại | Cả nhóm |
| 06–07/01 (T4–T5) | `K0H2-30` chạy lại 12 case `protected-attachments` · `K0H2-32` 6 case KYC · `K0H2-34` rà 302 case ↔ Excel · `K0H2-36` `FILE-ATT-001` · `K0H2-39` L4 E2E smoke | Huy, Tùng, Khoa, Trúc, Hùng |
| 08/01 (T6) | **`K0H2-40`** regression lần 2 + `Week_4_Report.md` v1.3, họp tổng kết, merge `Sprint-04` → `main`, tag `v1.3.0-sprint04`, đóng Sprint 04 | Khánh, cả nhóm |

## 6. Kế hoạch kiểm thử Sprint 04 (theo chuẩn 7 phần — số thật điền khi chạy)

| Phần ([`README.md`](./README.md)) | Dự kiến cho Sprint 04 |
| --- | --- |
| 5.1 Mục đích & tiêu chí | Mục đích: đóng bug P1 `FILE-ATT-012`, mở khoá case `Blocked` `FILE-ATT-001`, quyết dứt điểm nợ `it.fails` KYC, **có bằng chứng L4 E2E**, và **không hồi quy**. Tiêu chí vào: baseline §2 tái lập được (913 test / 302 case / 24 sheet). Tiêu chí ra: `M1`–`M6` §1 đạt |
| 5.2 Mức độ L1–L5 | **L1**: 80 file / 913 test (+ test của `K0H2-29`, `K0H2-31`, `K0H2-33`, `K0H2-35`, `K0H2-37`) · **L2**: harness 38 test · **L3**: **6 luồng backend / 174 endpoint / 6 chủ luồng** (§8.1 — 36 · 36 · 24 · 20 · 8 · 50 endpoint, **117 FR**) **+** bộ **302 → 308 case** `_DataTest` (`K0H2-32` thêm 6) vẫn chạy nguyên trạng, mong đợi **308 `Passed`** (bộ JSON **không** dùng để chia luồng) · **L4**: **4 scenario CodeceptJS** chạy thật (`K0H2-39`) — điểm khác Sprint-03, phủ **luồng F1** · **L5**: `typecheck` 0 lỗi, `client lint` 0/0, baseline `<img>` = 0, SonarQube |
| 5.3 Độc lập thiết kế test | Case/sửa đặc tả do người **khác** người sửa code (`K0H2-29` Khánh sửa → `K0H2-30` Huy chạy; `K0H2-35` Huy làm → `K0H2-36` Trúc chạy) → **Bán độc lập (grey-box)**, nâng dần lên **Cao (black-box)** ở `K0H2-34` (rà độc lập 302 case ↔ Excel). Chủ luồng tự chạy luồng của mình (§8.1) ⇒ mức **Bán độc lập**; thêm `K0H2-31`/`K0H2-32` (KYC) và `K0H2-39` (E2E auth) do người **khác** chủ luồng F1 thực hiện theo phân công §3 ⇒ đạt **Cao** |
| 5.4 Môi trường kiểm thử | Local Windows 11 + Node 24.14.0; DB test riêng Supabase (`cfmitdwalbqolhjjtxle`, session pooler IPv4) cho harness; CI `ubuntu-latest` + `postgres:16` (`rental_test`); E2E container riêng; 4 workflow: `backend-ci.yml`, `frontend-ci.yml`, `sonarqube.yml`, `codeceptjs-e2e.yml`; chi tiết [`../TESTING.md`](../TESTING.md) §6 |
| 5.5 Quá trình test | Nhật ký theo ngày (02/01 → 08/01) + **file log trong `docs/Report/_logs/`** (`K0H2-28`, `K0H2-39`, và **6 file theo luồng** `F1_xac-thuc-ho-so-kyc_*` · `F2_dang-tin-kiem-duyet-tim-kiem_*` · `F3_yeu-cau-thue-phong_*` · `F4_hop-dong-va-cu-tru_*` · `F5_dien-nuoc-va-hoa-don_*` · `F6_bao-tri-bao-cao-khieu-nai_*` — khung đã tạo, xem [`_logs/README.md`](./_logs/README.md)) |
| 5.6 Regression Sprint-03 | **`K0H2-28`** (ngày đầu) + **`K0H2-40`** (cuối sprint): 80 file / 913 test + harness 38 + client 14 + script 32 + 302 case → kết luận **`0` test Sprint-03 hỏng mới**. Song song, **mỗi chủ luồng chạy lại luồng của mình theo endpoint** (6 luồng / 174 endpoint, mỗi người 1 file log — §8.1); bộ **302 case** vẫn chạy nguyên trạng, **không** chia theo luồng |
| 5.7 Kết quả tổng hợp | Điền khi chạy: mỗi dòng gắn nhãn L1–L5, kèm trạng thái `Blocked`/`Not Run` = 0 |

> Nếu `K0H2-33` đổi mã lỗi 400 → 422 ở một số route, ghi rõ đó là **thay đổi có chủ đích** (cùng cách ghi ở
> `Week_3_Report.md` §5.2 cho `K0H2-16`), **không** tính là hồi quy.

## 7. Truy vết yêu cầu SRS (FR/NFR) — xem §1.7 của SRS

| Task | Yêu cầu SRS liên quan | Ý nghĩa |
| --- | --- | --- |
| `K0H2-29`, `K0H2-30` | `FR-FILE-02` | token truy cập tệp riêng tư **không** được ghi vào access log — kể cả khi đường dẫn viết hoa |
| `K0H2-31`, `K0H2-32` | `FR-USER-05`, `NFR-LEG-01` | duyệt/từ chối KYC đúng trạng thái, chống trùng CCCD theo `idNumberHash`, **không** lộ CCCD trong audit log/response |
| `K0H2-33` | `FR-INV-02`, `FR-OCC-02`, `NFR-MNT-05` | mã lỗi validate thống nhất **422** cho dữ liệu vào sai; tài liệu mã lỗi khớp thực tế |
| `K0H2-35`, `K0H2-36` | `FR-CHAT-01`, `FR-FILE-01` | gửi tin nhắn **kèm tệp** rồi tải lại bằng token — điều kiện để case `FILE-ATT-001` chạy được |
| `K0H2-38`, `K0H2-39` | `NFR-MNT-03`, `NFR-MNT-04` | test tự động L4 E2E chạy được trên **DB sạch**, dữ liệu test tách khỏi code |
| `K0H2-37`, `K0H2-34` | `NFR-MNT-03`, `NFR-MNT-05` | chặn case `Not Run`/`Blocked` bằng script; Excel và đặc tả khớp nhau, nhãn Jira khớp plan |
| `K0H2-27`, `K0H2-40` | `NFR-MNT-03`, `NFR-MNT-05` | mốc phát hành (`v1.2.0-sprint03`, `v1.3.0-sprint04`), CI publish image theo semver, báo cáo sprint đủ 7 phần kiểm thử |
| `K0H2-28` | `NFR-MNT-03`, `NFR-MNT-04` | luật hồi quy: chạy lại toàn bộ test + đặc tả sprint trước, log nằm trong repo |

## 8. Phân bổ theo người (tuần 4 — ai cũng có TEST + FIX)

| Thành viên | Task | Luồng chính (chủ luồng) | Endpoint trong luồng | Ước lượng | Ghi chú |
| --- | --- | --- | ---: | ---: | --- |
| Lê Nam Khánh (leader) | `K0H2-27` (INFRA), `K0H2-29` (**FIX**), `K0H2-40` (**TEST**) | **F1** Xác thực–Hồ sơ–KYC | 36 | 5 h | P0 mở sprint (merge + tag + nhánh, chặn mọi PR); P1 fix `FILE-ATT-012`; chốt regression lần 2 + release; review PR cả nhóm |
| Nguyễn Thị Thanh Trúc | `K0H2-28` (**TEST**), `K0H2-36` (**TEST**), `K0H2-37` (**FIX**) | **F3** Yêu cầu thuê phòng | 24 | 6 h | Regression ngày đầu + **file log trong repo**; chạy `FILE-ATT-001`; thêm `--strict` cho `excel:generate` |
| Nguyễn Quang Huy | `K0H2-30` (**TEST**), `K0H2-35` (**FIX**) | **F6** Bảo trì–báo cáo–khiếu nại | 50 | 6 h | Chạy lại 12 case sau fix; mở tiền điều kiện tạo chat attachment |
| Lê Văn Tùng | `K0H2-31` (**FIX**), `K0H2-32` (**TEST**) | **F2** Đăng tin–kiểm duyệt–tìm kiếm | 36 | 7 h | Dứt điểm nợ `it.fails` KYC (4 h — **F1**) + 6 case `_DataTest` KYC |
| Lê Đăng Khoa | `K0H2-33` (**FIX**), `K0H2-34` (**TEST**) | **F4** Hợp đồng & cư trú | 20 | 5 h | Hậu kiểm 422 sau `K0H2-16`; rà 302 case ↔ Excel ↔ nhãn Jira |
| Phan Quốc Hùng | `K0H2-38` (**FIX**), `K0H2-39` (**TEST**) | **F5** Điện nước & hoá đơn | 8 | 6 h | Fixture cho E2E trên **DB sạch**; chạy L4 CodeceptJS có bằng chứng |
| | **Tổng** | **6 luồng / 6 người** | **174** | **35 h** | Mỗi người **≥ 1 TEST** và **≥ 1 FIX** (yêu cầu của leader) |

### 8.1 Chia việc kiểm thử theo **6 luồng chính** (chốt lại 02/01/2027 — theo backend thật)

Căn cứ chia là **code backend**: `server/src/routes/*.route.ts` (**29 file · 174 endpoint**),
`middlewares/auth.middleware.ts` (`authorize`, `authorizeStaff`, `authorizeStaffOr`, `authorizeStaffAny`),
`services/kycGate.service.ts` — **không** căn cứ vào bộ JSON `_DataTest`. Mỗi luồng sở hữu trọn một
nhóm namespace nghiệp vụ; `admin.route.ts` (24 endpoint) là **ngoại lệ duy nhất**, chia theo module
(9 → F1, 15 → F2). Chi tiết: [`../_DataTest/MAIN_FLOWS.md`](../_DataTest/MAIN_FLOWS.md) và 6 file
[`../_DataTest/flows/`](../_DataTest/flows).

| Luồng | Chủ luồng | Namespace backend (số endpoint) | Tổng | FR | Log |
| --- | --- | --- | ---: | ---: | --- |
| **F1** Xác thực–Hồ sơ–KYC | Lê Nam Khánh | `/auth` 13 · `/users` 4 · `/notifications` 5 · `/staff` 5 · `/admin` (kyc · users · blacklist · audit-logs) 9 | **36** | 29 | `_logs/F1_xac-thuc-ho-so-kyc_*` |
| **F2** Đăng tin–kiểm duyệt–tìm kiếm | Lê Văn Tùng | `/properties` 4 · `/rooms` 7 · `/posts` 8 · `/favorites` 2 · `/admin` (posts · content-filter · amenities · room-types · lifestyle-questions) 15 | **36** | 19 | `_logs/F2_dang-tin-kiem-duyet-tim-kiem_*` |
| **F3** Yêu cầu thuê phòng | Nguyễn Thị Thanh Trúc | `/matching` 9 · `/roommate-invitations` 3 · `/appointments` 3 · `/rental-requests` 3 · `/chats` 5 · `/chat-attachments` 1 | **24** | 20 | `_logs/F3_yeu-cau-thue-phong_*` |
| **F4** Hợp đồng & cư trú | Lê Đăng Khoa | `/contracts` 13 · `/contract-termination-attachments` 1 · `/occupancy-declarations` 6 | **20** | 13 | `_logs/F4_hop-dong-va-cu-tru_*` |
| **F5** Điện nước & hoá đơn | Phan Quốc Hùng | `/meter-readings` 2 · `/invoices` 4 · `/statistics` 2 | **8** | 9 | `_logs/F5_dien-nuoc-va-hoa-don_*` |
| **F6** Bảo trì–báo cáo–khiếu nại | Nguyễn Quang Huy | `/maintenance` 6 · `/maintenance-tasks` 22 · `/maintenance-images` 1 · `/staff-marketplace` 6 · `/reviews` 4 · `/reports` 4 · `/report-attachments` 1 · `/support` 6 | **50** | 24 | `_logs/F6_bao-tri-bao-cao-khieu-nai_*` |
| | **6 người** | **29 route file** | **174** | **117** | **6 file log** |

Số FR: 114 FR riêng từng luồng + **3 `FR-FILE-01…03`** (tệp riêng tư dùng HMAC token) kiểm trên
route tệp của chính luồng đó ⇒ **117/117 FR** của SRS §1.7.

**Vì sao khối lượng endpoint không đều mà vẫn cân giờ:** F6 = 50 endpoint nhưng 22 endpoint
`/maintenance-tasks` chạy theo **một** chuỗi (browse → apply → offer → start → completion) và dùng
chung một khối service; F5 chỉ 8 endpoint nhưng mỗi endpoint mang mã lỗi nghiệp vụ nặng
(`ROOM_NOT_RENTED`, `READING_FUTURE_DATE`, thiếu tạm trú `VERIFIED`); F1 = 36 endpoint kèm **29 FR**
(auth + KYC + nhân sự + quản trị tài khoản). Cân theo **giờ** (§8): **5 – 7 h/người**, lệch ≤ 2 h.

**Vì sao KHÔNG chia theo bộ JSON:** 23 file / 302 case được gom theo *module lịch sử* (`auth-rbac.json`
42 case trải trên nhiều luồng, `protected-attachments.json` trải 4 route tệp) ⇒ chia theo JSON phải
tách file, làm loạn `case_id` prefix + 24 sheet Excel. Vì vậy: **chia luồng theo endpoint**, bộ JSON
giữ nguyên và chỉ dùng khi muốn chạy lại nhanh.

**Đầu ra kiểm thử của mỗi luồng (bắt buộc, không đổi cách viết test):** chủ luồng chạy hết endpoint của
luồng mình rồi để lại **3 thứ**: (1) case viết thành **file `.json`** bỏ vào **đúng thư mục actor** trong
`docs/_DataTest/` (`admin/` · `appointment/` · `auth/` · `public/` · `user/` — **không** bỏ vào `flows/`,
`flows/` chỉ là đặc tả chia task); (2) test tự động **file `.ts`** trong `server/tests/**` hoặc
`tests/e2e/api/**`; (3) **file log** `docs/Report/_logs/F{n}_<slug>_<ngày>.md`. Luồng nào chưa có case cho
module nào thì xem chỗ trống ở [`../_DataTest/MAIN_FLOWS.md`](../_DataTest/MAIN_FLOWS.md) §8.1.

**Phân biệt hai vai (ghi rõ trong báo cáo):** *flow owner* = người chịu trách nhiệm chạy hết endpoint
của luồng, giữ log + bằng chứng của **cả luồng**; *case author* = người viết case/đặc tả (23 file
`_DataTest` do nhiều đợt `K0H2-2…K0H2-26` viết, lịch sử git đều là cùng một author nên **không** dùng
`git blame` để phân công).

### 8.2 Quy tắc vận hành khi 6 người chạy song song

1. **1 người = 1 luồng** — chỉ chủ luồng ghi bằng chứng của luồng mình (file log `F{n}_*`); nếu có sửa bộ
   JSON (thêm case ở `K0H2-32`/`K0H2-36`) thì **1 file JSON = 1 người viết** ⇒ **không conflict git**, và
   phải chạy `npm run excel:generate` + `npm run test:scripts`.
2. **Mỗi người một DB test riêng** (`npm --prefix server run db:test:env -- --db-url "…"` → `npm --prefix
   server run db:test:init` = schema + seed + fixture `appointment/*`). Case dùng **tài khoản seed cố định**
   (`tenant`, `tenant02`, `tenant_other`, `landlord_other`, `staff`, `admin`) nên **không thể** cấp tài khoản
   riêng cho từng người — cách ly bằng DB là bắt buộc. Chỉ có 1 DB test dùng chung ⇒ chạy **so le** theo thứ
   tự **F1 → F2 → F3 → F4 → F5 → F6** (F4/F5 **destructive**: hợp đồng, hoá đơn, chấm dứt, xoá phòng, chỉ số
   điện–nước theo **kỳ tháng hiện tại**).
3. **Mỗi chủ luồng 1 file log** trong `docs/Report/_logs/` (`F{n}_*`, khung đã tạo sẵn — xem
   [`_logs/README.md`](./_logs/README.md)); chưa chạy thì **để nguyên khung**, không điền số ước lượng.
4. **2 case đang lệch thuộc 2 luồng khác nhau**: `FILE-ATT-012` (`Failed`, chờ `K0H2-29` → `K0H2-30`) —
   route `maintenance-images` ⇒ **F6**; `FILE-ATT-001` (`Blocked`, chờ `K0H2-35` → `K0H2-36`) — route
   `chat-attachments` ⇒ **F3**; không được tự đánh `Passed` (R4).
5. **Không** thêm key Jira cho việc chia luồng: `K0H2-28` (regression) và `K0H2-34` (rà 302 case ↔ Excel)
   được mô tả lại để bao việc này (xem [`Sprint_4_Jira_Tasks.md`](./Sprint_4_Jira_Tasks.md)).

## 9. Rủi ro & đối sách

| Rủi ro | Khả năng | Đối sách |
| --- | --- | --- |
| **R1** — mở nhiều PR cùng nội dung (Sprint-03 đã đóng 5 PR vì lý do này) | Trung bình | **1 PR = 1 hạng mục**; rà bảng PR trước khi mở; điểm danh PR ở họp giữa sprint 05/01 |
| **R2** — tái tạo commit làm mất author | Thấp | Chỉ dùng **squash-merge** của GitHub; **không** `--amend`/tái tạo commit để “sửa lịch sử” |
| **R3** — `K0H2-33` đổi 400 → 422 làm đỏ case/test đang `Passed` | Trung bình | Phân loại 2 nhóm (dữ liệu vào ↔ trạng thái nghiệp vụ) **trước** khi sửa; chạy lại 913 test + 302 case sau mỗi bước; ghi “thay đổi có chủ đích” vào báo cáo |
| **R4** — `FILE-ATT-001` vẫn `Blocked` vì API tạo tệp chưa xong | Trung bình | `K0H2-35` khởi động 03/01; hết 06/01 chưa xong → chốt phương án tối thiểu (upload multipart) + ghi `Blocked` **đúng sự thật**, mở `BL-*` mới, **không** đánh `Passed` |
| **R5** — 6 `it.fails` KYC không sửa hết trong 4 h | Trung bình | Ưu tiên 2 test **bảo mật** (`user.kyc.test.ts:231` CCCD trong audit log, `:307` trả `idNumberHash`) trước; phần còn lại chốt thành case `Failed` + Backlog |
| **R6** — L4 E2E đỏ vì thiếu fixture trên DB sạch | Trung bình | `K0H2-38` làm **trước** `K0H2-39`; chạy local trước khi mở PR; commit log |
| **R7** — pooler Supabase chập chờn khi chạy harness | Thấp | Chạy lại file hỏng, ghi rõ trong log (tiền lệ 30/12/2026 — `Week_3_Report.md` §5.6.1) |
| **R8** — thành viên không có commit/PR (bài học Huy tuần 2) | Thấp | Mỗi người có sẵn **≥ 1 TEST + ≥ 1 FIX** (§3, §8); điểm danh PR ở họp 05/01 |
| **R9** — khối lượng **endpoint/FR không đều** giữa 6 luồng (F6 = 50 endpoint / 24 FR, F5 = 8 endpoint / 9 FR) | Trung bình | Cân theo **giờ** chứ không theo số endpoint: F6 tuy 50 endpoint nhưng 22 endpoint `maintenance-tasks` đi theo **1 chuỗi**; F5 chỉ 8 endpoint nhưng mỗi endpoint mang mã lỗi nghiệp vụ nặng ⇒ **5–7 h/người** (§8); F6 có case phải chờ fix (`K0H2-29` → `K0H2-30`) nên chạy muộn nhất |
| **R10** — 6 người chạy song song trên **1 DB** ⇒ đè dữ liệu (OTP khoá sau 5 lần sai, refresh token xoay vòng, `idNumberHash` unique, `BR-05` 1 task/phòng, phòng `RENTED`) | Trung bình | **Mỗi người 1 DB test riêng** (`db:test:env` → `db:test:init`); nếu dùng chung thì chạy **so le** F1→F6 (§8.2 mục 2) |
| **R11** — “flow test” bị hiểu là chạy **tuần tự end-to-end** cả 6 luồng | Trung bình | Chốt với giảng viên: *flow owner* = người chịu trách nhiệm **chạy hết endpoint + ghi log** của luồng (không bắt viết mới E2E); bằng chứng L4 thật giữ ở **1 luồng mẫu F1** (4 scenario `K0H2-39`); cách dựng dữ liệu nền tách bạch ghi ở [`MAIN_FLOWS.md`](../_DataTest/MAIN_FLOWS.md) §4–§5 |

## 10. Definition of Done của Sprint 04

- [ ] `K0H2-27`: tag `v1.2.0-sprint03` **và** nhánh `Sprint-04` có trên `origin`; CI xanh trên `main` + tag
- [ ] `FILE-ATT-012` → `Passed`; `_DataTest` **0 `Failed`, 0 `Blocked`, 0 `Not Run`** (`308/308` `Passed` sau `K0H2-32`/`K0H2-36`)
- [ ] **0 `it.fails`** còn trong `server/tests` (đã sửa → `it` và pass, hoặc có quyết định + Backlog)
- [ ] L4 E2E: **4/4 scenario** pass, log/artifact **trong repo** (`docs/Report/_logs/`)
- [ ] **6/6 luồng** có file log `docs/Report/_logs/F{n}_<slug>_<YYYY-MM-DD>.md`, phủ **174/174 endpoint**, không còn `Not Run` (thiếu điều kiện ⇒ `Blocked` + lý do)
- [ ] `npm --prefix server test` (≥ 913 test, 0 failed, 0 skipped) · harness **38/38** · client **14/14** · `npm run test:scripts` (≥ 32)
- [ ] Excel **24 sheet** khớp JSON **0 lệch**; `excel:generate --strict` pass
- [ ] `K0H2-28`: regression ngày đầu, kết luận **`0` test Sprint-03 hỏng mới**, **file log đã commit**
- [ ] `K0H2-40`: `Week_4_Report.md` **v1.3** — 6/6 thành viên, đóng góp theo tuần (1 → 4), chi tiết từng người, **7 phần kiểm thử**, §5.6 regression, số liệu **khớp số thật**
- [ ] `K0H2-40`: merge `Sprint-04` → `main`, tag **`v1.3.0-sprint04`**, đóng Sprint 04 trên Jira
- [ ] Nhãn Jira ↔ §3 khớp **0 lệch** (`BL-20`); nợ cũ/mới được ghi rõ, không “làm mất”

## 11. Không nằm trong Sprint 04 — định hướng Sprint 05

> Mã dự kiến **`K0H2-41`…`K0H2-45`** — nhận tiếp ngay sau `K0H2-40` (Jira cấp key tuần tự; các issue này
> **chưa tạo** nên số có thể lệch nếu phát sinh task mới trong Sprint 04).

| Mã dự kiến | Nội dung | Căn cứ |
| --- | --- | --- |
| K0H2-41 | **Regression bắt buộc**: chạy lại toàn bộ test Sprint-04, ghi vào `Week_5_Report.md` §5.6 + log trong repo | Luật hồi quy · BL-19 |
| K0H2-42 | Bổ sung đặc tả `_DataTest` + test cho module **chưa có**: chat, bảo trì, review, ticket & tranh chấp, ở ghép, quản lý nhân viên | Đối chiếu SRS §7 với 23 file `_DataTest` hiện có |
| K0H2-43 | Dọn cột legacy `agent_id` + giá trị enum `Role` cũ khỏi Prisma bằng migration | SRS §6.2 chỉ còn 4 role `ADMIN`/`LANDLORD`/`TENANT`/`STAFF` |
| K0H2-44 | SonarQube: xử lý nợ code smell / cảnh báo còn lại sau khi bật L4 E2E | `sonarqube.yml` trong CI |
| K0H2-45 | Chốt báo cáo tuần 5 (v1.4) + kế hoạch Sprint 06 | Quy ước báo cáo |

## 12. Tự kiểm chứng kế hoạch

```powershell
cd d:\RENTALMANAGEMENT-KCPM
git log --oneline -1 main                      # fadb455 → chưa có commit Sprint-03 (K0H2-27)
git log --oneline fadb455..origin/Sprint-03    # 9 commit → 8cbaa29 (PR #44 K0H2-24)
git tag --list                                 # chỉ v1.1.0-sprint02 → chưa có v1.2.0-sprint03 (K0H2-27)
git branch -a --list 'Sprint-04'               # rỗng → nhánh Sprint-04 chưa tồn tại (K0H2-27)
Test-Path docs\Report\_logs                    # True → khung 6 file log + README đã có; K0H2-28 chỉ việc điền số
Select-String server\src\app.ts -Pattern 'startsWith'                     # 3 prefix, so khớp phân biệt hoa/thường (K0H2-29)
Get-ChildItem server\src -Recurse -Filter *.ts | Select-String 'status\(400\)'   # 3 chỗ (K0H2-33)
Get-ChildItem server\tests -Recurse -Filter *.ts | Select-String 'it\.fails' | Measure-Object   # 6 (K0H2-31)
Select-String .github\workflows\codeceptjs-e2e.yml -Pattern 'db:test:init|db:appt:fixtures'     # chỉ db:test:init (K0H2-38)
Get-ChildItem tests\e2e -Recurse -Filter *.ts                                  # 2 file / 4 scenario (K0H2-39)
Select-String scripts\generate-testcase-excel.mjs -Pattern 'strict'            # rỗng → chưa có cờ --strict (K0H2-37)
Get-ChildItem .github\workflows -Filter *.yml | ForEach-Object Name            # 4 workflow: backend/frontend/sonarqube/codeceptjs-e2e
```

Đếm lại trạng thái `_DataTest` (bỏ `_examples/example.json`):

```powershell
$p=0;$f=0;$b=0;$n=0
Get-ChildItem docs\_DataTest -Recurse -Filter *.json | Where-Object { $_.FullName -notmatch '_examples' } |
  ForEach-Object { $j = Get-Content -LiteralPath $_.FullName -Raw -Encoding utf8 | ConvertFrom-Json
    foreach ($c in $j) { switch ($c.executionStatus) { 'Passed' {$p++} 'Failed' {$f++} 'Blocked' {$b++} 'Not Run' {$n++} } } }
"Passed=$p  Failed=$f  Blocked=$b  NotRun=$n"   # 300 / 1 / 1 / 0
```

Đếm lại 6 luồng: số endpoint mỗi file luồng (§8.1) và tổng theo route file:

```powershell
# mỗi file luồng phải liệt kê đúng số endpoint của nó: 36 / 36 / 24 / 20 / 8 / 50
Get-ChildItem docs\_DataTest\flows -Filter F*.md |
  ForEach-Object { "{0,-40} {1,3}" -f $_.Name, (Select-String -LiteralPath $_.FullName -Pattern '^\| \d+ \| (GET|POST|PUT|PATCH|DELETE) ' | Measure-Object).Count }
Get-ChildItem server\src\routes -File | ForEach-Object {
  "{0,-44} {1,3}" -f $_.Name, (Select-String -LiteralPath $_.FullName -Pattern 'router\.(get|post|put|patch|delete)\s*\(' | Measure-Object).Count
}   # tổng 174 endpoint / 29 file (script đối chiếu theo luồng: ../_DataTest/MAIN_FLOWS.md §7)
```

## Liên kết

- Báo cáo Sprint-03 (nguồn của kế hoạch này): [`Week_3_Report.md`](./Week_3_Report.md) §6.2, §9, §11
- Báo cáo Sprint-02: [`Week_2_Report.md`](./Week_2_Report.md) · Sprint-01: [`Week_1_Report.md`](./Week_1_Report.md)
- Kế hoạch Sprint-03 (đã thực hiện): [`Sprint_3_Plan.md`](./Sprint_3_Plan.md)
- Chuẩn báo cáo + luật hồi quy: [`README.md`](./README.md)
- Mức độ kiểm thử / độc lập / môi trường: [`../TESTING.md`](../TESTING.md) §4–§6
- Đặc tả kiểm thử: [`../_DataTest/README.md`](../_DataTest/README.md) · [`../_Excel/README.md`](../_Excel/README.md)
- Chia 6 luồng theo backend (36 · 36 · 24 · 20 · 8 · 50 = 174 endpoint): [`../_DataTest/MAIN_FLOWS.md`](../_DataTest/MAIN_FLOWS.md) · [`../_DataTest/flows/`](../_DataTest/flows) · chỉ mục [`../_DataTest/E2E_FLOWS.md`](../_DataTest/E2E_FLOWS.md)
- SRS (phân loại FR/NFR): [`../_SRS/SRS-RENTALMANAGEMENT-KCPM.md`](../_SRS/SRS-RENTALMANAGEMENT-KCPM.md) §1.7

