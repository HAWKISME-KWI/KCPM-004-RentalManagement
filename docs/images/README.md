# `images` — Hình ảnh & sơ đồ tài liệu

Thư mục chứa **hình ảnh dùng trong tài liệu** (không phải ảnh runtime của ứng
dụng — ảnh tin đăng/KYC do người dùng tải lên được lưu trên Cloudinary).

> **Trạng thái hiện tại (SRS v1.1, 26/12/2026):** toàn bộ sơ đồ kiến trúc, actors,
> luồng xử lý, vòng đời trạng thái, ERD và use case đã được viết bằng **Mermaid
> inline** ngay trong [`../_SRS/SRS-RENTALMANAGEMENT-KCPM.md`](../_SRS/SRS-RENTALMANAGEMENT-KCPM.md)
> (danh mục ở §1.6) và trong [`../../README.md`](../../README.md) (sơ đồ 2.1, 2.2, 3.1).
> Vì vậy thư mục này **chưa có file PNG nào** — chỉ dùng cho ảnh chụp màn hình/ảnh
> minh hoạ bổ sung sau này.

## Nội dung dự kiến

| Loại | Ví dụ tên file |
| --- | --- |
| Ảnh chụp màn hình tính năng | `ui-landlord-dashboard.png` |
| Ảnh minh hoạ Postman | `postman-import-collection.png` |
| Sơ đồ xuất ra ảnh (chỉ khi cần nộp bản in) | `srs-architecture.png` |

## Quy ước

- Tên file: `<nhóm>-<mô-tả>-<số>.<ext>` — chữ thường, nối bằng `-`.
- Ưu tiên Mermaid inline cho sơ đồ; chỉ dùng PNG/JPG cho ảnh chụp màn hình hoặc khi
  bắt buộc xuất ảnh; kích thước ≤ 1 MB/ảnh.
- Tham chiếu trong Markdown bằng đường dẫn tương đối, ví dụ từ `docs/_SRS/`:

  ```markdown
  ![Kiến trúc hệ thống](../images/srs-architecture.png)
  ```

- Không đặt ảnh nhạy cảm (CCCD thật, token, dữ liệu khách hàng thật) vào đây.
- Hình minh hoạ trong tài liệu phải khớp phiên bản UI hiện tại; khi UI thay đổi
  lớn, cập nhật hoặc xoá ảnh cũ để tránh sai lệch.
