# F3 — Yêu cầu thuê phòng

> Luồng **3/6** · chủ luồng **Nguyễn Thị Thanh Trúc** · **24 endpoint** / 6 route file
> · tổng quan: [`../MAIN_FLOWS.md`](../MAIN_FLOWS.md)
> Log: `docs/Report/_logs/F3_yeu-cau-thue-phong_<YYYY-MM-DD>.md`

## 1. Phạm vi

| Route file | Prefix | Endpoint | FR |
| --- | --- | ---: | --- |
| `matching.route.ts` | `/api/v1/matching` | 9 | `FR-MATCH-01…05` |
| `roommate-invitation.route.ts` | `/api/v1/roommate-invitations` | 3 | `FR-MATCH-01…05` |
| `appointment.route.ts` | `/api/v1/appointments` | 3 | `FR-APPT-01…05` |
| `rental-request.route.ts` | `/api/v1/rental-requests` | 3 | `FR-REQ-01…05` |
| `chat.route.ts` | `/api/v1/chats` | 5 | `FR-CHAT-01…05` |
| `chatAttachment.route.ts` | `/api/v1/chat-attachments` | 1 | `FR-CHAT-01…05`, `FR-FILE-01…03` |
| | **Tổng** | **24** | |

## 2. Endpoint (24)

**`/api/v1/matching` — 9** (`router.use(authenticate)`; 2 route dùng `authenticateOptional`)

| # | Method | Path | Cổng / lưu ý |
| ---: | --- | --- | --- |
| 1 | GET | `/matching/questions` | bộ câu hỏi lối sống (admin quản lý — F2) |
| 2 | POST | `/matching/posts/browse` | `authenticateOptional` + `roommatePostBrowseBodySchema` |
| 3 | GET | `/matching/posts` | `authenticateOptional` + `roommatePostGetQuerySchema` |
| 4 | GET | `/matching/posts/:userId` | `authenticateOptional` — hồ sơ ở ghép của 1 user |
| 5 | GET | `/matching/answers` | câu trả lời của chính mình |
| 6 | POST | `/matching/answers` | `matchingAnswersSchema` |
| 7 | PUT | `/matching/preferences` | `matchingPreferencesSchema` |
| 8 | GET | `/matching/preferences` | |
| 9 | GET | `/matching/suggestions` | gợi ý bạn ở ghép (theo điểm phù hợp) |

**`/api/v1/roommate-invitations` — 3** (`authenticate` + `authorize('TENANT','ADMIN','STAFF','LANDLORD')`)

| # | Method | Path | Cổng / lưu ý |
| ---: | --- | --- | --- |
| 10 | GET | `/roommate-invitations/my` | lời mời đã gửi/nhận |
| 11 | POST | `/roommate-invitations` | cần KYC `APPROVED` (`roommate-invitation.service.ts:36`) |
| 12 | PATCH | `/roommate-invitations/:id/status` | chấp nhận/từ chối — cần KYC (`:234`) |

**`/api/v1/appointments` — 3** · **`/api/v1/rental-requests` — 3**
(`authenticate` toàn file; tạo `authorize('TENANT')`; còn lại `authorizeStaffOr('APPOINTMENTS', 'TENANT', 'LANDLORD')`)

| # | Method | Path | Cổng / lưu ý |
| ---: | --- | --- | --- |
| 13 | POST | `/appointments` | `createAppointmentSchema` — tenant, phòng `AVAILABLE`, tin `RENT_OUT` + `APPROVED`; **không tự đặt với chính mình** |
| 14 | GET | `/appointments/my` | theo vai trò (tenant thấy lịch của mình) |
| 15 | PATCH | `/appointments/:id/status` | chủ trọ/nhân viên `APPOINTMENTS` xác nhận/huỷ (`CONFIRMED`/…) |
| 16 | POST | `/rental-requests` | `rentalRequestCreateSchema` — cần **KYC `APPROVED`** + **không còn hoá đơn `UNPAID`** |
| 17 | GET | `/rental-requests/my` | |
| 18 | PATCH | `/rental-requests/:id/status` | duyệt ⇒ CAS phòng `AVAILABLE → RENTED`, tin `→ CLOSED` |

**`/api/v1/chats` — 5** (`authenticate`) · **`/api/v1/chat-attachments` — 1**

| # | Method | Path | Cổng / lưu ý |
| ---: | --- | --- | --- |
| 19 | POST | `/chats/conversations` | `conversationSchema` — tạo/ lấy hội thoại |
| 20 | GET | `/chats/conversations` | hội thoại của chính mình |
| 21 | GET | `/chats/conversations/:id/messages` | không phải thành viên ⇒ 403 |
| 22 | POST | `/chats/conversations/:id/messages` | `chatMessageSchema` — gửi tin |
| 23 | PATCH | `/chats/conversations/:id/read` | đánh dấu đã đọc |
| 24 | GET | `/chat-attachments/:id?token=<hmac>` | **không** dùng Bearer: token HMAC có hạn + `attachmentLimiter`; thiếu/sai/hết hạn ⇒ 403; token **không** được ghi vào access log |

## 3. Chuỗi chạy chính (tự dựng – tự chạy)

