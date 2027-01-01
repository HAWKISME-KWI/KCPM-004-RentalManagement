# Báo cáo tuần 3 — Sprint 03 (26/12/2026 → 01/01/2027)

| Thông tin | Giá trị |
| --- | --- |
| Tuần / Sprint | Tuần 3 — Sprint-03 (`26/12/2026 → 01/01/2027`) |
| Phiên bản tài liệu | **v1.2** *(bản số liệu kiểm thử §5.6 & §5.7 — chờ Leader tổng hợp toàn sprint)* |
| Phiên bản sản phẩm | `v1.2.0-sprint03` *(dự kiến khi merge `Sprint-03` → `main`)* |
| Người cập nhật mục Kiểm thử | Nguyễn Thị Thanh Trúc (`thanhtruc040405`) — `K0H2-24` / regression Sprint-02 |
| Mốc kiểm chứng | Regression Sprint-02: `63a942b` (30/12/2026) · Chốt sau `K0H2-16`: `7d63bb9` (01/01/2027) |
| Kế hoạch tham chiếu | [`Sprint_3_Plan.md`](Sprint_3_Plan.md) · [`Week_2_Report.md`](Week_2_Report.md) |

> **Đọc nhanh (phần kiểm thử §5.6 & §5.7):**
> - **Regression Sprint-02 (§5.6, ngày 30/12/2026 trên `63a942b`, trước `K0H2-16`):** chạy đủ 4 bộ trên DB test riêng (`DATATEST_HARNESS=1`, `DATATEST_STRICT=1`) — **70 file / 770 test server** (lần đầu 763 passed / 1 fail mạng pooler tạm thời ở `app.integration.test.ts` → chạy lại `2/2` pass → hiệu dụng **764 passed, 0 code fail, 0 skipped, 6 `expected fail`** nợ Sprint-01), harness **38/38**, client **14/14**, script **32/32**, `_DataTest` 263 case (257 `Passed`, 6 `Failed` nợ `BL-8` / `K0H2-16`). Kết luận: **`0` test Sprint-02 hỏng mới**.
> - **Chốt kiểm thử sau `K0H2-16` (§5.7, ngày 01/01/2027 trên `7d63bb9`):** xác nhận lại trực tiếp **6/6 case từng `Failed`** của `K0H2-16` qua HTTP trên DB dev đều trả **HTTP 422**; harness strict **38/38 pass**; phạm vi **20 file gốc Sprint-02 đạt `263/263 Passed`, `0 Failed`, `0 Not Run`** (`expected 400`: 81 → 31, `expected 422`: 5 → 56). Tính cả 3 file JSON mới thêm trong Sprint-03 (`K0H2-19` & `K0H2-14`), toàn bộ `_DataTest` có **23 file / 302 case: 300 `Passed`, 1 `Failed` (`FILE-ATT-012` `[FILE-FIX]`), 1 `Blocked` (`FILE-ATT-001`), 0 `Not Run`**. Excel sinh lại bằng `npm run excel:generate` gồm **23 sheet + `INDEX` = 302 case (0 lệch với JSON)**; `npm run test:scripts` **32/32 pass**; `client test` **14/14**; `typecheck` **0 lỗi**; `client lint` **0 error / 0 warning**; `audit:client-img --strict` **0 `<img>`**.

## 5. Kiểm thử

*(Các mục §5.1–§5.5 và §1–§4, §6–§11 được Leader tổng hợp khi chốt báo cáo tuần 3 v1.2 theo [`Report/README.md`](./README.md).)*

### 5.6. Chạy lại test Sprint-02 (regression bắt buộc đầu sprint)

Thực hiện ngày **30/12/2026** bởi **Nguyễn Thị Thanh Trúc** trên mốc khởi đầu `Sprint-03` (`63a942b`, trước khi `K0H2-16` merge) với DB test riêng (`server/.env.test`, Supabase `cfmitdwalbqolhjjtxle`, session pooler IPv4 `aws-0-eu-west-1.pooler.supabase.com:5432`) và bật đầy đủ `DATATEST_HARNESS=1`, `DATATEST_STRICT=1`, `DATATEST_REPORT_DIR=D:\kcpm\server\tests\output\datatest`:

