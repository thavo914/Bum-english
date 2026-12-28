# Giáo trình đề thi Tuần 1–4 · 28/12/2026–22/01/2027

## Cập nhật cách đánh số và xem tiến độ

- Theo yêu cầu tiếp theo, số tuần hiển thị đổi **7–10 → 1–4**, tuần hiện tại bắt đầu ở **1**. Nội dung, lịch ngày, ID tài liệu/session/thẻ không đổi. Giữ đường dẫn kỹ thuật 7–10; `week`/`originalWeek` trong YAML/catalog tách số hiển thị khỏi định danh cũ.
- Đã gỡ mục điều hướng Tiến độ và thanh chuỗi ngày học toàn trang. **Hover 🔥** mở popup tiến độ; click/tap ghim, focus/Enter dùng bàn phím, Escape/đóng/click ngoài để thoát. Không thêm thời gian học chỉ vì hover hoặc xem popup.
- Popup giữ báo cáo 7/30 ngày, tiến độ tuần, ghi chú, luyện nghe và xuất JSON. `#progress` cũ chuyển về `#today` và mở popup; không có trang tiến độ riêng nữa.
- Bookmark dưới khóa tuần cũ vẫn tìm được theo ID tài liệu; không sửa hàng loạt nháp, rating hay hoạt động cá nhân.
- Sao lưu trước đổi số: `.data/backups/pre-week-renumber-2026-12-28/` (bài học, UI, manifest/ID, SQLite và 8 bảng D1).
- Đã cập nhật nguồn/ngày hiển thị của 96 dòng D1 hiện có (cùng ID, không thêm thẻ). Đối chiếu 7 bảng dữ liệu cá nhân trước/sau vẫn giống hệt. Bản local đã lưu riêng lựa chọn `week:english = 1`; môn Toán và lịch sử ôn không đổi.
- Kiểm tra popup gồm hover không đổi URL, tự ẩn khi rời chuột, Enter/Escape, báo cáo 30 ngày, tap/đóng ở 320px và không che thanh điều hướng dưới. Cả 5 browser suite đã qua.

## Trạng thái

- Đã thay các bài học Anh cũ và 4 bài kiểm tra tuần cũ theo phê duyệt; không thay môn Toán, 9 PDF/Markdown đề gốc, bài đầu vào hoặc `MISTAKE_LOG.md`.
- 4 tổng quan + 20 cặp bài ngày + 4 mini-test. **20 phút Input và 20 phút Output** độc lập; đồng hồ bài mới mặc định 20 phút.
- **96 thẻ**: 64 vocab + 16 grammar + 16 structure, nguồn trải trên cả 9 đề; 6 thẻ/ngày Thứ Hai–Thứ Năm, **0 thẻ Thứ Sáu**.
- Đã nhập vào kho dùng chung D1 `studyhub-progress`, bảng **`learning_materials`**, course ID **`english-exam-2026-12`**. Lần đầu thay đổi 96 dòng; chạy lại **0 thay đổi**, đọc lại và so đầy đủ JSON/signature của 96 dòng.
- Đã đối chiếu **toàn bộ từng dòng** của 7 bảng D1 có từ trước, trước/sau nhập: `learning_progress`, `study_cards`, `study_reviews`, `study_events`, `edits`, `study_roles`, `transcript_parts` **không đổi**.
- Local cũng có 96 dòng học liệu chung; nhập lại 0 thay đổi. Dữ liệu local đang được dùng trong preview có thêm hoạt động/bookmark thực trong thời gian làm việc; không hoàn nguyên chúng. Các review có sẵn không bị reset.
- Việc thêm bảng D1 **không tự phát hành** ứng dụng. Bản phát hành được phê duyệt cùng thay đổi Helium qua GitHub `main` → Workers Builds; cấu hình dùng `DB` trỏ cùng UUID D1 cũ (trước đây binding `EDITS`), giữ binding R2 `AUDIO`. Không di chuyển hoặc đổi owner/ID/lịch sử học.

## Học và tự chấm

