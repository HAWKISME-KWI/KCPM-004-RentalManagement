# `Report` — Báo cáo tiến độ theo tuần / sprint

Thư mục này chứa báo cáo tiến độ của dự án, mỗi tuần (hoặc mỗi sprint) một file
đặt tên `Week_<n>_Report.md` / `Sprint_<n>_Report.md`.

| File | Nội dung |
| --- | --- |
| [`Week_1_Report.md`](Week_1_Report.md) | Sprint-01 tuần 1 (viết gọn, dễ đọc): bảng đóng góp 6 thành viên (đều 100%), 6 hạng mục `K0H2-2`…`K0H2-6` + `K0H2-8`, 9 commit từ commit đầu tiên `b45fd42` → `8355f67` (318 file, +40,165 / −13,182), 166 case (86 `Passed`), 186 test của 15 file thêm/sửa trong sprint (89 pass / 97 test cần DB chạy sau — config test đọc `server/.env`), **11 nhóm bug K0H2-5 + thiên hướng & gợi ý fix**, review/team approve, kiểm chứng CI/CD local, quyết định merge `Sprint-01` → `main` + tag `v1.0.0-sprint01`, Backlog `BL-1`…`BL-7` |

## Quy ước

- Số liệu trong báo cáo phải **kiểm chứng lại được** bằng các lệnh ghi ở mục
  *Tự kiểm tra lại* của từng báo cáo (`git log`, `git diff`, `npm run test:*`).
- Mốc so sánh của Sprint-01 là **commit đầu tiên trên `main`** (`b45fd42`), không
  phải đỉnh `main` hiện tại.
- Mỗi báo cáo mở đầu bằng **bảng đóng góp thành viên** (hạng mục, sản phẩm bàn giao,
  tỷ lệ hoàn thành %) và một đoạn *Đọc nhanh* để người ngoài nhóm đọc là hiểu.
- Báo cáo cuối sprint có thêm: đã kiểm thử những gì, bug phát hiện + thiên hướng &
  gợi ý fix, review/team approve cho merge, kiểm chứng CI/CD, quyết định merge +
  version build, danh sách task tồn đọng đưa về Backlog.
- Báo cáo chỉ tổng hợp — không thay thế tài liệu gốc (`_SRS`, `_Postman`,
  `_DataTest`, `_Excel`); khi số liệu thay đổi, cập nhật cả README tương ứng.

## Liên kết

- Mục lục tài liệu: [`../README.md`](../README.md)
- Dữ liệu test: [`../_DataTest/README.md`](../_DataTest/README.md)
- Test case Excel: [`../_Excel/README.md`](../_Excel/README.md)