| Bộ kiểm thử | Lệnh chạy | File | Tổng test / case | Passed | Failed | Skipped | Expected fail | Ghi chú / đối chiếu |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| Server (unit + integration + 4 suite harness) | `npm --prefix server test` *(có `DATATEST_HARNESS=1`, `DATATEST_STRICT=1`)* | 70 | 770 | 763 *(retry: 764)* | 1* *(retry: 0)* | 0 | 6 | 534,07s. *1 ca lỗi mạng tạm thời tại `tests/integration/app.integration.test.ts` (`POST /api/v1/auth/login` trả 500 sau 8,5s do pooler Supabase); chạy lại ngay `app.integration.test.ts` → **2/2 passed (16,23s)** → 0 lỗi code. 6 `expected fail` là nợ cũ Sprint-01 (`admin.kyc.test.ts` ×4, `user.kyc.test.ts` ×2). |
| — Trong đó: Harness DataTest (4 suite) | *(chạy kèm trong bộ server trên)* | 4 | 38 | 38 | 0 | 0 | 0 | `public-access-guard` 3/3, `public-post-search` 24/24, `user-favorites` 5/5, `user-profile` 6/6. |
| Client (unit) | `npm --prefix client test` | 1 | 14 | 14 | 0 | 0 | 0 | `tests/unit/utils.test.ts`, 1,08s. |
| Scripts | `npm run test:scripts` | 4 | 32 | 32 | 0 | 0 | 0 | 4,25s (`audit-client-img` 10, `export-postman-json` 6, `generate-testcase-excel` 7, `normalize-lcov` 9; đạt mốc ≥ 23/23). |
| Đặc tả `_DataTest` (trước `K0H2-16`) | Đối chiếu 20 file JSON | 20 | 263 | 257 | 6 | 0 | 0 | **0 `Not Run`**. 6 case `Failed` là nợ cũ `BL-8` chờ `K0H2-16` (`METER-BVA-001..003`, `INV-EP-001`, `INV-EP-002`, `OCC-EP-011`). |

**Nợ cũ ghi nhận (không tính là hỏng mới):**

- **6 test `expected fail` (`it.fails`):** `admin.kyc.test.ts` (4 test) và `user.kyc.test.ts` (2 test) — tồn từ Sprint-01.
- **6 case `Failed` trong `_DataTest`:** thuộc `BL-8` (400 vs 422 và `INV-EP-001`) — được xử lý ở `K0H2-16` và xác nhận lại tại §5.7.
- **1 ca timeout mạng pooler Supabase tạm thời** ở `tests/integration/app.integration.test.ts`: chạy lại riêng ngay sau đó pass `2/2` (`16,23s`), không phải lỗi chức năng.

**Kết luận hồi quy:** **`0` test Sprint-02 hỏng mới.**

### 5.7. Kết quả kiểm thử tổng hợp (chốt sau `K0H2-16`, ngày 01/01/2027)

Kiểm chứng ngày **01/01/2027** bởi **Nguyễn Thị Thanh Trúc** trên đầu nhánh `Sprint-03` (`7d63bb9`, đã gồm `K0H2-16` `#32`, `K0H2-19` `#33`, `K0H2-20` `#35`, `K0H2-23` `#29`, `K0H2-21` `#41`, `K0H2-14` `#40`, `K0H2-22` `#38`):

