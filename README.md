# Rental Management System — RENTALMANAGEMENT-KCPM

Nền tảng quản lý cho thuê trọ: chủ trọ đăng tin và quản lý phòng – hợp đồng – hoá
đơn; khách thuê tìm phòng, gửi yêu cầu thuê, khai báo tạm trú, báo sự cố; thợ/nhân
viên nhận việc bảo trì; quản trị viên kiểm duyệt nội dung, KYC và xử lý tranh chấp.

- **Backend:** Express + TypeScript + Prisma + PostgreSQL/Supabase + Socket.IO
- **Frontend:** Next.js 16 (App Router) + React 19 + Tailwind CSS 4
- **Kiểm thử:** Vitest (unit/integration), CodeceptJS + Playwright (API E2E), coverage v8, SonarQube
- **Tài liệu:** SRS, Postman Collection v3, dữ liệu test JSON, test case Excel trong [`docs/`](docs/README.md)

> Live demo: _chưa có bản deploy công khai trong repository này._

## Mục lục

1. [Tính năng](#1-tính-năng)
2. [Kiến trúc và công nghệ](#2-kiến-trúc-và-công-nghệ)
3. [Cấu trúc repository](#3-cấu-trúc-repository)
4. [Yêu cầu hệ thống](#4-yêu-cầu-hệ-thống)
5. [Cài đặt và chạy local](#5-cài-đặt-và-chạy-local)
6. [Tài khoản test và dữ liệu seed](#6-tài-khoản-test-và-dữ-liệu-seed)
7. [Hướng dẫn sử dụng theo vai trò](#7-hướng-dẫn-sử-dụng-theo-vai-trò)
8. [API, Swagger và Postman](#8-api-swagger-và-postman)
9. [Kiểm thử và chất lượng mã](#9-kiểm-thử-và-chất-lượng-mã)
10. [Biến môi trường](#10-biến-môi-trường)
11. [Các lệnh thường dùng](#11-các-lệnh-thường-dùng)
12. [Triển khai](#12-triển-khai)
13. [Bảo mật và lưu ý vận hành](#13-bảo-mật-và-lưu-ý-vận-hành)
14. [Xử lý sự cố](#14-xử-lý-sự-cố)
15. [Tài liệu tham khảo](#15-tài-liệu-tham-khảo)

---

## 1. Tính năng

### 1.1 Khách chưa đăng nhập

- Tìm/lọc tin cho thuê theo khu vực, giá, diện tích, tiện ích, loại tin.
- Xem chi tiết phòng, property, đánh giá; xem bản đồ phòng.
- Gửi ticket hỗ trợ công khai (không cần tài khoản).
- Đăng ký, đăng nhập, quên mật khẩu, đăng nhập Google (nếu cấu hình).

### 1.2 TENANT (khách thuê)

- Tìm phòng, lưu yêu thích, đặt lịch xem phòng.
- Nộp **KYC** (CCCD + ảnh) và theo dõi trạng thái duyệt.
- Gửi **yêu cầu thuê**, theo dõi tới khi ký hợp đồng.
- Xem/ký hợp đồng, yêu cầu gia hạn hoặc chấm dứt hợp đồng.
- Xem **hoá đơn**, trạng thái thanh toán.
- Khai báo **tạm trú**, theo dõi xác nhận của chủ trọ.
- Báo **sự cố bảo trì** kèm ảnh; theo dõi tiến độ xử lý.
- Chat với chủ trọ/thợ, nhận thông báo realtime.
- Tạo hồ sơ **ở ghép**, nhận gợi ý bạn cùng phòng, gửi/nhận lời mời.
- Đánh giá phòng/chủ trọ sau khi kết thúc hợp đồng.

### 1.3 LANDLORD (chủ trọ)

- Quản lý property, phòng, tiện ích, ảnh, trạng thái phòng.
- Đăng tin cho thuê; theo dõi trạng thái duyệt tin.
- Xử lý lịch hẹn, yêu cầu thuê; tạo và quản lý hợp đồng.
- Ghi chỉ số điện/nước, phát hành hoá đơn, xác nhận thanh toán.
- Quản lý sự cố bảo trì, tạo task marketplace để thuê thợ.
- Xác nhận khai báo tạm trú của khách.
- Xem dashboard: doanh thu, tỷ lệ lấp đầy, công nợ.
- Mời **STAFF** và phân quyền `PROPERTIES_ROOMS`, `MAINTENANCE`, `INVOICES`, `APPOINTMENTS`.

### 1.4 STAFF (thợ/nhân viên)

- Tạo hồ sơ thợ: kỹ năng, dịch vụ, kinh nghiệm, giá tham khảo.
- Nhận task bảo trì từ marketplace, gửi báo giá, cập nhật tiến độ, nộp ảnh hoàn thành.
- Làm nhân viên cho chủ trọ theo quyền được cấp.

### 1.5 ADMIN (quản trị)

- Duyệt KYC, duyệt tin đăng, kiểm duyệt nội dung.
- Quản lý người dùng (ban/unban, đổi role), blacklist email/phone.
- Quản lý danh mục: tiện ích, loại phòng, câu hỏi lifestyle.
- Xử lý ticket hỗ trợ và báo cáo tranh chấp.
- Xem audit log, thống kê toàn hệ thống, cấu hình tham số.

---

## 2. Kiến trúc và công nghệ

```text
client/ (Next.js 16, React 19)  ──HTTP/JSON──▶  server/ (Express 4, TypeScript)
        │                                              │
        └────── Socket.IO (chat, typing) ──────────────┤
                                                       ├─▶ PostgreSQL / Supabase (Prisma)
                                                       ├─▶ Cloudinary (ảnh public/private)
                                                       └─▶ SMTP / Resend / Gmail (OTP, email)
```

**Sơ đồ 2.1 — Kiến trúc tổng thể** (Mermaid, hiển thị trực tiếp trên GitHub/VS Code)

```mermaid
flowchart TB
  subgraph CLIENT["Web client — Next.js 16 App Router"]
    P_PUB["(tenant) — trang công khai<br/>rooms · roommates · about · support"]
    P_AUTH["(auth) — login · register · verify-otp<br/>forgot/set-password"]
    P_TEN["tenant/ — KYC · contracts · invoices · tạm trú · bảo trì"]
    P_LAN["landlord/ — property · tin đăng · hợp đồng · hoá đơn · bảo trì"]
    P_STA["staff/ — task marketplace · membership"]
    P_ADM["admin/ — KYC · kiểm duyệt · người dùng · cấu hình"]
  end

  subgraph SERVER["API server — Express 4 + TypeScript (cổng 3000)"]
    RT["routes/ — 29 router, tiền tố /api/v1"]
    MW["middlewares/ — auth · authorize · authorizeStaffOr<br/>kycGate · validate (Zod) · rate-limit"]
    CTL["controllers/"]
    SVC["services/ — nghiệp vụ"]
    ORM["Prisma 6"]
    SIO["Socket.IO 4 — chat · typing"]
  end

  DB[("PostgreSQL / Supabase")]
  CLD["Cloudinary<br/>public · private + signed URL"]
  MAIL["SMTP / Resend / Gmail — OTP · email"]

  CLIENT -->|"HTTPS/JSON · Authorization: Bearer"| RT
  CLIENT <-->|"WebSocket (JWT handshake)"| SIO
  SIO --> MW
  RT --> MW --> CTL --> SVC
  SVC --> ORM --> DB
  SVC -->|"storage.service"| CLD
  SVC -->|"email service"| MAIL
```

**Sơ đồ 2.2 — Luồng request và xác thực**

```mermaid
sequenceDiagram
  autonumber
  participant U as Người dùng (Next.js)
  participant A as /api/v1/auth
  participant R as route → middleware → controller → service
  participant DB as PostgreSQL (Prisma)

  U->>A: POST /register → nhận OTP 6 số qua email
  U->>A: POST /verify-email (mã 6 số, tối đa 5 lần thử)
  U->>A: POST /login → access token (2h) + refresh token
  U->>R: GET /api/v1/posts (Authorization: Bearer ...)
  alt Token hợp lệ
    R->>R: verify JWT { id, role, authVersion } + kiểm tra quyền
    R->>DB: truy vấn nghiệp vụ (input đã được Zod validate)
    DB-->>R: bản ghi
    R-->>U: 200 { success, data, pagination? }
  else Thiếu/sai token hoặc không đủ quyền
    R--xU: 401 / 403 (lỗi map tập trung tại error.middleware)
  end
  U->>A: POST /refresh → rotate refresh token
  U->>A: POST /logout → thu hồi refresh token
```

| Lớp | Công nghệ chính |
| --- | --- |
| Frontend | Next.js 16 (App Router), React 19, Tailwind CSS 4, lucide-react, socket.io-client |
| Backend | Node.js, Express 4, TypeScript, Zod, JWT, bcryptjs, Helmet, morgan, express-rate-limit, multer, compression |
| ORM/DB | Prisma 6, PostgreSQL (hoặc Supabase) |
| Realtime | Socket.IO 4 |
| Lưu trữ ảnh | Cloudinary (`public` cho ảnh tin đăng, `authenticated` + signed URL cho KYC/bảo trì/tệp riêng tư) |
| Email | Resend API, Mailtrap SMTP hoặc Gmail SMTP (nodemailer) |
| API docs | swagger-jsdoc + swagger-ui-express (`/api-docs`) |
| Test server | Vitest 5, supertest, coverage v8 |
| Test client | Vitest 5 |
| Test E2E | CodeceptJS 4 + Playwright (REST helper) |
| Chất lượng | ESLint, TypeScript strict, SonarQube (`@sonar/scan` chạy bằng Docker) |

**Luồng xử lý API:** `route` → middleware xác thực/phân quyền → `validate` (Zod)
→ `controller` → `service` (Prisma) → JSON `{ success, message?, data? }`; lỗi tập
trung tại `error.middleware`.

**Xác thực:** JWT access token (mặc định 2 giờ) + refresh token lưu hash, rotate
khi refresh; `authVersion` vô hiệu hoá token cũ khi đổi mật khẩu/ban; OTP email
lưu HMAC với `OTP_PEPPER`; KYC gate chặn các hành động thuê khi chưa xác minh.

Chi tiết đầy đủ + 12 sơ đồ Mermaid (actors, kiến trúc, luồng request, vòng đời trạng
thái, ERD, use case): [`docs/_SRS/SRS-RENTALMANAGEMENT-KCPM.md`](docs/_SRS/SRS-RENTALMANAGEMENT-KCPM.md)
— danh mục sơ đồ ở mục `1.6` của SRS.

---

## 3. Cấu trúc repository

```text
RENTALMANAGEMENT-KCPM/
├── client/                    # Next.js app
│   ├── app/
│   │   ├── (auth)/            # login, register, verify-otp, forgot/set-password
│   │   ├── (tenant)/          # trang công khai: rooms, roommates, about, terms...
│   │   ├── tenant/            # khu vực khách thuê (KYC, contracts, invoices, ...)
│   │   ├── landlord/          # khu vực chủ trọ
│   │   ├── staff/             # khu vực thợ/nhân viên
│   │   ├── admin/             # khu vực quản trị
│   │   └── support/           # gửi ticket công khai
│   ├── components/  context/  hooks/  lib/  data/  types/
│   └── tests/unit/            # unit test client
├── server/                    # Express API
│   ├── src/
│   │   ├── routes/            # 29 router (auth, properties, posts, contracts, ...)
│   │   ├── controllers/  services/  validations/  middlewares/
│   │   ├── config/            # env, db, multer, swagger
│   │   └── utils/             # tokens, prisma-errors, geo, signed-url grant...
│   ├── prisma/schema.prisma   # 50 model, 34 enum
│   ├── prisma/seed.ts         # seed tài khoản + property/room/post
│   └── tests/                 # unit / integration / validation / middleware
├── tests/e2e/api/             # CodeceptJS API smoke tests
├── docs/                      # SRS, Postman v3, DataTest, Excel, images, Report, TESTING.md
├── scripts/                   # sonar-scan.mjs, normalize-lcov.mjs, audit-client-img.mjs (+ baseline, test)
├── .postman/resources.yaml    # metadata workspace Postman → docs/_Postman
├── codecept.conf.ts           # cấu hình CodeceptJS (REST helper)
└── package.json               # script test/coverage/sonar dùng chung
```

**Sơ đồ 3.1 — Quan hệ giữa các thư mục trong repository**

```mermaid
flowchart LR
  subgraph REPO["RENTALMANAGEMENT-KCPM"]
    CL["client/<br/>Next.js 16 · React 19 · Tailwind 4"]
    SV["server/<br/>Express 4 · Prisma 6 · Socket.IO"]
    E2E["tests/e2e/api/<br/>CodeceptJS 4 + Playwright"]
    DOCS["docs/<br/>_SRS · _Postman · _DataTest · _Excel · images · Report"]
    SCR["scripts/<br/>sonar-scan · audit-client-img"]
  end

  CL -->|"REST /api/v1 + Socket.IO"| SV
  SV --> DB[("PostgreSQL / Supabase")]
  SV --> CLD["Cloudinary"]
  SV --> MAIL["SMTP / Resend / Gmail"]
  E2E -->|"gọi API thật"| SV
  DOCS -.->|"đặc tả FR/NFR · collection · dữ liệu test"| E2E
  SCR -.->|"coverage → SonarQube"| SV
```

Các thư mục sinh ra khi chạy (đã gitignore): `node_modules`, `.next`, `dist`,
`coverage`, `tests/output`, `.scannerwork`, `server/uploads`.

---

## 4. Yêu cầu hệ thống

| Thành phần | Phiên bản / ghi chú |
| --- | --- |
| Node.js | ≥ 20 (khuyến nghị 22 LTS) |
| npm | ≥ 10 |
| PostgreSQL | 14+ (hoặc project Supabase) |
| Tài khoản Cloudinary | Cần nếu thử upload ảnh/KYC (nếu thiếu → API upload trả 503) |
| SMTP/Resend | Cần nếu thử OTP, quên mật khẩu (Mailtrap/Gmail đều được) |
| Docker | Chỉ cần cho SonarQube scanner (`npm run sonar`) |
| Trình duyệt | Chrome/Edge/Firefox/Safari bản mới |

---

## 5. Cài đặt và chạy local

### 5.1 Clone và cài dependencies

```powershell
git clone https://github.com/HAWKISME-KWI/KCPM-004-RentalManagement.git
cd KCPM-004-RentalManagement

# dependencies cho test/coverage/sonar ở gốc (CodeceptJS, Playwright, sonar)
npm install

cd server
npm install
npx prisma generate

cd ../client
npm install
```

> Nếu `git clone` báo không tìm thấy repository, dùng URL repo thực tế của nhóm
> hoặc copy thư mục dự án và bỏ qua bước clone.

### 5.2 Cấu hình server

```powershell
cd server
Copy-Item .env.example .env
```

Mở `server/.env` và điền tối thiểu:

```env
NODE_ENV=development
PORT=3000
DB_URL="postgresql://USER:PASSWORD@HOST:5432/postgres?schema=public"
JWT_SECRET="<chuỗi-ngẫu-nhiên-ít-nhất-32-ký-tự>"
JWT_EXPIRES_IN=2h
CORS_ORIGIN=http://localhost:3001

# Khuyến nghị cho luồng OTP/đăng ký (>= 32 ký tự, KHÁC JWT_SECRET)
OTP_PEPPER="<chuỗi-bí-mật-riêng>"
OTP_PEPPER_VERSION=1

# Email: resend | mailtrap | gmail
MAIL_PROVIDER=mailtrap
MAIL_FROM="Rental Management <no-reply@example.test>"
SMTP_HOST=sandbox.smtp.mailtrap.io
SMTP_PORT=2525
SMTP_USER=<mailtrap-user>
SMTP_PASSWORD=<mailtrap-password>
RESET_PASSWORD_URL=http://localhost:3001/reset-password
FRONTEND_URL=http://localhost:3001

# Bắt buộc nếu muốn upload ảnh (phải đủ cả 3 biến)
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

Lưu ý:

- `CORS_ORIGIN` phải chứa origin của client (`http://localhost:3001`). Nhiều origin
  thì phân tách bằng dấu phẩy.
- Thiếu `OTP_PEPPER` → luồng OTP trả 503 (fail closed), không chặn server khởi động.
- Thiếu Cloudinary → các API upload ảnh trả 503 nhưng phần còn lại vẫn chạy.
- Gmail SMTP cần **App Password** (bật 2-Step Verification), không dùng mật khẩu thường.

### 5.3 Khởi tạo database và seed

```powershell
cd server
npm run db:sync      # prisma db push --skip-generate
npm run db:seed      # tạo tài khoản + property/room/post mẫu
npm run dev          # http://localhost:3000
```

Kiểm tra nhanh:

```powershell
curl http://localhost:3000/health
# {"success":true,"message":"Server is running 🚀"}
```

- Swagger UI: <http://localhost:3000/api-docs>
- Prisma Studio (tuỳ chọn): `cd server; npx prisma studio`

### 5.4 Cấu hình và chạy client

```powershell
cd client
Copy-Item .env.example .env.local
```

`client/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:3000
```

Chạy client ở cổng 3001 (server đã dùng 3000):

```powershell
npm run dev -- -p 3001
```

Mở <http://localhost:3001>. Nếu cổng 3000/3001 bị chiếm, đổi `-p` và cập nhật
`CORS_ORIGIN`, `FRONTEND_URL`, `RESET_PASSWORD_URL`, `NEXT_PUBLIC_API_URL` tương ứng.

### 5.5 Checklist sau khi cài

| # | Kiểm tra | Cách xác nhận |
| --- | --- | --- |
| 1 | Server sống | `GET http://localhost:3000/health` → `success: true` |
| 2 | Swagger mở được | <http://localhost:3000/api-docs> |
| 3 | Seed thành công | Login `admin.test@rental.local` / `TestPassword123!` |
| 4 | Client gọi được API | Mở trang chủ, danh sách phòng hiển thị `Test Rental Post` |
| 5 | Upload ảnh (nếu có Cloudinary) | Upload avatar/KYC không trả 503 |
| 6 | Email (nếu cấu hình SMTP) | Đăng ký tài khoản mới → nhận OTP trong Mailtrap/hộp thư |

### 5.6 Database cho `npm test` ở server

`npm test` (server) chạy `scripts/run-tests.js` → đặt `NODE_ENV=test` và đọc
**`server/.env`** (không còn đọc `.env.test`; `src/config/env.ts` cũng luôn nạp
`.env`). Nếu không muốn test ghi vào DB dev, trỏ `DB_URL` trong `.env` sang
database test riêng:

```powershell
cd server
npm run db:test:init   # prisma db push + seed lên DB trong .env
npm run db:test:seed   # chỉ seed lại dữ liệu test
npm test               # Vitest đọc .env với NODE_ENV=test
```

---

## 6. Tài khoản test và dữ liệu seed

`npm run db:seed` tạo các tài khoản sau (mật khẩu chung `TestPassword123!`):

| Role | Email |
| --- | --- |
| ADMIN | `admin.test@rental.local` |
| LANDLORD | `landlord.test@rental.local` |
| TENANT | `tenant.test@rental.local` |
| STAFF | `staff01.test@rental.local` … `staff10.test@rental.local` |

Ngoài ra seed thêm `admin01..10`, `landlord01..10`, `tenant01..10` (chỉ ở
`development`/`test`). Dữ liệu mẫu:

| Thực thể | Giá trị |
| --- | --- |
| Property | `Test Property` — `123 Test Street`, `Ben Nghe`, `District 1`, `Ho Chi Minh City` |
| Room | `T-101` — giá `5.000.000`, cọc `5.000.000`, diện tích `25 m²`, tối đa `2` người |
| Post | `Test Rental Post` — `RENT_OUT`, trạng thái `APPROVED` |
| Amenities | `Wi-Fi`, `Air conditioning` |

Chi tiết + ID tham chiếu: [`server/docs/SEED-DATA.md`](server/docs/SEED-DATA.md).

> Không dùng mật khẩu seed cho môi trường thật. Seed dùng `upsert`, không reset DB.

---

## 7. Hướng dẫn sử dụng theo vai trò

Đường dẫn dưới đây tính từ `http://localhost:3001`.

### 7.1 Đăng ký, đăng nhập và khôi phục mật khẩu

| Việc cần làm | Trang | Ghi chú |
| --- | --- | --- |
| Đăng ký | `/register` | Sau khi đăng ký phải nhập OTP gửi qua email. |
| Xác thực OTP | `/verify-otp` | OTP 6 số, tối đa 5 lần thử. |
| Đăng nhập | `/login` | Sai mật khẩu 5 lần có thể bị rate limit tạm thời. |
| Quên mật khẩu | `/forgot-password` | Server gửi link tới `RESET_PASSWORD_URL`. |
| Đặt lại mật khẩu | `/reset-password` | Link chỉ dùng một lần; đổi xong mọi phiên cũ bị đăng xuất. |
| Đổi mật khẩu | `/tenant/settings`, `/landlord/settings` | Yêu cầu mật khẩu hiện tại. |

### 7.2 TENANT — luồng thuê trọ đầy đủ

1. **Tìm phòng:** `/rooms`, `/rooms/map`; lọc theo giá/khu vực/tiện ích; mở
   `/rooms/[id]` để xem chi tiết, ảnh, đánh giá. Lưu tin bằng nút ♥ (yêu thích).
2. **Hẹn xem phòng:** từ trang phòng chọn **Đặt lịch**, nhập thời gian/ghi chú →
   theo dõi tại `/tenant/appointments`.
3. **KYC:** vào `/tenant/kyc`, nhập số CCCD + địa chỉ thường trú, tải ảnh 2 mặt →
   chờ ADMIN duyệt. KYC chưa duyệt sẽ bị chặn khi gửi yêu cầu thuê.
4. **Gửi yêu cầu thuê:** `/tenant/rental-requests` (hoặc từ trang phòng) → chọn
   ngày dự kiến vào, số người, ghi chú.
5. **Hợp đồng:** khi chủ trọ duyệt, hợp đồng xuất hiện tại `/tenant/contracts` →
   đọc điều khoản, bấm **Ký hợp đồng**. Hợp đồng `ACTIVE` mới hiển thị hoá đơn.
6. **Hoá đơn:** `/tenant/invoices` — xem tiền phòng, điện, nước, phí khác; trạng
   thái `UNPAID/PAID` (chủ trọ xác nhận thanh toán).
7. **Khai báo tạm trú:** `/tenant/occupancy` — khai báo thông tin cư trú; chờ chủ
   trọ xác nhận `VERIFIED`.
8. **Báo sự cố:** `/tenant/maintenance` — tạo sự cố kèm ảnh, mức ưu tiên; theo dõi
   tiến độ tới khi `COMPLETED`.
9. **Ở ghép:** `/tenant/roommate-profile` khai báo thói quen/ngân sách →
   `/tenant/roommates` xem gợi ý → gửi/nhận/nhận lời mời ở `/tenant/roommate-invitations`.
10. **Chat & thông báo:** `/tenant/messages`, `/tenant/notifications`.
11. **Đánh giá:** sau khi kết thúc hợp đồng, đánh giá phòng/chủ trọ.
12. **Gia hạn/chấm dứt:** trong chi tiết hợp đồng, gửi yêu cầu gia hạn hoặc chấm
    dứt (kèm lý do + ảnh minh chứng).
13. **Hỗ trợ:** `/tenant/support` gửi ticket tới ADMIN.

### 7.3 LANDLORD — quản lý chuỗi cho thuê

1. **Property & phòng:** `/landlord/properties` tạo property (địa chỉ, toạ độ,
   tiện ích, ảnh) → `/landlord/rooms` thêm phòng (giá, cọc, diện tích, ảnh).
2. **Tin đăng:** `/landlord/listings` tạo tin `RENT_OUT` từ phòng, gửi duyệt; theo
   dõi trạng thái `PENDING/APPROVED/REJECTED`; tin bị từ chối xem lý do để sửa.
3. **Lịch hẹn:** `/landlord/calendar` xác nhận/huỷ/hoàn tất lịch xem phòng.
4. **Yêu cầu thuê:** `/landlord/rental-requests` duyệt/từ chối; duyệt xong hệ thống
   tạo hợp đồng nháp.
5. **Hợp đồng:** `/landlord/contracts` tạo/xem/ký hợp đồng, xử lý gia hạn và yêu
   cầu chấm dứt, cập nhật hoàn cọc.
6. **Điện nước & hoá đơn:** `/landlord/utilities` ghi chỉ số theo kỳ →
   `/landlord/invoices` phát hành hoá đơn, xác nhận thanh toán.
7. **Khách thuê & tạm trú:** `/landlord/tenants`, `/landlord/occupancy` xác nhận
   khai báo tạm trú.
8. **Bảo trì:** `/landlord/maintenance` xử lý sự cố → `/landlord/maintenance-tasks`
   tạo task, xem ứng viên/báo giá, phân công, nghiệm thu ảnh hoàn thành.
9. **Nhân sự:** `/landlord/staff` mời STAFF + chọn quyền; `/landlord/staff-marketplace`
   tìm thợ theo dịch vụ/khu vực.
10. **Dashboard & báo cáo:** `/landlord/dashboard`, `/landlord/reports`.
11. **Chat, thông báo, hỗ trợ:** `/landlord/messages`, `/landlord/notifications`,
    `/landlord/support`.

### 7.4 STAFF

1. **Hồ sơ thợ:** `/staff/profile` — kỹ năng, dịch vụ, kinh nghiệm, giá, khu vực.
2. **Nhận việc:** `/staff/tasks` xem task phù hợp → ứng tuyển/gửi báo giá.
3. **Thực hiện:** trong `/staff/tasks/[id]` cập nhật `IN_PROGRESS`, nộp ảnh hoàn
   thành → chờ chủ trọ nghiệm thu.
4. **KYC:** `/staff/kyc` nộp xác minh danh tính.
5. **Báo cáo/chat/thông báo:** `/staff/reports`, `/staff/messages`,
   `/staff/notifications`.

### 7.5 ADMIN

| Trang | Chức năng |
| --- | --- |
| `/admin/dashboard` | Tổng quan hệ thống. |
| `/admin/landlords/kyc` | Duyệt/từ chối KYC kèm lý do. |
| `/admin/moderation` | Hàng đợi kiểm duyệt tin đăng (`/admin/moderation/listings`). |
| `/admin/users`, `/admin/landlords` | Quản lý người dùng, ban/unban. |
| `/admin/fraud` | Blacklist email/phone. |
| `/admin/disputes` | Xử lý báo cáo tranh chấp. |
| `/admin/support` | Trả lời ticket hỗ trợ. |
| `/admin/amenities`, `/admin/room-types`, `/admin/lifestyle-questions` | Danh mục. |
| `/admin/content-filter` | Từ khoá chặn nội dung. |
| `/admin/audit-logs` | Lịch sử thao tác quản trị. |
| `/admin/stats` | Thống kê người dùng/tin đăng/property/hệ thống. |
| `/admin/settings`, `/admin/roles` | Cấu hình và phân quyền. |

### 7.6 Mẹo dùng chung

- **Chat realtime:** mở `/messages` ở hai trình duyệt/2 tài khoản để thấy tin nhắn
  và trạng thái "đang nhập" cập nhật tức thời.
- **Thông báo:** chuông thông báo có badge số chưa đọc; bấm để đánh dấu đã đọc.
- **Ảnh riêng tư:** ảnh KYC/bảo trì mở qua link có token, tự hết hạn — không copy
  link sang máy khác sau khi hết hạn.

---

## 8. API, Swagger và Postman

### 8.1 Thông tin cơ bản

| Mục | Giá trị |
| --- | --- |
| Base URL | `http://localhost:3000` |
| Tiền tố nghiệp vụ | `/api/v1` |
| Health check | `GET /health` |
| Swagger UI | `GET /api-docs` |
| Auth header | `Authorization: Bearer <accessToken>` |

Response chuẩn:

```json
{ "success": true, "message": "...", "data": { } }
```

Danh sách có phân trang trả thêm `pagination: { page, limit, total, totalPages }`;
lỗi validate trả `422` với `errors: [{ path, message }]`.

### 8.2 Postman Collection v3

Bộ sưu tập nằm trong [`docs/_Postman`](docs/_Postman/README.md) — **203 request /
26 folder**, environment `RENTALMANAGEMENT-LOCAL` với 81 biến:

1. Postman → **Import** → chọn `docs/_Postman/collections/RENTALMANAGEMENT-KCPM API`.
2. Import `docs/_Postman/environments/RENTALMANAGEMENT-LOCAL.environment.yaml`.
3. Chọn environment, chạy folder `00. System` → `01. Auth` → các folder nghiệp vụ
   theo thứ tự 02 → 24; folder `25. Cleanup (destructive)` chỉ dùng trên DB dev/test.
4. Token/ID được các request login/tạo mới tự ghi vào biến environment.

Chi tiết biến, thứ tự chạy và quy ước sửa collection:
[`docs/_Postman/README.md`](docs/_Postman/README.md).

### 8.3 Ví dụ gọi API bằng PowerShell

```powershell
$login = Invoke-RestMethod -Method Post -Uri http://localhost:3000/api/v1/auth/login `
  -ContentType 'application/json' `
  -Body (@{ email='admin.test@rental.local'; password='TestPassword123!' } | ConvertTo-Json)

$token = $login.data.token
Invoke-RestMethod -Uri http://localhost:3000/api/v1/auth/me `
  -Headers @{ Authorization = "Bearer $token" }
```

---

## 9. Kiểm thử và chất lượng mã

| Lệnh | Phạm vi | Yêu cầu trước khi chạy |
| --- | --- | --- |
| `npm test` (trong `server/`) | Unit + integration + validation (Vitest) | `server/.env.test` (hoặc `DATABASE_URL_TEST`) + DB test đã `db:test:init` |
| `npm run db:test:env -- --db-url "<pooler-url>"` (trong `server/`) | Sinh `server/.env.test` (gitignored) với secret ngẫu nhiên | Chuỗi kết nối **session pooler** của project test |
| `npm run db:test:init` (trong `server/`) | `prisma db push` + seed lên DB test (`db:test:push` / `db:test:seed` để chạy lẻ) | `server/.env.test` hoặc `DATABASE_URL_TEST` |
| `npm run test:datatest` / `test:datatest:strict` (trong `server/`) | 4 suite harness DataTest (38 case) trên DB test | Như `npm test`; `--strict` fail khi lệch kỳ vọng |
| `npm test` (trong `client/`) | Unit test client (Vitest) | Không cần DB |
| `npm run test:e2e` | API E2E CodeceptJS (toàn bộ) | Server đang chạy + DB đã seed (`db:test:init`) |
| `npm run test:e2e:smoke` | E2E tag `@smoke` | Server + DB |
| `npm run test:e2e:auth` | E2E luồng đăng nhập `@auth` | Server + DB |
| `npm run coverage` | Coverage server + client (lcov) + chuẩn hoá đường dẫn `SF:` cho SonarQube | Như trên |
| `npm run coverage:normalize` | Chỉ chuẩn hoá lại lcov đã có (`scripts/normalize-lcov.mjs all`) | `server/coverage/lcov.info`, `client/coverage/lcov.info` |
| `npm run sonar` | Gửi SonarQube (Docker); in tóm tắt lcov + cảnh báo lcov cũ/chưa chuẩn hoá | `.env.sonar` có `SONAR_TOKEN`, Docker đang chạy |
| `npm run check` | `coverage` → `sonar` | Như trên |
| `npm run test:scripts` | Test script sinh Excel/Postman + audit `<img>` client + chuẩn hoá lcov (32 test) | `npm install` (Node 24) |
| `npm run excel:generate` | Sinh lại workbook test case | `exceljs` trong devDependencies |
| `npm run postman:export` | Sinh Postman v2.1 JSON từ YAML v3 | `js-yaml` trong devDependencies |
| `npm run audit:client-img` | Audit thẻ `<img>` trong client so với `scripts/client-img-baseline.json` (`--strict` để fail khi vượt baseline) | `npm install` |
| `npm run typecheck` (trong `server/`) | Kiểm tra type với `tsconfig.test.json` | — |

Cấu hình nhanh E2E (tuỳ chọn biến môi trường):

```powershell
$env:E2E_BASE_URL = 'http://localhost:3000'
$env:E2E_ADMIN_EMAIL = 'admin.test@rental.local'
$env:E2E_ADMIN_PASSWORD = 'TestPassword123!'
npm run test:e2e:smoke
```

SonarQube local:

```powershell
Copy-Item .env.sonar.example .env.sonar
# điền SONAR_TOKEN (và SONAR_HOST_URL nếu khác http://localhost:9000)
npm run check   # = npm run coverage (sinh + chuẩn hoá lcov) → npm run sonar
```

- `npm run coverage` tự gọi `scripts/normalize-lcov.mjs` để đổi `SF:` thành
  `server/src/app.ts` / `client/lib/api.ts` (forward slash, gốc repo). Thiếu bước
  này SonarQube không khớp file nào → coverage ≈ 0% → Quality Gate fail dù test xanh.
- `npm run sonar` in tóm tắt lcov (file, dòng, %, thời điểm sinh) và cảnh báo nếu
  lcov cũ > 24 giờ hoặc còn đường dẫn chưa chuẩn hoá.
- Phạm vi **đo** coverage (`sonar.coverage.exclusions`): server `src/**` (trừ
  `server.ts`), client `lib/**`; UI `client/app|components|context|hooks|types`
  được kiểm bằng CodeceptJS E2E nên không tính vào coverage unit test.
- Số liệu 26/12/2026: coverage toàn dự án 49,2% (server 62,6% · client 4,5%);
  Quality Gate OK — `new_coverage` 87,7% (≥80), `new_violations` 0, duplication 1,10%.

Hướng dẫn chi tiết + xử lý lỗi: [`docs/TESTING.md`](docs/TESTING.md).

**Bộ tài liệu kiểm thử đi kèm:**

- Dữ liệu test JSON: [`docs/_DataTest`](docs/_DataTest/README.md) (theo actor
  `admin` / `appointment` / `auth` / `public` / `user`; mỗi case có `case_id`, `preconditions`,
  `request`, `expected`, `capture`, kèm tuỳ chọn `executionStatus`, `actualResult`,
  `notes` để ghi kết quả kiểm chứng; hiện có **23 file / 302 case** — 300 `Passed`,
  1 `Blocked`, 1 `Failed`, 0 `Not Run`).
- Test case Excel: [`docs/_Excel/example-test-cases.xlsx`](docs/_Excel/example-test-cases.xlsx)
  (sheet `INDEX` tổng hợp + mỗi file JSON trong `docs/_DataTest` một sheet 15 cột;
  hiện có **23 file / 302 test case** / **24 sheet**, trong đó **103 case** expected 2xx–3xx và
  **199 case** expected 4xx–5xx; 300 case đã ghi `Passed`, 1 `Blocked`, 1 `Failed`, 0 `Not Run`). Sinh lại workbook:
  `npm run excel:generate` (xem [`docs/_Excel/README.md`](docs/_Excel/README.md)).
- Postman: [`docs/_Postman`](docs/_Postman/README.md) — YAML Collection Format v3
  là nguồn (203 request / 26 folder, environment 81 biến), kèm bản
  `RENTALMANAGEMENT-KCPM.postman_collection.json` (v2.1) để import và hiển thị
  request bình thường. Nếu mở file `.request.yaml` chỉ thấy raw YAML, hãy import
  file JSON; sinh lại bằng `npm run postman:export`.
- Báo cáo tiến độ Sprint-01 (tuần 1), kèm bảng đóng góp thành viên: [`docs/Report/Week_1_Report.md`](docs/Report/Week_1_Report.md);
  Sprint-02 (tuần 2): [`docs/Report/Week_2_Report.md`](docs/Report/Week_2_Report.md);
  Sprint-03 (tuần 3) **v1.2**: [`docs/Report/Week_3_Report.md`](docs/Report/Week_3_Report.md) —
  10/11 hạng mục xong (`K0H2-26` báo cáo 95%) + `K0H2-14` ngoài kế hoạch, **9 PR đã merge** vào `Sprint-03`
  (#28, #29, #32, #33, #35, #38, #40, #41, **#44** → `8cbaa29`), không còn PR mở,
  test server **80 file / 913 test — 907 pass + 6 `expected fail`, 0 skip**,
  regression Sprint-02 ở §5.6; kế hoạch Sprint-03 (đã thực hiện):
  [`docs/Report/Sprint_3_Plan.md`](docs/Report/Sprint_3_Plan.md). Kế hoạch Sprint-04 (14 task liền số
  `K0H2-27`…`K0H2-40`, 6 người · 35 h, mỗi người có cả task TEST + FIX):
  [`docs/Report/Sprint_4_Plan.md`](docs/Report/Sprint_4_Plan.md).

---

## 10. Biến môi trường

### 10.1 Server (`server/.env`)

| Biến | Bắt buộc | Mặc định / ghi chú |
| --- | --- | --- |
| `NODE_ENV` | ✅ | `development` / `production` / `test` |
| `PORT` | — | `3000` |
| `DB_URL` | ✅ | PostgreSQL connection string |
| `JWT_SECRET` | ✅ | ≥ 32 ký tự |
| `JWT_EXPIRES_IN` | — | `2h` |
| `CORS_ORIGIN` | — | danh sách origin, cách nhau bởi dấu phẩy |
| `CLOUDINARY_*` | — | đủ 3 biến mới bật upload ảnh |
| `RESEND_API_KEY`, `MAIL_FROM`, `MAIL_PROVIDER` | — | `resend` / `mailtrap` / `gmail` |
| `SMTP_*` | — | cho mailtrap/gmail |
| `RESET_PASSWORD_URL`, `FRONTEND_URL` | — | mặc định `http://localhost:3001/...` |
| `GOOGLE_CLIENT_ID/SECRET`, `GOOGLE_REDIRECT_URI` | — | Google OAuth |
| `OTP_PEPPER`, `OTP_PEPPER_VERSION` | — | cần cho OTP; pepper ≥ 32 ký tự, khác `JWT_SECRET` |

Mẫu đầy đủ: [`server/.env.example`](server/.env.example).

### 10.2 Client (`client/.env.local`)

| Biến | Mặc định | Ghi chú |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | `http://localhost:3000` | URL API server; đổi khi deploy. |

Mẫu: [`client/.env.example`](client/.env.example).

> Không commit `.env`, `.env.local`. Repo chỉ chứa file `.env.example`.

---

## 11. Các lệnh thường dùng

### 11.1 Ở thư mục gốc

| Lệnh | Chức năng |
| --- | --- |
| `npm install` | Cài CodeceptJS/Playwright/sonar cho test & coverage |
| `npm run test:e2e` | Chạy toàn bộ API E2E |
| `npm run test:e2e:smoke` | E2E tag `@smoke` |
| `npm run test:e2e:auth` | E2E tag `@auth` |
| `npm run test:server` / `npm run test:client` | Test theo từng project |
| `npm run coverage` | Coverage server + client |
| `npm run sonar` | Gửi báo cáo SonarQube |
| `npm run check` | `coverage` + `sonar` |

### 11.2 Trong `server/`

| Lệnh | Chức năng |
| --- | --- |
| `npm run dev` | Chạy API với ts-node-dev (hot reload) |
| `npm run build` | `prisma generate` + `tsc` → `dist/` |
| `npm start` | Chạy bản build |
| `npm run db:sync` | `prisma db push` (không generate) |
| `npm run db:seed` | Seed DB dev (upsert) |
| `npm run db:test:init` / `db:test:seed` | Khởi tạo/seed DB test |
| `npm test` / `npm run test:coverage` | Vitest (+ coverage) |
| `npm run typecheck` | `tsc -p tsconfig.test.json` |
| `npx prisma studio` | Giao diện xem dữ liệu |
| `npm run db:index:one-active-task*` | Áp index "một task hoạt động/phòng" |
| `npm run db:notification-queues`, `db:notification-links` | Delta SQL cho thông báo |
| `npm run evidence:*` | Kiểm tra/di chuyển ảnh bảo trì |
| `npm run db:occupancy:seed:dev` | Seed dữ liệu tạm trú cho dev |
| `npm run db:appt:fixtures` | Dựng fixture `docs/_DataTest/appointment/*`: 2 tin `RENT_OUT` (PENDING + APPROVED hết hạn) trên phòng `803` |

> Các script `db:*` có hậu tố `:preflight` để chạy thử, không thay đổi dữ liệu.

### 11.3 Trong `client/`

| Lệnh | Chức năng |
| --- | --- |
| `npm run dev -- -p 3001` | Chạy dev ở cổng 3001 |
| `npm run build` | Build production |
| `npm start` | Chạy bản build (mặc định 3000 — đổi `-p 3001`) |
| `npm run lint` | ESLint |
| `npm test` / `npm run test:coverage` | Vitest (+ coverage) |

---

## 12. Triển khai

Repo có sẵn `server/Dockerfile` và `client/Dockerfile` (build độc lập, không kèm
docker-compose). Quy trình gợi ý:

1. **Chuẩn bị hạ tầng:** PostgreSQL (hoặc Supabase), Cloudinary, SMTP/Resend.
2. **Server:**
   - build image từ `server/Dockerfile` (hoặc `npm run build` rồi `npm start`);
   - đặt biến môi trường production (`NODE_ENV=production`, `DB_URL`, `JWT_SECRET`,
     `CORS_ORIGIN` = domain client, `OTP_PEPPER`, Cloudinary, mail);
   - chạy `prisma db push` (hoặc áp SQL trong `server/prisma/sql` nếu DB đã có dữ liệu);
   - **không** chạy seed ở production.
3. **Client:**
   - build với `NEXT_PUBLIC_API_URL=https://api.<domain>` (biến được nhúng lúc build);
   - chạy `next start` sau reverse proxy (Nginx/Cloudflare...).
4. **Kiểm tra sau deploy:** `/health`, `/api-docs`, đăng nhập, upload ảnh, gửi OTP,
   chat realtime qua wss.

### 12.1 CI/CD (GitHub Actions)

- `.github/workflows/backend-ci.yml`: job `test` (`npm run db:test:init` → build →
  typecheck → `npm test`) chạy khi `pull_request` chạm `server/**`; job `publish` build
  và push image `ghcr.io/<repo>/backend`.
  - DB test: secret `DATABASE_URL_TEST` (Supabase **project test riêng**, session pooler
    IPv4); chưa có secret thì fallback service container `postgres:16` / DB `rental_test`.
  - Đặt sẵn `DATATEST_HARNESS=1` + `DATATEST_STRICT=1` + `DATATEST_REPORT_DIR` nên 4 suite
    harness DataTest (38 case) **chạy thật** (trước đây bị skip); báo cáo JSON được upload
    thành artifact `datatest-report`.
  - `concurrency: datatest-db` — dùng chung với `sonarqube.yml` để 2 job không ghi vào DB
    test cùng lúc.
- `.github/workflows/sonarqube.yml`: `npm run test:coverage` (server + client, sinh lcov) →
  `node scripts/normalize-lcov.mjs all` → `sonarqube-scan-action@v9` →
  `sonarqube-quality-gate-action@v1`; quét trên **SonarCloud** nên cần secret
  `SONAR_HOST_URL=https://sonarcloud.io` + `SONAR_TOKEN` và runner gọi được
  `${SONAR_HOST_URL}/api/system/status` (pre-check) — thiếu secret / không nối được host thì
  2 bước scan/gate bị bỏ qua kèm cảnh báo (workflow vẫn xanh). `projectKey`/`organization`/
  `projectName` truyền qua Variables `SONAR_PROJECT_KEY`/`SONAR_ORGANIZATION`/
  `SONAR_PROJECT_NAME` (mặc định `HAWKISME-KWI_KCPM-004-RentalManagement` /
  `hawkisme-kwi` / `KCPM-004-RentalManagement`) để local vẫn dùng key
  `rentalmanagement-kcpm` trên SonarQube Docker. Trên SonarCloud phải **tắt Automatic
  Analysis** (Administration → Analysis Method) vì CI đã quét thủ công — bật cả hai sẽ
  báo lỗi *automatic analysis is enabled*.
- `.github/workflows/codeceptjs-e2e.yml`: E2E API — service container `postgres:16`
  (`rental_test`) → `db:test:init` → `npm run build` → `node dist/server.js` → chờ `/health`
  → `npx codeceptjs run --steps`; artifact `codeceptjs-output` (`tests/output` +
  `server-e2e.log`). Job này không cần secret và không dùng DB test Supabase.
- `.github/workflows/frontend-ci.yml`: job `test` (`npm run lint`, `npm run build`,
  `node scripts/audit-client-img.mjs --strict`) khi `pull_request` chạm `client/**`;
  job `publish` push image `ghcr.io/<repo>/frontend`.
- `push` chỉ trigger trên `main`, `master`, `develop` **và** tag `v*` — nhánh công việc
  (`K0H2-*`, `Sprint-*`) đi qua đường `pull_request` nên không cần thêm vào `push.branches`
  (tránh build 2 lần cho cùng 1 commit).
- Image được gắn tag: `sha-<short>`, `latest` và `type=semver,pattern={{version}}` — push
  tag dạng `v1.2.3` sẽ tạo image tag `1.2.3`.

---

## 13. Bảo mật và lưu ý vận hành

- Không commit `.env`/secret; nếu lộ `JWT_SECRET` hoặc `OTP_PEPPER` phải rotate và
  tăng `OTP_PEPPER_VERSION`.
- `JWT_SECRET` ≥ 32 ký tự; `OTP_PEPPER` là secret **riêng**, không trùng `JWT_SECRET`.
- Access token ngắn hạn; refresh token lưu hash và bị thu hồi khi logout/đổi mật khẩu.
- Ảnh KYC/bảo trì/tệp tranh chấp là private asset, chỉ xem qua signed URL hết hạn.
- Không chia sẻ URL có `?token=` (đã loại khỏi access log nhưng vẫn là quyền truy cập).
- Giới hạn upload 10 file/lần, 5 MB/file, chỉ JPEG/PNG/WebP; body JSON tối đa 1 MB.
- Tài khoản bị ban: dùng `banReason` + `bannedAt`, tăng `authVersion` để vô hiệu token.
- Thao tác quản trị quan trọng được ghi `audit_logs` — kiểm tra định kỳ.

---

## 14. Xử lý sự cố

| Hiện tượng | Nguyên nhân thường gặp | Cách xử lý |
| --- | --- | --- |
| Server không khởi động, log "Lỗi cấu hình biến môi trường" | Thiếu `DB_URL`, `JWT_SECRET` ngắn, Cloudinary cấu hình thiếu biến | Sửa `server/.env`, đảm bảo đủ 3 biến Cloudinary hoặc bỏ trống cả 3. |
| Prisma `P1001: Can't reach database server` | `DB_URL` sai, DB chưa chạy, firewall/Supabase pause — hoặc dùng host `db.<ref>.supabase.co` (chỉ có bản ghi **IPv6**, máy/runner không nối được) | Dùng **session pooler** `postgresql://postgres.<ref>:<pw>@aws-0-<region>.pooler.supabase.com:5432/postgres`; kiểm tra chuỗi kết nối, bật DB, chạy `npm run db:test:init` lại. |
| Client báo lỗi CORS | `CORS_ORIGIN` không chứa `http://localhost:3001` | Cập nhật `CORS_ORIGIN` (nhiều origin cách nhau bằng dấu phẩy), restart server. |
| Gọi API trả 401 ngay sau khi đăng nhập | Token hết hạn/`authVersion` đổi/đồng hồ lệch | Đăng nhập lại, kiểm tra giờ hệ thống. |
| Upload ảnh trả 503 | Chưa cấu hình Cloudinary | Điền đủ `CLOUDINARY_CLOUD_NAME/API_KEY/API_SECRET`. |
| Đăng ký/OTP trả 503 | Thiếu `OTP_PEPPER` (fail closed) | Thêm pepper ≥ 32 ký tự, khác `JWT_SECRET`. |
| Không nhận email OTP/reset | `MAIL_PROVIDER`/SMTP sai, Mailtrap chặn, Gmail dùng mật khẩu thường | Dùng App Password, kiểm tra hộp thư Mailtrap, xem log server. |
| `npm test` ở server fail do DB | Thiếu `server/.env` (hoặc `DB_URL` sai) / DB chưa init-seed | Tạo `server/.env` từ `.env.example`, chạy `db:test:init` + `db:test:seed`. |
| E2E fail toàn bộ | Server chưa chạy/DB dev chưa seed | `cd server; npm run dev` + `npm run db:seed`, kiểm tra `E2E_BASE_URL`. |
| Port 3000/3001 bị chiếm | Tiến trình khác đang dùng | Đổi cổng (`-p`), cập nhật `CORS_ORIGIN`/`NEXT_PUBLIC_API_URL`/`FRONTEND_URL`. |
| `next/image` báo hostname chưa cấu hình | Ảnh từ host lạ | Thêm hostname vào `images.remotePatterns` trong `client/next.config.ts`. |
| `npm run sonar` lỗi | Docker chưa chạy/thiếu `SONAR_TOKEN` | Bật Docker, tạo `.env.sonar` từ `.env.sonar.example`. |
| SonarQube báo coverage ≈ 0% / Quality Gate fail `new_coverage` | Chưa chạy `npm run coverage` trước khi scan, hoặc lcov còn đường dẫn `src\app.ts` (chưa chuẩn hoá) | Chạy `npm run coverage` (tự chuẩn hoá lcov) rồi `npm run sonar`; xem cảnh báo `[lcov]`/`[sonar]` khi chạy. |
| CI báo `MISSING DEPENDENCY Cannot find dependency '@vitest/coverage-v8'` | `@vitest/coverage-v8` chưa khai báo trong `devDependencies` của package đó — máy local vẫn chạy được vì `node_modules` đã có sẵn, còn CI `npm ci` thì không | Khai báo trong `devDependencies` rồi `npm install` để sync `package-lock.json` (đã có ở cả `server/` và `client/`, bản `5.0.5` khớp `vitest`). |

---

## 15. Tài liệu tham khảo

| Tài liệu | Nội dung |
| --- | --- |
| [`docs/README.md`](docs/README.md) | Mục lục toàn bộ tài liệu trong `docs/` |
| [`docs/_SRS/SRS-RENTALMANAGEMENT-KCPM.md`](docs/_SRS/SRS-RENTALMANAGEMENT-KCPM.md) | Đặc tả yêu cầu hệ thống đầy đủ — kèm 12 sơ đồ Mermaid (danh mục ở §1.6) |
| [`docs/_Postman/README.md`](docs/_Postman/README.md) | Collection Format v3, biến môi trường, thứ tự chạy |
| [`docs/_DataTest/README.md`](docs/_DataTest/README.md) | Định dạng dữ liệu test JSON |
| [`docs/_Excel/README.md`](docs/_Excel/README.md) | Bộ test case Excel sinh từ JSON (sheet `INDEX` + sheet theo file) |
| [`docs/TESTING.md`](docs/TESTING.md) | Kiểm thử, coverage, SonarQube |
| [`server/docs/SEED-DATA.md`](server/docs/SEED-DATA.md) | Tài khoản seed và dữ liệu mẫu |
| [`server/README.md`](server/README.md) | Ghi chú riêng của backend (env, mail) |
| [`docs/Report/Week_1_Report.md`](docs/Report/Week_1_Report.md) | Báo cáo Sprint-01 tuần 1: bảng đóng góp thành viên, commit, thay đổi, số liệu kiểm thử |

---

## Giấy phép và phạm vi sử dụng

Dự án phục vụ mục đích học tập/đồ án (Rental Management — KCPM). Dữ liệu seed,
mật khẩu mẫu và tài khoản test **chỉ dùng cho môi trường phát triển**; không sử
dụng cho hệ thống thật khi chưa thay toàn bộ secret và dữ liệu mẫu.







