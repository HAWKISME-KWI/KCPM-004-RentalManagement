# `Report` — Báo cáo tiến độ theo tuần / sprint

Thư mục này chứa báo cáo tiến độ của dự án, mỗi tuần (hoặc mỗi sprint) một file
đặt tên `Week_<n>_Report.md` / `Sprint_<n>_Report.md`; kế hoạch của sprint kế tiếp
nằm ở `Sprint_<n>_Plan.md`.

| File | Tuần / Sprint | Phiên bản tài liệu | Nội dung |
| --- | --- | --- | --- |
| [`Week_1_Report.md`](Week_1_Report.md) | Tuần 1 — Sprint-01 (12/12 → 19/12/2026) | **v1.0** | Bảng đóng góp 6 thành viên (đều 100%), 6 hạng mục `K0H2-2`…`K0H2-6` + `K0H2-8`, 9 commit từ commit đầu tiên `b45fd42` → `8355f67` (318 file, +40,165 / −13,182), 166 case (86 `Passed`), 186 test của 15 file thêm/sửa trong sprint (89 pass / 97 test cần DB chạy sau — config test đọc `server/.env`), **11 nhóm bug K0H2-5 + thiên hướng & gợi ý fix**, review/team approve, kiểm chứng CI/CD local, quyết định merge `Sprint-01` → `main` + tag `v1.0.0-sprint01`, Backlog `BL-1`…`BL-7`, **mục Kiểm thử (§5.1–§5.6: mục đích/tiêu chí, mức độ L1–L5, độc lập thiết kế test, môi trường, quá trình test, kết quả — sprint đầu tiên chưa có phần regression)**, **chi tiết công việc từng người (§11)** và **kế hoạch Sprint 02 (§12)** |
| [`Week_2_Report.md`](Week_2_Report.md) | Tuần 2 — Sprint-02 (19/12 → 25/12/2026) | **v1.1** | Bảng đóng góp **6 thành viên** (5 người 100%, **Nguyễn Quang Huy 0% — không có commit/task**), 6 hạng mục `K0H2-10`…`K0H2-15` (K0H2-14 gộp vào K0H2-15), 4 PR squash `#19`–`#22` (`8cd3e5b` → `cb74d41`, 23 file, +5.233 / −97) + **1 commit squash `K0H2-15`** (32 file, +2.549 / −423) — cả 5 nhánh đã merge vào `Sprint-02` rồi vào `main`, **263/263 case `_DataTest` đã có trạng thái (257 `Passed`, 6 `Failed`, 0 `Not Run`)**, test server 70 file / 770 test (726 pass, 6 expected fail, 38 skip; 63 test cần DB chạy thật), **mục Kiểm thử 7 phần (§5.1–§5.7: mục đích/tiêu chí, mức độ L1–L5, độc lập thiết kế test, môi trường kiểm thử, quá trình test, **chạy lại test Sprint 01**, kết quả tổng hợp)**, **11 bug SEARCH đã fix + 6 case `Failed` còn lại (422 vs 400) + R3–R5 phát hiện mới**, CI semver + audit `<img>`, Backlog `BL-8`…`BL-14`, **bảng đóng góp theo tuần (§1.2)**, **chi tiết từng người (§10)** và **kế hoạch Sprint 03 (§11, có task regression `K0H2-24`)** |
| [`Week_3_Report.md`](Week_3_Report.md) | Tuần 3 — Sprint-03 (26/12/2026 → 01/01/2027) | **v1.2** | Bảng đóng góp **6/6 thành viên 100%** (TB tích luỹ 3 tuần **94,4%**), **11 hạng mục** `K0H2-15`…`K0H2-26` + `K0H2-14` (ngoài kế hoạch), **9 PR đã merge** vào `Sprint-03` (#28, #29, #32, #33, #35, #38, #40, #41, **#44** `K0H2-24` của Trúc → `8cbaa29`) + 5 PR đóng không merge (#34, #36, #37, #39, #43) + 2 PR vào nhánh `K0H2-23` (#30, #31) + 1 PR vào nhánh cá nhân (#42), 9 commit `fadb455..8cbaa29` (60 file, +5.478 / −442), **test server 80 file / 913 test — 907 pass, 6 `expected fail`, 0 failed, 0 skipped** (harness 38/38, client 14/14, script 32/32, typecheck/lint 0 lỗi), **`_DataTest` 23 file / 302 case — 300 `Passed`, 1 `Failed` (`FILE-ATT-012`, P1), 1 `Blocked` (`FILE-ATT-001`), 0 `Not Run`**, Excel **24 sheet** khớp JSON 0 lệch, **mục Kiểm thử 7 phần (§5.1–§5.7)** với **2 lần regression**: §5.6.1 Trúc (`K0H2-25`, 30/12/2026 trên `63a942b`) + §5.6.2 chốt 6 case HTTP 422 trên DB dev (01/01/2027) + §5.6.3 Khánh chạy lại sau khi gộp các PR code, **bug mới `FILE-ATT-012` (P1)**, Backlog `BL-15`…`BL-20`, rủi ro `R1`–`R5`, review/merge PR + SonarQube, CI (`backend-ci.yml`, `db:appt:fixtures`), **chi tiết 6 người (§10)** và **kế hoạch Sprint 04 (§11)** |
| [`Sprint_3_Plan.md`](Sprint_3_Plan.md) | Tuần 3 — Sprint-03 (26/12/2026 → 01/01/2027) | **kế hoạch** (cập nhật 27/12/2026) | **Chỉ là PLAN** — phần code duy nhất đã xong là `K0H2-15` ngày 26/12/2026 (15A, PR `#23`): **11 task** `K0H2-15`, `K0H2-16`, `K0H2-17`, `K0H2-18`…`K0H2-24`, `K0H2-30` (nguồn Backlog `BL-8`…`BL-14` + luật hồi quy; **2 task bổ sung 27/12/2026**: `K0H2-17` = tag `v1.1.0-sprint02` + tách nhánh `Sprint-03`, phần còn lại của `K0H2-15` · `K0H2-30` = chốt `Week_3_Report.md` v1.2 + merge/tag `v1.2.0-sprint03`), mục tiêu M1–M5 đo được, baseline `main` @ `6b272b1` (tag `v1.1.0-sprint02` và nhánh `Sprint-03` **chưa có**), đường găng + lịch theo ngày 26/12 → 01/01, **kế hoạch kiểm thử 7 phần** (L1–L5, độc lập thiết kế, môi trường, regression Sprint-02), truy vết FR/NFR (SRS §1.7), phân bổ theo người (37 h), rủi ro, DoD và lệnh tự kiểm chứng |
| [`Sprint_4_Plan.md`](Sprint_4_Plan.md) | Tuần 4 — Sprint-04 (02/01/2027 → 08/01/2027) | **kế hoạch** (chốt 01/01/2027) | **Chỉ là PLAN** — chưa có dòng code nào của Sprint 04: **14 task** liền số `K0H2-27`…`K0H2-40` (nhận tiếp ngay sau `K0H2-26`), **6 người · 35 h**, **mỗi người ≥ 1 task TEST + ≥ 1 task FIX** (kể cả leader): `K0H2-27` merge `Sprint-03` → `main` + tag `v1.2.0-sprint03` + tách `Sprint-04` (P0) · `K0H2-28` regression Sprint-03 + **commit log vào `docs/Report/_logs/`** (P0) · `K0H2-29` fix P1 `FILE-ATT-012` (`app.ts` skip access log không phân biệt hoa/thường) · `K0H2-31` 6 `it.fails` KYC · `K0H2-33` hậu kiểm 422 · `K0H2-35` mở khoá `FILE-ATT-001` (`Blocked`) · `K0H2-37` `excel:generate --strict` · `K0H2-38`/`K0H2-39` L4 CodeceptJS E2E trên DB sạch · `K0H2-40` chốt `Week_4_Report.md` v1.3 + tag `v1.3.0-sprint04`; baseline `main` @ `fadb455` (tag `v1.2.0-sprint03` và nhánh `Sprint-04` **chưa có**), mục tiêu M1–M6, đường găng + lịch theo ngày 02/01 → 08/01, kế hoạch kiểm thử 7 phần, truy vết FR/NFR (SRS §1.7), phân bổ theo người, rủi ro R1–R8, DoD và lệnh tự kiểm chứng |

## Phiên bản tài liệu theo tuần

Mỗi tuần (một sprint) tài liệu được đánh **một phiên bản tài liệu** tăng dần
(`v1.0` → `v1.1` → `v1.2` …) song song với **phiên bản sản phẩm** là git tag
`v<major>.<minor>.0-sprint<NN>` để CI publish Docker image (`type=semver`).

| Tuần | Sprint | Phiên bản tài liệu | Phiên bản sản phẩm (tag) | Ngày chốt | Báo cáo |
| --- | --- | --- | --- | --- | --- |
| Tuần 1 | Sprint-01 | `v1.0` | `v1.0.0-sprint01` | 19/12/2026 | [`Week_1_Report.md`](Week_1_Report.md) |
| Tuần 2 | Sprint-02 | `v1.1` | `v1.1.0-sprint02` | 25/12/2026 | [`Week_2_Report.md`](Week_2_Report.md) |
| Tuần 3 | Sprint-03 | `v1.2` | `v1.2.0-sprint03` (dự kiến khi merge `Sprint-03` → `main`) | 01/01/2027 | [`Week_3_Report.md`](Week_3_Report.md) — kế hoạch: [`Sprint_3_Plan.md`](Sprint_3_Plan.md) |
| Tuần 4 | Sprint-04 | `v1.3` (dự kiến) | `v1.3.0-sprint04` (dự kiến cuối Sprint-04) | 08/01/2027 | kế hoạch: [`Sprint_4_Plan.md`](Sprint_4_Plan.md) |

- Lịch sử phiên bản của SRS (cùng nhịp theo tuần) ghi tại
  [`../_SRS/SRS-RENTALMANAGEMENT-KCPM.md`](../_SRS/SRS-RENTALMANAGEMENT-KCPM.md) mục
  `10.4 Lịch sử phiên bản`; tóm tắt sơ đồ/luồng phát hành ở
  [`../_SRS/README.md`](../_SRS/README.md).
- Số phiên bản **tài liệu** (`v1.x`) và **sản phẩm** (`v1.x.0-sprintNN`) tăng cùng
  tuần, không đổi số major trong một học kỳ.
- **SRS `v1.1` (26/12/2026):** ngoài nội dung chốt Sprint-02, bổ sung **12 sơ đồ
  Mermaid** (actors, kiến trúc, luồng request, xác thực, 6 vòng đời trạng thái, ERD,
  use case) và mục `1.6 Danh mục sơ đồ`. Các sơ đồ được thêm trên nhánh `K0H2-15`
  sau khi Sprint-02 chốt ngày 25/12 nên **không** đổi số phiên bản tài liệu của tuần 2.
- **SRS `v1.2` (02/01/2027) — nhịp phiên bản theo tuần 3:** bổ sung `FR-APPT-05`
  (không cho tự đặt lịch với chính mình → **117 FR** / 20 module), mô tả `loginLimiter`
  chỉ đếm lần đăng nhập thất bại (10 lần / 15 phút / IP, `K0H2-22`) ở §3.3 + `NFR-SEC-07`,
  và sửa ví dụ response lỗi validate cho khớp code: `errors: [{ field, message }]` (422,
  `K0H2-16`); NFR giữ **34**, không đổi mô hình dữ liệu. Chi tiết ở
  [`../_SRS/SRS-RENTALMANAGEMENT-KCPM.md`](../_SRS/SRS-RENTALMANAGEMENT-KCPM.md) mục `10.4`.
- **Mã task `K0H2-17`:** bị đổi thành `K0H2-15` ngày 26/12/2026 (commit `5d10bc9`, khi task hạ tầng
  còn gộp chung), sau đó **dùng lại** cho phần **chưa làm** của hạ tầng — tag `v1.1.0-sprint02` +
  tách nhánh `Sprint-03` (xem [`Sprint_3_Plan.md`](Sprint_3_Plan.md) §3, §4). `K0H2-14` gộp vào
  `K0H2-15`; hai số 14 và 17 **không** dùng lại cho việc khác.

## Chuẩn kiểm thử bắt buộc trong báo cáo tuần

Mỗi báo cáo tuần/sprint **phải** có một mục `Kiểm thử` với đủ các phần dưới đây (định
nghĩa chuẩn ở [`../TESTING.md`](../TESTING.md) §4–§6):

| Phần | Nội dung bắt buộc | Ví dụ |
| --- | --- | --- |
| 1. Mục đích & tiêu chí | Bảng *mục đích* (vì sao tuần này test phần đó, gắn mã hạng mục) + bảng *tiêu chí vào – ra* (entry/exit) có cột kết quả đạt/chưa đạt | `Week_2_Report.md` §5.1 |
| 2. Mức độ kiểm thử | Bảng theo 5 mức **L1 Unit · L2 Integration · L3 Data-driven theo đặc tả · L4 E2E API · L5 Tĩnh & chất lượng**: chạy gì, số lượng, kết quả | `Week_2_Report.md` §5.2 |
| 3. Mức độ độc lập khi thiết kế test | Bảng: nhóm test/case → người thiết kế → quan hệ với code → mức **Cao (black-box) / Bán độc lập (grey-box) / Chưa độc lập (white-box)** | `Week_2_Report.md` §5.3 |
| 4. Môi trường kiểm thử | Bảng: máy chạy, Node/npm, Database, tài khoản seed, dữ liệu nền, biến môi trường, công cụ, đối chiếu CI | `Week_2_Report.md` §5.4 |
| 5. Tài liệu quá trình test | Nhật ký theo ngày: ai làm gì → sản phẩm/kết quả (đối chiếu lại được bằng lệnh) | `Week_2_Report.md` §5.5 |
| 6. Chạy lại test sprint trước (**regression**) | Bảng kết quả chạy lại toàn bộ test tự động + case của sprint trước, kết luận **0 test cũ hỏng mới** (hoặc giải trình từng ca hỏng) | `Week_2_Report.md` §5.6 |
| 7. Kết quả tổng hợp | Bảng kết quả cuối cùng, mỗi dòng gắn nhãn mức L1–L5 | `Week_2_Report.md` §5.7 |

**Luật hồi quy (regression) giữa các sprint**

- Sprint `N` **phải** chạy lại toàn bộ test tự động và case của sprint `N-1` **trước khi
  bắt đầu** công việc sprint mới, và **báo kết quả ngay trong báo cáo sprint `N`**
  (mục 6 ở trên) — không đẩy sang báo cáo khác, không bỏ qua.
- Kết quả phải ghi rõ: số file/test chạy lại, số pass / fail / skip / `expected fail`,
  và kết luận `0 test cũ hỏng mới`. Ca nào hỏng phải có nguyên nhân + hướng xử lý (mã `BL-*`).
- Nếu sprint `N-1` có test chưa chạy được (nợ kỹ thuật), sprint `N` phải nhận nợ đó
  thành task có mã và ghi kết quả khi trả xong (ví dụ Sprint-02 trả nợ BL-2 của Sprint-01).
- Trong bảng kế hoạch sprint tiếp theo luôn có **task regression** của sprint hiện tại
  (ví dụ `K0H2-24` trong `Week_2_Report.md` §11).

**Mẫu mục Kiểm thử cho các báo cáo sau (copy khung này)**

```markdown
## 5. Kiểm thử

### 5.1. Mục đích và tiêu chí kiểm thử của tuần N
### 5.2. Mức độ kiểm thử áp dụng trong tuần (L1–L5)
### 5.3. Mức độ độc lập khi thiết kế test
### 5.4. Môi trường kiểm thử
### 5.5. Tài liệu quá trình test (nhật ký theo ngày)
### 5.6. Chạy lại test Sprint N-1 (regression bắt buộc đầu sprint)
### 5.7. Kết quả kiểm thử tổng hợp
```

## Quy ước

- Số liệu trong báo cáo phải **kiểm chứng lại được** bằng các lệnh ghi ở mục
  *Tự kiểm tra lại* của từng báo cáo (`git log`, `git diff`, `npm run test:*`).
- Mốc so sánh của Sprint-01 là **commit đầu tiên trên `main`** (`b45fd42`), không
  phải đỉnh `main` hiện tại.
- Mỗi báo cáo mở đầu bằng **bảng thông tin phiên bản** (tuần, sprint, phiên bản tài
  liệu, phiên bản sản phẩm), **bảng đóng góp thành viên** (hạng mục, sản phẩm bàn
  giao, tỷ lệ hoàn thành %) và một đoạn *Đọc nhanh* để người ngoài nhóm đọc là hiểu.
- **Bảng đóng góp luôn liệt kê đủ tất cả thành viên trong nhóm.** Thành viên không
  có commit, không có PR hay không hoàn thành task được giao trong tuần đó vẫn phải
  có tên và ghi tỷ lệ **0% — đóng góp = 0** (không được lược khỏi bảng, không tính
  bù bằng công việc của người khác).
- Mỗi báo cáo có thêm **bảng đóng góp theo tuần** (tuần 1 → tuần n của từng người),
  mục **Chi tiết công việc từng người trong tuần** (file đã sửa, test/case, phát
  hiện, commit) và mục **Kế hoạch sprint tiếp theo** (task, người phụ trách, sản
  phẩm bàn giao, tiêu chí Done).
- Báo cáo cuối sprint có thêm: mục `Kiểm thử` theo **Chuẩn kiểm thử bắt buộc ở trên**
  (mục đích/tiêu chí, mức độ kiểm thử, độc lập thiết kế test, môi trường kiểm thử,
  quá trình test, **chạy lại test sprint trước**, kết quả tổng hợp), bug phát hiện +
  thiên hướng & gợi ý fix, review/team approve cho merge, kiểm chứng CI/CD, quyết định
  merge + version build, danh sách task tồn đọng đưa về Backlog.
- **Mỗi sprint mới phải bắt đầu bằng việc chạy lại test của sprint trước** và ghi kết
  quả vào báo cáo của sprint đó (xem *Luật hồi quy* ở trên).
- Báo cáo chỉ tổng hợp — không thay thế tài liệu gốc (`_SRS`, `_Postman`,
  `_DataTest`, `_Excel`); khi số liệu thay đổi, cập nhật cả README tương ứng.

## Liên kết

- Mục lục tài liệu: [`../README.md`](../README.md)
- Dữ liệu test: [`../_DataTest/README.md`](../_DataTest/README.md)
- Test case Excel: [`../_Excel/README.md`](../_Excel/README.md)
