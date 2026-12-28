# Kế hoạch Sprint 03 (tuần 3) — RENTALMANAGEMENT-KCPM

> **Trạng thái: PLAN — chỉ là kế hoạch.** Tài liệu lập ngày 25/12/2026 tại họp tổng kết
> Sprint-02, **cập nhật 27/12/2026** sau khi đối chiếu lại `main` @ `6b272b1` (xem §2).
> Mọi task lấy từ Backlog `BL-8`…`BL-14` ([`Week_2_Report.md`](./Week_2_Report.md) §9.3)
> cộng **luật hồi quy** của [`Report/README.md`](./README.md); **hai việc chưa có mã** trong
> bảng Sprint-02 được cấp mã ở đây: `K0H2-17` (tag `v1.1.0-sprint02` + tách nhánh `Sprint-03`
> — phần còn lại của `K0H2-15`, 15A đã Done 26/12/2026) và `K0H2-25` (chốt báo cáo tuần 3 +
> release). Phần code duy nhất đã hoàn thành là `K0H2-15` (PR `#23`, `793529f`); `K0H2-17` xong
> ngày 28/12/2026 (hạ tầng: tag `v1.1.0-sprint02` + nhánh `Sprint-03`, **không** sửa code nghiệp vụ);
> các task còn lại **chưa có dòng code/commit nào**.

## 0. Thông tin sprint

| Hạng mục | Nội dung |
| --- | --- |
| Sprint | **Sprint 03** — tuần 3 |
| Thời gian | `26/12/2026` (thứ Bảy) → `01/01/2027` (thứ Sáu) |
| Mốc họp | Giữa sprint: thứ Ba `29/12/2026`; tổng kết: thứ Sáu `01/01/2027` |
| Nhánh làm việc | `Sprint-03`, tách từ `main` **sau** khi push + tag `v1.1.0-sprint02` — **đã tạo + push 28/12/2026** (`K0H2-17`, tách từ `main` @ `fadb455`) |
| Phiên bản mục tiêu | tài liệu **v1.2**; sản phẩm **`v1.2.0-sprint03`** |
| Người lập | Lê Nam Khánh (leader) — chốt cùng nhóm tại họp 25/12 |
| Đầu ra bắt buộc | `Week_3_Report.md` **v1.2**: 6/6 thành viên, mục Kiểm thử **đủ 7 phần**, §5.6 regression Sprint-02 — chốt ở `K0H2-25` |
| Tài liệu liên quan | [`Week_2_Report.md`](./Week_2_Report.md) §11 · [`Report/README.md`](./README.md) · [`../TESTING.md`](../TESTING.md) §4–§6 · [`../_SRS/SRS-RENTALMANAGEMENT-KCPM.md`](../_SRS/SRS-RENTALMANAGEMENT-KCPM.md) §1.7 (phân loại FR/NFR) |

## 1. Mục tiêu Sprint 03 (đo được)

| Mã | Mục tiêu | Đo bằng |
| --- | --- | --- |
| M1 | Chốt mã lỗi validate về **422** theo Jira → hết case `Failed` | **263/263** case `_DataTest` `Passed`, `0 Failed`, `0 Not Run` |
| M2 | CI tự chạy harness DataTest trên **DB test riêng** — **đạt 26/12/2026** (`K0H2-15`) | `0` test bị skip (trước: 38 skip) — thực tế **0 skipped**, harness 38/38 trên DB test riêng; CI không ghi vào DB dev |
| M3 | Bù nợ tài liệu API cho các module Sprint-02 | **0 endpoint backend chưa có request** (bảng đối chiếu route ↔ Postman ở `K0H2-18`); hiện **203 request / 26 folder** — **không** còn đo bằng "≥ 25 request" |
| M4 | **Không hồi quy** — chạy lại toàn bộ test Sprint-02 ngay ngày đầu | `0` test Sprint-02 hỏng mới, ghi ở `Week_3_Report.md` §5.6 |
| M5 | Hạ cảnh báo chất lượng client về 0 | `client lint` 0 error / 0 warning; baseline `<img>` = 0 |

## 2. Điểm xuất phát (baseline cuối Sprint-02)

