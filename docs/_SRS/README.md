# `_SRS` — Tài liệu đặc tả yêu cầu

Thư mục chứa đặc tả yêu cầu hệ thống (Software Requirements Specification) của
dự án RENTALMANAGEMENT-KCPM.

| File | Nội dung |
| --- | --- |
| [`SRS-RENTALMANAGEMENT-KCPM.md`](SRS-RENTALMANAGEMENT-KCPM.md) | Đặc tả đầy đủ: giới thiệu, actors, kiến trúc, 20 nhóm yêu cầu chức năng (FR), yêu cầu phi chức năng (NFR), mô hình dữ liệu, ma trận truy vết, use case, phụ lục cấu hình — kèm **12 sơ đồ Mermaid** (phiên bản tài liệu **1.2**, 02/01/2027). |

## Cách đọc

1. **Người mới vào dự án**: đọc `1. Giới thiệu` → `2. Mô tả tổng quan` →
   `3. Kiến trúc và công nghệ`, sau đó đọc nhóm FR liên quan tới module mình làm.
   Xem nhanh bằng sơ đồ: `2.1` (actors) → `3.1` (kiến trúc) → `3.2` (luồng request)
   → `6.1` (ERD).
2. **QA/Tester**: dùng `4. Yêu cầu chức năng` để sinh test case, đối chiếu
   `7. Ma trận truy vết` để biết API/Postman folder/test file tương ứng, và dùng
   `8. Use case` (kèm sơ đồ `8.1`) làm kịch bản kiểm thử luồng end-to-end. Với các
   thực thể có vòng đời trạng thái, dùng sơ đồ `4.1`–`4.6` để lấy cặp trạng thái
   hợp lệ / không hợp lệ (test âm).
3. **Người triển khai**: xem `2.4 Môi trường vận hành`, `9.2 Phụ thuộc ngoài`,
   `10.1 Biến môi trường`.

## Sơ đồ trong SRS

Toàn bộ sơ đồ là **Mermaid inline** (khối mã `mermaid`) nên hiển thị trực tiếp trên
GitHub/VS Code và sửa cùng lúc với text — không sinh thêm file ảnh. Danh mục đầy đủ
ở `§1.6 Danh mục sơ đồ` trong SRS.

| Nhóm | Sơ đồ | Vị trí |
| --- | --- | --- |
| Bối cảnh & phân quyền | 2.1 Actors và nhóm quyền chính | §2.3 |
| Kiến trúc | 3.1 Kiến trúc tổng thể · 3.2 Luồng xử lý request · 3.3 Đăng ký → OTP → đăng nhập → refresh | §3.1, §3.2, §3.4 |
| Vòng đời trạng thái | 4.1 `PostStatus` · 4.2 `RentalRequestStatus` · 4.3 `AppointmentStatus` · 4.4 `ContractStatus` · 4.5 `InvoiceStatus` · 4.6 `MaintenanceTaskStatus` | §4.4–§4.8, §4.16 |
| Dữ liệu | 6.1 ERD các thực thể cốt lõi | §6.1 |
| Hành vi | 8.1 Use case tổng quan theo actor | §8 |

## Liên kết nhanh

| Tài liệu | Vị trí |
| --- | --- |
| Hướng dẫn cài đặt & sử dụng | [`../../README.md`](../../README.md) |
| Kiểm thử, coverage, Sonar | [`../TESTING.md`](../TESTING.md) |
| Postman Collection v3 | [`../_Postman/README.md`](../_Postman/README.md) |
| Dữ liệu test | [`../_DataTest/README.md`](../_DataTest/README.md) |
| Test case Excel | [`../_Excel/README.md`](../_Excel/README.md) |
| Seed data | [`../../server/docs/SEED-DATA.md`](../../server/docs/SEED-DATA.md) |

## Quy ước cập nhật

- Khi thêm/sửa chức năng: cập nhật đúng nhóm FR (thêm dòng mới, **không đánh số
  lại** các yêu cầu cũ), cập nhật `7. Ma trận truy vết` và `10.4 Lịch sử phiên bản`.
- Mã yêu cầu giữ ổn định để test case Excel/Postman có thể tham chiếu.
- Sơ đồ nghiệp vụ/kiến trúc viết bằng **Mermaid** ngay trong SRS (khối mã `mermaid`,
  danh mục ở `§1.6`), không tách thành file ảnh để luôn khớp với text. Ảnh chụp màn
  hình (nếu bổ sung) đặt trong [`../images`](../images/README.md) và nhúng bằng đường
  dẫn tương đối.
- Tài liệu viết bằng tiếng Việt; thuật ngữ kỹ thuật giữ nguyên tiếng Anh.
