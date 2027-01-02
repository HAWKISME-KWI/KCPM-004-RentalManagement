# F5 — Điện nước & hoá đơn

> Luồng **5/6** · chủ luồng **Phan Quốc Hùng** · **8 endpoint** / 3 route file
> · tổng quan: [`../MAIN_FLOWS.md`](../MAIN_FLOWS.md)
> Log: `docs/Report/_logs/F5_dien-nuoc-va-hoa-don_<YYYY-MM-DD>.md`

## 1. Phạm vi

| Route file | Prefix | Endpoint | FR |
| --- | --- | ---: | --- |
| `meterReading.route.ts` | `/api/v1/meter-readings` | 2 | `FR-INV-01…05` |
| `invoice.route.ts` | `/api/v1/invoices` | 4 | `FR-INV-01…05` |
| `statistic.route.ts` | `/api/v1/statistics` | 2 | `FR-STAT-01…03`, `FR-ADM-09` |
| | **Tổng** | **8** | |

## 2. Endpoint (8)

**`/api/v1/meter-readings` — 2** (`router.use(authenticate, authorizeStaff('INVOICES'))` ⇒ **ADMIN bị 403**)

| # | Method | Path | Cổng / lưu ý |
| ---: | --- | --- | --- |
| 1 | GET | `/meter-readings/latest` | chỉ số mới nhất của phòng (query `roomId`) |
| 2 | POST | `/meter-readings` | `meterReadingSchema` — HĐ phải `ACTIVE`; chặn kỳ **tương lai** |

**`/api/v1/invoices` — 4** (`authenticate`)

| # | Method | Path | Cổng / lưu ý |
| ---: | --- | --- | --- |
| 3 | GET | `/invoices/preview` | `authorizeStaff('INVOICES')` + `invoicePreviewSchema` (query) — xem trước tiền |
| 4 | POST | `/invoices/generate` | `authorizeStaff('INVOICES')` + `invoiceSchema` — cần HĐ + chỉ số + tạm trú `VERIFIED` + phí |
| 5 | PATCH | `/invoices/:id/pay` | `authorizeStaff('INVOICES')` — ghi nhận đã thanh toán |
| 6 | GET | `/invoices/my` | `authorizeStaffOr('INVOICES','TENANT','LANDLORD')` — tenant xem hoá đơn của mình |

**`/api/v1/statistics` — 2** (`authenticate`)

| # | Method | Path | Cổng / lưu ý |
| ---: | --- | --- | --- |
| 7 | GET | `/statistics/admin` | `authorize('ADMIN')` — số liệu toàn hệ thống |
| 8 | GET | `/statistics/landlord` | `authorizeStaffAny()` — chủ trọ **hoặc** mọi nhân viên có membership |

## 3. Chuỗi chạy chính (tự dựng – tự chạy)

| Bước | Gọi | Kỳ vọng |
| ---: | --- | --- |
| 1 | _(tiền đề tự dựng)_ KYC → tin → yêu cầu thuê → hợp đồng `ACTIVE` → tenant khai tạm trú → landlord `verify` | hợp đồng `ACTIVE`, tạm trú `VERIFIED` |
| 2 | landlord `GET /meter-readings/latest?roomId=<id>` | 200 (hoặc rỗng lần đầu) |
| 3 | landlord `POST /meter-readings` (kỳ hiện tại, `electricityNew`, `waterNew`) | 201 |
| 4 | landlord `POST /meter-readings` với **kỳ tương lai** | **chặn** `READING_FUTURE_DATE` |
| 5 | landlord `POST /meter-readings` cho phòng **không có HĐ `ACTIVE`** | **chặn** `ROOM_NOT_RENTED` |
| 6 | landlord `GET /invoices/preview?contractId=…&month=…` | 200, có tiền điện/nước/phí |
| 7 | landlord `POST /invoices/generate` (khi **chưa** có tạm trú `VERIFIED`) | **chặn** (mã lỗi tạm trú) |
| 8 | landlord `POST /invoices/generate` sau khi đủ điều kiện | 201, `status = UNPAID`, `total` khớp preview |
| 9 | tenant `GET /invoices/my` | thấy hoá đơn của mình, không thấy của người khác |
| 10 | landlord `PATCH /invoices/:id/pay` | 200 ⇒ `PAID` |
| 11 | gọi lại `PATCH /invoices/:id/pay` lần 2 | chặn/idempotent (ghi đúng hành vi thật) |
| 12 | landlord `GET /statistics/landlord` · admin `GET /statistics/admin` · tenant gọi `/statistics/admin` | 200 · 200 · **403** |
| 13 | admin gọi `GET /meter-readings/latest` hoặc `POST /invoices/generate` | **403** (`authorizeStaff` không cho ADMIN) |

