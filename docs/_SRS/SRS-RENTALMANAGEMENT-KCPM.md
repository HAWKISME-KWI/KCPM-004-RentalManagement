# Đặc tả yêu cầu hệ thống (SRS)

## Hệ thống quản lý cho thuê trọ — RENTALMANAGEMENT-KCPM

| Thông tin | Giá trị |
| --- | --- |
| Phiên bản tài liệu | 1.2 |
| Ngày cập nhật | 02/01/2027 |
| Phạm vi | Backend API (`server/`), Web client (`client/`), công cụ kiểm thử & tài liệu (`tests/`, `docs/`) |
| Người đọc | Nhóm phát triển, QA, giảng viên/mentor, người triển khai |
| Trạng thái | Baseline — phản ánh code hiện tại trong repository |

---

## Mục lục

1. [Giới thiệu](#1-giới-thiệu)
2. [Mô tả tổng quan](#2-mô-tả-tổng-quan)
3. [Kiến trúc và công nghệ](#3-kiến-trúc-và-công-nghệ)
4. [Yêu cầu chức năng](#4-yêu-cầu-chức-năng-fr)
5. [Yêu cầu phi chức năng](#5-yêu-cầu-phi-chức-năng-nfr)
6. [Mô hình dữ liệu](#6-mô-hình-dữ-liệu)
7. [Ma trận truy vết](#7-ma-trận-truy-vết)
8. [Danh sách use case chi tiết](#8-danh-sách-use-case-chi-tiết)
9. [Giả định, phụ thuộc, rủi ro](#9-giả-định-phụ-thuộc-rủi-ro)
10. [Phụ lục](#10-phụ-lục)

---

## 1. Giới thiệu

### 1.1 Mục đích

Tài liệu mô tả **yêu cầu chức năng và phi chức năng** của hệ thống quản lý cho
thuê trọ RENTALMANAGEMENT-KCPM: nền tảng cho phép chủ trọ đăng tin, quản lý
phòng – hợp đồng – hoá đơn; khách thuê tìm phòng, gửi yêu cầu thuê, thanh toán,
báo sự cố; thợ/nhân viên nhận việc bảo trì; quản trị viên kiểm duyệt nội dung,
KYC và xử lý tranh chấp.

Tài liệu là **nguồn tham chiếu chung** cho: thiết kế API (Postman/Swagger), viết
test (Vitest/CodeceptJS), dữ liệu test (`docs/_DataTest`) và báo cáo kiểm thử
(`docs/_Excel`).

### 1.2 Phạm vi

Trong phạm vi:

- Web app Next.js cho 4 nhóm người dùng: ADMIN, LANDLORD, TENANT, STAFF.
- REST API Express/TypeScript (tiền tố `/api/v1`), tài liệu Swagger tại `/api-docs`.
- Realtime chat/thông báo qua Socket.IO.
- Tích hợp ngoài: Cloudinary (lưu ảnh), Resend/Mailtrap/Gmail SMTP (email, OTP),
  Google OAuth (đăng nhập Google — tuỳ chọn).
- Bộ kiểm thử: unit/integration (Vitest), API E2E (CodeceptJS), coverage + SonarQube.
- Tài liệu: SRS, Postman Collection v3, dữ liệu test JSON, test case Excel.

Ngoài phạm vi:

- Ứng dụng mobile native, cổng thanh toán trực tuyến (hệ thống ghi nhận trạng thái
  thanh toán thủ công), dịch vụ định tuyến bản đồ riêng.

### 1.3 Đối tượng đọc

| Nhóm | Sử dụng tài liệu để |
| --- | --- |
| Developer | Hiểu nghiệp vụ, ràng buộc, trạng thái trước khi sửa code. |
| QA/Tester | Sinh test case, đối chiếu expected result, chọn dữ liệu test. |
| Mentor/Giảng viên | Đánh giá độ phủ yêu cầu và tính nhất quán với code. |
| DevOps | Nắm yêu cầu môi trường, biến cấu hình, phụ thuộc dịch vụ ngoài. |

### 1.4 Định nghĩa và thuật ngữ

| Thuật ngữ | Giải thích |
| --- | --- |
| **Property** | Bất động sản (toà nhà/khu trọ) thuộc một LANDLORD. |
| **Room** | Phòng cụ thể trong Property; có giá thuê, diện tích, trạng thái. |
| **Post** | Tin đăng: cho thuê (`RENT_OUT`), tìm phòng (`FIND_ROOM`), tìm bạn ở ghép (`FIND_ROOMMATE`). |
| **Rental request** | Yêu cầu thuê phòng của TENANT gửi cho LANDLORD. |
| **Contract** | Hợp đồng thuê giữa LANDLORD và TENANT; có ký xác nhận, gia hạn, chấm dứt. |
| **Occupancy declaration** | Khai báo tạm trú của người thuê, được chủ trọ xác nhận. |
| **KYC** | Xác minh danh tính (CCCD/CMND + địa chỉ thường trú). |
| **Maintenance request** | Sự cố bảo trì do TENANT báo cho LANDLORD. |
| **Maintenance task** | Công việc bảo trì được đưa lên marketplace để STAFF nhận/đề xuất giá. |
| **Staff membership** | Quan hệ uỷ quyền giữa LANDLORD và STAFF kèm bộ quyền hạn giới hạn. |
| **Escrow/Commission** | Hoa hồng nền tảng ghi nhận trên hợp đồng. |
| **Dispute/Report** | Báo cáo vi phạm hoặc tranh chấp cần ADMIN xử lý. |
| **JWT access token** | Token truy cập ngắn hạn (mặc định 2 giờ) gửi qua header `Authorization: Bearer`. |
| **Refresh token** | Token dài hạn (lưu hash trong DB) để cấp lại access token, có rotate/thu hồi. |
| **OTP** | Mã xác thực email (6 số), lưu dạng HMAC-SHA256 với `OTP_PEPPER`. |

### 1.5 Tài liệu tham khảo

| Tài liệu | Vị trí |
| --- | --- |
| README tổng quan, hướng dẫn cài đặt | [`../../README.md`](../../README.md) |
| Hướng dẫn kiểm thử, coverage, Sonar | [`../TESTING.md`](../TESTING.md) |
| Postman Collection v3 + environment | [`../_Postman`](../_Postman/README.md) |
| Dữ liệu test JSON | [`../_DataTest`](../_DataTest/README.md) |
| Test case Excel | [`../_Excel`](../_Excel/README.md) |
| Seed data & tài khoản test | [`../../server/docs/SEED-DATA.md`](../../server/docs/SEED-DATA.md) |
| Swagger UI (runtime) | `http://localhost:3000/api-docs` |

### 1.6 Danh mục sơ đồ

Toàn bộ sơ đồ trong tài liệu được viết bằng **Mermaid** (khối mã `mermaid`) để hiển thị
trực tiếp trên GitHub/VS Code và luôn khớp với text — **không** lưu thêm file ảnh PNG
riêng trong `docs/images`.

| Sơ đồ | Nội dung | Vị trí |
| --- | --- | --- |
| 2.1 | Actors và nhóm quyền chính | §2.3 |
| 3.1 | Kiến trúc tổng thể và các lớp xử lý | §3.1 |
| 3.2 | Luồng xử lý một request ở server | §3.2 |
| 3.3 | Đăng ký → OTP → đăng nhập → refresh token | §3.4 |
| 4.1 | Vòng đời tin đăng (`PostStatus`) | §4.4 |
| 4.2 | Vòng đời yêu cầu thuê (`RentalRequestStatus`) | §4.5 |
| 4.3 | Vòng đời lịch hẹn (`AppointmentStatus`) | §4.6 |
| 4.4 | Vòng đời hợp đồng (`ContractStatus`) | §4.7 |
| 4.5 | Vòng đời hoá đơn (`InvoiceStatus`) | §4.8 |
| 4.6 | Vòng đời task bảo trì (`MaintenanceTaskStatus`) | §4.16 |
| 6.1 | ERD quan hệ các thực thể cốt lõi | §6.1 |
| 8.1 | Use case tổng quan theo actor | §8 |

### 1.7 Phân loại yêu cầu: chức năng (FR) và phi chức năng (NFR)

- **FR — yêu cầu chức năng:** hệ thống **làm gì**. Mỗi FR là một hành vi quan sát được qua
  API/giao diện, gắn với một actor (`Public`, `TENANT`, `LANDLORD`, `STAFF`, `ADMIN`,
  `Hệ thống`), có mã `FR-<MODULE>-<số>`; mỗi FR truy vết được tới endpoint và tới case kiểm
  thử ở §7.
- **NFR — yêu cầu phi chức năng:** hệ thống **làm tốt đến đâu**. Mỗi NFR là một thuộc tính
  chất lượng (bảo mật, hiệu năng, tin cậy, khả dụng, bảo trì, tương thích, tuân thủ), có mã
  `NFR-<NHÓM>-<số>` và phải đo/kiểm được bằng ngưỡng hoặc bằng kiểm tra tĩnh — không phải
  bằng một luồng nghiệp vụ.

**A. Yêu cầu chức năng — 117 yêu cầu / 20 module (§4.1–§4.20)**

| Vị trí | Module (API) | Mã | Số FR |
| --- | --- | --- | ---: |
| §4.1 | Xác thực và tài khoản (`/auth`) | `FR-AUTH-01..11` | 11 |
| §4.2 | Người dùng, hồ sơ và KYC (`/users`) | `FR-USER-01..07` | 7 |
| §4.3 | Bất động sản và phòng (`/properties`, `/rooms`) | `FR-PROP-01..03`, `FR-ROOM-01..04` | 7 |
| §4.4 | Tin đăng (`/posts`) | `FR-POST-01..07` | 7 |
| §4.5 | Yêu cầu thuê (`/rental-requests`) | `FR-REQ-01..05` | 5 |
| §4.6 | Lịch hẹn xem phòng (`/appointments`) | `FR-APPT-01..05` | 5 |
| §4.7 | Hợp đồng (`/contracts`) | `FR-CTR-01..08` | 8 |
| §4.8 | Điện nước và hoá đơn (`/meter-readings`, `/invoices`) | `FR-INV-01..05` | 5 |
| §4.9 | Khai báo tạm trú (`/occupancy-declarations`) | `FR-OCC-01..05` | 5 |
| §4.10 | Chat và thông báo (`/chats`, `/notifications`) | `FR-CHAT-01..05`, `FR-NOTI-01..03` | 8 |
| §4.11 | Yêu thích (`/favorites`) | `FR-FAV-01..02` | 2 |
| §4.12 | Matching và bạn ở ghép (`/matching`, `/roommate-invitations`) | `FR-MATCH-01..05` | 5 |
| §4.13 | Đánh giá (`/reviews`) | `FR-REV-01..04` | 4 |
| §4.14 | Báo cáo và tranh chấp (`/reports`) | `FR-RPT-01..04` | 4 |
| §4.15 | Hỗ trợ (`/support`) | `FR-SUP-01..04` | 4 |
| §4.16 | Bảo trì: sự cố và marketplace task (`/maintenance`, `/maintenance-tasks`) | `FR-MNT-01..09` | 9 |
| §4.17 | Nhân sự: staff marketplace và membership (`/staff-marketplace`, `/staff`) | `FR-STAFF-01..06` | 6 |
| §4.18 | Thống kê (`/statistics`) | `FR-STAT-01..03` | 3 |
| §4.19 | Quản trị (`/admin`) | `FR-ADM-01..09` | 9 |
| §4.20 | Tệp và ảnh riêng tư | `FR-FILE-01..03` | 3 |
| | **Tổng** | | **117** |

**B. Yêu cầu phi chức năng — 34 yêu cầu / 7 nhóm (§5.1–§5.7)**

| Vị trí | Nhóm chất lượng | Mã | Số NFR |
| --- | --- | --- | ---: |
| §5.1 | Bảo mật | `NFR-SEC-01..10` | 10 |
| §5.2 | Hiệu năng | `NFR-PERF-01..05` | 5 |
| §5.3 | Độ tin cậy và toàn vẹn dữ liệu | `NFR-REL-01..04` | 4 |
| §5.4 | Khả dụng và trải nghiệm | `NFR-UX-01..04` | 4 |
| §5.5 | Khả năng bảo trì và kiểm thử | `NFR-MNT-01..05` | 5 |
| §5.6 | Tương thích và ngôn ngữ | `NFR-COMP-01..03` | 3 |
| §5.7 | Tuân thủ | `NFR-LEG-01..03` | 3 |
| | **Tổng** | | **34** |

**C. Nội dung trong tài liệu không phải FR/NFR**

| Nội dung | Vị trí | Vì sao không tính là FR/NFR |
| --- | --- | --- |
| Ràng buộc thiết kế `BR-01`…`BR-04` | §2.5 | ràng buộc kỹ thuật bắt buộc khi thiết kế, không phải hành vi của người dùng |
| Kiến trúc, repository, quy ước API, cơ chế xác thực | §3.1–§3.4 | mô tả **cách** hiện thực FR/NFR (ví dụ §3.4 hiện thực `NFR-SEC-02`, `NFR-SEC-03`) |
| Mô hình dữ liệu, enum, quy ước đặt tên DB | §6 | cấu trúc lưu trữ phục vụ FR, không phải yêu cầu kiểm thử độc lập |
| Ma trận truy vết | §7 | ánh xạ FR → endpoint → `_DataTest` → test |
| Use case chi tiết | §8 | nhóm nhiều FR thành một luồng nghiệp vụ |

**D. Cách phân biệt các ca dễ nhầm**

| Câu trong tài liệu | Phân loại | Lý do |
| --- | --- | --- |
| "OTP tối đa 5 lần thử, hết hạn theo thời gian, lưu HMAC với `OTP_PEPPER`" (§4.1) | **FR-AUTH-11** | hành vi quan sát được: lần thử thứ 6 bị từ chối — test được bằng một request |
| "Rate limit theo IP cho `/api/v1`" (§5.1) | **NFR-SEC-07** | ngưỡng chất lượng, kiểm bằng nhiều request liên tiếp |
| "Route ảnh dùng rate limiter riêng và bị loại khỏi access log" (§4.20) | **FR-FILE-02** | quy tắc hành vi của một route cụ thể |
| "Có test cho service/validation quan trọng; coverage gửi SonarQube" (§5.5) | **NFR-MNT-03** | thuộc tính của quy trình, kiểm qua CI/coverage chứ không qua một luồng |
| "Mọi API của STAFF phải kiểm tra membership + permission" (§4.17) | **FR-STAFF-06** | quy tắc phân quyền theo từng request; còn "kiểm tra quyền ở mọi endpoint" là **NFR-SEC-05** |
| "Không cho nộp KYC trùng số CCCD đã được duyệt" (§4.2) | **FR-USER-05** | hành vi nghiệp vụ (chặn lúc nộp); ràng buộc unique ở DB là **NFR-REL-02** |

> Ghi chú phân loại: bộ đặc tả `docs/_DataTest` (mức L3) được sinh từ **FR**; **NFR** chủ yếu
> kiểm ở mức L5 (lint, typecheck, CI) và các test bảo mật/integration — xem
> [`../TESTING.md`](../TESTING.md) §4.

---

## 2. Mô tả tổng quan

### 2.1 Bối cảnh sản phẩm

Việc cho thuê trọ hiện được quản lý rời rạc bằng sổ sách, Excel và tin nhắn cá
nhân, dẫn tới: khó theo dõi hợp đồng/hoá đơn, trùng lặp khai báo tạm trú, không
có kênh xử lý sự cố và tranh chấp minh bạch. Hệ thống số hoá toàn bộ vòng đời:
**tìm phòng → đặt lịch xem → gửi yêu cầu thuê → ký hợp đồng → khai báo tạm trú →
hoá đơn hàng tháng → bảo trì → gia hạn/chấm dứt → đánh giá**.

### 2.2 Chức năng chính (tóm tắt)

| Nhóm | Chức năng cốt lõi |
| --- | --- |
| Xác thực & tài khoản | Đăng ký + xác thực OTP email, đăng nhập/refresh/logout, quên – đặt lại mật khẩu, Google OAuth, đổi mật khẩu, quản lý phiên. |
| Hồ sơ & KYC | Cập nhật hồ sơ, avatar, sở thích sống; nộp KYC; ADMIN duyệt/từ chối KYC. |
| Bất động sản & phòng | CRUD Property/Room, tiện ích, loại phòng, ảnh, trạng thái phòng. |
| Tin đăng | Tạo/sửa tin cho thuê, tìm phòng, tìm bạn ở ghép; duyệt/từ chối/đóng tin; tìm kiếm & lọc. |
| Tìm phòng & yêu cầu thuê | Tìm kiếm, yêu thích, gửi yêu cầu thuê; LANDLORD duyệt/từ chối; sinh hợp đồng. |
| Lịch hẹn | TENANT đặt lịch xem phòng; LANDLORD xác nhận/huỷ/hoàn tất. |
| Hợp đồng | Tạo hợp đồng từ yêu cầu thuê, ký hai bên, gia hạn, chấm dứt (kèm minh chứng), hoàn cọc. |
| Điện nước & hoá đơn | Ghi chỉ số điện/nước, phát hành hoá đơn, đánh dấu thanh toán, phí phòng. |
| Tạm trú | TENANT khai báo cư trú, LANDLORD xác nhận, ADMIN giám sát. |
| Chat & thông báo | Hội thoại 1-1, gửi ảnh/tệp, typing realtime, thông báo theo sự kiện. |
| Ghép trọ | Hồ sơ ở ghép, gợi ý matching, lời mời ở ghép, nhóm bạn ở ghép. |
| Đánh giá & tranh chấp | Review sau hợp đồng; báo cáo vi phạm; ADMIN xử lý tranh chấp. |
| Hỗ trợ | Ticket hỗ trợ (kể cả khách chưa đăng nhập), phản hồi của ADMIN. |
| Bảo trì | TENANT báo sự cố; LANDLORD tạo task; STAFF nhận việc/đề xuất giá; nghiệm thu & đánh giá. |
| Nhân sự | LANDLORD mời STAFF với 4 nhóm quyền; hồ sơ thợ (kỹ năng, dịch vụ, giá). |
| Thống kê & quản trị | Dashboard theo role; ADMIN quản lý người dùng, kiểm duyệt, blacklist, audit log, cấu hình hệ thống. |

### 2.3 Actors và phân quyền

| Role | Mô tả | Quyền chính |
| --- | --- | --- |
| `ADMIN` | Quản trị nền tảng | Duyệt KYC/tin đăng, quản lý người dùng, blacklist, cấu hình, thống kê toàn hệ thống, xử lý tranh chấp & ticket. |
| `LANDLORD` | Chủ trọ | Quản lý property/room/tin đăng, xử lý yêu cầu thuê, tạo & quản lý hợp đồng, hoá đơn, chỉ số, bảo trì, mời STAFF. |
| `TENANT` | Khách thuê | Tìm phòng, yêu thích, đặt lịch, gửi yêu cầu thuê, ký hợp đồng, thanh toán, khai báo tạm trú, báo sự cố, chat, đánh giá. |
| `STAFF` | Thợ/nhân viên | Nhận task bảo trì từ marketplace, gửi báo giá, cập nhật tiến độ; hoặc quản lý tài sản của LANDLORD theo `StaffPermission`. |

Quyền của STAFF khi làm nhân viên LANDLORD (`StaffPermission`):

| Quyền | Phạm vi |
| --- | --- |
| `PROPERTIES_ROOMS` | Xem/sửa property và phòng được giao. |
| `MAINTENANCE` | Xử lý sự cố/task bảo trì. |
| `INVOICES` | Tạo/ xem hoá đơn, ghi chỉ số. |
| `APPOINTMENTS` | Quản lý lịch hẹn xem phòng. |

**Sơ đồ 2.1 — Actors và nhóm quyền chính** (nguồn: bảng trên + enum `Role`,
`StaffPermission` trong `server/prisma/schema.prisma`)

```mermaid
flowchart LR
  subgraph ACTORS["Actors — enum Role"]
    ADMIN["ADMIN<br/>Quản trị nền tảng"]
    LANDLORD["LANDLORD<br/>Chủ trọ"]
    TENANT["TENANT<br/>Khách thuê"]
    STAFF["STAFF<br/>Thợ / nhân viên"]
  end

  subgraph RIGHTS["Quyền chính"]
    R_ADMIN["Duyệt KYC & tin đăng · quản lý người dùng · blacklist<br/>cấu hình hệ thống · thống kê · xử lý tranh chấp & ticket"]
    R_LANDLORD["Property / Room / Post · xử lý yêu cầu thuê · hợp đồng<br/>chỉ số & hoá đơn · bảo trì · mời STAFF"]
    R_TENANT["Tìm phòng · yêu thích · đặt lịch · gửi yêu cầu thuê<br/>ký hợp đồng · tạm trú · báo sự cố · chat · đánh giá"]
    R_STAFF["Nhận task marketplace · gửi báo giá · cập nhật tiến độ"]
    R_PERM["StaffMembership.permissions<br/>PROPERTIES_ROOMS · MAINTENANCE<br/>INVOICES · APPOINTMENTS"]
  end

  ADMIN --> R_ADMIN
  LANDLORD --> R_LANDLORD
  TENANT --> R_TENANT
  STAFF --> R_STAFF
  LANDLORD -->|"mời + phân quyền"| R_PERM
  STAFF -->|"khi là nhân viên của LANDLORD"| R_PERM
```

### 2.4 Môi trường vận hành

| Thành phần | Yêu cầu |
| --- | --- |
| Node.js | ≥ 20 (khuyến nghị 22 LTS). |
| Database | PostgreSQL 14+ (hoặc Supabase). |
| Server | Express 4 + TypeScript, cổng mặc định `3000`. |
| Client | Next.js 16 (App Router) + React 19 + Tailwind CSS 4, chạy cổng `3001` khi dev cùng server. |
| Realtime | Socket.IO 4 (server) + socket.io-client (client). |
| Lưu ảnh | Cloudinary (bắt buộc nếu dùng tính năng upload). |
| Email | Resend / Mailtrap SMTP / Gmail SMTP (tuỳ chọn; OTP & reset mật khẩu cần cấu hình). |
| Kiểm thử | Vitest 5, CodeceptJS 4 + Playwright, coverage v8, SonarQube (Docker). |

### 2.5 Ràng buộc thiết kế

- **BR-01**: Mọi API nghiệp vụ nằm dưới `/api/v1`; response luôn có `success`.
- **BR-02**: TENANT chỉ được tạo yêu cầu thuê/ hợp đồng khi **KYC đã APPROVED** (`kycGate`).
- **BR-03**: Tin đăng phải qua kiểm duyệt (`PENDING → APPROVED/REJECTED`) trước khi hiển thị công khai.
- **BR-04**: STAFF không được mời làm nhân viên nếu role là LANDLORD hoặc STAFF; chỉ TENANT/ADMIN hợp lệ.
- **BR-05**: Mỗi phòng chỉ có **một task bảo trì đang hoạt động** tại một thời điểm.
- **BR-06**: Ảnh KYC và ảnh hiện trạng bảo trì lưu dạng **private** trên Cloudinary, truy cập bằng URL có chữ ký hết hạn.
- **BR-07**: Hợp đồng `ACTIVE` mới sinh hoá đơn; hoá đơn `PAID` không được sửa số tiền.
- **BR-08**: Khai báo tạm trú phải được LANDLORD xác nhận (`VERIFIED`) để hoàn tất thủ tục.
- **BR-09**: Xoá mềm/ khoá tài khoản thay vì xoá cứng người dùng đã có giao dịch.
- **BR-10**: Mọi hành động quản trị quan trọng ghi `AuditLog` (ai, làm gì, lúc nào, IP).

---

## 3. Kiến trúc và công nghệ

### 3.1 Kiến trúc tổng thể

```text
┌────────────────────────────┐        HTTPS/JSON        ┌────────────────────────────┐
│  Web client (Next.js 16)   │  ───────────────────────▶ │  API server (Express 4,TS) │
│  React 19 · Tailwind 4     │ ◀─────────────────────── │  Zod · JWT · Helmet        │
│  socket.io-client          │        Socket.IO         │  Socket.IO · rate-limit    │
└────────────────────────────┘                          └───────────┬────────────────┘
                                                                                │ Prisma
                    ┌───────────────────────────────────────────────────────────┤
                    ▼                                                           ▼
        ┌───────────────────┐      ┌──────────────────┐      ┌───────────────────────┐
        │ PostgreSQL/Supabase│      │ Cloudinary (ảnh) │      │ SMTP / Resend (email) │
        └───────────────────┘      └──────────────────┘      └───────────────────────┘
```

- Client gọi API qua `NEXT_PUBLIC_API_URL` (mặc định `http://localhost:3000`).
- Mọi ảnh đi qua `storage.service` → Cloudinary (public asset hoặc `authenticated`
  + signed URL cho dữ liệu riêng tư).
- Socket.IO dùng chung cổng HTTP của server, xác thực bằng JWT khi handshake.

**Sơ đồ 3.1 — Kiến trúc tổng thể và các lớp xử lý**

```mermaid
flowchart TB
  subgraph CLIENT["Web client — Next.js 16 App Router (React 19, Tailwind 4)"]
    C_AUTH["app/(auth)<br/>đăng nhập · đăng ký · OTP · quên mật khẩu"]
    C_TENANT["app/(tenant) + app/tenant<br/>tìm phòng · hợp đồng · hoá đơn · tạm trú"]
    C_LANDLORD["app/landlord<br/>property · tin đăng · hợp đồng · hoá đơn · bảo trì"]
    C_STAFF["app/staff<br/>task marketplace · membership"]
    C_ADMIN["app/admin<br/>KYC · kiểm duyệt · người dùng · cấu hình"]
  end

  subgraph SERVER["API server — Express 4 + TypeScript (cổng 3000)"]
    RT["routes/ — 29 router, tiền tố /api/v1"]
    MW["middlewares/<br/>auth · authorize · authorizeStaffOr · kycGate<br/>validate (Zod) · rate-limit · error.middleware"]
    CTL["controllers/"]
    SVC["services/ — nghiệp vụ"]
    ORM["Prisma 6"]
    SIO["Socket.IO 4<br/>chat · typing"]
  end

  subgraph INFRA["Hạ tầng dữ liệu & dịch vụ ngoài"]
    DB[("PostgreSQL / Supabase")]
    CLD["Cloudinary<br/>public asset · private + signed URL"]
    MAIL["SMTP / Resend / Gmail<br/>OTP · reset mật khẩu · thông báo"]
  end

  CLIENT -->|"HTTPS/JSON · Authorization: Bearer"| RT
  CLIENT <-->|"WebSocket (JWT handshake)"| SIO
  SIO --> MW
  RT --> MW --> CTL --> SVC
  SVC --> ORM --> DB
  SVC -->|storage.service| CLD
  SVC -->|email service| MAIL
```

> Cùng nội dung với sơ đồ ASCII ở trên; sơ đồ Mermaid tách rõ 5 khu vực route của
> client và nhấn mạnh chuỗi middleware dùng chung cho mọi request.

### 3.2 Cấu trúc repository

| Thư mục | Nội dung |
| --- | --- |
| `client/` | Next.js App Router: `app/(auth)`, `app/(tenant)`, `app/admin`, `app/landlord`, `app/staff`, `components/`, `lib/`, `hooks/`, `context/`, `tests/`. |
| `server/` | `src/routes` (29 router), `src/controllers`, `src/services`, `src/validations` (Zod), `src/middlewares`, `src/config`, `prisma/` (schema + seed + SQL delta), `tests/`. |
| `tests/e2e/` | API E2E CodeceptJS (`tests/e2e/api/*_test.ts`). |
| `docs/` | `_Postman` (collection v3), `_DataTest`, `_Excel`, `_SRS`, `images`, `TESTING.md`. |
| `.postman/` | Metadata workspace Postman (map tới `docs/_Postman`). |
| `scripts/` | Tiện ích: `sonar-scan.mjs`, các script DB/sonar. |

Luồng xử lý chuẩn ở server:
`route` → `auth/authorize` middleware → `validate` (Zod) → `controller` (parse
request) → `service` (nghiệp vụ + Prisma) → response JSON; lỗi đi qua
`error.middleware` (map `AppError`, lỗi Prisma P2002/P2025...).

**Sơ đồ 3.2 — Luồng xử lý một request ở server**

```mermaid
sequenceDiagram
  autonumber
  participant C as Client (Next.js)
  participant R as routes/
  participant A as auth / authorize
  participant V as validate (Zod)
  participant K as controller
  participant S as service
  participant P as Prisma → PostgreSQL
  participant E as error.middleware

  C->>R: HTTP request /api/v1/<resource>
  R->>A: kiểm tra JWT (id, role, authVersion) + role / StaffPermission
  alt Thiếu hoặc sai token / không đủ quyền
    A--x C: 401 hoặc 403
  else Hợp lệ
    A->>V: gắn req.user, đi tiếp
    V->>K: body / query / params đã được Zod chuẩn hoá
    K->>S: gọi nghiệp vụ (kycGate, tenant-scope...)
    S->>P: truy vấn / ghi dữ liệu
    P-->>S: bản ghi hoặc lỗi Prisma
    S-->>K: kết quả nghiệp vụ
    K-->>C: 200/201 { success, message?, data? }
  end
  Note over V,E: Lỗi validate → 400 (middleware hiện tại) / 422 theo §10.3 —<br/>đang thống nhất ở Backlog BL-8 · AppError → status tương ứng ·<br/>Prisma P2002 → 409, P2025 → 404
```

> Ghi chú: phần lớn lỗi nghiệp vụ được ném từ `service` dưới dạng `AppError` và map
> tập trung tại `error.middleware` (chỉ còn 4 chỗ controller trả trực tiếp 4xx/5xx);
> response thành công do controller trả.

### 3.3 Quy ước API

**Tiền tố:** `/api/v1/<resource>`; health check ngoài prefix: `GET /health`.

**Response thành công:**

```json
{ "success": true, "message": "...", "data": { } }
```

**Response danh sách có phân trang:**

```json
{ "success": true, "data": [], "pagination": { "page": 1, "limit": 10, "total": 42, "totalPages": 5 } }
```

**Response lỗi:**

```json
{ "success": false, "message": "Mô tả lỗi", "errors": [{ "field": "email", "message": "Email không hợp lệ" }] }
```

| Mã HTTP | Ý nghĩa sử dụng trong hệ thống |
| --- | --- |
| 200 | Thành công (GET/PUT/PATCH, hành động không tạo mới). |
| 201 | Tạo mới thành công (đăng ký, tạo property/room/post/contract...). |
| 400 | Dữ liệu sai định dạng, file không hợp lệ. |
| 401 | Thiếu/sai/hết hạn access token. |
| 403 | Không đủ quyền, tài khoản bị ban, KYC chưa duyệt. |
| 404 | Không tìm thấy tài nguyên. |
| 409 | Xung đột trạng thái/duy nhất (email trùng, phòng đã có task...). |
| 422 | Validate thất bại (Zod) — trả danh sách field lỗi. |
| 429 | Vượt rate limit. |
| 500/503 | Lỗi hệ thống/dịch vụ ngoài chưa cấu hình (Cloudinary, OTP pepper). |

**Quy ước khác:**

- Validate đầu vào bằng **Zod** (`server/src/validations/*`), lỗi trả **422** kèm danh sách
  `errors: [{ field, message }]` (`validate.middleware.ts`).
- Upload: tối đa **10 file/lần**, **5 MB/file**, chỉ `image/jpeg|png|webp`; kiểm
  tra magic bytes (`validateUploadedImages`).
- Các route ảnh/tệp riêng tư (`/maintenance-images`, `/chat-attachments`,
  `/report-attachments`, `/contract-termination-attachments`) dùng `?token=`
  signed URL, có **rate limiter riêng** và **không ghi access log** (tránh lộ token).
- Rate limit chung cho `/api/v1` (`express-rate-limit`), trả 429.
- Rate limit đăng nhập: limiter riêng cho `POST /api/v1/auth/login` — tối đa **10 lần
  đăng nhập thất bại / 15 phút / IP** (`loginLimiter`, `skipSuccessfulRequests: true` nên
  đăng nhập **thành công không bị đếm**); vượt ngưỡng trả 429.

### 3.4 Xác thực và bảo mật

| Cơ chế | Chi tiết |
| --- | --- |
| Access token | JWT HS256, hạn `JWT_EXPIRES_IN` (mặc định `2h`), gửi `Authorization: Bearer <token>`. Payload chứa `id`, `role`, `authVersion`. |
| Refresh token | Chuỗi ngẫu nhiên, **chỉ lưu hash** trong `refresh_tokens`, có `expiresAt`/`revokedAt`; rotate mỗi lần refresh, thu hồi khi logout/đổi mật khẩu. |
| `authVersion` | Tăng khi đổi mật khẩu/ban → vô hiệu hoá mọi access token cũ. |
| OTP email | 6 số, hạn ngắn, tối đa 5 lần thử, lưu `HMAC_SHA256(code, OTP_PEPPER)` + `hmacVersion`; thiếu `OTP_PEPPER` → luồng OTP trả **503** (fail closed). |
| Mật khẩu | Hash `bcrypt`, không bao giờ trả về client (`passwordHash` nằm trong `json_absent` của test). |
| Phân quyền | Middleware `authorize(...roles)`, `authorizeStaffOr(...)`, kiểm tra `StaffPermission` và phạm vi tài nguyên (tenant-scope). |
| KYC gate | Các hành động nhạy cảm (gửi yêu cầu thuê, ký hợp đồng) yêu cầu KYC `APPROVED`. |
| Blacklist | Chặn đăng nhập/đăng ký theo email/phone nằm trong `blacklists`. |
| Audit | Ghi `audit_logs` cho hành động quản trị (duyệt KYC, ban user, sửa cấu hình...). |
| HTTP hardening | `helmet`, `compression`, CORS theo `CORS_ORIGIN` (nhiều origin phân tách bằng dấu phẩy), giới hạn body 1 MB. |
| Bí mật | `JWT_SECRET` ≥ 32 ký tự; `OTP_PEPPER` phải khác `JWT_SECRET`/`DB_URL`; cấu hình Cloudinary phải đủ 3 biến hoặc bỏ trống toàn bộ. |

**Sơ đồ 3.3 — Luồng đăng ký → OTP → đăng nhập → refresh token**

```mermaid
sequenceDiagram
  autonumber
  participant U as Client
  participant A as /api/v1/auth
  participant DB as PostgreSQL (Prisma)
  participant M as Email (Resend / SMTP)

  U->>A: POST /register (email, password ≥ 8, fullName)
  A->>DB: tạo User (isEmailVerified = false) + EmailVerificationCode (HMAC với OTP_PEPPER)
  A->>M: gửi OTP 6 số
  A-->>U: 201 (không trả OTP trong response)
  U->>A: POST /verify-email (email, code)
  A->>DB: so khớp HMAC, đếm số lần thử (tối đa 5)
  A-->>U: 200 → isEmailVerified = true
  U->>A: POST /login (email, password)
  A->>DB: bcrypt compare + blacklist + isActive (ban → 403 kèm banReason)
  A-->>U: 200 { token (JWT 2h), refreshToken }
  U->>A: GET /me (Authorization: Bearer ...)
  A->>A: verify JWT → { id, role, authVersion }
  A-->>U: 200 hồ sơ (không có passwordHash)
  U->>A: POST /refresh (refreshToken)
  A->>DB: đối chiếu hash + expiresAt + revokedAt
  A->>DB: cấp refresh token mới, thu hồi token cũ (rotate)
  A-->>U: 200 { token, refreshToken mới }
  U->>A: POST /logout (refreshToken)
  A->>DB: set revokedAt
```

> Đổi mật khẩu (`/change-password`, `/reset-password`) tăng `authVersion` → mọi access
> token cũ bị từ chối ở bước `verify JWT`.

---

## 4. Yêu cầu chức năng (FR)

> Quy ước mã: `FR-<MODULE>-<số>`. Cột **Ưu tiên**: P1 = bắt buộc, P2 = quan
> trọng, P3 = mở rộng. Tổng **117 FR / 20 module**; bảng phân loại FR ↔ NFR và cách phân
> biệt ca dễ nhầm: §1.7.

### 4.1 Xác thực và tài khoản (`/auth`)

| Mã | Yêu cầu | Actor | Ưu tiên |
| --- | --- | --- | --- |
| FR-AUTH-01 | Đăng ký tài khoản bằng email + mật khẩu; mật khẩu ≥ 8 ký tự; email chưa tồn tại và không nằm trong blacklist. | Public | P1 |
| FR-AUTH-02 | Gửi OTP 6 số tới email sau đăng ký; xác thực OTP để kích hoạt tài khoản (`SIGNUP_VERIFY`). | Public | P1 |
| FR-AUTH-03 | Đăng nhập email/mật khẩu; trả access token + refresh token; tài khoản bị ban trả 403 kèm lý do. | Public | P1 |
| FR-AUTH-04 | Refresh access token bằng refresh token hợp lệ; rotate refresh token và thu hồi token cũ. | Đã đăng nhập | P1 |
| FR-AUTH-05 | Đăng xuất: thu hồi refresh token hiện tại (và mọi phiên nếu chọn "đăng xuất tất cả"). | Đã đăng nhập | P1 |
| FR-AUTH-06 | Quên mật khẩu: gửi email chứa link `RESET_PASSWORD_URL?token=...` (hạn dùng ngắn, dùng một lần). | Public | P1 |
| FR-AUTH-07 | Đặt lại mật khẩu bằng token; tăng `authVersion` để vô hiệu hoá mọi token cũ. | Public | P1 |
| FR-AUTH-08 | Đổi mật khẩu khi đã đăng nhập (yêu cầu mật khẩu hiện tại). | Đã đăng nhập | P1 |
| FR-AUTH-09 | Đăng nhập Google OAuth (tuỳ chọn): liên kết/tạo tài khoản theo email Google. | Public | P2 |
| FR-AUTH-10 | Xem hồ sơ hiện tại `GET /auth/me` (không trả `passwordHash`). | Đã đăng nhập | P1 |
| FR-AUTH-11 | OTP bị giới hạn: tối đa 5 lần thử, hết hạn theo thời gian, lưu HMAC với `OTP_PEPPER`. | Hệ thống | P1 |

### 4.2 Người dùng, hồ sơ và KYC (`/users`)

| Mã | Yêu cầu | Actor | Ưu tiên |
| --- | --- | --- | --- |
| FR-USER-01 | Xem/cập nhật hồ sơ cá nhân: `fullName`, `phone`, `avatarUrl`, địa chỉ, giới thiệu. | Đã đăng nhập | P1 |
| FR-USER-02 | Upload avatar (jpeg/png/webp ≤ 5 MB) qua Cloudinary. | Đã đăng nhập | P2 |
| FR-USER-03 | Nộp KYC: số CCCD/CMND, địa chỉ thường trú, ảnh mặt trước/sau (private). Mỗi user chỉ có một bản ghi KYC. | TENANT, LANDLORD | P1 |
| FR-USER-04 | Xem trạng thái KYC của mình (`PENDING/APPROVED/REJECTED` + lý do từ chối). | Đã đăng nhập | P1 |
| FR-USER-05 | Không cho nộp KYC trùng số CCCD đã được duyệt (`idNumberHash` unique). | Hệ thống | P2 |
| FR-USER-06 | Lưu sở thích sống (lifestyle answers) phục vụ matching bạn ở ghép. | TENANT | P3 |
| FR-USER-07 | ADMIN xem danh sách/chi tiết người dùng, khoá/mở khoá tài khoản kèm lý do. | ADMIN | P1 |

### 4.3 Bất động sản và phòng (`/properties`, `/rooms`)

| Mã | Yêu cầu | Actor | Ưu tiên |
| --- | --- | --- | --- |
| FR-PROP-01 | Tạo property: tên, địa chỉ (tỉnh/quận/phường), toạ độ, mô tả, ảnh; gắn tiện ích. | LANDLORD | P1 |
| FR-PROP-02 | Sửa/xoá property của chính mình (chặn xoá khi còn phòng/hợp đồng đang hoạt động). | LANDLORD | P1 |
| FR-PROP-03 | Xem danh sách property công khai và theo chủ sở hữu. | Public/LANDLORD | P1 |
| FR-ROOM-01 | Tạo/sửa/xoá room thuộc property: mã phòng, giá thuê, diện tích, số người tối đa, tiền cọc, loại phòng, tiện ích. | LANDLORD | P1 |
| FR-ROOM-02 | Trạng thái phòng `AVAILABLE` / `RENTED` / `MAINTENANCE`; chuyển trạng thái theo nghiệp vụ hợp đồng. | LANDLORD/Hệ thống | P1 |
| FR-ROOM-03 | Upload nhiều ảnh phòng; ảnh đầu tiên là ảnh đại diện. | LANDLORD | P2 |
| FR-ROOM-04 | TENANT/khách xem chi tiết phòng, tiện ích, phòng trống theo khu vực/giá. | Public | P1 |

### 4.4 Tin đăng (`/posts`)

| Mã | Yêu cầu | Actor | Ưu tiên |
| --- | --- | --- | --- |
| FR-POST-01 | Tạo tin `RENT_OUT` (cho thuê phòng), `FIND_ROOM` (tìm phòng), `FIND_ROOMMATE` (tìm bạn ở ghép). | LANDLORD, TENANT | P1 |
| FR-POST-02 | Tin mới ở trạng thái `PENDING`, chờ ADMIN duyệt; chỉ tin `APPROVED` hiển thị công khai. | Hệ thống | P1 |
| FR-POST-03 | Tìm kiếm/lọc tin theo từ khoá, khu vực, khoảng giá, diện tích, tiện ích, loại tin; hỗ trợ `quickFilter`. | Public | P1 |
| FR-POST-04 | Người đăng sửa/đóng tin (`CLOSED`); sửa nội dung quan trọng đưa tin về `PENDING` duyệt lại. | LANDLORD/TENANT | P2 |
| FR-POST-05 | Giới hạn nội dung: chặn từ khoá trong `content_filter_keywords`, giới hạn độ dài, bắt buộc ảnh. | Hệ thống | P2 |
| FR-POST-06 | ADMIN duyệt/từ chối tin kèm lý do; từ chối gửi thông báo cho người đăng. | ADMIN | P1 |
| FR-POST-07 | Ẩn thông tin liên hệ/giá khi tin không còn hiệu lực; không lộ dữ liệu nội bộ. | Hệ thống | P3 |

**Sơ đồ 4.1 — Vòng đời tin đăng (`PostStatus`)** (nguồn: FR-POST-01/02/04/06,
`post.service.ts`, `roomDemand.service.ts`)

```mermaid
stateDiagram-v2
  [*] --> PENDING: người đăng tạo tin (FR-POST-01)
  PENDING --> APPROVED: ADMIN duyệt (FR-POST-06)
  PENDING --> REJECTED: ADMIN từ chối kèm lý do
  REJECTED --> PENDING: người đăng sửa rồi gửi duyệt lại
  APPROVED --> PENDING: sửa nội dung quan trọng nên phải duyệt lại
  PENDING --> CLOSED: người đăng đóng tin (FR-POST-04)
  APPROVED --> CLOSED: người đăng đóng tin hoặc phòng đã có hợp đồng
  CLOSED --> APPROVED: phòng trống trở lại, hệ thống mở lại tin gần nhất
  note right of APPROVED
    Chỉ tin APPROVED mới hiển thị công khai (BR-03).
    Tin quá expiredAt bị coi là hết hiệu lực khi đặt lịch.
    Khi hợp đồng ACTIVE, mọi tin PENDING/APPROVED của phòng bị đóng.
  end note
  note left of REJECTED
    Từ chối gửi thông báo POST_REJECTED cho người đăng.
  end note
```

### 4.5 Yêu cầu thuê (`/rental-requests`)

| Mã | Yêu cầu | Actor | Ưu tiên |
| --- | --- | --- | --- |
| FR-REQ-01 | TENANT gửi yêu cầu thuê phòng (kèm ngày dự kiến vào, số người, ghi chú); yêu cầu KYC `APPROVED`. | TENANT | P1 |
| FR-REQ-02 | Trạng thái: `SUBMITTED → APPROVED/REJECTED/CANCELLED → CONTRACT_READY → SIGNED`. | Hệ thống | P1 |
| FR-REQ-03 | LANDLORD xem danh sách yêu cầu cho phòng của mình, duyệt/từ chối kèm lý do. | LANDLORD | P1 |
| FR-REQ-04 | TENANT huỷ yêu cầu khi chưa sinh hợp đồng. | TENANT | P2 |
| FR-REQ-05 | Khi duyệt, hệ thống tạo hợp đồng nháp và chuyển yêu cầu sang `CONTRACT_READY`. | Hệ thống | P1 |

**Sơ đồ 4.2 — Vòng đời yêu cầu thuê (`RentalRequestStatus`)** (nguồn: FR-REQ-01…05,
`rental-request.service.ts`, `contract.service.ts`)

```mermaid
stateDiagram-v2
  [*] --> SUBMITTED: TENANT gửi yêu cầu, KYC phải APPROVED (BR-02)
  SUBMITTED --> APPROVED: LANDLORD duyệt (FR-REQ-03)
  SUBMITTED --> REJECTED: LANDLORD từ chối kèm lý do
  SUBMITTED --> CANCELLED: TENANT huỷ (FR-REQ-04)
  APPROVED --> CONTRACT_READY: hệ thống sinh hợp đồng nháp (FR-REQ-05)
  APPROVED --> SIGNED: hợp đồng ACTIVE và TENANT đã ký
  CONTRACT_READY --> SIGNED: hợp đồng ACTIVE và TENANT đã ký
  APPROVED --> CANCELLED: LANDLORD huỷ khi chưa có hợp đồng ACTIVE
  APPROVED --> REJECTED: LANDLORD từ chối khi chưa có hợp đồng ACTIVE
  CONTRACT_READY --> CANCELLED: TENANT huỷ khi chưa sinh hợp đồng
  REJECTED --> [*]
  CANCELLED --> [*]
  SIGNED --> [*]
  note right of SIGNED
    Chỉ đạt được khi tồn tại Contract ACTIVE cùng roomId/tenantId
    và tenantSignedAt khác null. Bước duyệt đồng thời đóng các tin
    PENDING/APPROVED của phòng và ghi nhận phòng RENTED.
  end note
```

### 4.6 Lịch hẹn xem phòng (`/appointments`)

| Mã | Yêu cầu | Actor | Ưu tiên |
| --- | --- | --- | --- |
| FR-APPT-01 | TENANT đặt lịch xem phòng: phòng, thời gian, ghi chú, thông tin liên hệ. | TENANT | P1 |
| FR-APPT-02 | LANDLORD xác nhận/huỷ/hoàn tất lịch hẹn; trạng thái `PENDING/CONFIRMED/CANCELLED/COMPLETED`. | LANDLORD | P1 |
| FR-APPT-03 | Gửi thông báo `APPOINTMENT` cho hai bên mỗi khi trạng thái đổi. | Hệ thống | P2 |
| FR-APPT-04 | Chặn đặt lịch trùng khung giờ với lịch đã `CONFIRMED` của cùng phòng. | Hệ thống | P2 |
| FR-APPT-05 | Không cho **tự đặt lịch với chính mình**: chủ trọ/người đăng tin không được đặt lịch xem phòng của mình (trả 400 `Bạn không thể tự đặt lịch xem phòng của chính mình`). | Hệ thống | P2 |

**Sơ đồ 4.3 — Vòng đời lịch hẹn xem phòng (`AppointmentStatus`)** (nguồn: FR-APPT-01…05,
`appointment.service.ts` — bảng `transitions`)

```mermaid
stateDiagram-v2
  [*] --> PENDING: TENANT đặt lịch (FR-APPT-01)
  PENDING --> CONFIRMED: LANDLORD xác nhận, chỉ chủ trọ được phép
  PENDING --> CANCELLED: một trong hai bên huỷ
  CONFIRMED --> COMPLETED: TENANT hoặc LANDLORD xác nhận đã xem phòng
  CONFIRMED --> CANCELLED: một trong hai bên huỷ
  CANCELLED --> [*]
  COMPLETED --> [*]
  note right of PENDING
    Tin phải APPROVED và còn hiệu lực, phòng phải AVAILABLE;
    chặn trùng khung giờ với lịch CONFIRMED cùng phòng (FR-APPT-04);
    chủ trọ/người đăng tin không được tự đặt lịch với chính mình (FR-APPT-05).
  end note
  note left of COMPLETED
    Mỗi lần đổi trạng thái gửi thông báo APPOINTMENT cho hai bên (FR-APPT-03).
    CANCELLED và COMPLETED là trạng thái cuối, không chuyển tiếp.
  end note
```

### 4.7 Hợp đồng (`/contracts`)

| Mã | Yêu cầu | Actor | Ưu tiên |
| --- | --- | --- | --- |
| FR-CTR-01 | Tạo hợp đồng từ yêu cầu thuê đã duyệt: các bên, phòng, giá thuê, tiền cọc, ngày bắt đầu/kết thúc, điều khoản. | LANDLORD | P1 |
| FR-CTR-02 | Ký hợp đồng hai bên (tenant ký + landlord xác nhận); chuyển `PENDING → ACTIVE`, phòng sang `RENTED`. | LANDLORD, TENANT | P1 |
| FR-CTR-03 | Hợp đồng hết hạn: `ACTIVE → EXPIRED`, giải phóng phòng (nếu không gia hạn). | Hệ thống | P1 |
| FR-CTR-04 | Gia hạn hợp đồng: một bên gửi yêu cầu, bên kia đồng ý/từ chối (`PENDING/APPROVED/DECLINED/CANCELLED`). | LANDLORD, TENANT | P2 |
| FR-CTR-05 | Chấm dứt hợp đồng trước hạn: gửi yêu cầu kèm lý do (`TENANT_MOVED_OUT`, `TENANT_VIOLATION`, ...) và ảnh minh chứng. | LANDLORD, TENANT | P1 |
| FR-CTR-06 | Xử lý hoàn cọc theo `DepositRefundStatus` (`NOT_REQUIRED/PENDING/PAID`) khi kết thúc hợp đồng. | LANDLORD | P2 |
| FR-CTR-07 | Tính hoa hồng nền tảng (`Commission`) theo hợp đồng, trạng thái `PENDING/PAID/CANCELLED`. | Hệ thống | P3 |
| FR-CTR-08 | Chỉ người trong hợp đồng/ADMIN xem được chi tiết; không trả dữ liệu cá nhân ngoài phạm vi. | Hệ thống | P1 |

**Sơ đồ 4.4 — Vòng đời hợp đồng (`ContractStatus`)** (nguồn: FR-CTR-01…06,
`contract.service.ts`, `contractLifecycle.service.ts`, `admin.service.ts`)

```mermaid
stateDiagram-v2
  [*] --> PENDING: LANDLORD tạo hợp đồng từ yêu cầu đã duyệt (FR-CTR-01)
  PENDING --> ACTIVE: TENANT ký, phòng chuyển RENTED (FR-CTR-02)
  ACTIVE --> EXPIRED: hết hạn, giải phóng phòng (FR-CTR-03)
  EXPIRED --> ACTIVE: yêu cầu gia hạn được APPROVED (FR-CTR-04)
  ACTIVE --> SUSPENDED: TENANT bị ban, hợp đồng bị treo
  SUSPENDED --> ACTIVE: ADMIN mở ban cho TENANT
  PENDING --> TERMINATED: yêu cầu chấm dứt được APPROVED
  ACTIVE --> TERMINATED: yêu cầu chấm dứt được APPROVED (FR-CTR-05)
  EXPIRED --> TERMINATED: yêu cầu chấm dứt được APPROVED
  SUSPENDED --> TERMINATED: yêu cầu chấm dứt được APPROVED
  TERMINATED --> [*]
  note right of TERMINATED
    Chấm dứt đưa phòng RENTED về AVAILABLE, đánh dấu bản khai tạm trú cũ là
    SUPERSEDED và xử lý hoàn cọc theo DepositRefundStatus (FR-CTR-06).
    Khi hợp đồng ACTIVE, mọi tin đăng PENDING/APPROVED của phòng bị đóng.
  end note
  note left of EXPIRED
    Gia hạn chỉ thành công khi phòng đang AVAILABLE, nếu không trả
    409 ROOM_NOT_AVAILABLE. Hệ thống nhắc hết hạn trước 30 ngày.
  end note
```

### 4.8 Điện nước và hoá đơn (`/meter-readings`, `/invoices`)

| Mã | Yêu cầu | Actor | Ưu tiên |
| --- | --- | --- | --- |
| FR-INV-01 | Ghi chỉ số điện/nước theo phòng và kỳ (tháng/năm); chặn ghi trùng kỳ. | LANDLORD/STAFF (INVOICES) | P1 |
| FR-INV-02 | Phát hành hoá đơn từ chỉ số + tiền phòng + phí khác; trạng thái `UNPAID → PAID`. | LANDLORD | P1 |
| FR-INV-03 | TENANT xem hoá đơn của mình, xem tổng tiền, chi tiết phí. | TENANT | P1 |
| FR-INV-04 | Không sửa số tiền/số điện nước của hoá đơn `PAID`; hoá đơn đã phát hành chỉ được huỷ có audit. | Hệ thống | P1 |
| FR-INV-05 | Gửi thông báo `INVOICE` khi phát hành hoặc khi quá hạn thanh toán. | Hệ thống | P2 |

**Sơ đồ 4.5 — Vòng đời hoá đơn (`InvoiceStatus`)** (nguồn: FR-INV-01…05,
`invoice.service.ts`, enum `InvoiceStatus`)

```mermaid
stateDiagram-v2
  [*] --> UNPAID: LANDLORD phát hành hoá đơn từ chỉ số điện/nước (FR-INV-02)
  UNPAID --> PAID: LANDLORD xác nhận đã thanh toán (FR-INV-02)
  PAID --> [*]
  note right of PAID
    Hoá đơn PAID bị khoá: không sửa số tiền, số điện/nước (FR-INV-04, BR-07).
    Enum InvoiceStatus chỉ có UNPAID và PAID — huỷ hoá đơn đã phát hành xử lý ở
    tầng nghiệp vụ kèm AuditLog, không có trạng thái CANCELLED.
  end note
  note left of UNPAID
    Gửi thông báo INVOICE khi phát hành và khi quá hạn thanh toán (FR-INV-05).
    Mỗi phòng chỉ có một hoá đơn cho một kỳ (unique roomId, month, year).
  end note
```

### 4.9 Khai báo tạm trú (`/occupancy-declarations`)

| Mã | Yêu cầu | Actor | Ưu tiên |
| --- | --- | --- | --- |
| FR-OCC-01 | TENANT khai báo thông tin cư trú (họ tên, CCCD, ngày bắt đầu, số người, quan hệ với chủ hợp đồng). | TENANT | P1 |
| FR-OCC-02 | LANDLORD xác nhận (`VERIFIED`) hoặc từ chối (`REJECTED`) kèm lý do. | LANDLORD | P1 |
| FR-OCC-03 | Bản khai cũ bị thay thế khi có bản mới (`SUPERSEDED`); giữ lịch sử. | Hệ thống | P2 |
| FR-OCC-04 | Chỉ khai báo cho phòng có hợp đồng `ACTIVE` với chính TENANT. | Hệ thống | P1 |
| FR-OCC-05 | ADMIN xem/thống kê khai báo toàn hệ thống. | ADMIN | P2 |

### 4.10 Chat và thông báo (`/chats`, `/notifications`)

| Mã | Yêu cầu | Actor | Ưu tiên |
| --- | --- | --- | --- |
| FR-CHAT-01 | Tạo/lấy hội thoại 1-1 giữa hai người dùng liên quan (thuê/bảo trì). | Đã đăng nhập | P1 |
| FR-CHAT-02 | Gửi tin nhắn văn bản, ảnh, tệp; hiển thị trạng thái đã đọc; hỗ trợ tin nhắn hệ thống (`SYSTEM`). | Đã đăng nhập | P1 |
| FR-CHAT-03 | Realtime: nhận tin nhắn mới và sự kiện `typing` qua Socket.IO. | Đã đăng nhập | P2 |
| FR-CHAT-04 | Chỉ thành viên hội thoại được đọc/gửi; chặn truy cập chéo (`chatAccess`). | Hệ thống | P1 |
| FR-CHAT-05 | Tệp chat riêng tư: URL có token, hết hạn, không lộ trong access log. | Hệ thống | P2 |
| FR-NOTI-01 | Sinh thông báo theo sự kiện (đơn hẹn, tin đăng, hợp đồng, hoá đơn, task, tranh chấp...). | Hệ thống | P1 |
| FR-NOTI-02 | Người dùng xem danh sách thông báo, số chưa đọc, đánh dấu đã đọc (một/all). | Đã đăng nhập | P1 |
| FR-NOTI-03 | Thông báo có `link` điều hướng tới trang chi tiết tương ứng. | Hệ thống | P2 |

### 4.11 Yêu thích (`/favorites`)

| Mã | Yêu cầu | Actor | Ưu tiên |
| --- | --- | --- | --- |
| FR-FAV-01 | TENANT lưu/bỏ lưu tin hoặc phòng yêu thích. | TENANT | P2 |
| FR-FAV-02 | Xem danh sách yêu thích kèm trạng thái còn trống của phòng. | TENANT | P2 |

### 4.12 Matching và bạn ở ghép (`/matching`, `/roommate-invitations`)

| Mã | Yêu cầu | Actor | Ưu tiên |
| --- | --- | --- | --- |
| FR-MATCH-01 | TENANT tạo/cập nhật hồ sơ ở ghép: ngân sách, khu vực, giới tính, thói quen, giờ giấc, thú nuôi. | TENANT | P2 |
| FR-MATCH-02 | Trả danh sách gợi ý bạn ở ghép theo điểm tương thích (khu vực, ngân sách, lifestyle). | TENANT | P2 |
| FR-MATCH-03 | Gửi lời mời ở ghép; trạng thái `PENDING/ACCEPTED/DECLINED/CANCELLED`; chấp nhận thì tạo quan hệ nhóm. | TENANT | P2 |
| FR-MATCH-04 | Không gợi ý người đã bị chặn/báo cáo hoặc tài khoản bị ban. | Hệ thống | P3 |
| FR-MATCH-05 | TENANT xem/xoá lời mời đã gửi và đã nhận. | TENANT | P2 |

### 4.13 Đánh giá (`/reviews`)

| Mã | Yêu cầu | Actor | Ưu tiên |
| --- | --- | --- | --- |
| FR-REV-01 | Đánh giá sau khi hợp đồng kết thúc hoặc task bảo trì hoàn thành; chọn target `POST/USER/ROOM/TASK`. | TENANT, LANDLORD | P2 |
| FR-REV-02 | Mỗi người chỉ đánh giá một lần cho một target trong một giao dịch. | Hệ thống | P2 |
| FR-REV-03 | Điểm 1–5 + nội dung; hiển thị điểm trung bình trên tin/phòng/hồ sơ. | Public | P2 |
| FR-REV-04 | Kiểm duyệt nội dung đánh giá (từ khoá xấu, spam). | ADMIN | P3 |

### 4.14 Báo cáo và tranh chấp (`/reports`)

| Mã | Yêu cầu | Actor | Ưu tiên |
| --- | --- | --- | --- |
| FR-RPT-01 | Người dùng báo cáo tin đăng/người dùng/task vi phạm, chọn `DisputeCategory` + mô tả + ảnh minh chứng. | Đã đăng nhập | P1 |
| FR-RPT-02 | ADMIN xem hàng đợi, cập nhật trạng thái xử lý, ghi kết luận và người xử lý. | ADMIN | P1 |
| FR-RPT-03 | Ảnh minh chứng lưu private, chỉ ADMIN/người liên quan xem qua signed URL. | Hệ thống | P1 |
| FR-RPT-04 | Kết quả xử lý gửi thông báo `DISPUTE` cho người báo cáo và bị báo cáo. | Hệ thống | P2 |

### 4.15 Hỗ trợ (`/support`)

| Mã | Yêu cầu | Actor | Ưu tiên |
| --- | --- | --- | --- |
| FR-SUP-01 | Khách **chưa đăng nhập** gửi ticket công khai: `guestName`, `guestEmail`, `guestPhone`, chủ đề, mô tả. | Public | P1 |
| FR-SUP-02 | Người dùng đã đăng nhập gửi ticket gắn với tài khoản/phòng, theo dõi trạng thái. | Đã đăng nhập | P1 |
| FR-SUP-03 | ADMIN xem danh sách, trả lời (`adminReply`), đổi trạng thái `OPEN → IN_PROGRESS → RESOLVED/CLOSED`. | ADMIN | P1 |
| FR-SUP-04 | Gửi thông báo `SUPPORT_TICKET` khi có phản hồi/đóng ticket. | Hệ thống | P2 |

### 4.16 Bảo trì: sự cố và marketplace task (`/maintenance`, `/maintenance-tasks`)

| Mã | Yêu cầu | Actor | Ưu tiên |
| --- | --- | --- | --- |
| FR-MNT-01 | TENANT báo sự cố cho phòng đang thuê: tiêu đề, mô tả, mức ưu tiên, ảnh hiện trạng. | TENANT | P1 |
| FR-MNT-02 | LANDLORD xem sự cố, phân loại (`PENDING/REVIEWED/NEEDS_INFO/REJECTED`), tạo task xử lý. | LANDLORD | P1 |
| FR-MNT-03 | LANDLORD tạo task marketplace: dịch vụ (`ServiceCategory`), mô tả, địa chỉ, ngân sách, kỹ năng yêu cầu, ảnh. | LANDLORD | P1 |
| FR-MNT-04 | STAFF xem task `OPEN` phù hợp kỹ năng, gửi đơn ứng tuyển (`PENDING/ACCEPTED/REJECTED/WITHDRAWN`). | STAFF | P1 |
| FR-MNT-05 | STAFF gửi báo giá (`MaintenanceTaskOffer`); LANDLORD chấp nhận/từ chối; offer cũ chuyển `SUPERSEDED`. | STAFF, LANDLORD | P2 |
| FR-MNT-06 | Vòng đời task: `OPEN → ASSIGNED → IN_PROGRESS → SUBMITTED → COMPLETED` (hoặc `CANCELLED`). | STAFF, LANDLORD | P1 |
| FR-MNT-07 | STAFF nộp ảnh hoàn thành; LANDLORD nghiệm thu (chấp nhận/trả lại). | STAFF, LANDLORD | P1 |
| FR-MNT-08 | Mỗi phòng chỉ có **một task đang hoạt động** (ràng buộc BR-05). | Hệ thống | P1 |
| FR-MNT-09 | Ảnh hiện trạng/hoàn thành là private asset, URL có chữ ký + hạn. | Hệ thống | P1 |

**Sơ đồ 4.6 — Vòng đời task bảo trì (`MaintenanceTaskStatus`)** (nguồn: FR-MNT-04…07,
`maintenanceTask.service.ts`, `maintenanceWorkflow.service.ts`, `maintenanceOffer.service.ts`)

```mermaid
stateDiagram-v2
  [*] --> OPEN: LANDLORD tạo task từ sự cố (FR-MNT-03)
  OPEN --> ASSIGNED: LANDLORD chấp nhận một đơn ứng tuyển (FR-MNT-04)
  OPEN --> CANCELLED: LANDLORD huỷ task
  ASSIGNED --> IN_PROGRESS: STAFF bắt đầu làm việc
  IN_PROGRESS --> SUBMITTED: STAFF nộp ảnh hoàn thành (FR-MNT-07)
  SUBMITTED --> COMPLETED: LANDLORD nghiệm thu, chấp nhận
  SUBMITTED --> IN_PROGRESS: LANDLORD trả lại kèm lý do
  CANCELLED --> [*]
  COMPLETED --> [*]
  note right of ASSIGNED
    Mỗi phòng chỉ có một task đang hoạt động (BR-05).
    Đơn ứng tuyển của STAFF: PENDING → ACCEPTED/REJECTED/WITHDRAWN;
    các đơn còn lại chuyển REJECTED khi đã chọn thợ.
  end note
  note left of IN_PROGRESS
    STAFF có thể gửi báo giá (MaintenanceTaskOffer); khi LANDLORD chốt giá,
    mọi offer PENDING khác chuyển SUPERSEDED (FR-MNT-05).
    Sự cố nguồn đổi trạng thái theo: IN_PROGRESS → COMPLETED.
  end note
```

### 4.17 Nhân sự: staff marketplace và membership (`/staff-marketplace`, `/staff`)

| Mã | Yêu cầu | Actor | Ưu tiên |
| --- | --- | --- | --- |
| FR-STAFF-01 | STAFF tạo/cập nhật hồ sơ thợ: kỹ năng, dịch vụ, mô tả, kinh nghiệm, giá tham khảo, khu vực. | STAFF | P2 |
| FR-STAFF-02 | LANDLORD tìm thợ theo dịch vụ/khu vực/đánh giá. | LANDLORD | P2 |
| FR-STAFF-03 | LANDLORD mời STAFF làm nhân viên với bộ quyền `StaffPermission`; chỉ tài khoản tồn tại và **không phải** LANDLORD/STAFF. | LANDLORD | P1 |
| FR-STAFF-04 | STAFF xem danh sách membership của mình và được uỷ quyền gì. | STAFF | P2 |
| FR-STAFF-05 | LANDLORD sửa quyền hoặc xoá membership (thu hồi quyền ngay lập tức). | LANDLORD | P1 |
| FR-STAFF-06 | Mọi API của STAFF phải kiểm tra membership + permission tương ứng (`authorizeStaffOr`). | Hệ thống | P1 |

### 4.18 Thống kê (`/statistics`)

| Mã | Yêu cầu | Actor | Ưu tiên |
| --- | --- | --- | --- |
| FR-STAT-01 | Dashboard LANDLORD: số phòng, tỷ lệ lấp đầy, doanh thu, hoá đơn chưa thanh toán, task đang mở. | LANDLORD | P2 |
| FR-STAT-02 | Dashboard ADMIN: người dùng mới, tin chờ duyệt, KYC chờ duyệt, ticket mở, doanh thu hoa hồng. | ADMIN | P2 |
| FR-STAT-03 | Thống kê theo khoảng thời gian; số liệu chỉ tính dữ liệu người gọi được phép xem. | Hệ thống | P2 |

### 4.19 Quản trị (`/admin`)

| Mã | Yêu cầu | Actor | Ưu tiên |
| --- | --- | --- | --- |
| FR-ADM-01 | Duyệt/từ chối KYC kèm lý do; ảnh KYC private, chỉ xem qua signed URL. | ADMIN | P1 |
| FR-ADM-02 | Duyệt/từ chối tin đăng; quản lý hàng đợi moderation. | ADMIN | P1 |
| FR-ADM-03 | Quản lý người dùng: tìm kiếm, xem chi tiết, ban/unban, đổi role có kiểm soát. | ADMIN | P1 |
| FR-ADM-04 | Quản lý blacklist theo email/phone kèm lý do; chặn đăng ký/đăng nhập. | ADMIN | P2 |
| FR-ADM-05 | Quản lý danh mục: amenities, room types, lifestyle questions/options. | ADMIN | P2 |
| FR-ADM-06 | Quản lý từ khoá lọc nội dung (`content_filter_keywords`). | ADMIN | P2 |
| FR-ADM-07 | Xem audit log theo người dùng/entity/thời gian. | ADMIN | P2 |
| FR-ADM-08 | Xử lý ticket hỗ trợ và tranh chấp báo cáo. | ADMIN | P1 |
| FR-ADM-09 | Cấu hình hệ thống (tham số vận hành) và xem thống kê tổng. | ADMIN | P2 |

### 4.20 Tệp và ảnh riêng tư

| Mã | Yêu cầu | Actor | Ưu tiên |
| --- | --- | --- | --- |
| FR-FILE-01 | Mọi endpoint ảnh/tệp riêng tư yêu cầu `?token=` hợp lệ, **hết hạn** và giới hạn quyền theo tài nguyên. | Hệ thống | P1 |
| FR-FILE-02 | Route ảnh dùng rate limiter riêng và bị loại khỏi access log để không lộ token. | Hệ thống | P1 |
| FR-FILE-03 | Khi xoá tài nguyên, xoá asset tương ứng trên Cloudinary (bỏ qua asset local `/uploads/`). | Hệ thống | P2 |

---

## 5. Yêu cầu phi chức năng (NFR)

> Tổng **34 NFR / 7 nhóm**; bảng phân loại FR ↔ NFR và cách phân biệt ca dễ nhầm: §1.7.

### 5.1 Bảo mật

| Mã | Yêu cầu |
| --- | --- |
| NFR-SEC-01 | Mật khẩu hash bcrypt (≥ 10 rounds); không log, không trả về client. |
| NFR-SEC-02 | Access token hết hạn ≤ 2 giờ; refresh token lưu hash, rotate mỗi lần dùng, thu hồi được. |
| NFR-SEC-03 | OTP lưu HMAC-SHA256 với pepper riêng; đổi `OTP_PEPPER_VERSION` vô hiệu OTP cũ. |
| NFR-SEC-04 | Ảnh KYC, ảnh bảo trì hiện trạng, tệp chat/tranh chấp là **private**, truy cập bằng signed URL có hạn. |
| NFR-SEC-05 | Kiểm tra quyền ở mọi endpoint (role + ownership + staff permission); không tin dữ liệu client (id, role). |
| NFR-SEC-06 | Chống injection qua Prisma parameterized; validate/whitelist input bằng Zod. |
| NFR-SEC-07 | Rate limit theo IP cho `/api/v1`; limiter riêng cho route ảnh và cho `/auth/login` (**chỉ đếm lần đăng nhập thất bại**); giới hạn body 1 MB, upload 5 MB/file. |
| NFR-SEC-08 | Header bảo mật qua Helmet; CORS chỉ cho origin trong `CORS_ORIGIN`. |
| NFR-SEC-09 | Secret chỉ nằm trong `.env` (đã gitignore); repo chỉ chứa `.env.example` với placeholder. |
| NFR-SEC-10 | Thao tác quản trị quan trọng ghi audit log kèm IP/user-agent. |

### 5.2 Hiệu năng

| Mã | Yêu cầu |
| --- | --- |
| NFR-PERF-01 | API đọc thông thường phản hồi < 500 ms với DB local và dữ liệu seed (không tính upload ảnh). |
| NFR-PERF-02 | Danh sách lớn phải phân trang (`page`, `limit`), mặc định ≤ 20 bản ghi/trang. |
| NFR-PERF-03 | Các truy vấn nóng có index: `users.role`, `posts.status`, `invoices.status`, `audit_logs(user_id, created_at)`... |
| NFR-PERF-04 | Ảnh phục vụ qua Cloudinary CDN, client dùng `next/image` với `remotePatterns`. |
| NFR-PERF-05 | Chat realtime dùng Socket.IO; không polling liên tục. |

### 5.3 Độ tin cậy và toàn vẹn dữ liệu

| Mã | Yêu cầu |
| --- | --- |
| NFR-REL-01 | Chuyển trạng thái hợp đồng/hoá đơn/task thực hiện trong transaction khi ảnh hưởng nhiều bảng. |
| NFR-REL-02 | Ràng buộc unique: email, `refresh_tokens.token_hash`, `kyc.id_number_hash`, `blacklists.value`. |
| NFR-REL-03 | Lỗi Prisma được map sang HTTP phù hợp (P2002 → 409, P2025 → 404). |
| NFR-REL-04 | Mọi lỗi không mong đợi trả JSON `{ success:false }`, không lộ stack trace ở production. |

### 5.4 Khả dụng và trải nghiệm

| Mã | Yêu cầu |
| --- | --- |
| NFR-UX-01 | Client responsive (Tailwind 4), có trạng thái loading/empty/error rõ ràng. |
| NFR-UX-02 | Thông báo lỗi form theo từng field, tiếng Việt. |
| NFR-UX-03 | Điều hướng theo role: mỗi role vào đúng dashboard, chặn truy cập chéo (trang 403). |
| NFR-UX-04 | Luồng quan trọng (đăng ký, KYC, đăng tin, ký hợp đồng) có hướng dẫn từng bước. |

### 5.5 Khả năng bảo trì và kiểm thử

| Mã | Yêu cầu |
| --- | --- |
| NFR-MNT-01 | TypeScript strict ở cả server và client; build phải pass (`tsc`, `next build`). |
| NFR-MNT-02 | Tách lớp route/controller/service/validation; không viết business logic trong route. |
| NFR-MNT-03 | Có test cho service/validation quan trọng; coverage gửi SonarQube (`npm run check`). |
| NFR-MNT-04 | Dữ liệu test tách khỏi code (`docs/_DataTest`), test case theo dõi ở `docs/_Excel`. |
| NFR-MNT-05 | API có tài liệu Swagger (`/api-docs`) và Postman collection v3 (`docs/_Postman`). |

### 5.6 Tương thích và ngôn ngữ

| Mã | Yêu cầu |
| --- | --- |
| NFR-COMP-01 | Trình duyệt hiện đại (Chrome/Edge/Firefox/Safari bản mới); Node ≥ 20. |
| NFR-COMP-02 | Giao diện và thông báo tiếng Việt; dữ liệu (ngày, tiền) định dạng `vi-VN`. |
| NFR-COMP-03 | Múi giờ mặc định Asia/Ho_Chi_Minh khi hiển thị/ghi nhận ngày. |

### 5.7 Tuân thủ

| Mã | Yêu cầu |
| --- | --- |
| NFR-LEG-01 | Dữ liệu định danh (CCCD) chỉ dùng cho KYC và khai báo tạm trú; không hiển thị công khai. |
| NFR-LEG-02 | Hỗ trợ nghiệp vụ khai báo tạm trú theo quy định lưu trú của Việt Nam. |
| NFR-LEG-03 | Tài khoản bị ban có lý do và thời điểm; người dùng có thể gửi ticket hỗ trợ/khiếu nại. |

---

## 6. Mô hình dữ liệu

Prisma schema: [`server/prisma/schema.prisma`](../../server/prisma/schema.prisma) — 50 model, 34 enum.

### 6.1 Nhóm thực thể

| Nhóm | Model |
| --- | --- |
| Người dùng & xác thực | `User`, `RefreshToken`, `EmailVerificationCode`, `PasswordResetToken`, `UserProfile`, `AuditLog` |
| KYC & an toàn | `KycSubmission`, `Blacklist`, `ContentFilterKeyword` |
| Bất động sản | `Property`, `PropertyImage`, `PropertyAmenity`, `Room`, `RoomAmenity`, `Amenity`, `RoomType` |
| Tin đăng & tương tác | `Post`, `PostImage`, `Favorite`, `Review` |
| Thuê & hợp đồng | `RentalRequest`, `Appointment`, `Contract`, `ContractRenewalRequest`, `ContractTerminationRequest`, `ContractTerminationAttachment`, `Commission` |
| Tài chính | `MeterReading`, `Invoice` |
| Cư trú | `RoomOccupancyDeclaration` |
| Ghép trọ | `RoommatePreference`, `RoommateInvitation`, `LifestyleQuestion`, `LifestyleOption`, `UserLifestyleAnswer` |
| Giao tiếp | `Conversation`, `ConversationMember`, `Message`, `Notification` |
| Hỗ trợ & tranh chấp | `SupportTicket`, `Report`, `ReportAttachment` |
| Bảo trì | `MaintenanceRequest`, `MaintenanceRequestImage`, `MaintenanceTask`, `MaintenanceTaskSkill`, `MaintenanceTaskImage`, `MaintenanceTaskApplication`, `MaintenanceTaskOffer` |
| Nhân sự | `StaffMembership`, `StaffProfile`, `StaffSkill` |

**Sơ đồ 6.1 — ERD quan hệ các thực thể cốt lõi** (nguồn: `server/prisma/schema.prisma`;
đường nét đứt `..` = liên kết nghiệp vụ **không có khoá ngoại** trong schema)

```mermaid
erDiagram
  User ||--o| KycSubmission : "nộp KYC"
  User ||--o{ Property : "LANDLORD sở hữu"
  User ||--o{ Post : "đăng tin"
  User ||--o{ RentalRequest : "TENANT gửi"
  User ||--o{ Appointment : "TENANT · LANDLORD"
  User ||--o{ Contract : "TENANT · LANDLORD"
  User ||--o{ Invoice : "TENANT thanh toán"
  User ||--o| StaffProfile : "hồ sơ thợ"
  User ||--o{ StaffMembership : "LANDLORD mời STAFF"
  User ||--o{ Review : "viết đánh giá"
  User ||--o{ MaintenanceRequest : "TENANT báo sự cố"
  User ||--o{ MaintenanceTask : "LANDLORD tạo / STAFF nhận"
  Property ||--o{ Room : "gồm"
  RoomType |o--o{ Room : "phân loại"
  Property ||--o{ Post : "tin đăng"
  Room |o--o{ Post : "gắn phòng"
  Post ||--o{ PostImage : "ảnh"
  Post ||--o{ Favorite : "được lưu"
  Post |o--o{ RentalRequest : "postId"
  Post |o--o{ Appointment : "postId"
  Room ||--o{ RentalRequest : "roomId"
  Room |o--o{ Appointment : "roomId"
  Room ||--o{ Contract : "roomId"
  Room ||--o{ MeterReading : "chỉ số theo kỳ"
  Room ||--o{ Invoice : "hoá đơn theo kỳ"
  Room ||--o{ RoomOccupancyDeclaration : "tạm trú"
  Room ||--o{ MaintenanceRequest : "sự cố"
  Contract ||--o{ ContractRenewalRequest : "gia hạn"
  Contract ||--o{ ContractTerminationRequest : "chấm dứt"
  Contract ||--o{ Commission : "hoa hồng"
  Contract |o--o{ RoomOccupancyDeclaration : "contractId"
  ContractTerminationRequest ||--o{ ContractTerminationAttachment : "minh chứng"
  RoomOccupancyDeclaration |o--o{ Invoice : "occupancyDeclarationId"
  MeterReading |o..o| Invoice : "cùng roomId, month, year"
  RentalRequest |o..o| Contract : "sinh hợp đồng nháp"
  MaintenanceRequest ||--o{ MaintenanceTask : "sourceIssueId"
  Property ||--o{ MaintenanceTask : "propertyId"
  MaintenanceTask ||--o{ MaintenanceTaskApplication : "đơn ứng tuyển"
  MaintenanceTask ||--o{ MaintenanceTaskOffer : "báo giá"
  MaintenanceTask |o--o{ Conversation : "taskId"
  Conversation ||--o{ Message : "tin nhắn"

  User {
    uuid id PK
    string email UK
    string password_hash
    Role role
    bool is_active
    int auth_version
  }
  KycSubmission {
    uuid id PK
    string user_id FK
    string id_number_hash
    KycStatus status
  }
  Property {
    uuid id PK
    string landlord_id FK
    string name
    string province
    string district
  }
  Room {
    uuid id PK
    string property_id FK
    string room_type_id FK
    string room_number
    decimal price_monthly
    decimal deposit_amount
    RoomStatus status
  }
  Post {
    uuid id PK
    string author_id FK
    string room_id FK
    PostType post_type
    PostStatus status
    datetime expired_at
  }
  RentalRequest {
    uuid id PK
    string tenant_id FK
    string landlord_id FK
    string room_id FK
    RentalRequestStatus status
  }
  Appointment {
    uuid id PK
    string tenant_id FK
    string landlord_id FK
    AppointmentStatus status
  }
  Contract {
    uuid id PK
    string room_id FK
    string tenant_id FK
    ContractStatus status
    datetime start_date
    datetime end_date
  }
  RoomOccupancyDeclaration {
    uuid id PK
    string room_id FK
    string tenant_id FK
    string contract_id FK
    OccupancyDeclarationStatus status
  }
  Invoice {
    uuid id PK
    string room_id FK
    string tenant_id FK
    InvoiceStatus status
    decimal total_amount
    datetime paid_at
  }
  MaintenanceTask {
    uuid id PK
    string landlord_id FK
    string property_id FK
    string source_issue_id FK
    string assigned_staff_id FK
    MaintenanceTaskStatus status
  }
```

> Ghi chú: không có khoá ngoại `RentalRequest → Contract` và `MeterReading → Invoice`
> (hợp đồng chỉ lưu `roomId`/`tenantId`, hoá đơn sao chép lại chỉ số của kỳ tương ứng);
> quan hệ chúng được suy ra theo `roomId` + `tenantId` + kỳ `month/year`.
> Schema Prisma còn vài cột legacy dạng `agent_id` (nullable, không API nào đọc/ghi)
> chưa xoá khỏi DB — sẽ dọn bằng migration ở sprint sau; sơ đồ trên chỉ vẽ các cột
> đang được hệ thống sử dụng.

### 6.2 Enum quan trọng

| Enum | Giá trị |
| --- | --- |
| `Role` | `ADMIN`, `LANDLORD`, `TENANT`, `STAFF` |
| `PostType` / `PostStatus` | `RENT_OUT/FIND_ROOM/FIND_ROOMMATE` · `PENDING/APPROVED/REJECTED/CLOSED` |
| `RoomStatus` | `AVAILABLE`, `RENTED`, `MAINTENANCE` |
| `RentalRequestStatus` | `SUBMITTED`, `APPROVED`, `REJECTED`, `CANCELLED`, `CONTRACT_READY`, `SIGNED` |
| `ContractStatus` | `PENDING`, `ACTIVE`, `EXPIRED`, `TERMINATED`, `SUSPENDED` |
| `InvoiceStatus` | `UNPAID`, `PAID` |
| `OccupancyDeclarationStatus` | `PENDING`, `VERIFIED`, `REJECTED`, `SUPERSEDED` |
| `MaintenanceStatus` / `MaintenanceTaskStatus` | `PENDING/IN_PROGRESS/COMPLETED/CANCELLED` · `OPEN/ASSIGNED/CANCELLED/IN_PROGRESS/SUBMITTED/COMPLETED` |
| `StaffPermission` | `PROPERTIES_ROOMS`, `MAINTENANCE`, `INVOICES`, `APPOINTMENTS` |
| `KycStatus` | `PENDING`, `APPROVED`, `REJECTED` |
| `SupportTicketStatus` | `OPEN`, `IN_PROGRESS`, `RESOLVED`, `CLOSED` |
| `DisputeCategory` | `WORK_QUALITY`, `NO_SHOW`, `PRICE_DISPUTE`, `SAFETY`, `HARASSMENT`, `FRAUD`, `PROPERTY_DAMAGE`, `OTHER` |

> Hệ thống chỉ cấp **4 role** trong bảng trên: `auth.validation.ts` chỉ cho tự đăng ký
> `TENANT`/`LANDLORD`/`STAFF`, còn `ADMIN` do seed tạo. Enum `Role` trong Prisma còn một
> giá trị cũ đã ngừng dùng — sẽ dọn cùng migration với cột legacy ở §6.1.

### 6.3 Quy ước đặt tên DB

- Tên bảng/cột dùng `snake_case` (`@@map`, `@map`), ví dụ `users`, `password_hash`.
- Khoá chính UUID (`@default(uuid())`).
- Thời gian: `created_at`, `updated_at`; một số bảng dùng trạng thái thay vì xoá cứng.
- Cột `metadata` kiểu JSON cho audit/notification khi cần linh hoạt.

---

## 7. Ma trận truy vết

| Yêu cầu | API chính | Postman folder | Test tiêu biểu |
| --- | --- | --- | --- |
| FR-AUTH-01..11 | `/api/v1/auth/*` | `01. Auth` | `tests/e2e/api/auth_test.ts`, `server/tests/services/auth.*.test.ts` |
| FR-USER-01..07 | `/api/v1/users/*`, `/api/v1/admin/users` | `02. Users & KYC` | `user.kyc.test.ts`, `admin.users.test.ts` |
| FR-PROP-01..03, FR-ROOM-01..04 | `/api/v1/properties`, `/api/v1/rooms` | `03. Properties & Rooms` | `property-room-post.integration.test.ts`, `property.validation.test.ts` |
| FR-POST-01..07 | `/api/v1/posts` | `04. Posts` | `post.search-quick-filter.test.ts`, `post-write.validation.test.ts` |
| FR-REQ-01..05 | `/api/v1/rental-requests` | `07. Rental requests` | `rental-request.*.test.ts` |
| FR-APPT-01..05 | `/api/v1/appointments` | `06. Appointments` | `appointment.service.test.ts`, `appointment.self-booking.test.ts` |
| FR-CTR-01..08 | `/api/v1/contracts` | `05. Contracts` | `contract.signature.test.ts`, `contract.lifecycle-bugs.test.ts` |
| FR-INV-01..05 | `/api/v1/meter-readings`, `/api/v1/invoices` | `08. Occupancy, meter readings & Invoices` | `invoice.service.test.ts`, `meterReading.service.test.ts` |
| FR-OCC-01..05 | `/api/v1/occupancy-declarations` | `13. Occupancy declarations` | `occupancy.service.test.ts`, `occupancy.validation.test.ts` |
| FR-CHAT-01..05, FR-NOTI-01..03 | `/api/v1/chats`, `/api/v1/notifications` | `16. Chat`, `17. Notifications` | `chat.service.test.ts`, `socket/typing-event.test.ts` |
| FR-FAV-01..02 | `/api/v1/favorites` | `19. Favorites` | — (bổ sung unit test khi cần) |
| FR-MATCH-01..05 | `/api/v1/matching`, `/api/v1/roommate-invitations` | `14. Matching & Roommates`, `15. Roommate invitations` | `matching.integration.test.ts`, `roomDemand.service.test.ts`, `roommate-invitation.service.test.ts` |
| FR-REV-01..04 | `/api/v1/reviews` | `18. Reviews` | `review.service.test.ts` |
| FR-RPT-01..04 | `/api/v1/reports` | `20. Reports` | `report.service.test.ts` |
| FR-SUP-01..04 | `/api/v1/support` | `21. Support` | — (bổ sung khi có test) |
| FR-MNT-01..09 | `/api/v1/maintenance`, `/api/v1/maintenance-tasks` | `09. Maintenance issues`, `10. Maintenance tasks (marketplace)` | `maintenance*.test.ts`, `maintenanceTask.*.test.ts` |
| FR-STAFF-01..06 | `/api/v1/staff`, `/api/v1/staff-marketplace` | `11. Staff marketplace`, `12. Staff management (membership)` | `staffProfile.service.test.ts`, `admin.banned.staff.blacklist.test.ts` |
| FR-STAT-01..03 | `/api/v1/statistics` | `23. Statistics` | `statistic.service.test.ts` |
| FR-ADM-01..09 | `/api/v1/admin/*` | `22. Admin` | `admin.kyc.test.ts`, `admin.users.test.ts` |
| FR-FILE-01..03 | `/api/v1/*-attachments`, `/api/v1/maintenance-images` | `24. Protected attachments` | `multer-avatar.test.ts`, `maintenanceEvidence.service.test.ts` |

Ghi chú: danh sách file test đầy đủ nằm ở sheet `INDEX` của
[`../_Excel/example-test-cases.xlsx`](../_Excel/example-test-cases.xlsx); mỗi file dữ
liệu test trong `docs/_DataTest` có một sheet test case riêng.

---

## 8. Danh sách use case chi tiết

**Sơ đồ 8.1 — Use case tổng quan theo actor** (nguồn: 5 use case chi tiết bên dưới +
bảng actor §2.3)

```mermaid
flowchart LR
  subgraph ACT["Actors"]
    KH["Khách / người dùng mọi role"]
    T["TENANT"]
    L["LANDLORD"]
    S["STAFF"]
    A["ADMIN"]
  end

  subgraph UCS["Use case chi tiết trong §8"]
    UC01(["UC-01<br/>Đăng ký + xác thực OTP"])
    UC02(["UC-02<br/>Đăng tin và kiểm duyệt"])
    UC03(["UC-03<br/>Tìm phòng → hợp đồng → hoá đơn"])
    UC04(["UC-04<br/>Báo sự cố và thuê thợ marketplace"])
    UC05(["UC-05<br/>Chấm dứt hợp đồng và hoàn cọc"])
  end

  KH --> UC01
  T --> UC01
  T --> UC03
  T --> UC04
  T --> UC05
  L --> UC02
  L --> UC03
  L --> UC04
  L --> UC05
  S --> UC04
  A --> UC01
  A --> UC02
  A --> UC03
  A --> UC05
```

> Các luồng còn lại (§4.9 tạm trú, §4.10 chat/thông báo, §4.12 ghép trọ, §4.13 đánh
> giá, §4.14 báo cáo – tranh chấp, §4.15 hỗ trợ, §4.17 nhân sự) được đặc tả ở dạng
> bảng FR và ma trận truy vết §7; mỗi bảng FR có sơ đồ trạng thái riêng khi có vòng đời
> trạng thái (§4.4–§4.8, §4.16).

### UC-01 — Đăng ký và xác thực email bằng OTP

| Bước | Hành động | Kết quả |
| --- | --- | --- |
| 1 | Gửi email + mật khẩu + họ tên tới `POST /auth/register`. | Tạo `User` (`isEmailVerified=false`), sinh OTP, gửi email. Trả 201 (không trả OTP). |
| 2 | Nhập OTP tại `POST /auth/verify-email` (form `/verify-otp` ở client). | Đúng → `isEmailVerified=true`; sai quá 5 lần → 400, phải gửi lại OTP. |
| 3 | Đăng nhập `POST /auth/login`. | 200 kèm `token` + `refreshToken`; tài khoản bị ban → 403. |
| 4 | FE lưu token, gọi `GET /auth/me`. | Trả hồ sơ, **không** có `passwordHash`. |

### UC-02 — Đăng tin cho thuê và kiểm duyệt

1. LANDLORD tạo property + room (nếu chưa có) → `POST /properties`, `POST /rooms`.
2. Tạo tin `POST /posts` (type `RENT_OUT`, chọn room, giá, mô tả, ảnh) → tin `PENDING`.
3. ADMIN xem hàng đợi `GET /admin/posts?status=PENDING`, duyệt `PATCH /admin/posts/:id/approve`.
4. Tin `APPROVED` xuất hiện trong `GET /posts` công khai; người đăng nhận thông báo `POST_APPROVED`.
5. Nếu từ chối kèm lý do → thông báo `POST_REJECTED`, người đăng sửa và gửi duyệt lại.

### UC-03 — Từ tìm phòng đến hợp đồng và hoá đơn

1. TENANT tìm/lọc tin, xem phòng, thêm yêu thích.
2. TENANT đặt lịch `POST /appointments`; LANDLORD xác nhận.
3. TENANT nộp KYC và được ADMIN duyệt (`APPROVED`).
4. TENANT gửi `POST /rental-requests` → `SUBMITTED`.
5. LANDLORD duyệt → hệ thống tạo hợp đồng nháp, request `CONTRACT_READY`.
6. Hai bên ký → `Contract ACTIVE`, room `RENTED`, request `SIGNED`.
7. Đầu kỳ, LANDLORD ghi chỉ số điện/nước và phát hành hoá đơn → TENANT nhận thông báo `INVOICE`, thanh toán → `PAID`.

### UC-04 — Báo sự cố và thuê thợ qua marketplace

1. TENANT báo sự cố `POST /maintenance` kèm ảnh hiện trạng (private).
2. LANDLORD xem, đánh dấu `REVIEWED`, tạo task `POST /maintenance-tasks`.
3. STAFF phù hợp kỹ năng gửi ứng tuyển/báo giá.
4. LANDLORD chấp nhận → task `ASSIGNED`; STAFF `IN_PROGRESS` → nộp ảnh hoàn thành → `SUBMITTED`.
5. LANDLORD nghiệm thu → `COMPLETED`; hai bên có thể đánh giá (`Review` target `TASK`).
6. Mọi bước phát sinh thông báo `TASK`/`OFFER` cho người liên quan.

### UC-05 — Chấm dứt hợp đồng và hoàn cọc

1. Một bên gửi yêu cầu chấm dứt, chọn lý do + ảnh minh chứng.
2. Bên còn lại/ADMIN xem xét → `APPROVED` hoặc `REJECTED`.
3. Nếu `APPROVED`: hợp đồng `TERMINATED`, room `AVAILABLE`, cập nhật `DepositRefundStatus`.
4. Thông báo `CONTRACT_TERMINATION` gửi cả hai bên; lịch sử lưu lại phục vụ tranh chấp.

---

## 9. Giả định, phụ thuộc, rủi ro

### 9.1 Giả định

- Người dùng có email hợp lệ và truy cập được hộp thư để nhận OTP/link đặt lại mật khẩu.
- Thanh toán được xác nhận thủ công bởi LANDLORD (hệ thống không tích hợp cổng thanh toán).
- Mỗi phòng thuộc đúng một property và một chủ trọ tại một thời điểm.
- Dữ liệu địa chỉ (tỉnh/quận/phường) do client gửi dạng chuỗi đã chuẩn hoá.

### 9.2 Phụ thuộc ngoài

| Phụ thuộc | Ảnh hưởng nếu thiếu |
| --- | --- |
| PostgreSQL/Supabase | Không khởi động được server; mọi API lỗi. |
| Cloudinary | Upload ảnh trả 503; các luồng KYC/ảnh tin đăng không hoàn tất. |
| SMTP/Resend | Không gửi được OTP/reset mật khẩu (đăng ký bị chặn ở bước xác thực). |
| `OTP_PEPPER` | Luồng OTP fail closed (503). |
| Google OAuth | Chỉ ảnh hưởng đăng nhập Google, các luồng khác vẫn chạy. |

### 9.3 Rủi ro và biện pháp

| Rủi ro | Biện pháp |
| --- | --- |
| Lộ token trong URL ảnh | Signed URL có hạn + loại route khỏi access log + rate limit riêng. |
| Gian lận KYC | Hash số CCCD unique, ADMIN duyệt thủ công, lưu lịch sử duyệt. |
| Tranh chấp chất lượng thợ | Ảnh hiện trạng/hoàn thành private + review + report. |
| Xung đột trạng thái hợp đồng | Chuyển trạng thái có kiểm tra điều kiện, transaction, test lifecycle. |
| Dữ liệu test lẫn production | Seed chỉ chạy development/test; `.env` tách biệt; không commit `.env`. |

---

## 10. Phụ lục

### 10.1 Biến môi trường server

| Biến | Bắt buộc | Ghi chú |
| --- | --- | --- |
| `NODE_ENV` | ✅ | `development` / `production` / `test` (mọi môi trường đều đọc `.env`). |
| `PORT` | — | Mặc định `3000`. |
| `DB_URL` | ✅ | Chuỗi kết nối PostgreSQL/Supabase. |
| `JWT_SECRET` | ✅ | ≥ 32 ký tự. |
| `JWT_EXPIRES_IN` | — | Mặc định `2h`. |
| `CORS_ORIGIN` | — | Danh sách origin, phân tách bằng dấu phẩy. |
| `CLOUDINARY_CLOUD_NAME/API_KEY/API_SECRET` | — | Cần đủ 3 biến để upload ảnh. |
| `RESEND_API_KEY`, `MAIL_FROM`, `MAIL_PROVIDER` | — | `resend` / `mailtrap` / `gmail`. |
| `SMTP_HOST/PORT/USER/PASSWORD` | — | Dùng cho mailtrap/gmail. |
| `RESET_PASSWORD_URL`, `FRONTEND_URL` | — | Mặc định `http://localhost:3001...`. |
| `GOOGLE_CLIENT_ID/SECRET`, `GOOGLE_REDIRECT_URI` | — | Đăng nhập Google. |
| `OTP_PEPPER`, `OTP_PEPPER_VERSION` | — | Cần cho OTP; pepper ≥ 32 ký tự, khác `JWT_SECRET`. |

### 10.2 Tài khoản seed

| Role | Email | Mật khẩu |
| --- | --- | --- |
| ADMIN | `admin.test@rental.local` | `TestPassword123!` |
| LANDLORD | `landlord.test@rental.local` | `TestPassword123!` |
| TENANT | `tenant.test@rental.local` | `TestPassword123!` |
| STAFF | `staff01.test@rental.local` … `staff10.test@rental.local` | `TestPassword123!` |

Ngoài ra còn `admin01..10`, `landlord01..10`, `tenant01..10` với cùng mật khẩu.
Chi tiết: [`../../server/docs/SEED-DATA.md`](../../server/docs/SEED-DATA.md).

### 10.3 Mã lỗi nghiệp vụ thường gặp

| Tình huống | HTTP | Message tham chiếu |
| --- | --- | --- |
| Sai email/mật khẩu | 401 | `Email hoặc mật khẩu không đúng` |
| Tài khoản bị ban | 403 | `Tài khoản đã bị khoá` + `banReason` |
| KYC chưa duyệt | 403 | `Bạn cần xác minh danh tính (KYC) trước khi thực hiện` |
| Trùng email/CCCD/blacklist | 409 | `Dữ liệu đã tồn tại` |
| Validate sai | 422 | `errors: [{ field, message }]` |
| Thiếu cấu hình Cloudinary | 503 | `Cloudinary phải được cấu hình để upload ảnh.` |
| Thiếu `OTP_PEPPER` | 503 | `Tính năng OTP chưa được cấu hình` |

### 10.4 Lịch sử phiên bản

| Phiên bản | Ngày | Thay đổi |
| --- | --- | --- |
| 1.0 | 13/12/2026 | Baseline SRS: 20 nhóm FR, 7 nhóm NFR, mô hình dữ liệu, ma trận truy vết, 5 use case chi tiết. |
| 1.1 | 26/12/2026 | Bổ sung 12 sơ đồ Mermaid (2.1 actors, 3.1 kiến trúc, 3.2 luồng request, 3.3 xác thực, 4.1–4.6 vòng đời trạng thái, 6.1 ERD, 8.1 use case) và mục §1.6 *Danh mục sơ đồ*; đối chiếu lại trạng thái/quyền với code hiện tại (`post.service`, `appointment.service`, `contract.service`, `contractLifecycle.service`, `maintenanceWorkflow.service`); bỏ role `AGENT` khỏi toàn tài liệu (còn **4 role** `ADMIN`/`LANDLORD`/`TENANT`/`STAFF` — sửa §1.2, §2.3 + sơ đồ 2.1, BR-04, FR-CHAT-01, ERD 6.1, enum §6.2, kèm ghi chú cột legacy `agent_id` chờ migration); bổ sung §1.7 *Phân loại yêu cầu: chức năng (FR) và phi chức năng (NFR)* — 116 FR / 20 module, 34 NFR / 7 nhóm, bảng nội dung không phải FR/NFR và bảng ca dễ nhầm. |
| 1.2 | 02/01/2027 | Chốt Sprint-03 (tag `v1.2.0-sprint03`) — nhịp phiên bản theo tuần: bổ sung **`FR-APPT-05`** *không cho tự đặt lịch với chính mình* (`appointment.service.ts`, trả 400) → **117 FR / 20 module** (sửa §1.7, §4.6 + sơ đồ 4.3, §7); mô tả `loginLimiter` — limiter riêng cho `POST /auth/login`, **chỉ đếm lần đăng nhập thất bại** (10 lần / 15 phút / IP, `skipSuccessfulRequests`) — ở §3.3 và `NFR-SEC-07` (đóng `BL-13`, `K0H2-22`); sửa ví dụ response lỗi validate cho khớp code: `errors: [{ field, message }]` (422, `K0H2-16`). Không đổi NFR (34), không đổi mô hình dữ liệu, không đổi mã FR/NFR cũ. |
