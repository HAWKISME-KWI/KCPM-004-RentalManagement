# `_Postman` — Postman Collection Format v3 + bản JSON import

Bộ tài nguyên Postman của dự án:

- **YAML v3 là nguồn (source of truth)**: `collections/RENTALMANAGEMENT-KCPM API/`
  (203 request / 26 folder), environment và globals ở các thư mục cùng cấp.
- **JSON v2.1 là bản sinh tự động** để mở/import trực tiếp trong Postman:
  `RENTALMANAGEMENT-KCPM.postman_collection.json` và
  `RENTALMANAGEMENT-LOCAL.postman_environment.json`.

## Vì sao có 2 định dạng?

Postman Collection Format v3 là định dạng **nhiều file YAML** dành cho local
workspace/Agent Mode. Khi mở lẻ một file `.request.yaml` (double-click, VS Code,
hoặc File → Open), Postman chỉ hiển thị **raw YAML** vì file đó không chứa đủ
metadata của collection. Bản JSON v2.1 gộp toàn bộ collection vào một file, nên
import vào Postman hoặc Postman VS Code extension sẽ hiện đúng request builder,
body, auth, script và biến môi trường.

> Nếu đang gặp lỗi "mở `.yaml` chỉ thấy raw code": dùng file
> `RENTALMANAGEMENT-KCPM.postman_collection.json` bên dưới, không mở từng file
> request YAML.

## Cấu trúc

```text
docs/_Postman
├── collections/RENTALMANAGEMENT-KCPM API/   # 203 request, 26 folder nghiệp vụ
│   ├── .resources/definition.yaml            # metadata collection
│   └── <folder>/*.request.yaml               # request + script
├── environments/RENTALMANAGEMENT-LOCAL.environment.yaml
├── RENTALMANAGEMENT-KCPM.postman_collection.json   # sinh bởi npm run postman:export
├── RENTALMANAGEMENT-LOCAL.postman_environment.json # sinh bởi npm run postman:export
├── globals/workspace.globals.yaml
├── documents/  flows/  mocks/  specs/        # thư mục do Postman tạo (không dùng)
└── README.md
```

## Import vào Postman (khuyến nghị)

1. Mở Postman → **Import**.
2. Chọn file `docs/_Postman/RENTALMANAGEMENT-KCPM.postman_collection.json`.
3. Import tiếp `docs/_Postman/RENTALMANAGEMENT-LOCAL.postman_environment.json`.
4. Chọn environment **RENTALMANAGEMENT-LOCAL** ở góc trên phải.
5. Chạy server local (`cd server && npm run dev`), sau đó chạy folder `00. System`
   để kiểm tra kết nối.

Nếu dùng Postman Agent Mode/local workspace với Collection Format v3, mở repo
bằng workspace đã trỏ tới `.postman/resources.yaml` (file này trỏ tới
`../docs/_Postman/...`). Không mở lẻ file `.request.yaml`.

## Sinh lại bản JSON

```bash
# từ thư mục gốc repo (js-yaml nằm trong devDependencies)
npm install
npm run postman:export
```

Ghi ra file khác khi cần lưu trữ:

```bash
npm run postman:export -- --out-collection docs/_Postman/archive/API-v1.json --out-environment docs/_Postman/archive/ENV-v1.json
```

Script `scripts/export-postman-json.mjs`:

- đọc toàn bộ folder/request YAML, giữ thứ tự `order`, mô tả, header, query,
  body (`json`, `formdata`, `urlencoded`, `raw`), auth (`bearer`, `noauth`),
  script `beforeRequest`/`afterResponse` và script cấp collection;
- mã hoá query value đúng chuẩn nhưng **giữ nguyên biến** `{{...}}`;
- ghi đè file JSON đã sinh. **Không sửa trực tiếp file JSON**; sửa YAML rồi chạy
  lại lệnh trên.
- kiểm tra tự động: `npm run test:scripts`.

## Biến môi trường quan trọng

| Biến | Ý nghĩa | Ghi chú |
| --- | --- | --- |
| `baseUrl` | Gốc API | Mặc định `http://localhost:3000` |
| `adminEmail` | Tài khoản seed ADMIN | `admin.test@rental.local` |
| `landlordEmail` | Tài khoản seed LANDLORD | `landlord.test@rental.local` |
| `tenantEmail` | Tài khoản seed TENANT | `tenant.test@rental.local` |
| `defaultPassword` | Mật khẩu dùng chung của tài khoản seed | `TestPassword123!` |
| `tenant02Email`, `tenant03Email` | Tài khoản TENANT phụ | `tenant02/03.test@rental.local` |
| `staffEmail` | Tài khoản STAFF | `staff01.test@rental.local` |
| `guestEmail` | Email khách gửi ticket công khai | Dùng cho folder 21 (không cần đăng nhập) |
| `adminToken`, `landlordToken`, `tenantToken`, `staffToken` | Token do request login tự set | Không commit token |
| `*Id` (ví dụ `roomId`, `contractId`, `invoiceId`...) | ID bản ghi tạo ở bước trước | Do request tự `pm.environment.set` |

Toàn bộ danh sách biến: mở file environment YAML/JSON (81 biến tại thời điểm cập nhật).

## Thứ tự chạy gợi ý

| Bước | Folder | Mục đích |
| --- | --- | --- |
| 1 | `00. System` | Health check, xác nhận server sống. |
| 2 | `01. Auth` | Login các role → tự động set token/biến dùng chung. |
| 3 | `02. Users & KYC` → `08. Occupancy, meter readings & Invoices` | Luồng chủ trọ – khách thuê cơ bản. |
| 4 | `09` → `15` | Bảo trì, staff, khai báo tạm trú, matching, lời mời ở ghép. |
| 5 | `16` → `24` | Chat, thông báo, đánh giá, yêu thích, báo cáo, hỗ trợ, admin, thống kê, tệp riêng tư. |
| 6 | `25. Cleanup (destructive)` | **Chỉ chạy trên DB dev/test** — xoá dữ liệu vừa tạo. |

## Quy ước khi sửa collection

- Sửa request trong file `.request.yaml` (và `definition.yaml` của folder/collection),
  sau đó chạy `npm run postman:export` để cập nhật bản JSON.
- Không hardcode email/UUID trong request: dùng biến environment hoặc giá trị do
  request trước trả về (`pm.environment.set`).
- Thêm biến mới → khai báo trong environment YAML (giữ thứ tự alphabet) và ghi
  vào bảng trên.
- Mô tả request/folder bằng tiếng Việt, nêu rõ quyền cần có và trạng thái mong đợi.
- Không lưu token thật, mật khẩu thật hay dữ liệu cá nhân vào file `.yaml`/`.json`.
- Sau khi sửa: chạy `npm run test:scripts` và kiểm tra JSON parse được; có thể
  đối chiếu bằng cách chạy `00. System` + `01. Auth` trên Postman.
