# `_SRS` — Tài liệu đặc tả yêu cầu

Thư mục chứa đặc tả yêu cầu hệ thống (Software Requirements Specification) của
dự án RENTALMANAGEMENT-KCPM.

| File | Nội dung |
| --- | --- |
| [`SRS-RENTALMANAGEMENT-KCPM.md`](SRS-RENTALMANAGEMENT-KCPM.md) | Đặc tả đầy đủ: giới thiệu, actors, kiến trúc, 20 nhóm yêu cầu chức năng (FR), yêu cầu phi chức năng (NFR), mô hình dữ liệu, ma trận truy vết, use case, phụ lục cấu hình. |

## Cách đọc

1. **Người mới vào dự án**: đọc `1. Giới thiệu` → `2. Mô tả tổng quan` →
   `3. Kiến trúc và công nghệ`, sau đó đọc nhóm FR liên quan tới module mình làm.
2. **QA/Tester**: dùng `4. Yêu cầu chức năng` để sinh test case, đối chiếu
   `7. Ma trận truy vết` để biết API/Postman folder/test file tương ứng, và dùng
   `8. Use case` làm kịch bản kiểm thử luồng end-to-end.
3. **Người triển khai**: xem `2.4 Môi trường vận hành`, `9.2 Phụ thuộc ngoài`,
   `10.1 Biến môi trường`.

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
- Sơ đồ/hình ảnh đặt trong [`../images`](../images/README.md) và nhúng bằng
  đường dẫn tương đối.
- Tài liệu viết bằng tiếng Việt; thuật ngữ kỹ thuật giữ nguyên tiếng Anh.
