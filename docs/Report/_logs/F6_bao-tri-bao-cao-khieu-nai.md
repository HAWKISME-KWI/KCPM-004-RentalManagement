# F6 — Bảo trì–báo cáo–khiếu nại — log chạy lại

> ⚠️ **KHUNG CHỜ ĐIỀN — chưa có kết quả chạy.** Chỉ chủ luồng điền sau khi chạy thật trên DB test, và
> thêm `_<YYYY-MM-DD>` vào cuối tên file (vd `F6_bao-tri-bao-cao-khieu-nai_2027-01-07.md`).
> Không điền số ước lượng, không đánh `Passed` khi chưa chạy (R4 — `Sprint_4_Plan.md` §9).

| Hạng mục | Giá trị |
| --- | --- |
| Chủ luồng | Nguyễn Quang Huy |
| Ngày chạy | _(điền)_ |
| Commit đang test | _(điền `git log --oneline -1`)_ |
| DB | DB test riêng (`npm --prefix server run db:test:init`) |
| Môi trường | `npm run dev` — cần **Cloudinary** cho ảnh sự cố/báo cáo + dựng KYC thợ |
| Task liên quan | `K0H2-29` (FIX access log token) · `K0H2-30` (chạy lại 12 case tệp riêng tư) · `K0H2-34` (rà `_DataTest` ↔ Excel) |

## 1. Phạm vi luồng — 50 endpoint / 8 nhóm

| Nhóm | Prefix | Endpoint |
| --- | --- | ---: |
| Sự cố (maintenance) | `/api/v1/maintenance` | 6 |
| Công việc bảo trì | `/api/v1/maintenance-tasks` | 22 |
| Ảnh bảo trì (HMAC token) | `/api/v1/maintenance-images` | 1 |
| Hồ sơ thợ (marketplace) | `/api/v1/staff-marketplace` | 6 |
| Đánh giá | `/api/v1/reviews` | 4 |
| Báo cáo vi phạm | `/api/v1/reports` | 4 |
| Tệp báo cáo (HMAC token) | `/api/v1/report-attachments` | 1 |
| Hỗ trợ / khiếu nại | `/api/v1/support` | 6 |
| **Tổng** | | **50** |

Đặc tả: `docs/_DataTest/flows/F6_bao-tri-bao-cao-khieu-nai.md`.

## 2. Lệnh đã chạy

```powershell
cd d:\RENTALMANAGEMENT-KCPM\server
npm run db:test:env -- --db-url "<DB-test-CUA-BAN>"; npm run db:test:init; npm run dev
# chuỗi HTTP theo §3 của file luồng (staff profile -> maintenance -> task -> ứng tuyển -> nghiệm thu -> review)
```

## 3. Kết quả theo endpoint

| Endpoint | Passed | Failed | Blocked | Not Run | Ghi chú |
| --- | :---: | :---: | :---: | :---: | --- |
| `PUT /staff-marketplace/me` | _(điền)_ | | | | cần KYC thợ |
| `POST /maintenance` | | | | | tenant cần HĐ `ACTIVE` |
| `POST /maintenance/:id/tasks` | | | | | 1 task đang hoạt động / phòng |
| `POST /maintenance-tasks/:id/applications` | | | | | cần KYC thợ |
| `POST /maintenance-tasks/:id/start` | | | | | |
| `POST /maintenance-tasks/:id/completion/confirm` | | | | | |
| `GET /maintenance-images/:kind/:id` | | | | | HMAC token; `K0H2-29`/`K0H2-30` |
| `POST /reviews` | | | | | |
| `POST /reports` · `PATCH /reports/:id/resolve` | | | | | |
| `GET /report-attachments/:id` | | | | | HMAC token |
| `POST /support/public` · `PATCH /support/:id` | | | | | |
| _(… điền đủ 50 endpoint)_ | | | | | |

## 4. Case lệch / rào cản

_(điền endpoint + `case_id` + `actualResult` + nguyên nhân + mã `BL-*`; nêu rõ 4 cổng KYC của thợ đã kiểm)_

## 5. Kết luận

_(điền: đạt/không đạt tiêu chí, việc tiếp theo)_
