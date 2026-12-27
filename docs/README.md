# Tài liệu dự án RENTALMANAGEMENT-KCPM

Thư mục `docs/` tập trung **toàn bộ tài liệu và artefact kiểm thử** của dự án.

## Cấu trúc

```text
docs/
├── _DataTest/     # Dữ liệu test JSON dùng chung (chia theo actor)
├── _Excel/        # Bộ test case Excel (INDEX + sheet theo file JSON)
├── _Postman/      # Postman v3 YAML + bản JSON v2.1 để import trực tiếp
├── _SRS/          # Đặc tả yêu cầu hệ thống (SRS)
├── images/        # Hình ảnh tài liệu (sơ đồ dùng Mermaid inline)
├── Report/        # Báo cáo tiến độ theo tuần/sprint
├── TESTING.md     # Hướng dẫn kiểm thử, coverage, SonarQube
└── README.md      # File này
```

| Thư mục | Bắt đầu tại | Nội dung |
| --- | --- | --- |
| `_SRS` | [`_SRS/README.md`](_SRS/README.md) | SRS đầy đủ: 20 nhóm yêu cầu chức năng, NFR, mô hình dữ liệu, use case, ma trận truy vết — kèm **12 sơ đồ Mermaid** (actors, kiến trúc, luồng request, xác thực, vòng đời trạng thái, ERD, use case). |
| `_Postman` | [`_Postman/README.md`](_Postman/README.md) | 203 request / 26 folder nghiệp vụ; YAML v3 là source, kèm bản JSON v2.1 để import/render request trong Postman; environment `RENTALMANAGEMENT-LOCAL` (81 biến). |
| `_DataTest` | [`_DataTest/README.md`](_DataTest/README.md) | Định dạng case JSON, quy ước `case_id`, preconditions, cách test đọc dữ liệu. Hiện có 20 file / 263 case theo 5 actor `admin`, `appointment`, `auth`, `public`, `user`. |
| `_Excel` | [`_Excel/README.md`](_Excel/README.md) | `example-test-cases.xlsx`: sheet `INDEX` tổng hợp + mỗi file JSON trong `_DataTest` một sheet test case 15 cột (20 sheet, 263 case: 257 `Passed`, 6 `Failed`, 0 `Not Run`). |
| `images` | [`images/README.md`](images/README.md) | Quy ước đặt tên và nhúng ảnh vào tài liệu. Sơ đồ hiện được viết bằng **Mermaid inline** (trong SRS và `README.md` gốc) nên thư mục này chưa có file PNG nào. |
| — | [`TESTING.md`](TESTING.md) | Chạy unit/integration/E2E, coverage, SonarQube, audit cảnh báo `<img>` của client, xử lý lỗi thường gặp — kèm **mức độ kiểm thử L1–L5 (§4)**, **mức độ độc lập khi thiết kế test (§5)**, **môi trường kiểm thử local ↔ CI (§6)**. |
| `Report` | [`Report/README.md`](Report/README.md) | Báo cáo tiến độ theo tuần/sprint — hiện có [`Report/Week_1_Report.md`](Report/Week_1_Report.md) (Sprint-01 tuần 1) và [`Report/Week_2_Report.md`](Report/Week_2_Report.md) (Sprint-02: 5 hạng mục `K0H2-10`…`K0H2-15`, 263 case `_DataTest` đã chạy, 726 test server pass). Mỗi báo cáo phải có **mục Kiểm thử** theo *Chuẩn kiểm thử bắt buộc* trong `Report/README.md` (mục đích/tiêu chí, mức độ L1–L5, độc lập thiết kế, môi trường, quá trình test, **chạy lại test sprint trước**, kết quả; sprint đầu tiên chưa có phần regression). Kế hoạch Sprint-03 (**chỉ là plan**, cập nhật 27/12/2026: 11 task dải liền `K0H2-15`…`K0H2-25` — Jira cấp key tuần tự, trong đó `K0H2-25` là số kế tiếp; baseline `main` @ `6b272b1`, `K0H2-15` đã Done 26/12/2026): [`Report/Sprint_3_Plan.md`](Report/Sprint_3_Plan.md). |

## Đọc theo nhu cầu

| Bạn là | Thứ tự đọc |
| --- | --- |
| Người mới | [`../README.md`](../README.md) → [`_SRS/SRS-...md`](_SRS/SRS-RENTALMANAGEMENT-KCPM.md) mục 1–3 → `TESTING.md` |
| Developer backend | SRS mục 4 (FR của module) → `_Postman` folder tương ứng → test file trong `server/tests` |
| QA/Tester | `_SRS` mục 4 + 7 + 8 → `_DataTest/README.md` → `_Excel/example-test-cases.xlsx` |
| Người triển khai | `../README.md` mục cài đặt/biến môi trường → SRS mục 9–10 → `server/docs/SEED-DATA.md` |

## Quy ước chung

- Thư mục tài liệu do nhóm tự tạo đặt tiền tố `_` (`_SRS`, `_Postman`, ...) để
  phân biệt với code; file hướng dẫn của công cụ giữ nguyên tên gốc
  (`TESTING.md`).
- Tài liệu viết bằng **tiếng Việt**, thuật ngữ kỹ thuật giữ tiếng Anh; mã yêu cầu
  (`FR-...`, `NFR-...`), mã test case (`TC-...`, `case_id`) không đổi sau khi công bố.
- Mọi thay đổi chức năng cần cập nhật đồng bộ 4 nơi:
  1. `_SRS` — yêu cầu/ma trận truy vết;
  2. `_Postman` — request + biến môi trường (nếu API đổi);
  3. `_DataTest` — case dữ liệu tương ứng;
  4. `_Excel` — sheet test case tương ứng + trạng thái thực thi.
- Không đưa secret, token thật, dữ liệu cá nhân thật vào bất kỳ file nào trong `docs/`.
