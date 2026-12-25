# `Report` — Báo cáo tiến độ theo tuần / sprint

Thư mục này chứa báo cáo tiến độ của dự án, mỗi tuần (hoặc mỗi sprint) một file
đặt tên `Week_<n>_Report.md` / `Sprint_<n>_Report.md`.

| File | Nội dung |
| --- | --- |
| [`Week_1_Report.md`](Week_1_Report.md) | Sprint-01 tuần 1 (viết gọn, dễ đọc): bảng đóng góp 6 thành viên (đều 100%), 6 hạng mục `K0H2-2`…`K0H2-6` + `K0H2-8`, 9 commit từ commit đầu tiên `b45fd42` → `8355f67` (318 file, +40,165 / −13,182), 166 case (86 `Passed`), 186 test của 15 file thêm/sửa trong sprint (89 pass / 97 test cần DB chạy sau — config test đọc `server/.env`), **11 nhóm bug K0H2-5 + thiên hướng & gợi ý fix**, review/team approve, kiểm chứng CI/CD local, quyết định merge `Sprint-01` → `main` + tag `v1.0.0-sprint01`, Backlog `BL-1`…`BL-7` |
| [`Week_2_Report.md`](Week_2_Report.md) | Sprint-02 tuần 2: bảng đóng góp 5 thành viên (đều 100%), 6 hạng mục `K0H2-10`…`K0H2-15` (K0H2-14 gộp vào K0H2-15), 4 PR squash `#19`–`#22` (`8cd3e5b` → `cb74d41`, 23 file, +5.233 / −97) + **1 commit squash `K0H2-15`** (32 file, +2.549 / −423) — cả 5 nhánh đã merge vào `Sprint-02` rồi vào `main`, **263/263 case `_DataTest` đã có trạng thái (257 `Passed`, 6 `Failed`, 0 `Not Run`)**, test server 70 file / 770 test (726 pass, 6 expected fail, 38 skip; 63 test cần DB chạy thật), **11 bug SEARCH đã fix + 6 case `Failed` còn lại (422 vs 400) + R3–R5 phát hiện mới**, CI semver + audit `<img>`, Backlog `BL-8`…`BL-14` |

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
