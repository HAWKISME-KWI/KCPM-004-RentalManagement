# Rental Management Frontend

Web client for the Rental Management project. The app is built with Next.js (App
Router), React, TypeScript, Tailwind CSS v4, lucide-react, Socket.IO client and
Vitest.

## Requirements

- Node.js 20+ (CI and Docker images use Node 22)
- npm
- A running backend API (`server/`) — xem `server/README.md`

## Environment variables

Copy `.env.example` to `client/.env.local` for development. Do not commit `.env.local`.

```env
# URL gốc của API server (Express). Đổi khi chạy server ở host/port khác.
NEXT_PUBLIC_API_URL=http://localhost:3000
```

`lib/api.ts` ghép `NEXT_PUBLIC_API_URL` với tiền tố `/api/v1` để gọi API. Ảnh tin
đăng/KYC được lưu trên Cloudinary nên `next.config.ts` khai báo
`images.remotePatterns` cho `res.cloudinary.com` (thiếu cấu hình này thì
`next/image` ném lỗi runtime "hostname is not configured under images").

## Install and run

Backend mặc định chiếm port `3000`, nên client dev chạy ở port `3001`
(`CORS_ORIGIN` của server đã cho phép `http://localhost:3000,http://localhost:3001`).

```powershell
cd client
npm install
npm run dev -- -p 3001
```

Mở http://localhost:3001.

## Scripts

| Lệnh | Ý nghĩa |
| --- | --- |
| `npm run dev` | Chạy dev server (Next.js, mặc định port 3000 — thêm `-- -p 3001` khi backend đang dùng 3000) |
| `npm run build` | Build production (`.next/`) |
| `npm run start` | Chạy bản production đã build |
| `npm run lint` | ESLint (Next.js core-web-vitals + TypeScript) |
| `npm test` | Chạy unit test Vitest một lần (`tests/**/*.test.ts`) |
| `npm run test:watch` | Vitest ở chế độ watch |
| `npm run test:coverage` | Vitest + coverage (v8, báo cáo `text-summary` + `lcov` trong `coverage/`) |

Từ thư mục gốc repo còn có:

```powershell
npm run test:client        # = npm --prefix client test
npm run coverage:client    # = npm --prefix client run test:coverage
npm run audit:client-img   # audit thẻ <img> so với scripts/client-img-baseline.json
```

## Cấu trúc thư mục

```text
client/
├── app/                 # App Router: (auth), (tenant), admin, landlord, staff,
│                        #            tenant, support, users, 403, reset-password
├── components/          # UI theo domain: ui, auth, admin, landlord, tenant,
│                        #   staff, chat, contracts, disputes, kyc, maintenance,
│                        #   notifications, address
├── context/             # chat-context.tsx, landlord-access-context.tsx
├── hooks/               # use-current-user-role.ts, use-notifications.ts
├── lib/                 # api.ts (fetch + resolveMediaUrl), auth.ts, socket.ts,
│                        #   contract-pdf.ts, chat-*, labels.ts, utils.ts, ...
├── types/               # api.ts, models.ts
├── tests/unit/          # unit test Vitest (vd. utils.test.ts)
├── public/              # ảnh tĩnh, favicon
├── next.config.ts       # remotePatterns cho Cloudinary, turbopack CSS
├── eslint.config.mjs    # eslint-config-next (core-web-vitals + typescript)
└── vitest.config.ts     # alias "@" -> client/, môi trường node
```

Quy ước: mọi lời gọi API đi qua `apiClient` trong `lib/api.ts`; URL ảnh trả về từ
API được chuẩn hoá bằng `resolveMediaUrl()` trước khi gán vào `<img>`/`<Image>`.

## Testing

```powershell
cd client
npm test
```

- Runner: Vitest (`environment: 'node'`), alias `@` trỏ về thư mục `client/`.
- File test: `tests/**/*.test.ts`.
- Coverage chỉ tính `lib/**/*.ts` (bỏ qua file test và `.d.ts`).

## Trạng thái lint (đã biết)

`npm run lint` hiện **0 error / 17 warning**, toàn bộ là cảnh báo
`@next/next/no-img-element` (dùng thẻ `<img>` thay vì `next/image`):

| Số thẻ `<img>` | File |
| --- | --- |
| 7 | `app/(tenant)/page.tsx` |
| 3 | `app/admin/landlords/kyc/[id]/page.tsx` |
| 2 | `app/(tenant)/rooms/map/page.tsx` |
| 1 | `app/(tenant)/rooms/[id]/apply/page.tsx` |
| 1 | `app/(tenant)/rooms/[id]/book-viewing/page.tsx` |
| 1 | `app/(tenant)/tenant/appointments/page.tsx` |
| 1 | `app/(tenant)/tenant/favorites/page.tsx` |
| 1 | `app/(tenant)/tenant/rental-requests/page.tsx` |

Các file trên chưa được chuyển sang `next/image` (một số chỗ cần fallback
`onError` về `/images/default-room.svg`, một số dùng URL Unsplash trong dữ liệu
mẫu nên phải thêm `remotePatterns`). Để không phát sinh thêm warning mà không
sửa code sản phẩm, repo có script audit + baseline:

```powershell
# Từ thư mục gốc repo
npm run audit:client-img                                  # in bảng đếm + so với baseline
node scripts/audit-client-img.mjs --strict                # exit 1 nếu vượt baseline
node scripts/audit-client-img.mjs --write-baseline        # cập nhật baseline sau khi giảm warning
```

- Baseline: `scripts/client-img-baseline.json` (17 thẻ `<img>` / 8 file).
- Script bỏ qua `node_modules`, `.next`, `coverage`, `out`, `build`, `.git` và bỏ
  qua `<img>` đã có `eslint-disable ... no-img-element`.
- Test cho script: `scripts/audit-client-img.test.mjs` (chạy trong `npm run test:scripts`).
- Báo cáo coverage (`client/coverage/**`) đã được thêm vào `globalIgnores` của
  `eslint.config.mjs` để không bị lint.

## Docker

`client/Dockerfile` build theo 2 stage (build → runtime `node:22-bookworm-slim`),
`EXPOSE 3000`, chạy `npm start`. Image được publish lên GHCR bởi
`.github/workflows/frontend-ci.yml` khi push lên `main`/`master` hoặc tag `v*`.
