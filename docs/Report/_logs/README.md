# `docs/Report/_logs/` — log kiểm thử nằm trong repo (`BL-19`)

Từ Sprint-04 (`Sprint_4_Plan.md` §3 — `K0H2-28`), số liệu kiểm thử phải **nằm trong repo**, không chỉ
dán vào bình luận PR. Thư mục này là nơi chứa các file log đó.

## Quy ước đặt tên

```text
<phạm vi>_<slug>_<YYYY-MM-DD>.md
```

| Loại | Mẫu tên | Ai ghi | Task |
| --- | --- | --- | --- |
| Regression cả bộ (đầu sprint) | `Sprint-03_regression_2027-01-02.md` | Nguyễn Thị Thanh Trúc | `K0H2-28` |
| Regression cuối sprint | `Sprint-04_regression_2027-01-08.md` | Lê Nam Khánh | `K0H2-40` |
| **Theo luồng** (6 file) | `F1_xac-thuc-ho-so-kyc_<ngày>.md` (Xác thực–Hồ sơ–KYC) · `F2_dang-tin-kiem-duyet-tim-kiem_<ngày>.md` (Đăng tin–kiểm duyệt–tìm kiếm) · `F3_yeu-cau-thue-phong_<ngày>.md` (Yêu cầu thuê phòng) · `F4_hop-dong-va-cu-tru_<ngày>.md` (Hợp đồng & cư trú) · `F5_dien-nuoc-va-hoa-don_<ngày>.md` (Điện nước & hoá đơn) · `F6_bao-tri-bao-cao-khieu-nai_<ngày>.md` (Bảo trì–báo cáo–khiếu nại) | chủ luồng — xem [`../../_DataTest/MAIN_FLOWS.md`](../../_DataTest/MAIN_FLOWS.md) §1 | theo chủ luồng |
| L4 E2E smoke | `L4_codeceptjs-e2e-smoke_<ngày>.md` | Phan Quốc Hùng | `K0H2-39` |

- 6 file `F1_…` … `F6_…` trong thư mục này là **khung chờ điền** (tên chưa có ngày). Khi chạy thật lần đầu,
  chủ luồng **thêm `_<YYYY-MM-DD>.md`** vào cuối tên file rồi điền số liệu.
- **Chưa chạy thì để nguyên khung** — không điền số ước lượng, không đánh `Passed` khi chưa chạy (R4 của
  `Sprint_4_Plan.md` §9).
- **Mỗi luồng để lại 3 thứ** (không đổi cách viết test): (1) case → **file `.json`** bỏ vào **đúng thư mục
  actor** trong `docs/_DataTest/` (`admin/` · `appointment/` · `auth/` · `public/` · `user/` — **không**
  bỏ vào `flows/`, vì `flows/` chỉ là đặc tả chia task); (2) test tự động → **file `.ts`** trong
  `server/tests/**` hoặc `tests/e2e/api/**`; (3) **file log** trong thư mục này.

## Nội dung bắt buộc của một file log (mẫu BL-19)

1. **Bối cảnh**: người chạy · task · ngày · nhánh/commit đang test (`git log --oneline -1`) · DB đang dùng
   (DB test riêng hay DB dùng chung) · biến môi trường liên quan (`DATATEST_HARNESS=1`, `DATATEST_STRICT=1`).
2. **Lệnh đã chạy**: copy nguyên lệnh (tái lập được).
3. **Bảng số liệu**: **theo endpoint** của luồng — `Passed / Failed / Blocked / Not Run` (cột endpoint lấy
   đúng danh sách ở `docs/_DataTest/flows/F{n}_*.md` §2).
4. **Danh sách case lệch** (nếu có): `case_id` (nếu chạy từ bộ JSON), `actualResult`, nguyên nhân, mã `BL-*`
   hoặc `K0H2-*` đang chờ.
5. **Kết luận**: đạt/không đạt so với tiêu chí của task; việc tiếp theo.

> Nợ cũ đã biết (không tính hỏng mới): **6 test `it.fails` KYC** (`BL-17`), `FILE-ATT-012` `Failed` (P1),
> `FILE-ATT-001` `Blocked` (`BL-16`). Lỗi mạng tạm thời của pooler Supabase ⇒ chạy lại file đó và ghi rõ
> (tiền lệ 30/12/2026 — `Week_3_Report.md` §5.6.1).

## Liên quan

- Luồng ↔ route file ↔ chủ luồng ↔ cổng chặn: [`../../_DataTest/MAIN_FLOWS.md`](../../_DataTest/MAIN_FLOWS.md)
- Đặc tả từng luồng (endpoint + guard, chuỗi chạy, mã lỗi): [`../../_DataTest/flows/`](../../_DataTest/flows)
- Chỉ mục nhanh 6 luồng (91 bước chính · 174 endpoint): [`../../_DataTest/E2E_FLOWS.md`](../../_DataTest/E2E_FLOWS.md)
- Kế hoạch Sprint 04: [`../Sprint_4_Plan.md`](../Sprint_4_Plan.md) §3 (`K0H2-28`, `K0H2-39`, `K0H2-40`), §8.1
- Chuẩn báo cáo + luật hồi quy: [`../README.md`](../README.md)
