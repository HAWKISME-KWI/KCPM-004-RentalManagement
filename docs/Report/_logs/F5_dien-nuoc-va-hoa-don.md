# F5 — Điện nước & hoá đơn — log chạy lại

> ⚠️ **KHUNG CHỜ ĐIỀN — chưa có kết quả chạy.** Chỉ chủ luồng điền sau khi chạy thật trên DB test, và
> thêm `_<YYYY-MM-DD>` vào cuối tên file (vd `F5_dien-nuoc-va-hoa-don_2027-01-07.md`).
> Không điền số ước lượng, không đánh `Passed` khi chưa chạy (R4 — `Sprint_4_Plan.md` §9).

| Hạng mục | Giá trị |
| --- | --- |
| Chủ luồng | Phan Quốc Hùng |
| Ngày chạy | _(điền)_ |
| Commit đang test | _(điền `git log --oneline -1`)_ |
| DB | DB test riêng (`npm --prefix server run db:test:init`) |
| Môi trường | `npm run dev` (không cần Cloudinary/SMTP cho chính luồng này) |
| Task liên quan | `K0H2-38` (fixture `appointment/*`) · `K0H2-39` (L4 CodeceptJS E2E smoke) |

## 1. Phạm vi luồng — 8 endpoint / 3 nhóm

| Nhóm | Prefix | Endpoint |
| --- | --- | ---: |
| Chỉ số điện/nước | `/api/v1/meter-readings` | 2 |
| Hoá đơn | `/api/v1/invoices` | 4 |
| Thống kê | `/api/v1/statistics` | 2 |
| **Tổng** | | **8** |

Đặc tả: `docs/_DataTest/flows/F5_dien-nuoc-va-hoa-don.md`.

## 2. Lệnh đã chạy

```powershell
cd d:\RENTALMANAGEMENT-KCPM\server
npm run db:test:env -- --db-url "<DB-test-CUA-BAN>"; npm run db:test:init; npm run dev
# chuỗi HTTP theo §3 của file luồng (meter-reading -> preview -> generate -> pay -> statistics)
```

## 3. Kết quả theo endpoint

| Endpoint | Passed | Failed | Blocked | Not Run | Ghi chú |
| --- | :---: | :---: | :---: | :---: | --- |
| `GET /meter-readings/latest` | _(điền)_ | | | | `authorizeStaff('INVOICES')` |
| `POST /meter-readings` | | | | | `ROOM_NOT_RENTED` · `READING_FUTURE_DATE` |
| `GET /invoices/preview` | | | | | |
| `POST /invoices/generate` | | | | | cần tạm trú `VERIFIED` |
| `PATCH /invoices/:id/pay` | | | | | ghi rõ hành vi gọi 2 lần |
| `GET /invoices/my` | | | | | |
| `GET /statistics/landlord` | | | | | `authorizeStaffAny()` |
| `GET /statistics/admin` | | | | | `authorize('ADMIN')` |

## 4. Case lệch / rào cản

_(điền endpoint + `actualResult` + nguyên nhân + mã `BL-*`; nêu rõ mã lỗi nghiệp vụ nào đã thấy thật)_

## 5. Kết luận

_(điền: đạt/không đạt tiêu chí, việc tiếp theo)_