- Mỗi buổi Input: 10 phút nghe A2 + 10 phút FSRS/nạp thẻ. Có khối nghe cụ thể từ danh mục DailyDictation hiện có và nhắc nghe lại sau hai **buổi học**. Sau 8 khối có lặp ôn; không nhận là 20 audio mới. Có thể thay bằng audio A2 gia đình tải lên.
- Output ngày thường: Part 1 có 5 câu, Part 2 có 3 tự luận, Part 3 có 2–4 câu từ văn bản/hình gốc, Part 4 viết 2 câu và đọc to. Ngày đọc hiểu có True/False đúng định dạng đề.
- Thứ Sáu: 8 trắc nghiệm + 4 tự luận trong 15 phút, sau đó 5 phút viết 50–60 từ. Điểm tự động là **/8**; người học phải tự cộng 4 câu viết để có **/12**.
- Không tự tạo review, điểm, streak hay trạng thái Mastered. `MISTAKE_LOG.md` được đọc để chọn Rematch nhưng giữ nguyên dữ liệu. Không tự biến lỗi chưa phát sinh thành thẻ cá nhân.
- Smart Review vẫn ưu tiên thẻ đến hạn; trần server là 8 thẻ mới/ngày. Hàng chờ giáo trình chặn thẻ tương lai, giới hạn 6 thẻ giáo trình/ngày và không giới thiệu mới Thứ Sáu–Chủ Nhật. Ôn tự do vẫn không ghi rating FSRS.
- Leo là ba câu hỏi có sẵn, tự đọc/gõ; bài học không tự gọi AI. Theo yêu cầu chuyển sản phẩm sang đối tượng 18+, Gemini là công cụ tùy chọn cho người đã đăng nhập, chỉ gọi sau khi người dùng chủ động xác nhận. Xem [phạm vi hiện tại](ADULT_ANALYSIS.md).

## Nguồn và các ngoại lệ đã kiểm tra

- `config/english-exam-course.json` là bản đồ 20 ngày → từng câu MCQ/tự luận/văn bản, ngày học và nguồn của thẻ. Không dùng phân loại/đáp án của registry để chấm bài.
- Mỗi `01-knowledge.md` có bảng **9 cột**, CEFR A2/B1 ước lượng, ví dụ, giải thích Việt/Anh, pattern; YAML `cardMetadata` chứa bản dịch, ref, tên/tệp đề, số câu, phần, ngày và trạng thái đáp án.
- Ví dụ là trích nguồn hoặc câu đã điền/viết lại theo lời giải. Các bản dịch, giải thích, so sánh quy tắc mở rộng, mini dialogue và nhiệm vụ nói/viết là nội dung biên soạn, không mạo nhận là câu hỏi chính thức.
- Cần Thơ tệp **2024**: PDF ghi **2023–2024**, ngày **05/06/2023**. Tệp **2026**: đầu đề ghi **2025–2026**, ngày **29/06/2025**. Các nguồn được ghi rõ theo đầu đề; không âm thầm coi năm trong tên tệp là năm thi.
- Hà Nội 2025 câu 10 thật là **điều kiện loại 1** (`decreases / will use`); đối chiếu loại 2 dùng Cần Thơ phần viết câu 8.
- Không dùng Cần Thơ tệp 2026 câu 14–15 trong bộ mới vì hình gốc bị thiếu và Markdown cũ dùng biển luyện tập thay thế.
- Đã mở kiểm tra 9 ảnh nguồn được dùng: pizza/xe máy Cần Thơ 2025, hành lý/sân chơi Hà Nội 2026, cấm nhảy xuống nước/căn tin TP.HCM 2025, dây dắt chó Huế 2026, túi nhựa/tin nhắn Emma Hà Nội 2025.
- PDF TP.HCM 2026 chỉ có đề; đáp án được ghi rõ **tham khảo Study Hub**. Không gọi đó là đáp án chính thức.
- Một số câu trong PDF có lỗi diễn đạt/đánh máy, kể cả một câu giữa đoạn đọc thể thao TP.HCM 2025; giữ nguyên nguồn, không khôi phục một câu tưởng tượng. Các câu ví dụ thẻ chọn phần có thể hiểu/đối chiếu độc lập.

## D1 và giữ lịch sử

Migration cộng thêm: `migrations/0004_learning_materials.sql`. Khóa `(course_id, id)`; không có cột owner. Upsert tham số hóa chỉ cập nhật nội dung thật sự khác. Không có endpoint ghi từ trình duyệt.

