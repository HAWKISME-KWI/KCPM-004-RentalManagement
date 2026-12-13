# `images` — Hình ảnh & sơ đồ tài liệu

Thư mục chứa **hình ảnh dùng trong tài liệu** (không phải ảnh runtime của ứng
dụng — ảnh tin đăng/KYC do người dùng tải lên được lưu trên Cloudinary).

## Nội dung dự kiến

| Loại | Ví dụ tên file |
| --- | --- |
| Sơ đồ kiến trúc | `srs-architecture.png` |
| Sơ đồ use case | `srs-use-case-auth.png` |
| Sơ đồ trạng thái hợp đồng | `srs-contract-state.png` |
| Ảnh chụp màn hình tính năng | `ui-landlord-dashboard.png` |
| Ảnh minh hoạ Postman | `postman-import-collection.png` |

## Quy ước

- Tên file: `<nhóm>-<mô-tả>-<số>.<ext>` — chữ thường, nối bằng `-`.
- Ưu tiên PNG (sơ đồ) hoặc JPG chất lượng cao (ảnh chụp); kích thước ≤ 1 MB/ảnh.
- Tham chiếu trong Markdown bằng đường dẫn tương đối, ví dụ từ `docs/_SRS/`:

  ```markdown
  ![Kiến trúc hệ thống](../images/srs-architecture.png)
  ```

- Không đặt ảnh nhạy cảm (CCCD thật, token, dữ liệu khách hàng thật) vào đây.
- Hình minh hoạ trong tài liệu phải khớp phiên bản UI hiện tại; khi UI thay đổi
  lớn, cập nhật hoặc xoá ảnh cũ để tránh sai lệch.
