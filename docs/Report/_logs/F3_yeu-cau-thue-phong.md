# F3 — Yêu cầu thuê phòng — log chạy lại

> ⚠️ **KHUNG CHỜ ĐIỀN — chưa có kết quả chạy.** Chỉ chủ luồng điền sau khi chạy thật trên DB test, và
> thêm `_<YYYY-MM-DD>` vào cuối tên file (vd `F3_yeu-cau-thue-phong_2027-01-06.md`).
> Không điền số ước lượng, không đánh `Passed` khi chưa chạy (R4 — `Sprint_4_Plan.md` §9).

| Hạng mục | Giá trị |
| --- | --- |
| Chủ luồng | Nguyễn Thị Thanh Trúc |
| Ngày chạy | _(điền)_ |
| Commit đang test | _(điền `git log --oneline -1`)_ |
| DB | DB test riêng (`npm --prefix server run db:test:init`) |
| Môi trường | `npm run dev` — cần **Cloudinary** khi dựng KYC |
| Task liên quan | `K0H2-35` (FIX tệp tin nhắn) · `K0H2-36` (chạy `FILE-ATT-001`) · `K0H2-38` (fixture `appointment/*`) |

## 1. Phạm vi luồng — 24 endpoint / 6 nhóm

| Nhóm | Prefix | Endpoint |
| --- | --- | ---: |
| Ghép phòng (matching) | `/api/v1/matching` | 9 |
| Lời mời ở ghép | `/api/v1/roommate-invitations` | 3 |
| Lịch hẹn | `/api/v1/appointments` | 3 |
| Yêu cầu thuê | `/api/v1/rental-requests` | 3 |
| Hội thoại | `/api/v1/chats` | 5 |
| Tệp tin nhắn (HMAC token) | `/api/v1/chat-attachments` | 1 |
| **Tổng** | | **24** |

Đặc tả: `docs/_DataTest/flows/F3_yeu-cau-thue-phong.md`.

## 2. Lệnh đã chạy

```powershell
cd d:\RENTALMANAGEMENT-KCPM\server
npm run db:test:env -- --db-url "<DB-test-CUA-BAN>"; npm run db:test:init; npm run dev
# chuỗi HTTP theo §3 của file luồng (matching -> appointment -> rental-request -> duyệt -> chat)
```

## 3. Kết quả theo endpoint

| Endpoint | Passed | Failed | Blocked | Not Run | Ghi chú |
| --- | :---: | :---: | :---: | :---: | --- |
| `POST /matching/answers` | _(điền)_ | | | | |
| `GET /matching/suggestions` | | | | | |
| `POST /roommate-invitations` | | | | | cần KYC `APPROVED` |
| `POST /appointments` | | | | | |
| `PATCH /appointments/:id/status` | | | | | |
| `POST /rental-requests` | | | | | chặn nếu còn hoá đơn `UNPAID` |
| `PATCH /rental-requests/:id/status` | | | | | CAS phòng `AVAILABLE → RENTED` |
| `POST /chats/conversations/:id/messages` | | | | | |
| `GET /chat-attachments/:id` | | | | | `Blocked` tới khi có tin nhắn kèm tệp (`BL-16`) |
| _(… điền đủ 24 endpoint)_ | | | | | |

## 4. Case lệch / rào cản

_(điền endpoint + `actualResult` + nguyên nhân + mã `BL-*`; nhánh chưa có API ⇒ `Blocked` + lý do)_

## 5. Kết luận

_(điền: đạt/không đạt tiêu chí, việc tiếp theo)_
