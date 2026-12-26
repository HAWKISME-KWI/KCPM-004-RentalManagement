# Kế hoạch Sprint 03 (tuần 3) — RENTALMANAGEMENT-KCPM

> **Trạng thái: PLAN — chỉ là kế hoạch.** Tài liệu lập ngày 25/12/2026 tại họp tổng kết
> Sprint-02, khi **Sprint-02 vẫn đang là sprint hiện tại**. Trong tài liệu này **không có
> dòng code, test hay commit nào của Sprint-03 được thực hiện** — mọi task lấy từ Backlog
> `BL-8`…`BL-14` ([`Week_2_Report.md`](./Week_2_Report.md) §9.3) cộng **luật hồi quy** của
> [`Report/README.md`](./README.md).

## 0. Thông tin sprint

| Hạng mục | Nội dung |
| --- | --- |
| Sprint | **Sprint 03** — tuần 3 |
| Thời gian | `26/12/2026` (thứ Bảy) → `01/01/2027` (thứ Sáu) |
| Mốc họp | Giữa sprint: thứ Ba `29/12/2026`; tổng kết: thứ Sáu `01/01/2027` |
| Nhánh làm việc | `Sprint-03`, tách từ `main` **sau** khi push + tag `v1.1.0-sprint02` |
| Phiên bản mục tiêu | tài liệu **v1.2**; sản phẩm **`v1.2.0-sprint03`** |
| Người lập | Lê Nam Khánh (leader) — chốt cùng nhóm tại họp 25/12 |
| Đầu ra bắt buộc | `Week_3_Report.md` **v1.2**: 6/6 thành viên, mục Kiểm thử **đủ 7 phần**, §5.6 regression Sprint-02 |
| Tài liệu liên quan | [`Week_2_Report.md`](./Week_2_Report.md) §11 · [`Report/README.md`](./README.md) · [`../TESTING.md`](../TESTING.md) §4–§6 · [`../_SRS/SRS-RENTALMANAGEMENT-KCPM.md`](../_SRS/SRS-RENTALMANAGEMENT-KCPM.md) §1.7 (phân loại FR/NFR) |

## 1. Mục tiêu Sprint 03 (đo được)

| Mã | Mục tiêu | Đo bằng |
| --- | --- | --- |
| M1 | Chốt mã lỗi validate về **422** theo Jira → hết case `Failed` | **263/263** case `_DataTest` `Passed`, `0 Failed`, `0 Not Run` |
| M2 | CI tự chạy harness DataTest trên **DB test riêng** | `0` test bị skip (hiện 38 skip); CI không ghi vào DB dev |
| M3 | Bù nợ tài liệu API cho các module Sprint-02 | `docs/_Postman` có **≥ 25** request cho 5 nhóm endpoint mới |
| M4 | **Không hồi quy** — chạy lại toàn bộ test Sprint-02 ngay ngày đầu | `0` test Sprint-02 hỏng mới, ghi ở `Week_3_Report.md` §5.6 |
| M5 | Hạ cảnh báo chất lượng client về 0 | `client lint` 0 error / 0 warning; baseline `<img>` = 0 |

## 2. Điểm xuất phát (baseline cuối Sprint-02)