| Hạng mục | Giá trị | Kiểm chứng |
| --- | --- | --- |
| `main` | `6b272b1` *Delete postman/mocks/new-mock directory*, trên đó `6410d1d` *Release: Merge Sprint 02 into main (#27)* ← `596291f` (`K0H2-15`, PR `#26`) ← `f3510cd` (#24) | `git log --oneline -5 main` |
| Tag | `v1.1.0-sprint02` **chưa tạo** — `git tag --list` rỗng khi kiểm 27/12/2026 (việc còn lại của Sprint-02, `Week_2_Report.md` §9.4) → **`K0H2-17`**, tạo trước khi tách `Sprint-03` | `git tag --list` |
| Nhánh `Sprint-03` | **chưa tồn tại** — `git branch -a` chỉ có `main`, `Sprint-01`, `Sprint-02`, các nhánh `K0H2-*`, `sync/sprint-02-appt` và 2 nhánh cứu hộ `backup-before-restore`, `rescue-old-Sprint-01` → **`K0H2-17`** | `git branch -a` |
| Hạ tầng DB test | **đã xong 26/12/2026** ở `K0H2-15` (15A): harness **38/38 pass**; 770 test = **764 passed, 6 `expected fail`, 0 failed, 0 skipped** trên DB test riêng | `npm --prefix server run test:datatest:strict` |
| Test server | 70 file / 770 test: **726 pass, 6 `expected fail`, 38 skip** — chỉ khi **thiếu** `DATATEST_HARNESS` (hết skip khi bật, xem dòng trên) | `npm --prefix server test` |
| Test client / script | 14 test / 23 test | `npm --prefix client test`, `npm run test:scripts` |
| Bộ đặc tả `_DataTest` | 20 file / **263 case**: 257 `Passed`, **6 `Failed`**, 0 `Not Run`; **81 case `expected.status = 400`, 5 case `expected.status = 422`** (kiểm 27/12/2026; riêng `_examples/example.json` 2 case mẫu, không tính) | đếm `executionStatus` |
| Nợ Sprint-01 | 6 test `it.fails` (`admin.kyc.test.ts` ×4, `user.kyc.test.ts` ×2) — vẫn `expected fail` | `server/tests/` |
| Nợ nhánh `K0H2-6` | **đã hợp nhất** (26/12/2026): phần còn giá trị của commit `8604ded` — bỏ `capture` `data.0.*` ở `AUTH-RBAC-011`, `AUTH-RBAC-013`, `AUTH-RBAC-024`, `AUTH-RBAC-031` và ghi chú lý do — đã có trong `docs/_DataTest/auth/auth-rbac.json`; các hunk còn lại đã có từ `K0H2-15` | `git show 8604ded`, `auth-rbac.json` |
| `docs/_Postman` | **203 request / 26 folder** — đã có sẵn `06. Appointments` (3), `07. Rental requests` (3), `08. Occupancy, meter readings & Invoices` (8), `13. Occupancy declarations` (7) → `K0H2-18` phải **đối chiếu trước**, không viết trùng | đếm `*.request.yaml` |
| Baseline `<img>` client | `scripts/client-img-baseline.json`: **17 `<img>` / 8 file** | `npm run audit:client-img --strict` |
| Nợ Sprint-02 `BL-4`, `BL-7` | **đã xong**: `postman/` không còn file nào trên `main` (`6b272b1`), `docs/_DataTest/admin/.gitkeep` đã xoá, `type=semver,pattern={{version}}` có ở cả `backend-ci.yml` và `frontend-ci.yml` | `Test-Path postman`, `Select-String metadata-action` |

## 3. Bảng task Sprint 03 (chốt từ Sprint-02, cập nhật 27/12/2026)

`K0H2-15`, `K0H2-16`, `K0H2-18`…`K0H2-23` là các task được **lập trong Sprint-02** (Backlog `BL-8`…`BL-14`);
`K0H2-24` là task **hồi quy bắt buộc** theo luật ở [`Report/README.md`](./README.md);
`K0H2-17` và `K0H2-25` là **hai task bổ sung ngày 27/12/2026** cho việc đã có trong DoD nhưng
**chưa có mã** (tag/nhánh xuất phát · chốt báo cáo + release).

| Mã | Nội dung | Người phụ trách | Ưu tiên | Ước lượng | Nguồn |
| --- | --- | --- | --- | ---: | --- |
| K0H2-17 | **Mốc xuất phát (ngày đầu)** — **xong phần chính 28/12/2026**: tag `v1.1.0-sprint02` trên `6b272b1` + nhánh `Sprint-03` tách từ `main` @ `fadb455` đã có trên `origin`; còn lại: xác nhận 4 workflow xanh trên PR đầu tiên vào `Sprint-03` | Lê Nam Khánh | **P0** | 1 h | tách từ `K0H2-15` (15B) |
| K0H2-24 | **Regression bắt buộc đầu sprint**: chạy lại toàn bộ test Sprint-02 (70 file / 770 test server + 14 test client + 23 test script + 263 case `_DataTest`) | Nguyễn Thị Thanh Trúc | **P0** | 3 h | Luật hồi quy |
| K0H2-16 | Thống nhất mã lỗi validate: `validate.middleware.ts` trả **422** + cập nhật test/DataTest đang kỳ vọng 400 | Lê Văn Tùng | **P0** | 8 h | BL-8 |
| K0H2-15 | **15A — Done 26/12/2026** (PR `#23`, `793529f`): `DATATEST_HARNESS=1` trong CI + DB test riêng → còn lại **verify + đóng Jira** (phần chưa làm đã tách sang `K0H2-17`) | Lê Nam Khánh | P1 | 3 h | BL-9, BL-13 |
| K0H2-18 | **Đối chiếu** route ↔ `docs/_Postman` rồi bổ sung request còn thiếu (folder `06`/`07`/`08`/`13` đã có sẵn) | Lê Đăng Khoa | P1 | 5 h | BL-10 |
| K0H2-23 | Chạy lại toàn bộ 263 case trên DB dev + sinh lại Excel 20 sheet + chốt trạng thái | Nguyễn Thị Thanh Trúc | P1 | 5 h | — |
| K0H2-25 | Chốt `Week_3_Report.md` v1.2 (7 phần kiểm thử + §5.6 regression) + merge `Sprint-03` → `main` + tag `v1.2.0-sprint03` + đóng Sprint 03 trên Jira | Khánh (chốt) · Trúc (số liệu) | P1 | 3 h | DoD §10 |
| K0H2-22 | Script/CI tạo lại fixture `appointment/*` trước khi chạy harness | Phan Quốc Hùng | P3 | 2 h | BL-14 |
| K0H2-21 | `authLimiter` chỉ đếm đăng nhập **thất bại** + ghi chú vận hành | Nguyễn Quang Huy | P3 | 2 h | BL-13 (R5) |
| K0H2-20 | Dọn 17 cảnh báo `@next/next/no-img-element` (8 file) → `next/image`, baseline `<img>` về 0 | Nguyễn Quang Huy | P3 | 4 h | BL-11 |
| K0H2-19 | Test tầng service cho nhánh chặn tự đặt lịch (`appointment.service.ts:113-115`) | Lê Đăng Khoa | P3 | 1 h | BL-12 (R3) |
| | **Tổng** | 6 người | | **37 h** | |

**Thứ tự bắt buộc (đường găng):** `K0H2-17` (tag + nhánh, chặn **mọi** PR) →
`K0H2-24` (ngày 1, không phụ thuộc gì) → `K0H2-16` (P0, chặn `K0H2-23`) →
`K0H2-23` (chốt 263/263) → `K0H2-18` / `K0H2-19` / `K0H2-20` / `K0H2-21` / `K0H2-22` làm song song →
`K0H2-25` (chốt báo cáo + release).
(Phần hạ tầng DB test của `K0H2-15` **đã xong 26/12/2026** nên không còn chặn `K0H2-22`.)

**Lịch sử mã task (để không phải tra lại):** `K0H2-14` **gộp vào** `K0H2-15`; `K0H2-17` từng bị
**đổi mã thành** `K0H2-15` ngày 26/12/2026 (commit `5d10bc9`, khi hạ tầng còn gộp chung) — nay
**dùng lại `K0H2-17`** cho phần **chưa làm** của hạ tầng (tag + nhánh) để **không phải mở lại**
task `K0H2-15` đã Done.

**Dải mã Sprint 03 — liền mạch, không nhảy số:** Jira cấp key **tuần tự** (tăng liên tục, không thể
"để dành" số trước) nên Sprint 03 dùng đúng dải liền **`K0H2-15`…`K0H2-25`** — 11 task, 11 số liền
nhau: `K0H2-15`, `K0H2-16`, `K0H2-17`, `K0H2-18`, `K0H2-19`, `K0H2-20`, `K0H2-21`, `K0H2-22`,
`K0H2-23`, `K0H2-24`, `K0H2-25`. `K0H2-25` (**chốt báo cáo + release**) là **số kế tiếp** ngay sau
`K0H2-24` — issue mới duy nhất phải tạo trong Sprint 03; Sprint 04 nhận tiếp **`K0H2-26`…`K0H2-30`**
(§11). Nếu khi tạo issue Jira cấp số khác dự kiến thì **ghi lại key thật** vào tài liệu, không tự
suy diễn số.

## 4. Làm rõ từng task (phạm vi, việc phải làm, tiêu chí Done)

### K0H2-24 — Regression Sprint-02 (P0, Trúc, ngày đầu sprint)

- **Vì sao:** luật hồi quy — sprint mới **phải** chạy lại test sprint trước *trước khi bắt
  đầu* công việc mới và báo kết quả ngay trong báo cáo sprint mới.
- **Việc phải làm:** `npm --prefix server test` (70 file / 770 test) · `npm --prefix client
  test` (14) · `npm run test:scripts` (23) · `DATATEST_HARNESS=1` với `DATATEST_REPORT_DIR`
  · đối chiếu 263 case `_DataTest` · ghi bảng vào `Week_3_Report.md` **§5.6**.
- **Tiêu chí Done:** ghi rõ số file/test, **pass / fail / skip / `expected fail`**, kết luận
  **`0` test Sprint-02 hỏng mới**; ca hỏng phải có nguyên nhân + mã `BL-*`.
- **Lưu ý:** 38 skip và 6 `expected fail` **đã biết từ Sprint-02** — ghi đúng là nợ cũ, không
  tính là hỏng mới. Chạy **có** `DATATEST_HARNESS=1` (đã bật được từ 26/12/2026 — `K0H2-15`) thì
  kỳ vọng **0 skipped**: 770 test = 764 passed / 6 `expected fail` / 0 failed.

### K0H2-16 — Thống nhất mã lỗi validate về 422 (P0, Tùng)

- **Bằng chứng (đã kiểm trong code):** `server/src/middlewares/validate.middleware.ts:22`
  trả `res.status(400)`; còn 3 chỗ trả 400 trực tiếp (`admin.controller.ts:23`,
  `admin.controller.ts:56`, `user.controller.ts:41`) — **không** thuộc phạm vi validate.
- **6 case `Failed` có 2 nguyên nhân khác nhau** *(kiểm lại 27/12/2026: đúng **81 case** `expected.status = 400`, **5 case** `expected.status = 422` và cả 5 đang `Failed`; `INV-EP-001` có `expected.status = 200` nên không nằm trong nhóm 422)*:
  - 5 case do 400 ↔ 422: `METER-BVA-001`, `METER-BVA-002`, `METER-BVA-003`, `INV-EP-002`,
    `OCC-EP-011` → sửa middleware là xong;
  - 1 case khác nguyên nhân: `INV-EP-001` (`otherFee` rỗng bị coi là "không phải số") →
    chuẩn hoá chuỗi rỗng trước khi ép số (`resource.validation.ts:245`, `numeric.ts:28`).
- **Việc phải làm:** (1) đổi mã trả về của middleware sang `422`, giữ nguyên body
  `{ success:false, message:'Dữ liệu không hợp lệ', errors:[{field,message}] }`; (2) rà
  **81 case `_DataTest` đang `expected.status = 400`** (chỉ có **5 case** đang kỳ vọng 422
  và cả 5 đang `Failed`) → đổi sang 422 nếu lỗi đến từ middleware, giữ 400 nếu là lỗi
  nghiệp vụ khác; (3) sửa **14 assert `toBe(400)` trong 3 file test**
  (`tests/controllers/post-moderation.rbac.test.ts`,
  `tests/controllers/post.search.controller.test.ts`, `tests/services/contract.rbac-http.test.ts`);
  (4) chạy lại 770 test + harness + 263 case.
- **Sản phẩm:** `validate.middleware.ts` + `resource.validation.ts`/`numeric.ts` + các case
  JSON liên quan + 3 file test + Excel sinh lại.
- **Tiêu chí Done:** **263/263 `Passed`, 0 `Failed`**; `npm --prefix server test` không có
  test đỏ; mọi lỗi Zod đi qua middleware đều trả 422.

### K0H2-15 — Harness DataTest chạy trong CI trên DB test riêng (P1, Khánh) — **15A Done 26/12/2026**

- **Bằng chứng:** `.github/workflows/backend-ci.yml` đã có service `postgres:16` với DB
  `rental_test` nhưng **không** đặt `DATATEST_HARNESS` → 4 suite DataTest (38 test) bị skip;
  chạy tay hiện dùng chung DB dev Supabase.
- **Việc phải làm:** thêm `DATATEST_HARNESS=1`, `DATABASE_URL_TEST`, bước `prisma db push`
  + seed + fixture trước khi test; script `test:datatest`; `.env.test.example`.
- **Tiêu chí Done:** CI xanh và **0 skip**; không ghi vào DB dev.
- **Đã làm (26/12/2026, Khánh) — Done:**
  - DB test riêng: Supabase project `cfmitdwalbqolhjjtxle`, nối qua **session pooler IPv4**
    `aws-0-eu-west-1.pooler.supabase.com:5432` (host `db.<ref>.supabase.co` chỉ có IPv6 →
    `P1001`); đã `prisma db push` + seed lên DB này.
  - `server/scripts/test-env.js` (`loadTestEnv`): `DATABASE_URL_TEST` → `server/.env.test` →
    `server/.env` (biến không phải DB); **từ chối chạy nếu `DB_URL` trùng DB dev**.
  - `server/scripts/init-test-db.js` (`db:test:init|push|seed`), `run-datatest.js`
    (`test:datatest`, `test:datatest:strict`), `init-test-env.js` (`db:test:env`) +
    template `server/.env.test.example`; `run-tests.js` dùng `loadTestEnv()`.
  - `server/prisma/seed.ts` thêm 1 `RoomType` (`Phòng trọ tiêu chuẩn`) — harness cần
    `@roomType.id`, thiếu là `prepareResources` ném "Thiếu roomType trong DB".
  - `server/src/config/db.ts`: `transactionOptions: { maxWait: 15000, timeout: 25000 }` —
    mặc định 2s/5s gây `P2028` giả cho test khoá hàng `R4a/R4b`.
  - `.github/workflows/backend-ci.yml`: đặt `DATATEST_HARNESS=1`, `DATATEST_STRICT=1`,
    `DATATEST_REPORT_DIR`, `DATABASE_URL_TEST: ${{ secrets.DATABASE_URL_TEST || <container> }}`,
    `concurrency: datatest-db`, upload artifact `datatest-report`.
  - **Kết quả:** 4 suite harness **38/38 pass** (`npm run test:datatest:strict`);
    toàn bộ suite server với `DATATEST_HARNESS=1` + `DATATEST_STRICT=1` trên DB test:
    **70 file / 770 test — 764 passed, 6 `expected fail`, 0 failed, 0 skipped**
    (268,8 giây) → **0 skip**; chi tiết ở [`../TESTING.md`](../TESTING.md) §2, §6.
  - **Còn lại (15B) → đã tách thành `K0H2-17`:** tag `v1.1.0-sprint02` và nhánh `Sprint-03`
    **chưa được tạo** (kiểm 27/12/2026: `git tag --list` rỗng, `git branch -a` không có
    `Sprint-03`) — xem §4 `K0H2-17`. `K0H2-15` **giữ nguyên trạng thái Done**, chỉ còn verify +
    đóng Jira.

### K0H2-17 — Mốc xuất phát: tag `v1.1.0-sprint02` + nhánh `Sprint-03` (P0, Khánh, ngày đầu sprint)

- **Vì sao:** `K0H2-15` (15A) đã Done 26/12/2026 và đã merge (`793529f`, PR `#23`) nhưng **tag
  `v1.1.0-sprint02` chưa có** (`git tag --list` rỗng) và **nhánh `Sprint-03` chưa tồn tại**
  (`git branch -a` chỉ có `main`, `Sprint-01`, `Sprint-02`, các nhánh `K0H2-*`, 2 nhánh cứu hộ
  `backup-before-restore`, `rescue-old-Sprint-01` và `sync/sprint-02-appt`) → nhóm **chưa có mốc
  so sánh** và **chưa có nhánh đích** cho PR.
- **Việc phải làm:** (1) tạo **annotated tag `v1.1.0-sprint02`** trên `main` @ `6b272b1` (quy ước
  `v<major>.<minor>.0-sprint<NN>` ở [`Report/README.md`](./README.md)) và push tag; (2) tách nhánh
  `Sprint-03` từ `main` **sau** khi có tag, push nhánh; (3) nhắc lại quy ước PR trong nhóm: nhánh
  `K0H2-XX` → PR vào `Sprint-03`, tiêu đề `K0H2-XX [TAG] ...`, squash merge; (4) xác nhận 4
  workflow (`backend-ci.yml`, `frontend-ci.yml`, `sonarqube.yml`, `codeceptjs-e2e.yml`) xanh trên
  PR đầu tiên vào `Sprint-03` và **không** publish image ngoài ý muốn (job `publish` chỉ chạy với
  `refs/heads/main` hoặc `refs/tags/v*`).
- **Tiêu chí Done:** tag `v1.1.0-sprint02` **có trên `origin`**; nhánh `Sprint-03` **có trên
  `origin`**; lịch sử `main` không đổi (`6b272b1`); CI xanh trên PR đầu tiên; **không** sửa code
  nghiệp vụ trong task này.
- **Đã làm (28/12/2026, Khánh) — xong phần tag + nhánh:**
  - `git tag -a v1.1.0-sprint02 6b272b1` (annotated, tagger `HAWKISME-KW`) rồi
    `git push origin refs/tags/v1.1.0-sprint02` → `git ls-remote --tags origin v1.1.0-sprint02`:
    tag object `76d08cd` → `refs/tags/v1.1.0-sprint02^{}` = **`6b272b1`**. Tag đặt trên **baseline
    cuối Sprint-02** đúng như §4 (`main` lúc tạo tag đã đi thêm 7 commit **chỉ sửa tài liệu** lên
    `fadb455` nên **không** lấy `fadb455` làm mốc Sprint-02, cũng **không** đổi lịch sử `main`).
  - `git branch Sprint-03 main` + `git push -u origin Sprint-03` **sau** khi tag đã lên `origin`
    → `git ls-remote --heads origin Sprint-03` = **`fadb455`** (trùng `main`, chưa có commit nào
    của Sprint-03).
  - Quy ước PR nhắc lại cho nhóm: nhánh `K0H2-XX` → PR vào **`Sprint-03`**, tiêu đề
    `K0H2-XX [TAG] ...`, **squash merge**; job `publish` chỉ chạy với `refs/heads/main` hoặc
    `refs/tags/v*` → PR vào `Sprint-03` **không** publish image (chỉ push `main` / tag `v*` mới publish).
  - Không sửa code nghiệp vụ: commit của task này chỉ cập nhật tài liệu `Sprint_3_Plan.md`.
  - **Còn lại:** mở PR đầu tiên vào `Sprint-03` (nhánh `K0H2-17` → `Sprint-03`) để xác nhận 4
    workflow (`backend-ci.yml`, `frontend-ci.yml`, `sonarqube.yml`, `codeceptjs-e2e.yml`) xanh —
    local không có `gh` CLI nên PR phải mở trên web.
- **Ghi chú mã:** `K0H2-17` từng bị đổi thành `K0H2-15` (commit `5d10bc9`, 26/12/2026) khi hạ tầng
  còn gộp chung; nay dùng lại `K0H2-17` cho phần **chưa làm**, `K0H2-15` giữ trạng thái Done.

### K0H2-18 — Đối chiếu & bù Postman request cho endpoint Sprint-02 (P1, Khoa)

- **Bằng chứng (kiểm lại 27/12/2026 — khác bản 25/12):** collection **đã có sẵn**
  `06. Appointments` (3 request), `07. Rental requests` (3),
  `08. Occupancy, meter readings & Invoices` (8), `13. Occupancy declarations` (7) — tổng
  **203 request / 26 folder nghiệp vụ**. Đối chiếu thử nhóm admin: `admin.route.ts` **24 endpoint**
  và cả 3 endpoint `/admin/posts*` đều đã có request (`22. Admin` 22 request +
  `Approve roommate post (ADMIN, early)` ở `04. Posts` + `Delete post (ADMIN)` ở `25. Cleanup`) →
  **nhóm admin không thiếu**. Toàn server: **29 file route / 174 dòng khai báo `router.<method>(`**
  ↔ 203 request. Vì vậy **không viết trùng**, phải **đối chiếu trước rồi chỉ bù phần thiếu**.
- **Việc phải làm:** (1) lập **bảng đối chiếu route ↔ request** cho ≥ 5 nhóm endpoint Sprint-02 +
  admin (đính trong PR comment); (2) mỗi endpoint thiếu → thêm file `.request.yaml` (YAML v3, đúng
  `order`, mô tả tiếng Việt, quyền cần có, trạng thái mong đợi), thêm biến environment nếu cần
  (giữ thứ tự alphabet + cập nhật bảng biến trong [`../_Postman/README.md`](../_Postman/README.md));
  (3) `npm run postman:export` sinh lại JSON v2.1 (**không sửa tay file JSON**), export lần 2 phải
  ra diff sạch; (4) cập nhật số request / folder / biến trong `docs/_Postman/README.md`;
  (5) giữ `npm run test:scripts` **23/23**.
- **Tiêu chí Done:** **0 endpoint backend chưa có request** (bảng đối chiếu đính kèm) — **không**
  còn tiêu chí "≥ 25 request"; YAML v3 và JSON v2.1 khớp nhau sau export; không có token/mật
  khẩu/UUID thật; không hardcode email/UUID (dùng `{{biến}}` + `pm.environment.set`). Nếu đối chiếu
  xong **không thiếu request nào** → ghi rõ *"0 request thiếu — đóng `BL-10` kèm bảng đối chiếu"*,
  cập nhật mô tả Jira, **không** thêm request cho đủ số.

### K0H2-19 — Test nhánh chặn tự đặt lịch (P3, Khoa)

- **Bằng chứng:** nhánh `landlordId === tenantId` ở `appointment.service.ts:112-115` chưa
  có test (R3, `Week_2_Report.md` §6.2).
- **Tiêu chí Done:** +3 test ở tầng service, nhánh được chạy thật (có coverage).
- **Lưu ý (kiểm 27/12/2026):** nhánh này **không tới được qua HTTP** — precondition `own_room_exists`
  trong [`../_DataTest/README.md`](../_DataTest/README.md) ghi route chỉ mở cho `TENANT`, còn HTTP
  trả `"Phòng hiện không sẵn sàng để xem"` do rơi vào lịch chặn khác → test phải **gọi thẳng
  `appointmentService.create`** (không qua controller); dòng cần phủ là **113–115**.

### K0H2-20 — Dọn 17 cảnh báo `no-img-element` (P3, Huy)

- **Bằng chứng (kiểm lại 27/12/2026 — khớp baseline):** `client lint` 0 error / **17 warning** ở 8
  file; `scripts/client-img-baseline.json` ghi **17 `<img>` / 8 file**: `app/(tenant)/page.tsx` 7,
  `app/admin/landlords/kyc/[id]/page.tsx` 3, `app/(tenant)/rooms/map/page.tsx` 2, và 5 file còn lại
  1 mỗi file (`rooms/[id]/apply`, `rooms/[id]/book-viewing`, `tenant/appointments`,
  `tenant/favorites`, `tenant/rental-requests`).
- **Việc phải làm:** chuyển sang `next/image`, cập nhật baseline.
- **Tiêu chí Done:** `npm --prefix client run lint` **0 error / 0 warning**;
  `npm run audit:client-img --strict` đạt baseline 0.

### K0H2-21 — `authLimiter` chỉ đếm đăng nhập thất bại (P3, Huy)

- **Bằng chứng:** R5 (`Week_2_Report.md` §6.2) — limiter đếm cả lần đăng nhập thành công.
- **Tiêu chí Done:** 20 lần đăng nhập hợp lệ liên tiếp không bị 429; có test; ghi chú vận hành.

### K0H2-22 — Fixture `appointment/*` tự động (P3, Hùng)

- **Bằng chứng:** harness cần 2 tin `RENT_OUT` của phòng `803`
  (`npm --prefix server run db:appt:fixtures`, chỉ chạy tay trên DB dev).
- **Tiêu chí Done:** script `seed-appointment-fixtures.js` + bước CI; harness chạy được trên
  DB **sạch**, không cần seed tay (BL-14).

### K0H2-23 — Chốt lại 263 case + Excel (P1, Trúc)

- **Việc phải làm:** chạy lại toàn bộ 263 case sau khi Tùng sửa 422, ghi
  `executionStatus` / `actualResult` / `notes`, sinh Excel 20 sheet bằng
  `npm run excel:generate`.
- **Tiêu chí Done:** 263/263 có trạng thái; Excel khớp `_DataTest` (0 lệch).

### K0H2-25 — Chốt báo cáo tuần 3 v1.2 + merge/tag `v1.2.0-sprint03` (P1, Khánh + Trúc)

- **Vì sao:** `Week_3_Report.md` là **đầu ra bắt buộc** của Sprint-03 (§0, §10) nhưng bảng task
  Sprint-02 không có mã nào cho việc viết báo cáo + release; hiện `docs/Report/` mới có `README.md`,
  `Sprint_3_Plan.md`, `Week_1_Report.md`, `Week_2_Report.md` — **chưa có `Week_3_Report.md`**.
- **Việc phải làm:** (1) viết `Week_3_Report.md` **v1.2** theo khung `Week_2_Report.md`: bảng phiên
  bản, *Đọc nhanh*, bảng đóng góp **6/6 thành viên** (Huy ghi **0%** nếu không có commit), bảng đóng
  góp theo tuần 1 → 3, chi tiết từng người, **mục Kiểm thử đủ 7 phần** (§5.1–§5.7, gồm **§5.6
  regression `K0H2-24`**), bug phát hiện + thiên hướng, kiểm chứng CI/CD, quyết định merge + version,
  **kế hoạch Sprint 04** (`K0H2-26`…`K0H2-30`), mục *Tự kiểm tra lại*; (2) cập nhật
  [`Report/README.md`](./README.md) (dòng `Week_3_Report.md` + bảng *Phiên bản tài liệu theo tuần*:
  Tuần 3 → `v1.2`, tag `v1.2.0-sprint03`, 01/01/2027) và [`../README.md`](../README.md) +
  [`../../README.md`](../../README.md) nếu số liệu đổi; (3) merge `Sprint-03` → `main` theo quy ước
  `Release: Merge Sprint 03 into main (#NN)`, tạo + push tag **`v1.2.0-sprint03`**; (4) xác nhận CI
  xanh trên `main` và trên tag, image publish kèm tag semver (`type=semver,pattern={{version}}` đã
  bật ở cả 2 workflow — **chỉ kiểm chứng, không sửa workflow**); (5) đóng **Sprint 03** trên Jira.
- **Tiêu chí Done:** báo cáo v1.2 được **review nhóm trước khi merge**; số liệu trong báo cáo **khớp
  số thật và tái lập được bằng lệnh** (§12); `M1`–`M5` (§1) ghi rõ đạt/không; nợ cũ được ghi lại
  (6 test `it.fails`, 5 case `Failed` nếu `K0H2-16` chưa xong); tag `v1.2.0-sprint03` có trên
  `origin`; Sprint 03 đóng trên Jira.

## 5. Lịch thực hiện theo ngày (dự kiến)

| Ngày | Việc chính | Ai |
| --- | --- | --- |
| 26/12 (T7) | **Đã xong:** `K0H2-15` (15A) — merge `793529f` (PR `#23`). **Chưa xong:** tag `v1.1.0-sprint02` + nhánh `Sprint-03` → `K0H2-17`; **chạy regression Sprint-02 (`K0H2-24`)** | Khánh (`K0H2-17`), Trúc (`K0H2-24`) |
| 27–28/12 (CN–T2) | **`K0H2-17` tag + nhánh (P0, chặn mọi PR)** → `K0H2-24` regression; `K0H2-16` bước 1–2 (đổi middleware sang 422 + rà 81 case); verify + đóng Jira `K0H2-15` | Khánh, Trúc, Tùng |
| 29/12 (T3) | **Họp giữa sprint**: kiểm tra đường găng, xác nhận ai đã có commit; `K0H2-18` bắt đầu (bảng đối chiếu route ↔ Postman) | Cả nhóm |
| 30–31/12 (T4–T5) | `K0H2-16` bước 3–4 (14 assert + chạy lại 770 test & harness); `K0H2-19`, `K0H2-20`, `K0H2-21`, `K0H2-22` | Tùng, Khoa, Huy, Hùng |
| 01/01 (T6) | `K0H2-23` chốt 263/263 + sinh lại Excel; **`K0H2-25`** viết `Week_3_Report.md` v1.2 (7 phần kiểm thử, §5.6 regression), họp tổng kết, merge `Sprint-03` → `main`, tag `v1.2.0-sprint03`, đóng Sprint 03 | Trúc, Khánh, cả nhóm |

## 6. Kế hoạch kiểm thử Sprint 03 (theo chuẩn 7 phần — số thật điền khi chạy)

| Phần ([`Report/README.md`](./README.md)) | Dự kiến cho Sprint 03 |
| --- | --- |
| 5.1 Mục đích & tiêu chí | Mục đích: đóng `BL-8` (hết 6 case `Failed`), đưa harness vào CI, **không hồi quy**. Tiêu chí vào: baseline §2 tái lập được. Tiêu chí ra: M1–M5 §1 đạt |
| 5.2 Mức độ L1–L5 | L1: 59 file / 669 test (+3 test `K0H2-19`, + test `K0H2-21`) · L2: 63 test · L3: 263 case (mong đợi 263 `Passed`) + harness chạy trong CI · **L4 E2E: đã vào CI** (`codeceptjs-e2e.yml`, smoke `@smoke` + `@auth`, 26/12) · L5: lint 0 warning, baseline `<img>` = 0, SonarQube trong CI (`sonarqube.yml`) |
| 5.3 Độc lập thiết kế test | 81 case cập nhật 400 → 422 do **Tùng** làm (người sửa middleware) → **Bán độc lập (grey-box)**; **Trúc** chạy lại toàn bộ và ghi trạng thái (người ≠ người sửa) → nâng mức độc lập của kết quả |
| 5.4 Môi trường kiểm thử | Local Windows 11 + Node 24.14.0; **DB test riêng** cho harness (`K0H2-15`, Supabase `cfmitdwalbqolhjjtxle` qua session pooler IPv4, sinh `server/.env.test` bằng `npm run db:test:env`); CI `ubuntu-latest` + `postgres:16` (`rental_test`) và `DATABASE_URL_TEST`; seed 4 role + 1 `RoomType`; 4 workflow: `backend-ci.yml`, `frontend-ci.yml`, `sonarqube.yml`, `codeceptjs-e2e.yml`; chi tiết [`../TESTING.md`](../TESTING.md) §6 |
| 5.5 Quá trình test | Nhật ký theo ngày (26/12 → 01/01) — đối chiếu lại được bằng lệnh §12 |
| 5.6 Regression Sprint-02 | **`K0H2-24`**: 70 file / 770 test server + 14 test client + 23 test script + 263 case → kết luận **`0` test Sprint-02 hỏng mới** |
| 5.7 Kết quả tổng hợp | Điền khi chạy: mỗi dòng gắn nhãn L1–L5 |

> Nếu việc đổi 400 → 422 làm một số assert cũ phải sửa, ghi rõ đó là **thay đổi có chủ
> đích** (giống cách `Week_2_Report.md` §5.6 ghi 15 test `[BUG]` và 8 file test đã sửa),
> không tính là hồi quy.

## 7. Truy vết yêu cầu SRS (FR/NFR) — xem §1.7 của SRS

| Task | Yêu cầu SRS liên quan | Ý nghĩa |
| --- | --- | --- |
| `K0H2-16` | `FR-INV-01`, `FR-INV-02`, `FR-OCC-02` | 5 case `Failed` là các ca biên của 3 yêu cầu này; `INV-EP-001` là ca phụ phí rỗng |
| `K0H2-19` | `FR-APPT-01`, `FR-APPT-04` | nhánh chặn chủ nhà tự đặt lịch cho phòng của mình |
| `K0H2-15`, `K0H2-22` | `NFR-MNT-03`, `NFR-MNT-04` | test chạy tự động, dữ liệu test tách khỏi code |
| `K0H2-18` | `NFR-MNT-05` | tài liệu API: Postman collection v3 |
| `K0H2-20` | `NFR-PERF-04`, `NFR-UX-01` | client dùng `next/image`, trạng thái loading/empty/error |
| `K0H2-21` | `NFR-SEC-07` | rate limit theo IP cho `/api/v1` |
| `K0H2-23`, `K0H2-24` | `NFR-MNT-03`, `NFR-MNT-04` | regeneration Excel + chạy lại toàn bộ test/đặc tả |
| `K0H2-17` | `NFR-MNT-05` | mốc phát hành: tag `v1.1.0-sprint02` + nhánh `Sprint-03` — điều kiện để CI publish image theo semver (`type=semver,pattern={{version}}`) |
| `K0H2-25` | `NFR-MNT-03`, `NFR-MNT-05` | chốt báo cáo sprint (mục Kiểm thử 7 phần) + release `v1.2.0-sprint03` |

## 8. Phân bổ theo người (tuần 3)

| Thành viên | Task | Ước lượng | Ghi chú |
| --- | --- | ---: | --- |
| Lê Nam Khánh | `K0H2-17`, `K0H2-15` (verify/đóng), `K0H2-25` (chốt) | 6 h | `K0H2-17` ngày đầu (tag + nhánh, chặn mọi PR); `K0H2-15` **đã Done 26/12** — chỉ verify + đóng Jira; `K0H2-25` chốt báo cáo + release; review PR cả nhóm |
| Lê Đăng Khoa | `K0H2-18`, `K0H2-19` | 6 h | Tiếp nối module appointment/rental-request (`K0H2-11`) |
| Nguyễn Thị Thanh Trúc | `K0H2-24`, `K0H2-23`, `K0H2-25` (số liệu) | 9 h | Regression ngày đầu; chốt trạng thái sau khi Tùng sửa 422; số liệu §5.1–§5.7 cho báo cáo tuần 3 |
| Phan Quốc Hùng | `K0H2-22` | 2 h | Fixture cho harness — tiếp nối `K0H2-12` |
| Lê Văn Tùng | `K0H2-16` | 8 h | P0 của sprint — chủ sở hữu 6 case `Failed` |
| Nguyễn Quang Huy | `K0H2-20`, `K0H2-21` | 6 h | **Bắt buộc ≥ 1 commit/PR** trong tuần 3; không có thì báo cáo tuần 3 ghi **0%** |
| | **Tổng** | **37 h** | |

## 9. Rủi ro & đối sách

| Rủi ro | Khả năng | Đối sách |
| --- | --- | --- |
| Đổi 400 → 422 ảnh hưởng 81 case `_DataTest` + 14 assert (`K0H2-16`) | Cao | Làm P0 từ ngày 2; chạy lại 770 test sau mỗi bước; nếu phải giữ 400 thì chốt lại với mentor và cập nhật Jira + đặc tả |
| `INV-EP-001` (chuỗi rỗng) cần **quyết định nghiệp vụ**: `""` là bỏ qua hay là lỗi? | Trung bình | Chốt trong họp giữa sprint 29/12; nếu là lỗi thì sửa đặc tả case thay vì sửa code |
| DB dev bị ghi bởi harness/seed | Trung bình | `K0H2-15` tách DB test **trước** khi bật harness trong CI |
| Thành viên không có bàn giao (Huy 0% ở tuần 2) | Trung bình | Giao 2 task nhỏ P3 + nhắc trong họp 29/12; báo cáo tuần 3 vẫn ghi 0% nếu không có commit (đúng quy ước) |
| **Tag `v1.1.0-sprint02` + nhánh `Sprint-03` chưa có** (kiểm 27/12/2026) → nhóm chưa có mốc so sánh, PR chưa có nhánh đích | **Cao** | `K0H2-17` làm **ngày đầu** (P0), **trước** khi ai mở PR; tag tạo trước rồi mới tách nhánh |
| `docs/_Postman` **đã có 203 request** (folder `06`/`07`/`08`/`13` đã sẵn) nên `K0H2-18` có thể không còn request nào thiếu | Trung bình | Đối chiếu route ↔ Postman **trước** khi viết; nếu 0 thiếu thì đóng `BL-10` kèm bảng đối chiếu + cập nhật mô tả Jira, **không** thêm request cho đủ số |

## 10. Definition of Done của Sprint 03

- [ ] `263/263` case `_DataTest` `Passed`, `0 Failed`, `0 Not Run`; Excel 20 sheet sinh lại bằng `npm run excel:generate`
- [x] CI chạy cả harness DataTest; không còn 38 test skip vì thiếu biến môi trường (26/12/2026 — `K0H2-15`, harness 38/38 pass trên DB test riêng)
- [x] `K0H2-17`: tag `v1.1.0-sprint02` + nhánh `Sprint-03` **có trên `origin`** (chặn mọi PR) — xong 28/12/2026: tag annotated trên `6b272b1`, nhánh `Sprint-03` tách từ `main` @ `fadb455`
- [ ] `npm --prefix client run lint` 0 error / 0 warning; `audit:client-img --strict` đạt baseline 0
- [ ] `npm --prefix server test`, `npm --prefix client test`, `npm run test:scripts` xanh
- [ ] `K0H2-24` chạy xong ngay ngày đầu, kết quả ở `Week_3_Report.md` §5.6: **0 test Sprint-02 hỏng mới**
- [ ] `K0H2-25`: `Week_3_Report.md` **v1.2**: 6/6 thành viên, đóng góp theo tuần (tuần 1 → 3), chi tiết từng người, **mục Kiểm thử đủ 7 phần**, kế hoạch Sprint 04
- [ ] `K0H2-25`: merge `Sprint-03` → `main`, tag `v1.2.0-sprint03`, đóng Sprint 03 trên Jira
- [ ] Nợ cũ được ghi rõ, không "làm mất": 6 test `it.fails` (Sprint-01) + **L4 E2E**: workflow `codeceptjs-e2e.yml` đã thêm 26/12/2026 nhưng **chưa có bằng chứng chạy xanh** (tuần 2 chưa chạy — `Week_2_Report.md` §5.2)

## 11. Không nằm trong Sprint 03 — định hướng Sprint 04

> Mã dự kiến **`K0H2-26`…`K0H2-30`** — nhận tiếp ngay sau `K0H2-25` của Sprint 03 (Jira cấp key
> tuần tự; các issue này **chưa tạo** nên số có thể lệch nếu phát sinh task mới trong Sprint 03).

| Mã dự kiến | Nội dung | Căn cứ |
| --- | --- | --- |
| K0H2-26 | **Regression bắt buộc**: chạy lại toàn bộ test Sprint 03, ghi vào `Week_4_Report.md` §5.6 | Luật hồi quy |
| K0H2-27 | Đưa **L4 E2E (CodeceptJS smoke)** vào CI — **đã thêm `.github/workflows/codeceptjs-e2e.yml` ngày 26/12/2026** (container `postgres:16` + seed + `node dist/server.js` + `npx codeceptjs run --steps`, artifact `codeceptjs-output`) | L4 chưa chạy ở tuần 2 (`Week_2_Report.md` §5.2) |
| K0H2-28 | Dọn cột legacy `agent_id` + giá trị enum `Role` cũ khỏi Prisma bằng migration | SRS §6.2 chỉ còn 4 role `ADMIN`/`LANDLORD`/`TENANT`/`STAFF` |
| K0H2-29 | Bổ sung đặc tả `_DataTest` + test cho module chưa có: chat, bảo trì, review, ticket & tranh chấp, ở ghép, quản lý nhân viên | Đối chiếu SRS §7 với 20 file `_DataTest` hiện có |
| K0H2-30 | Chốt báo cáo tuần 4 (v1.3) + kế hoạch Sprint 05 | Quy ước báo cáo |

## 12. Tự kiểm chứng kế hoạch

```powershell
cd d:\RENTALMANAGEMENT-KCPM
git log --oneline -5 main          # 6b272b1 ← 6410d1d (Release Sprint-02 #27) ← f3510cd (#24) ← 793529f (K0H2-15, #23) ← 8cd3e5b (#18)
git tag --list                     # rỗng → v1.1.0-sprint02 chưa tạo (K0H2-17)
git branch -a --list 'Sprint-03'   # rỗng → nhánh Sprint-03 chưa tồn tại (K0H2-17)
git show 8604ded --stat            # K0H2-6: chỉ sửa docs/_DataTest/auth/auth-rbac.json (9+, 15-)
Select-String docs\_DataTest\auth\auth-rbac.json -Pattern 'K0H2-6'   # 4 case: 011, 013, 024, 031
Select-String server\src\middlewares\validate.middleware.ts -Pattern 'status\('  # còn trả 400
Get-ChildItem server\tests -Recurse -Filter *.ts | Select-String 'toBe\(400\)' | Measure-Object  # 14 assert / 3 file
Test-Path postman                                                                # False → BL-4 (postman/ trên main) đã xong
(Get-ChildItem 'docs\_Postman\collections\RENTALMANAGEMENT-KCPM API' -Recurse -Filter *.request.yaml | Measure-Object).Count  # 203 request / 26 folder nghiệp vụ
(Get-Content scripts\client-img-baseline.json -Raw | ConvertFrom-Json).total     # 17 <img> / 8 file
(Get-ChildItem server\src\routes -Recurse -Filter *.ts | Select-String '\.(get|post|put|patch|delete)\s*\(' | Measure-Object).Count  # 174 dòng khai báo / 29 file route → đối chiếu ở K0H2-18
```

Đếm lại số case `Failed` và số case kỳ vọng 400/422 (bỏ `_examples/example.json`):

```powershell
$f=0;$c400=0;$c422=0
Get-ChildItem docs\_DataTest -Recurse -Filter *.json | Where-Object { $_.FullName -notmatch '_examples' } |
  ForEach-Object { $j = Get-Content -LiteralPath $_.FullName -Raw -Encoding utf8 | ConvertFrom-Json
    foreach ($c in $j) { if ($c.executionStatus -eq 'Failed') { $f++ }
      if ($c.expected.status -eq 400) { $c400++ }; if ($c.expected.status -eq 422) { $c422++ } } }
"Failed=$f  expected400=$c400  expected422=$c422"   # 6 / 81 / 5
```

## Liên kết

- Báo cáo Sprint-02 (nguồn của kế hoạch này): [`Week_2_Report.md`](./Week_2_Report.md) §11
- Báo cáo Sprint-01: [`Week_1_Report.md`](./Week_1_Report.md)
- Chuẩn báo cáo + luật hồi quy: [`README.md`](./README.md)
- Mức độ kiểm thử / độc lập / môi trường: [`../TESTING.md`](../TESTING.md) §4–§6
- SRS (phân loại FR/NFR): [`../_SRS/SRS-RENTALMANAGEMENT-KCPM.md`](../_SRS/SRS-RENTALMANAGEMENT-KCPM.md) §1.7