## 4. Dữ liệu phải có trước

- `landlord.test@rental.local` (hoặc `staff01` có permission `INVOICES`) · `tenant.test@rental.local`
  · `admin.test@rental.local` (mật khẩu `TestPassword123!`).
- **Hợp đồng `ACTIVE`** + tạm trú **`VERIFIED`** — tự dựng theo F4 §3 bước 1–10 (bắt buộc; không có
  thì cả luồng chặn ở bước 3/7).
- Kỳ tính hoá đơn = **tháng hiện tại** (`month`/`year` trong query/body).
- Không cần Cloudinary/SMTP ⇒ chạy được với `.env.test` (trừ khi tạo KYC/HĐ).

## 5. Mã lỗi / cổng phải kiểm

| Nhóm | Mã / mã lỗi |
| --- | --- |
| Quyền | `ADMIN` ⇒ 403 trên `/meter-readings` và 3 route `authorizeStaff('INVOICES')` của `/invoices`; tenant gọi `/invoices/generate` ⇒ 403 |
| Chỉ số | phòng không `RENTED`/không có HĐ `ACTIVE` ⇒ `ROOM_NOT_RENTED`; kỳ tương lai ⇒ `READING_FUTURE_DATE`; chỉ số mới < cũ ⇒ chặn |
| Hoá đơn | thiếu chỉ số / thiếu tạm trú `VERIFIED` / thiếu phí ⇒ chặn với **mã lỗi tương ứng của phần thiếu**; hoá đơn đã tồn tại cho kỳ đó ⇒ chặn/409 |
| Thanh toán | hoá đơn `PAID` rồi ⇒ chặn/idempotent; hoá đơn không thuộc chủ trọ ⇒ 403/404 |
| Thống kê | `ADMIN` ≠ `authorizeStaffAny` ⇒ admin gọi `/statistics/landlord` được, tenant gọi ⇒ 403 |
| Validate | thiếu/sai body ⇒ **422** |

## 6. Chạy & ghi log

```powershell
cd d:\RENTALMANAGEMENT-KCPM\server
npm run db:test:env -- --db-url "<DB-test-CUA-BAN>"; npm run db:test:init; npm run dev
# HTTP tay theo §3 (Postman folder Meter-reading / Invoice / Statistic)
# Khung log: docs\Report\_logs\F5_dien-nuoc-va-hoa-don.md -> copy ..._<YYYY-MM-DD>.md rồi điền
```

## 7. Checklist độc lập của luồng

- [ ] DB test riêng (nếu dùng chung: chạy **so le** sau F4 — F5 ghi chỉ số/hóa đơn theo kỳ tháng hiện tại).
- [ ] Tự dựng được HĐ `ACTIVE` + tạm trú `VERIFIED` (ít nhất 1 phòng) trước khi chạy.
- [ ] Chạy hết 8 endpoint, ghi rõ kết quả từng endpoint + 3 mã lỗi nghiệp vụ (`ROOM_NOT_RENTED`,
      `READING_FUTURE_DATE`, thiếu tạm trú) đã thấy thật hay chưa.
- [ ] Ghi rõ hành vi thật của `PATCH /invoices/:id/pay` gọi 2 lần (đừng đoán).
- [ ] Không đánh `Passed` cho bước chưa chạy.