| Bước | Gọi | Kỳ vọng |
| ---: | --- | --- |
| 1 | tenant `GET /matching/questions` → `POST /matching/answers` → `PUT /matching/preferences` | 200/201 |
| 2 | tenant `GET /matching/suggestions` · `GET /matching/posts` · `POST /matching/posts/browse` | 200, có danh sách |
| 3 | tenant `POST /roommate-invitations` (tới `tenant02`) → `tenant02` `PATCH /roommate-invitations/:id/status` | 201 → 200 |
| 4 | tenant `POST /appointments` (tin `RENT_OUT` + `APPROVED` của `landlord.test`) | 201 |
| 5 | tenant `POST /appointments` **trùng khung giờ** đã `CONFIRMED` | **409/400** (chặn trùng khung giờ) |
| 6 | tenant tự đặt lịch với tin của **chính mình** | **400/403** (`FR-APPT-05`) |
| 7 | landlord `GET /appointments/my` → `PATCH /appointments/:id/status` `{"status":"CONFIRMED"}` | 200 |
| 8 | tenant `POST /rental-requests` (tin + phòng) | 201 |
| 9 | tenant `POST /rental-requests` **lần 2** cho cùng tin/phòng | **409** (chặn trùng yêu cầu đang mở) |
| 10 | landlord `PATCH /rental-requests/:id/status` `{"status":"APPROVED"}` | 200 ⇒ `rooms.status = RENTED`, `posts.status = CLOSED` (kiểm lại `GET /posts/:id`) |
| 11 | tenant `POST /rental-requests` khi tenant còn **hoá đơn `UNPAID`** | **chặn** (mã lỗi hoá đơn chưa thanh toán) |
| 12 | tenant `POST /chats/conversations` (với landlord) → `POST /chats/conversations/:id/messages` → `GET …/messages` → `PATCH …/read` | 201/200 |
| 13 | user không thuộc hội thoại `GET /chats/conversations/:id/messages` | **403** |
| 14 | Lấy tin nhắn có tệp → `GET /chat-attachments/:id?token=<hmac>` · token sai/hết hạn | 200 → **403**; log **không** chứa `?token=` |

## 4. Dữ liệu phải có trước

- `tenant.test@rental.local` · `tenant02.test@rental.local` · `landlord.test@rental.local` ·
  `admin.test@rental.local` · `staff01.test@rental.local` (mật khẩu `TestPassword123!`).
- **KYC `APPROVED`** cho tenant **và** landlord (test ở trạng thái chưa KYC để thấy 403) — tự dựng
  theo [`../MAIN_FLOWS.md`](../MAIN_FLOWS.md) §5.3.
- Tin **`APPROVED` + `RENT_OUT` + còn hạn** và phòng `AVAILABLE` (seed `Test Rental Post` / `T-101` dùng được;
  nếu cần tin mới ⇒ tự tạo theo F2).
- Nhân viên có permission `APPOINTMENTS` (dựng bằng `POST /staff` của F1, hoặc dùng landlord).
- Với `chat-attachments`: cần tệp trong hội thoại — hiện **chưa có API tạo tin nhắn kèm tệp** ⇒ case đó để
  **`Blocked`** (`BL-16` / `K0H2-35`) cho tới khi có endpoint; **không** đánh `Passed`.

## 5. Mã lỗi / cổng phải kiểm

| Nhóm | Mã / mã lỗi |
| --- | --- |
| KYC gate | chưa KYC gửi `POST /rental-requests` ⇒ **403**; duyệt yêu cầu khi landlord chưa KYC ⇒ 403; tạo/phản hồi lời mời ở ghép ⇒ 403 |
| Đặt lịch | phòng không `AVAILABLE`/tin không `RENT_OUT`/hết hạn ⇒ 400/404; trùng khung giờ `CONFIRMED` ⇒ chặn; tự đặt với chính mình ⇒ chặn (`FR-APPT-05`) |
| Yêu cầu thuê | trùng yêu cầu đang mở ⇒ chặn; tenant còn hoá đơn `UNPAID` ⇒ chặn; phòng đã `RENTED` (CAS thất bại) ⇒ chặn |
| Quyền | `staff` không có `APPOINTMENTS` ⇒ 403 ở các route duyệt; tenant gọi `PATCH /rental-requests/:id/status` của người khác ⇒ chặn |
| Chat | không phải thành viên ⇒ 403; nội dung rỗng/quá dài ⇒ 422 |
| Tệp riêng tư | thiếu/sai/hết hạn `token` ⇒ 403; `attachmentLimiter` bật; access log **không** được ghi token (`FR-FILE-02`) |

## 6. Chạy & ghi log

```powershell
cd d:\RENTALMANAGEMENT-KCPM\server
npm run db:test:env -- --db-url "<DB-test-CUA-BAN>"; npm run db:test:init; npm run dev
# HTTP tay theo §3 (Postman folder Matching / Appointment / Rental-request / Chat)
# Khung log: docs\Report\_logs\F3_yeu-cau-thue-phong.md -> copy ..._<YYYY-MM-DD>.md rồi điền
```

## 7. Checklist độc lập của luồng

- [ ] DB test riêng (nếu dùng chung: chạy **so le** sau F2 — F3 làm phòng `RENTED`, tin `CLOSED`).
- [ ] Tự dựng KYC `APPROVED` (tenant + landlord) và tin `APPROVED`/phòng `AVAILABLE` bằng API.
- [ ] Chạy hết 24 endpoint; riêng route tệp riêng tư ghi rõ `Blocked` nếu chưa có tệp.
- [ ] Kiểm chứng sau bước 10: `rooms.status = RENTED`, `posts.status = CLOSED`.
- [ ] Ghi kết quả theo từng endpoint + mã `BL-*` cho case lệch; không tự đánh `Passed`.