- `GET /api/learning-materials`: đọc bộ thẻ chung và báo `origin: d1` hoặc `bundled`.
- `GET /api/vocabulary`: dùng D1 nếu **toàn bộ** ID và JSON khớp bản build; nếu bảng chưa được tạo hoặc nhập chưa đủ/khác bản build, dùng 96 thẻ đã kiểm chứng đóng gói cùng ứng dụng. Lỗi DB khác không bị che thành “bảng trống”.
- D1 production chỉ chứa học liệu chung mới; không chép vào `study_cards`, `study_reviews`, `learning_progress` hay tạo hoạt động giả.
- `config/retired-english-cards.json` giữ các ID/nội dung thẻ cũ. Chỉ trả thẻ cũ đã có review/bookmark cho **đúng owner**, không đưa toàn bộ bài cũ vào kho thẻ mới. Tiến độ muộn của ID cũ vẫn có thể đồng bộ.
- `test/fixtures/legacy-course.json` và `test/helpers/legacy-catalog.js` chỉ dùng cho kiểm thử hồi quy cũ. Chúng không được đưa vào active catalog/build. Bộ test mới và 4 browser suite còn lại dùng giáo trình thực, không dựa vào fixture này.

## Sao lưu và tái tạo

Đường dẫn ignored, không đưa dữ liệu cá nhân lên Git:

- `.data/backups/pre-exam-course-2026-12-28/`: bài cũ, bài test, cấu hình, catalog/ID, SQLite, schema D1, bookmark Time Travel và bản sao 7 bảng D1.
- `.data/backups/pre-exam-preview-restart-2026-12-28.sqlite`: dữ liệu local mới nhất trước khi khởi động lại preview; không ghi đè bản trước.
- `.data/authoring/english/`: trích PDF cục bộ, inventory, staging, JSON thẻ và bản đọc lại D1 đã xác minh.

Các lệnh (không có lệnh deploy):

```sh
python scripts/extract-exam-pdfs.py
node scripts/exam-course-source.js
node scripts/build-exam-course.js
node scripts/build-exam-course.js --write
node scripts/shared-course-library.js
node scripts/shared-course-library.js --local --apply
```

`--write` chỉ gỡ đúng danh sách bài cũ đã sao lưu, từ chối nếu nội dung cũ bị sửa, và chỉ dọn thư mục cũ khi rỗng. Không xóa đệ quy tệp không biết. Trước khi chạy lại, lưu riêng các chỉnh sửa thủ công cho bài mới: bài mới được tái tạo từ hai tệp `scripts/exam-course-plan.js` và `scripts/exam-course-cards.js`.

Lệnh remote cần **phê duyệt tương ứng**; đã được dùng cho lần nhập 96 thẻ được yêu cầu trong công việc này:

```sh
node scripts/shared-course-library.js --remote
node scripts/shared-course-library.js --remote --apply
node scripts/snapshot-d1-course-safety.js --verify
```

Không chạy lại lệnh capture để ghi đè backup. Không dùng restore Time Travel lên DB đang hoạt động nếu chưa có phê duyệt riêng; nó có thể mất hoạt động thật phát sinh sau bookmark.

## Kiểm thử

- `npm run build:ci`: **57 Node tests + cf build + Worker/D1 runtime qua** (gồm kiểm tra đổi số tuần không đổi ID/bookmark và quyền Gemini của ứng dụng 18+).
- `npm run test:browser`: **5 suite qua**, gồm suite mới kiểm tra D1 chung, 4 tuần, Input/Output độc lập, timer 20 phút, nộp/lưu bài, ảnh biển báo, Friday mini-test, 320/375px, không có AI/review giả.
- `npm run study:audit`: **96 thẻ giáo trình không thiếu metadata**, 64/16/16. Audit tổng còn nhắc 6 thẻ grammar biên soạn sẵn từ công cụ luyện tập cũ thiếu Plain English/CEFR; không thuộc 96 thẻ nhập. Hai thẻ `garbage` có ngữ cảnh/pattern khác nhau được giữ độc lập, không gộp FSRS.
- `git -c core.safecrlf=false diff --check`: qua. Build còn **20 cảnh báo nội dung có sẵn ở môn Toán**; không có cảnh báo mới của tiếng Anh.
- Test D1 import: 96 thay đổi lần đầu, 0 lần sau; exact row equality cả 7 bảng cũ. API/Worker chỉ đọc học liệu, CSRF/Access và cách ly owner vẫn được kiểm tra.