| Hạng mục | Giá trị | Kiểm chứng |
| --- | --- | --- |
| `main` | `f3510cd` *Release: Merge Sprint-02 into main (#24)*, trên đó `793529f` (`K0H2-15`, PR `#23`) | `git log --oneline -3 main` |
| Tag | `v1.1.0-sprint02` **chưa tạo** (việc còn lại của Sprint-02, `Week_2_Report.md` §9.4) → tạo trước khi tách `Sprint-03` | `git tag --list` |
| Test server | 70 file / 770 test: **726 pass, 6 `expected fail`, 38 skip** | `npm --prefix server test` |
| Test client / script | 14 test / 23 test | `npm --prefix client test`, `npm run test:scripts` |
| Bộ đặc tả `_DataTest` | 20 file / **263 case**: 257 `Passed`, **6 `Failed`**, 0 `Not Run` (riêng `_examples/example.json` 2 case mẫu, không tính) | đếm `executionStatus` |
| Nợ Sprint-01 | 6 test `it.fails` (`admin.kyc.test.ts` ×4, `user.kyc.test.ts` ×2) — vẫn `expected fail` | `server/tests/` |
| Nợ nhánh `K0H2-6` | **đã hợp nhất** (26/12/2026): phần còn giá trị của commit `8604ded` — bỏ `capture` `data.0.*` ở `AUTH-RBAC-011`, `AUTH-RBAC-013`, `AUTH-RBAC-024`, `AUTH-RBAC-031` và ghi chú lý do — đã có trong `docs/_DataTest/auth/auth-rbac.json`; các hunk còn lại đã có từ `K0H2-15` | `git show 8604ded`, `auth-rbac.json` |

## 3. Bảng task Sprint 03 (chốt từ Sprint-02)

`K0H2-15`, `K0H2-16`, `K0H2-18`…`K0H2-23` là các task được **lập trong Sprint-02** (Backlog `BL-8`…`BL-14`);
`K0H2-24` là task **hồi quy bắt buộc** theo luật ở [`Report/README.md`](./README.md).

| Mã | Nội dung | Người phụ trách | Ưu tiên | Ước lượng | Nguồn |
| --- | --- | --- | --- | ---: | --- |
| K0H2-24 | **Regression bắt buộc đầu sprint**: chạy lại toàn bộ test Sprint-02 (70 file / 770 test server + 14 test client + 23 test script + 263 case `_DataTest`) | Nguyễn Thị Thanh Trúc | **P0** | 3 h | Luật hồi quy |
| K0H2-16 | Thống nhất mã lỗi validate: `validate.middleware.ts` trả **422** + cập nhật test/DataTest đang kỳ vọng 400 | Lê Văn Tùng | **P0** | 8 h | BL-8 |
| K0H2-15 | Bật `DATATEST_HARNESS=1` trong CI + DB test riêng (`DATABASE_URL_TEST`) | Lê Nam Khánh | P1 | 4 h | BL-9, BL-13 |
| K0H2-18 | Bổ sung Postman request cho endpoint Sprint-02 (`appointments`, `rental-requests`, `meter-readings`, `invoices`, `occupancy`) | Lê Đăng Khoa | P1 | 5 h | BL-10 |
| K0H2-23 | Chạy lại toàn bộ 263 case trên DB dev + sinh lại Excel 20 sheet + chốt trạng thái | Nguyễn Thị Thanh Trúc | P1 | 5 h | — |
| K0H2-22 | Script/CI tạo lại fixture `appointment/*` trước khi chạy harness | Phan Quốc Hùng | P3 | 2 h | BL-14 |
| K0H2-21 | `authLimiter` chỉ đếm đăng nhập **thất bại** + ghi chú vận hành | Nguyễn Quang Huy | P3 | 2 h | BL-13 (R5) |
| K0H2-20 | Dọn 17 cảnh báo `@next/next/no-img-element` (8 file) → `next/image`, baseline `<img>` về 0 | Nguyễn Quang Huy | P3 | 4 h | BL-11 |
| K0H2-19 | Test tầng service cho nhánh chặn tự đặt lịch (`appointment.service.ts:112-115`) | Lê Đăng Khoa | P3 | 1 h | BL-12 (R3) |
| | **Tổng** | 6 người | | **34 h** | |

**Thứ tự bắt buộc (đường găng):** `K0H2-24` (ngày 1, không phụ thuộc gì) →
`K0H2-16` (P0, chặn `K0H2-23`) → `K0H2-15` (hạ tầng DB test, chặn `K0H2-22`) →
`K0H2-23` (chốt 263/263) → `K0H2-18` / `K0H2-19` / `K0H2-20` / `K0H2-21` làm song song.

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
  tính là hỏng mới.

### K0H2-16 — Thống nhất mã lỗi validate về 422 (P0, Tùng)

- **Bằng chứng (đã kiểm trong code):** `server/src/middlewares/validate.middleware.ts:22`
  trả `res.status(400)`; còn 3 chỗ trả 400 trực tiếp (`admin.controller.ts:23`,
  `admin.controller.ts:56`, `user.controller.ts:41`) — **không** thuộc phạm vi validate.
- **6 case `Failed` có 2 nguyên nhân khác nhau:**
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

### K0H2-15 — Harness DataTest chạy trong CI trên DB test riêng (P1, Khánh)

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

### K0H2-18 — Postman request cho endpoint Sprint-02 (P1, Khoa)

- **Bằng chứng:** collection `docs/_Postman` chưa có `appointments`, `rental-requests`,
  `meter-readings`, `invoices`, `occupancy`.
- **Việc phải làm:** bổ sung **≥ 25 request** (YAML v3 + JSON v2.1), chạy
  `npm run postman:export`; giữ `npm run test:scripts` 23/23.
- **Tiêu chí Done:** collection export lại khớp; script test xanh.

### K0H2-19 — Test nhánh chặn tự đặt lịch (P3, Khoa)

- **Bằng chứng:** nhánh `landlordId === tenantId` ở `appointment.service.ts:112-115` chưa
  có test (R3, `Week_2_Report.md` §6.2).
- **Tiêu chí Done:** +3 test ở tầng service, nhánh được chạy thật (có coverage).

### K0H2-20 — Dọn 17 cảnh báo `no-img-element` (P3, Huy)

- **Bằng chứng:** `client lint` 0 error / **17 warning** ở 8 file; `scripts/client-img-baseline.json`
  ghi 17 `<img>`.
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

## 5. Lịch thực hiện theo ngày (dự kiến)

| Ngày | Việc chính | Ai |
| --- | --- | --- |
| 26/12 (T7) | Chốt mốc xuất phát: push `main` + tag `v1.1.0-sprint02`, tách nhánh `Sprint-03`; **chạy regression Sprint-02 (`K0H2-24`)** ngay trong ngày | Khánh (tag/nhánh), Trúc (regression) |
| 27–28/12 (CN–T2) | `K0H2-16` bước 1–2 (đổi middleware sang 422 + rà 81 case) — P0; `K0H2-15` dựng DB test riêng | Tùng, Khánh |
| 29/12 (T3) | **Họp giữa sprint**: kiểm tra đường găng, xác nhận ai đã có commit; `K0H2-18` bắt đầu | Cả nhóm |
| 30–31/12 (T4–T5) | `K0H2-16` bước 3–4 (14 assert + chạy lại 770 test & harness); `K0H2-19`, `K0H2-20`, `K0H2-21`, `K0H2-22` | Tùng, Khoa, Huy, Hùng |
| 01/01 (T6) | `K0H2-23` chốt 263/263 + sinh lại Excel; viết `Week_3_Report.md` v1.2 (7 phần kiểm thử, §5.6 regression); họp tổng kết, merge `Sprint-03` → `main`, tag `v1.2.0-sprint03` | Trúc, Khánh, cả nhóm |

## 6. Kế hoạch kiểm thử Sprint 03 (theo chuẩn 7 phần — số thật điền khi chạy)

| Phần ([`Report/README.md`](./README.md)) | Dự kiến cho Sprint 03 |
| --- | --- |
| 5.1 Mục đích & tiêu chí | Mục đích: đóng `BL-8` (hết 6 case `Failed`), đưa harness vào CI, **không hồi quy**. Tiêu chí vào: baseline §2 tái lập được. Tiêu chí ra: M1–M5 §1 đạt |
| 5.2 Mức độ L1–L5 | L1: 59 file / 669 test (+3 test `K0H2-19`, + test `K0H2-21`) · L2: 63 test · L3: 263 case (mong đợi 263 `Passed`) + harness chạy trong CI · **L4 E2E: đã vào CI** (`codeceptjs-e2e.yml`, smoke `@smoke` + `@auth`, 26/12) · L5: lint 0 warning, baseline `<img>` = 0, SonarQube trong CI (`sonarqube.yml`) |
| 5.3 Độc lập thiết kế test | 81 case cập nhật 400 → 422 do **Tùng** làm (người sửa middleware) → **Bán độc lập (grey-box)**; **Trúc** chạy lại toàn bộ và ghi trạng thái (người ≠ người sửa) → nâng mức độc lập của kết quả |
| 5.4 Môi trường kiểm thử | Local Windows 11 + Node 24.14.0; **DB test riêng** cho harness (`K0H2-15`, Supabase `cfmitdwalbqolhjjtxle` qua session pooler IPv4, sinh `server/.env.test` bằng `npm run db:test:env`); CI `ubuntu-latest` + `postgres:16` (`rental_test`) và `DATABASE_URL_TEST`; seed 4 role + 1 `RoomType`; 3 workflow: `backend-ci.yml`, `sonarqube.yml`, `codeceptjs-e2e.yml`; chi tiết [`../TESTING.md`](../TESTING.md) §6 |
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

## 8. Phân bổ theo người (tuần 3)

| Thành viên | Task | Ước lượng | Ghi chú |
| --- | --- | ---: | --- |
| Lê Nam Khánh | `K0H2-15` | 4 h | Hạ tầng CI + DB test; tạo tag/nhánh `Sprint-03`; review PR cả nhóm |
| Lê Đăng Khoa | `K0H2-18`, `K0H2-19` | 6 h | Tiếp nối module appointment/rental-request (`K0H2-11`) |
| Nguyễn Thị Thanh Trúc | `K0H2-24`, `K0H2-23` | 8 h | Regression ngày đầu; chốt trạng thái sau khi Tùng sửa 422 |
| Phan Quốc Hùng | `K0H2-22` | 2 h | Fixture cho harness — tiếp nối `K0H2-12` |
| Lê Văn Tùng | `K0H2-16` | 8 h | P0 của sprint — chủ sở hữu 6 case `Failed` |
| Nguyễn Quang Huy | `K0H2-20`, `K0H2-21` | 6 h | **Bắt buộc ≥ 1 commit/PR** trong tuần 3; không có thì báo cáo tuần 3 ghi **0%** |
| | **Tổng** | **34 h** | |

## 9. Rủi ro & đối sách

| Rủi ro | Khả năng | Đối sách |
| --- | --- | --- |
| Đổi 400 → 422 ảnh hưởng 81 case `_DataTest` + 14 assert (`K0H2-16`) | Cao | Làm P0 từ ngày 2; chạy lại 770 test sau mỗi bước; nếu phải giữ 400 thì chốt lại với mentor và cập nhật Jira + đặc tả |
| `INV-EP-001` (chuỗi rỗng) cần **quyết định nghiệp vụ**: `""` là bỏ qua hay là lỗi? | Trung bình | Chốt trong họp giữa sprint 29/12; nếu là lỗi thì sửa đặc tả case thay vì sửa code |
| DB dev bị ghi bởi harness/seed | Trung bình | `K0H2-15` tách DB test **trước** khi bật harness trong CI |
| Thành viên không có bàn giao (Huy 0% ở tuần 2) | Trung bình | Giao 2 task nhỏ P3 + nhắc trong họp 29/12; báo cáo tuần 3 vẫn ghi 0% nếu không có commit (đúng quy ước) |
| Tag `v1.1.0-sprint02` chưa tạo → nhánh `Sprint-03` mất mốc so sánh | Thấp | Tạo tag **trước** khi tách nhánh (việc ngày 26/12) |

## 10. Definition of Done của Sprint 03

- [ ] `263/263` case `_DataTest` `Passed`, `0 Failed`, `0 Not Run`; Excel 20 sheet sinh lại bằng `npm run excel:generate`
- [x] CI chạy cả harness DataTest; không còn 38 test skip vì thiếu biến môi trường (26/12/2026 — `K0H2-15`, harness 38/38 pass trên DB test riêng)
- [ ] `npm --prefix client run lint` 0 error / 0 warning; `audit:client-img --strict` đạt baseline 0
- [ ] `npm --prefix server test`, `npm --prefix client test`, `npm run test:scripts` xanh
- [ ] `K0H2-24` chạy xong ngay ngày đầu, kết quả ở `Week_3_Report.md` §5.6: **0 test Sprint-02 hỏng mới**
- [ ] `Week_3_Report.md` **v1.2**: 6/6 thành viên, đóng góp theo tuần (tuần 1 → 3), chi tiết từng người, **mục Kiểm thử đủ 7 phần**, kế hoạch Sprint 04
- [ ] Merge `Sprint-03` → `main`, tag `v1.2.0-sprint03`, đóng Sprint 03 trên Jira
- [ ] Nợ cũ được ghi rõ, không "làm mất": 6 test `it.fails` (Sprint-01) + **L4 E2E chưa chạy**

## 11. Không nằm trong Sprint 03 — định hướng Sprint 04

| Mã dự kiến | Nội dung | Căn cứ |
| --- | --- | --- |
| K0H2-25 | **Regression bắt buộc**: chạy lại toàn bộ test Sprint 03, ghi vào `Week_4_Report.md` §5.6 | Luật hồi quy |
| K0H2-26 | Đưa **L4 E2E (CodeceptJS smoke)** vào CI — **đã thêm `.github/workflows/codeceptjs-e2e.yml` ngày 26/12/2026** (container `postgres:16` + seed + `node dist/server.js` + `npx codeceptjs run --steps`, artifact `codeceptjs-output`) | L4 chưa chạy ở tuần 2 (`Week_2_Report.md` §5.2) |
| K0H2-27 | Dọn cột legacy `agent_id` + giá trị enum `Role` cũ khỏi Prisma bằng migration | SRS §6.2 chỉ còn 4 role `ADMIN`/`LANDLORD`/`TENANT`/`STAFF` |
| K0H2-28 | Bổ sung đặc tả `_DataTest` + test cho module chưa có: chat, bảo trì, review, ticket & tranh chấp, ở ghép, quản lý nhân viên | Đối chiếu SRS §7 với 20 file `_DataTest` hiện có |
| K0H2-29 | Chốt báo cáo tuần 4 (v1.3) + kế hoạch Sprint 05 | Quy ước báo cáo |

## 12. Tự kiểm chứng kế hoạch

```powershell
cd d:\RENTALMANAGEMENT-KCPM
git log --oneline -3 main          # f3510cd (Release Sprint-02) ← 793529f (K0H2-15) ← 8cd3e5b
git tag --list                     # rỗng → v1.1.0-sprint02 chưa tạo
git show 8604ded --stat            # K0H2-6: chỉ sửa docs/_DataTest/auth/auth-rbac.json (9+, 15-)
Select-String docs\_DataTest\auth\auth-rbac.json -Pattern 'K0H2-6'   # 4 case: 011, 013, 024, 031
Select-String server\src\middlewares\validate.middleware.ts -Pattern 'status\('  # còn trả 400
Get-ChildItem server\tests -Recurse -Filter *.ts | Select-String 'toBe\(400\)' | Measure-Object  # 14 assert / 3 file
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




