# `E2E_FLOWS.md` — chỉ mục 6 luồng kiểm thử của 6 người

> **Lớp 2 (chỉ mục nhanh).** Lớp 1 — căn cứ chia luồng, bản đồ route file, cổng chặn, cách dựng
> dữ liệu nền — nằm ở [`MAIN_FLOWS.md`](./MAIN_FLOWS.md). Đặc tả chi tiết từng luồng nằm ở
> [`flows/`](./flows). File này chỉ để tra nhanh: **ai · chạy luồng nào · bao nhiêu bước · log ở đâu**.

## 1. Bảng tra nhanh

| Luồng | Tên luồng (đúng như nhóm chốt) | Chủ luồng | File đặc tả | Bước chính (§3) | Endpoint | File log |
| --- | --- | --- | --- | ---: | ---: | --- |
| **F1** | **Xác thực–Hồ sơ–KYC** | Lê Nam Khánh | [`flows/F1_xac-thuc-ho-so-kyc.md`](./flows/F1_xac-thuc-ho-so-kyc.md) | 16 | 36 | `docs/Report/_logs/F1_xac-thuc-ho-so-kyc_<YYYY-MM-DD>.md` |
| **F2** | **Đăng tin–kiểm duyệt–tìm kiếm** | Lê Văn Tùng | [`flows/F2_dang-tin-kiem-duyet-tim-kiem.md`](./flows/F2_dang-tin-kiem-duyet-tim-kiem.md) | 15 | 36 | `docs/Report/_logs/F2_dang-tin-kiem-duyet-tim-kiem_<YYYY-MM-DD>.md` |
| **F3** | **Yêu cầu thuê phòng** | Nguyễn Thị Thanh Trúc | [`flows/F3_yeu-cau-thue-phong.md`](./flows/F3_yeu-cau-thue-phong.md) | 14 | 24 | `docs/Report/_logs/F3_yeu-cau-thue-phong_<YYYY-MM-DD>.md` |
| **F4** | **Hợp đồng & cư trú** | Lê Đăng Khoa | [`flows/F4_hop-dong-va-cu-tru.md`](./flows/F4_hop-dong-va-cu-tru.md) | 16 | 20 | `docs/Report/_logs/F4_hop-dong-va-cu-tru_<YYYY-MM-DD>.md` |
| **F5** | **Điện nước & hoá đơn** | Phan Quốc Hùng | [`flows/F5_dien-nuoc-va-hoa-don.md`](./flows/F5_dien-nuoc-va-hoa-don.md) | 13 | 8 | `docs/Report/_logs/F5_dien-nuoc-va-hoa-don_<YYYY-MM-DD>.md` |
| **F6** | **Bảo trì–báo cáo–khiếu nại** | Nguyễn Quang Huy | [`flows/F6_bao-tri-bao-cao-khieu-nai.md`](./flows/F6_bao-tri-bao-cao-khieu-nai.md) | 17 | 50 | `docs/Report/_logs/F6_bao-tri-bao-cao-khieu-nai_<YYYY-MM-DD>.md` |
| | **6 luồng** | **6 người** | **6 file** | **91** | **174** | **6 khung log** |

Số **bước chính** = số dòng trong bảng “Chuỗi chạy chính” (§3) của từng file luồng; số **endpoint**
= số thật đếm từ `server/src/routes/*.route.ts` (kiểm lại bằng `MAIN_FLOWS.md` §7).

## 2. Cách dùng

1. Đọc [`MAIN_FLOWS.md`](./MAIN_FLOWS.md) §1 (luồng của mình) → §4 (cổng KYC/quyền) → §5 (dựng DB test,
   dựng KYC bằng API thật).
2. Mở file luồng của mình: §2 là danh sách **endpoint + guard** phải chạy hết, §3 là chuỗi chạy,
   §5 là mã lỗi phải kiểm.
3. Chạy thật bằng HTTP (`curl.exe`/Postman) hoặc suite tự động — **chỉ đánh `Passed` khi đã chạy thật** (R4).
4. Ghi kết quả vào khung log của mình: `docs/Report/_logs/F{n}_<slug>.md` → copy thành
   `F{n}_<slug>_<YYYY-MM-DD>.md` rồi điền (quy ước: [`../Report/_logs/README.md`](../Report/_logs/README.md)).

## 3. Nguyên tắc độc lập (nhắc lại ngắn)

- Mỗi người **tự dựng dữ liệu nền** bằng API thật (KYC `APPROVED`, tin `APPROVED`, hợp đồng `ACTIVE`, …) —
  không chờ luồng khác, không dùng chung dữ liệu với người khác.
- Cùng một DB test: chạy **so le** theo thứ tự **F1 → F2 → F3 → F4 → F5 → F6**.
- Bảng “case JSON ↔ luồng” **không** tồn tại (bộ JSON không phải căn cứ chia luồng) — chỉ có bảng
  *tra file JSON theo module* ở [`MAIN_FLOWS.md`](./MAIN_FLOWS.md) §8 khi cần chạy lại nhanh; case mới
  vẫn bỏ vào **đúng thư mục actor** (`admin/` · `appointment/` · `auth/` · `public/` · `user/`), test
  vẫn là file `.ts`/`.js` trong thư mục test của project.

## Liên kết

- Chia luồng & cổng chặn: [`MAIN_FLOWS.md`](./MAIN_FLOWS.md)
- 6 file luồng: [`flows/`](./flows)
- Khung log từng luồng: [`../Report/_logs/README.md`](../Report/_logs/README.md)
- Kế hoạch Sprint 04: [`../Report/Sprint_4_Plan.md`](../Report/Sprint_4_Plan.md) §8.1