| Mức | Nhóm | Đã kiểm chứng gì | File / Sheet | Số test / case | Kết quả |
| --- | --- | --- | ---: | ---: | --- |
| L3 | Harness DataTest strict | `npm --prefix server run test:datatest:strict` (DB test riêng `server/.env.test`) | 4 file | 38 test | ✅ **38/38 passed**, 0 failed, 0 skipped (90,67s); mọi case validate trả HTTP 422 |
| L3 | Xác nhận 6 case `K0H2-16` trên DB dev | Gọi HTTP thật qua Express app + `server/.env` (tài khoản seed `landlord.test@rental.local`, logout sạch sau chạy) | 2 file JSON | 6 case *(7 request)* | ✅ **6/6 case trả HTTP `422`** đúng field lỗi (`METER-BVA-001` `month=0` & `month=13` → `month`; `METER-BVA-002` → `electricityStart`; `METER-BVA-003` → `electricityEnd`; `INV-EP-001` & `INV-EP-002` → `otherFee`; `OCC-EP-011` → `reason`) |
| L3 | Bộ đặc tả `_DataTest` — **20 file gốc Sprint-02** | Đối chiếu toàn bộ phạm vi `K0H2-16` (20 file gốc) | 20 file | 263 case | ✅ **263/263 `Passed`, 0 `Failed`, 0 `Not Run`** *(trước `K0H2-16`: 257 `Passed`, 6 `Failed`, 0 `Not Run`; `expected 400`: 81 → 31; `expected 422`: 5 → 56)* |
| L3 | Bộ đặc tả `_DataTest` — **toàn bộ `Sprint-03`** | 20 file gốc + 3 file mới (`appointment-self-booking.json` 7, `staff-membership.json` 20, `protected-attachments.json` 12) | 23 file | 302 case | **300 `Passed`, 1 `Failed`, 1 `Blocked`, 0 `Not Run`** (`103` expected 2xx–3xx, `199` expected 4xx–5xx) — xem chi tiết 2 case chưa `Passed` bên dưới |
| L3 | Excel tổng hợp (`docs/_Excel/example-test-cases.xlsx`) | Sinh bằng `npm run excel:generate` và đối chiếu tự động từng sheet / `case_id` / `Expected HTTP` / `Execution Status` với JSON | 23 sheet + `INDEX` | 302 case | ✅ **Khớp 100% (0 lệch)** |
| L1 | Client | `npm --prefix client test` | 1 file | 14 test | ✅ **14/14 passed** (1,90s) |
| L1 | Scripts | `npm run test:scripts` | 4 file | 32 test | ✅ **32/32 passed** (3,72s; đạt yêu cầu ≥ 23/23) |
| L5 | Tĩnh & chất lượng | `server typecheck` · `client lint` · `audit:client-img --strict` | — | — | ✅ typecheck **0 lỗi**; client lint **0 error / 0 warning**; `audit:client-img` **0 thẻ `<img>` (0 file, chênh lệch baseline: 0)** |

**2 case chưa `Passed` trong file mới `public/protected-attachments.json` (`K0H2-14`, ngoài phạm vi 263 case của `K0H2-16`):**

| Case ID | File | Trạng thái | Nguyên nhân / mã theo dõi |
| --- | --- | --- | --- |
| `FILE-ATT-012` | `docs/_DataTest/public/protected-attachments.json` | `Failed` | HTTP 200 nhưng access log ghi nguyên token khi đường dẫn viết hoa `/API/V1/...` — Bug P1 **`[FILE-FIX]`**, chờ review/merge bản sửa `app.ts`. |
| `FILE-ATT-001` | `docs/_DataTest/public/protected-attachments.json` | `Blocked` | Chưa có API/socket tạo tin nhắn kèm tệp trong source hiện tại. |

**Đối chiếu trước – sau `K0H2-16`:**

- **20 file gốc (`K0H2-16` scope):** `257 Passed / 6 Failed / 0 Not Run` → **`263 Passed / 0 Failed / 0 Not Run`**.
- **Toàn bộ 23 file trên `Sprint-03`:** **`300 Passed / 1 Failed / 1 Blocked / 0 Not Run`** (`0 Not Run`, Excel 23 sheet khớp JSON 0 lệch).

## Tự kiểm tra lại

```powershell
# 1. Harness DataTest strict (DB test riêng, yêu cầu server/.env.test)
npm --prefix server run test:datatest:strict   # 4 file / 38 test — 38/38 passed

# 2. Sinh lại Excel từ docs/_DataTest (23 file / 302 case)
npm run excel:generate                         # 23 sheet + INDEX, 302 case (103 2xx–3xx / 199 4xx–5xx)

# 3. Test script + client + kiểm tra tĩnh
npm run test:scripts                           # 4 file / 32 test — 32/32 passed
npm --prefix client test                       # 1 file / 14 test — 14/14 passed
npm --prefix server run typecheck              # 0 lỗi
npm --prefix client run lint                   # 0 error / 0 warning
npm run audit:client-img -- --strict           # 0 <img> (0 file)
```

## Liên kết

- Kế hoạch Sprint-03: [`Sprint_3_Plan.md`](Sprint_3_Plan.md)
- Báo cáo tuần 2: [`Week_2_Report.md`](Week_2_Report.md)
- Quy ước báo cáo: [`README.md`](README.md)
- Dữ liệu kiểm thử: [`../_DataTest/README.md`](../_DataTest/README.md)
- Bộ test case Excel: [`../_Excel/README.md`](../_Excel/README.md)
