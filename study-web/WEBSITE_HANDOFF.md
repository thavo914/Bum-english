# Bum Study Hub — Bàn giao để xây website học Tiếng Anh và Toán

**Mục tiêu:** Khi mở trang, Bum biết hôm nay học gì, bấm một lần để làm tiếp, tự kiểm tra đáp án và biết ngày mai cần sửa lỗi nào. Người hướng dẫn có thể thêm bài trong IDE theo cách hiện tại, không sửa giao diện mỗi tuần.

**Phạm vi tài liệu:** Đã đối chiếu mã nguồn và học liệu ngày 23/12/2026. Các mục “đề xuất” là thiết kế cho website mới, chưa phải chức năng đã triển khai. Số lượng bên dưới là mốc kiểm tra của phiên bản đã xem, không phải hằng số trong ứng dụng.

| Vai trò | Thư mục trên máy | Mốc đối chiếu |
|---|---|---|
| Repo đích, nơi thực hiện mọi thay đổi | `C:\Users\adm.thangvm\personal-repos\Bum-english` | `2a442e9` |
| Repo nguồn, chỉ đọc để tách chức năng | `C:\Users\adm.thangvm\personal-repos\thangvo-miscellaneous` | `5476a09` |

## 0. Prompt để mở phiên mới

Mở **`Bum-english`** làm thư mục làm việc. Có thể dán nguyên đoạn sau:

```text
Đọc AGENTS.md và study-web/WEBSITE_HANDOFF.md. Hãy thực hiện P0 + P1 ở mục 9:
xây bản Bum Study Hub chạy local, dùng được cho cả Tiếng Anh A1–A2 và Toán 9 ôn vào 10.
Kiểm tra git status và đối chiếu dữ liệu thật trước khi sửa. Đọc ../thangvo-miscellaneous
để tách các phần phù hợp theo mục 3; chỉ chỉnh repo Bum-english, không phụ thuộc repo anh em khi chạy.
Giữ học liệu gốc và workflow soạn bài. Dùng danh mục tự sinh, reader hỗ trợ công thức/ảnh/đáp án,
trang Hôm nay, học tiếp, ghi chú, 3 sao, lưu SQLite và xuất JSON. Không bật Gemini hoặc dịch vụ cloud.
Chạy các kiểm thử P0/P1 ở mục 10, mở thử trên desktop và mobile, cập nhật hướng dẫn chạy.
Kết thúc bằng lệnh mở app, kết quả kiểm thử và phần còn lại. Không tự stage, commit, push hay deploy.
```

Nếu chỉ có bản clone repo đích, dựa vào các hợp đồng dữ liệu và ví dụ trong tài liệu này. Khi có cả hai repo, kiểm tra khác biệt so với hai mốc trên; không reset thay đổi đang có trên máy.

## 1. Quyết định sản phẩm đề xuất

- Giữ tên **Bum Study Hub**. Giao diện tiếng Việt, ví dụ tiếng Anh A1–A2; Bum 14 tuổi, lớp 8/9, chuẩn bị thi vào 10. Dùng tình huống trường học, game, công nghệ, thể thao; câu ngắn, không giọng trẻ con hoặc môi trường công sở.
- **Đầu tiên xây một vòng học hoàn chỉnh cho cả hai môn**: chọn bài → học → tự làm → mở đáp án → đánh dấu/ghi lỗi → tiếp tục sau khi tải lại. Đừng bắt đầu bằng chatbot hay tạo lại học liệu.
- Học liệu do người hướng dẫn soạn trong Git. Bài làm, tiến độ, lỗi cá nhân và lịch ôn ở cơ sở dữ liệu riêng. Sửa bài học không được làm mất các lần ôn.
- Ưu tiên chuyển từ Miscellaneous: thư viện Markdown, phiên luyện có trạng thái, FSRS, lưu nhanh cụm từ, sổ nghe sai, lịch sử transcript, đồng bộ từng mục và xuất JSON. **Viết riêng** lịch hai môn, công thức Toán, bài tập về nhà, lỗi `ERR`/`TRAP`, ngân hàng đề và thẻ 3 sao.
- Mặc định phát triển local bằng **Node ESM + Express + SQLite**, giao diện HTML/CSS/JS theo module. Khi cần học trên nhiều máy, đề xuất **Worker + Static Assets + D1 + Access riêng** cho Bum. Không cần vận hành song song Supabase và D1. Không giả định đã có tài khoản dịch vụ hoặc ngân sách.
  - **Ràng buộc với Gemini:** [Gemini API Additional Terms — Age Requirements](https://ai.google.dev/gemini-api/terms#age-requirements) (hiệu lực 23/03/2026) không cho dùng trong website hướng tới/có khả năng được người dưới 18 tuổi truy cập. Theo xác nhận mới nhất, ứng dụng chuyển sang **chỉ người 18+**, không còn hồ sơ Bum làm đối tượng sử dụng. Chức năng phân tích text chủ động được mô tả tại [ADULT_ANALYSIS.md](ADULT_ANALYSIS.md); chưa bật dịch vụ thật hoặc phát hành production. Phải giới hạn đối tượng/Access cho người trưởng thành trước khi bật; không chuyển Chat/Live voice hoặc tự động gửi nội dung.

## 2. Kết quả review repo đích

### 2.1. Website đang có và khoảng trống

| Đã thấy trong repo | Hệ quả và việc cần làm |
|---|---|
| [public/index.html](../public/index.html) là dashboard viết tay; script chính chỉ chuyển môn bằng `switchSubject`. Đối chiếu 39 `href` nội bộ dạng `/view/…` hoặc `/lessons/…` với Git: **7 đích không tồn tại**. | 5 slug chuyên đề Toán đã lệch và 2 link giả định Toán tuần 1 có `day-01`. Sinh cây bài, tìm kiếm và liên kết từ manifest. Test mọi link do UI sinh. |
| [server.js](../server.js) có `/api/subjects`, `/api/:subject/weeks`, `/api/weeks`, 2 kiểu `/lessons/…`, `/view/:subject/*`. `getWeeksForSubject` chỉ liệt kê thư mục con. | Tuần có tệp trực tiếp sẽ trông rỗng, `homework` bị hiểu là ngày. Cần quét đệ quy, phân loại theo đường dẫn thật; giữ chuyển hướng cho URL cũ hợp lệ. |
| `renderMarkdownPage` dùng `marked.parse` rồi MathJax 3 từ CDN. Route `/view` đọc UTF-8 cả khi đích là tệp nhị phân, ghép đường dẫn từ tham số. | Dùng danh sách tệp được phép, phục vụ PDF/ảnh đúng MIME, xử lý link tương đối. Giữ MathJax hoặc tương đương. Lọc HTML an toàn và thử trực quan công thức trong bảng/đáp án. |
| `server.js` import `dotenv` nhưng [package.json](../package.json) chưa khai báo; có `bun.lock`, script `dev`/`start` chạy Node. [Dockerfile](../Dockerfile) dùng Node 20; [compose](../docker-compose.yml) ánh xạ `3001:3000`. | Xử lý dependency ngay P0. Nếu dùng `node:sqlite`, thống nhất Node 24 LTS cho local, test và Docker. Chọn một trình quản lý gói và một lockfile nhất quán. Không dùng `npm ci` nếu chưa có `package-lock.json`. |
| Server có `/live` với `ai.aio.liveStream` và model thử nghiệm; chưa thấy client WebSocket ở `public/index.html`. | Không tính đây là Voice đang chạy. Gỡ hoặc vô hiệu hóa route và dependency không dùng khi thay app. Không yêu cầu `.env`/API key để học. |
| [ARCHITECTURE.md](ARCHITECTURE.md), [SETUP_GUIDE.md](SETUP_GUIDE.md), [supabase/schema.sql](supabase/schema.sql) mô tả React, FastAPI, Vercel, Supabase, Google OAuth, extension. | Là phương án đã soạn; thư mục `study-web/` tại mốc review chưa có frontend/backend đó. Giữ ý tưởng 2 vai trò, 3 chế độ học và xuất từ cho IDE. Nếu thực tế đã có dữ liệu Supabase ngoài repo, kiểm kê và sao lưu trước khi quyết định chuyển. |

Review này dựa trên mã nguồn, tệp Git và kiểm đếm JSON; chưa chạy ứng dụng Bum, kiểm định từng đáp án hoặc truy cập tài nguyên cloud của Bum.

### 2.2. Kiểm kê học liệu thật

Hai cây `english/` và `math/` có **183 Markdown** (71 Anh, 112 Toán), **44 PDF** (9 đề Anh, 21 đề Toán, 14 tài liệu chuyên đề Toán), **481 ảnh PNG/JPEG** và 2 registry JSON. Tách tài liệu hướng dẫn, mục lục và tài liệu đánh giá cá nhân khỏi danh sách bài cần hoàn thành. Không cộng tất cả thành “183 bài học”.

| Nhóm | Cấu trúc thực tế | Cách hiển thị |
|---|---|---|
| [Anh tuần 01–04](../english/lessons/) | 4 tuần × 5 ngày × 2 tệp `day-NN/{01-knowledge,02-exercises}.md`, thêm `week-overview.md` mỗi tuần | 20 buổi, mỗi buổi chuyển qua lại Kiến thức ↔ Bài tập. |
| Anh tuần 05–06 | `week-overview.md`, `01-knowledge.md`, `02-exercises.md` ngay dưới tuần, không có `day-*` | Buổi theo tuần, chia theo mục thật. Tuần 06 có 5 phần từ Simplify đến nói với Leo; giữ đoạn đọc cùng câu hỏi. |
| [Toán tuần 01, 02, 04](../math/lessons/) | `week-overview.md`, `01-kien-thuc-va-phuong-phap.md`, `02-bai-tap-thuc-chien.md` | Một chuyên đề/tuần với lý thuyết và luyện tập. |
| Toán tuần 03 | Tổng quan + 4 tệp `01-…` đến `04-…` về chuyển động, phần trăm, thống kê, căn thức | Liệt kê đủ 4 mục theo số, không ép thành 2 tệp. |
| Toán tuần 05–07 | Cả ba có `homework/thu-4.md` … `thu-7.md` (12 buổi). Tuần 05 có cả `02-bai-tap-thuc-chien.md`; tuần 06–07 chỉ có tổng quan, `01-…` và homework. | Tách “Trên lớp” và “Bài về nhà”. Không sinh nút mở tệp `02` khi không có. |
| [Chuyên đề](../math/topics/) và [công thức](../math/cheatsheets/) | 12 thư mục chuyên đề mặc dù tài liệu tổng quan nhắc 8 nhóm cốt lõi; 2 tờ công thức | Tra cứu qua tên thật, kèm Markdown, hình, PDF và đường quay về bài đang làm. |
| [Đánh giá Anh](../english/assessments/) / [Toán](../math/assessments/) | Bài đầu vào, test tuần, `test bum.md`, `test-demo-level-2.md`, hai `MISTAKE_LOG.md` | Phân biệt đề để học, bài làm/nhận xét riêng và danh mục lỗi. Không xuất bản nguyên thư mục dưới `public/`. |

**Hai chi tiết quyết định cách thiết kế:**

1. [Tổng quan Toán tuần 07](../math/lessons/week-07-tong-on-toan-dien-lap-he-phuong-trinh/week-overview.md) ghi 6 bài trên lớp + 8 bài về nhà. [Tệp kiến thức](../math/lessons/week-07-tong-on-toan-dien-lap-he-phuong-trinh/01-kien-thuc-va-phuong-phap.md) lại có 14 bài và lời giải riêng. “Bài 7” trên lớp là chuyển động, còn [Bài 7 thứ 4](../math/lessons/week-07-tong-on-toan-dien-lap-he-phuong-trinh/homework/thu-4.md) là giảm giá tủ lạnh, tivi. **Không định danh bằng tuần + số bài.** Bảo toàn cả hai, cảnh báo chênh lệch, đếm theo buổi/tệp cho tới khi người soạn xác nhận lịch.
2. `AGENTS.md` quy định mẫu ngày hai tệp. Dùng cho **ngày mới** khi soạn bài theo ngày. Bộ đọc vẫn phải hỗ trợ mọi cấu trúc hiện hữu, kể cả tuần không có ngày; không đổi tên, dời hay nhân bản tài liệu chỉ để tiện cho parser.

### 2.3. Ngân hàng đề: đủ để tra cứu, chưa đủ để chấm tất cả

| Nguồn | Đã kiểm đếm | Quyết định |
|---|---|---|
| [Anh](../english/exams/question-registry.json) | 391 ID riêng từ 9 nguồn; A1: 15, A2: 358, B1: 18. 10 câu thiếu nội dung, 47 thiếu đáp án, 213 có 4 lựa chọn. | **197 ứng viên** có nội dung, 4 phương án A–D không rỗng và đáp án A–D. Đây mới là lọc cấu trúc; chưa khẳng định 197 câu có thể tự chấm. |
| [Toán](../math/exams/math-question-registry.json) | 112 ID riêng từ 21 nguồn. Mức 1→5: 26 / 28 / 38 / 6 / 14. Có `estimated_points`, `question_text`, không có `correct_answer`. | Có câu gộp nhiều ý hoặc cần biểu đồ. Hiển thị đề gốc, cho tự đối chiếu hoặc chờ người hướng dẫn nhận xét. Không tính điểm tự động từ `estimated_points`. |

`source_file` của cả 503 bản ghi đều tìm thấy khi nối **từ thư mục chứa registry**. Việc tìm được tệp không bảo đảm đoạn đọc/hình đi kèm đã đủ. Hai script [build_question_registry.py](../scripts/build_question_registry.py) và [build_math_registry.py](../scripts/build_math_registry.py) tạo ID có hậu tố `global_id` theo thứ tự. Lưu cả nguồn, số câu, dấu vân tay nội dung và phiên bản đề khi làm bài; đối chiếu khi build lại, không gắn lịch sử cũ vào câu mới chỉ vì trùng số thứ tự.

## 3. Bản đồ tách chức năng từ Miscellaneous

Đường dẫn trong bảng tương đối với **repo nguồn**. `UI/` viết tắt của `english/vocabulary/review-app/`. Ưu tiên tách hàm xử lý dữ liệu và logic đã có test, nối vào UI mới qua module nhỏ. Bản build cuối phải chạy được khi không có thư mục `../thangvo-miscellaneous`.

| Chức năng | Đọc ở nguồn | Chuyển sang Bum như thế nào |
|---|---|---|
| Quét và đóng gói | `build-assets.js` → `buildAssets`, `vite.config.js` | Giữ cách render một lần lúc build, sinh index nhẹ và từng tài liệu. Đổi root `english/running` thành `english/math`; cho phép tài sản đính kèm theo manifest. |
| Markdown | `markdown.js` → `analyzeDoc`, `renderMarkdown`, `transformCallouts` | Tận dụng mục lục, front matter, callout. Thay quy tắc phân nhóm; bổ sung công thức, lọc HTML, đường dẫn tương đối, `<details>` có Markdown lồng bên trong. |
| Đọc, tìm và điều hướng | `UI/reader.js`, `UI/script.js` → `loadDocument`, `loadDocumentsList`, `filterAndRenderDocTree` | Giữ tìm không dấu, ghi nhớ cỡ chữ, mục lục, đánh dấu đã học, mở lại qua URL. Bỏ đường dẫn roadmap B2, chạy bộ và các ID DOM cũ. |
| Luyện theo buổi | `UI/practice.js` → `practiceCalendar`, `renderPractice` | Tách timer, tạm dừng, ghi chú, hoàn thành từng bước. Viết lại lịch và cách tìm khối từ manifest; regex `english/week-N/practice/day…` và lịch 50 phút không khớp Bum. |
| Ôn cách quãng | `study.js`, `migrations/0002_study.sql`, `test/study.test.js` | Dùng `ts-fsrs@5.2.3`, `preview/rate`, kiểm tra `rep`, chặn vượt hạn mức ngay trong SQL. Sửa `validId`, schema thẻ và thông báo hạn mức. Tách import Gemini khỏi core. |
| Tạo bộ thẻ | `study-notes.js`, `UI/study-ui.js` | Thay parser `week-*/notes` bằng bảng Word Power và metadata được duyệt. Giữ giao diện ôn, tìm, chọn cụm, sửa, lưu trữ và thống kê. Không nhập `vocab_data.js` hoặc `vocabulary.db` của người lớn. |
| Sổ nghe sai | `UI/dictation.js` | Giữ so sánh theo từ, nhập câu nghe được/đáp án, lưu, làm lại và chọn cụm. Phân biệt kết quả so sánh văn bản với điểm phát âm. |
| Transcript và luyện nói | `UI/transcript.js`, `transcript-lesson.js`, `UI/speaking.js`, `gemini.js`, phần voice của `UI/script.js` | Chỉ lấy mô hình đoạn gốc → câu đơn giản → cụm → câu hỏi, lịch sử theo phần và checklist. Thay kịch bản công sở bằng Leo, dữ liệu biên soạn thay lời gọi model. |
| Đồng bộ và sao lưu | `learning.js`, `migrations/0003_learning.sql`, `UI/sync.js`, `test/learning.test.js` | Lấy hàng đợi theo tài khoản, ghi theo khóa nhỏ, đánh dấu xóa, đọc phân trang, xuất JSON. Viết lại `validProgress` cho hai môn; bỏ import khóa `miscellaneous:*`, `stride:*` và biến toàn cục `vocabData`. |
| Máy chủ | `worker.js`, `server.js`, `cloudflare.config.ts` | Tách cùng logic nghiệp vụ chạy SQLite/D1. Chuyển sang repo đích bằng cấu hình mới. Không sao chép ID Worker, DB, secret, domain, email hoặc cơ chế mặc định `personal` cho production. |
| Sửa Markdown | `worker.js` → `writeDocument`, `migrations/0001_edits.sql`, editor trong `UI/script.js` | Hoãn. IDE/Git là nguồn chuẩn ban đầu. Nếu thêm editor sau này: chỉ người hướng dẫn, có version/diff, cơ chế đưa về Git và build lại index/thẻ. |

**Không sao chép nguyên `index.html`, `script.js`, `style.css`**: chúng gắn chặt với các tab, hàm toàn cục, `learningStore`, `showToast`, selector và dữ liệu người lớn. Khi di chuyển, truyền rõ `api`, `store`, `navigate`, `notify` vào từng module; tháo timer/listener khi chuyển trang. Không sao chép thư mục `.cloudflare`, `.env`, SQLite, khóa, bản sao lưu cá nhân hay nội dung Week 29.

## 4. Trải nghiệm cần xây

### 4.1. Hôm nay và thư viện

Thanh điều hướng chính: **Hôm nay · Tiếng Anh · Toán · Ôn lại · Tiến độ**. Bên trong mỗi môn có Bài học, Tài liệu, Luyện đề. Điện thoại dùng một cột; desktop có cây bài bên trái. Cỡ chữ dễ đọc, trạng thái có chữ kèm biểu tượng, nút chính chạm được bằng một tay. Mở bài trong cùng trang; Back về đúng bộ lọc và vị trí.

Ví dụ khi người hướng dẫn chọn Anh 06, Toán 07 và hôm nay là thứ 4:

```text
Hôm nay                                              Dữ liệu: Đã lưu
Tiếp tục → Toán · Tuần 7 · Thứ 4 · Bài 8                 [Làm tiếp]
Tiếng Anh · Tuần 6 · Bài đọc How to Keep in Shape         [Vào bài]
Ôn lại · 4 thẻ đến hạn · 1 lỗi cần thử lại                [Ôn 5 phút]
```

Đây là **dữ liệu minh họa**, không điền cứng tiến độ. Lần đầu chưa chọn tuần thì đề xuất tuần có tài liệu mới nhất của từng môn và cho đổi ngay. Tuần đang dạy độc lập với tuần ISO và độc lập giữa hai môn. Ưu tiên buổi đang dở → bài được giao đúng ngày → mục chưa xong → tổng quan/ôn lại. Dùng `Asia/Ho_Chi_Minh` cho ngày học. Với lịch chưa rõ, hiển thị “Chọn mục”, không tự chia đều 5 phần thành 5 ngày.

### 4.2. Hành trình mẫu cho Tiếng Anh

1. Mở [tuần 01 ngày 01](../english/lessons/week-01-myself-tech-gaming/day-01/01-knowledge.md). Hiện 5 từ kèm IPA, nghĩa, ví dụ; cấu trúc `I am / You are / He is` và hội thoại. Chọn `nickname` → “Lưu để ôn” → xem trước nghĩa, câu nguồn → lưu ngay tại chỗ.
2. Chuyển sang [bài tập](../english/lessons/week-01-myself-tech-gaming/day-01/02-exercises.md). Cho tự làm trước, đáp án đóng mặc định. Với câu chưa có đáp án cấu trúc, cho nhập nháp và tự đối chiếu. Dịch câu có nhiều cách đúng; không chấm sai chỉ vì khác chuỗi mẫu.
3. Leo hỏi từng câu: “What game do you play?” → “Who do you play with?” → “Why do you like it?”. Gợi ý mở theo yêu cầu: `I play / with my friends / after school.` Cho nói trực tiếp hoặc gõ câu trả lời. Mỗi lần chỉ sửa một lỗi.
4. Tự đánh dấu theo 3 tiêu chí gốc: Phần 1; Phần 2 + 3; nhiệm vụ Leo. Checklist nói và 3 dòng scorecard là hai nhóm khác nhau. Dòng Markdown `⭐⭐⭐ / 3` là mẫu, **không phải đã đạt 3 sao**.
5. Với [tuần 06](../english/lessons/week-06-future-tech-linearthinking/02-exercises.md), hỗ trợ đọc đoạn → rút câu lõi → nối ý → trả lời → nêu lý do. Ví dụ: `My phone died / on the bus, / so I missed your call.` Câu lõi `My phone died.` → kết quả `I missed your call.` Dựa trên [Linearthinking](../english/documents/01-linearthinking-comprehensive-guide.md) và [Sound-Block Chunking](../english/documents/02-sound-block-chunking-comprehensive-guide.md).

### 4.3. Hành trình mẫu cho Toán

Mở **Toán → Tuần 07 → Thứ 4 → Bài 7**. Chỉ hiện đề giảm giá và chỗ nháp trước. Cho làm trên giấy; ô nháp không bắt buộc. Luồng gợi ý được người soạn duyệt:

| Lần mở | Nội dung |
|---|---|
| Gợi ý 1 | “Em cần tìm giá trước hay sau khi giảm? Đơn vị là gì?” |
| Gợi ý 2 | Gọi giá ban đầu là `x, y` triệu đồng, `0 < x,y < 45`. Có `x + y = 45`. |
| Gợi ý 3 | Số tiền đã giảm là `45 − 38,64 = 6,36`. Vậy `0,18x + 0,12y = 6,36`. |
| Đối chiếu | Thay `y = 45 − x`: `0,06x + 5,4 = 6,36` → `x = 16`, `y = 29`. Kiểm tra `0,82 × 16 + 0,88 × 29 = 38,64`. Kết luận kèm đơn vị. |
| Ghi lỗi | “Mình nhầm số tiền giảm với giá sau giảm.” → chọn dạng lỗi → tạo lần làm lại, không tự gán sai mã `TRAP`. |

Nếu chưa có gợi ý chia tầng thì dùng lời giải `<details>` gốc. Không tự sinh lời giải còn thiếu. Gợi ý 3 sao khi bài không có rubric: **đặt ẩn/điều kiện đúng · lập và giải đúng · thử lại, kết luận đủ đơn vị**. Ghi rõ “Tự đánh giá”, không đổi sao thành điểm thi. Cho mở công thức rồi trở lại đúng bài, giữ nháp và timer.

## 5. Chuyển các công cụ học chuyên sâu

### 5.1. Từ vựng, ngữ pháp và ôn tập

- Quét 20 tệp `day-*/01-knowledge.md` tuần 01–04. Mỗi bảng từ chính có 5 dòng: **100 dòng nguồn trước khử trùng**, không đồng nghĩa với 100 thẻ duy nhất. Đọc token bảng Markdown và nhận diện tiêu đề cột, không cắt theo vị trí cố định. Có 6 biến thể header; tuần 03 thêm loại từ, tuần 04 có `Base Word`, `Từ gốc`, `Word Family`, `<br>`, ví dụ tiếng Việt/Anh.
- Ví dụ [tuần 04 ngày 01](../english/lessons/week-04-smart-habits-tech/day-01/01-knowledge.md): từ gốc `health` nhưng câu ví dụ dùng `unhealthy`. Giữ quan hệ họ từ; không tự tạo câu điền khuyết nếu dạng từ đích không xuất hiện. Báo cáo hàng thiếu trường để người soạn duyệt.
- Tuần 05–06 và ngữ pháp: dùng đánh dấu có chủ đích từ người soạn, hoặc chọn trực tiếp từ bài; không biến mọi chữ in đậm thành thẻ. Mỗi thẻ có `id`, `type`, `term`, `meaningVi`, `sourceDocId`, `example`, tùy chọn `ipa`, `wordFamily`, `pattern`, `chunked`, `errorCode`. Nhiều cụm trong một câu có ID và lịch riêng. Khi trùng, gợi ý thẻ cũ kèm nguồn thay vì xóa lịch sử.
- Ôn thẻ đến hạn trước, FSRS giữ mục tiêu 90%. Nguồn cho 10 thẻ mới/ngày; **đề xuất cho Bum: 5 thẻ mới/ngày** chung từ và ngữ pháp, có cấu hình. Chỉ lần chấm đầu tiên tính hạn mức. Tạo thẻ, xem trước, luyện tự do và làm Toán không tiêu hạn mức. `Again / Hard / Good / Easy` → `Chưa nhớ / Khó / Nhớ / Dễ`.
- Ôn dạng nhớ nghĩa, điền cụm và sửa câu; chỉ bật dạng có dữ liệu. Toán ưu tiên **làm lại bài** và sửa bước sai, không áp lịch ghi nhớ từ vựng cho toàn bộ bài tự luận.

### 5.2. Nghe, transcript và Leo

| Ý tưởng cũ | Cách dùng cho Bum không cần dịch vụ AI |
|---|---|
| `dictation-helper` | Người học dán câu đã nghe và câu đúng. So từ, tô thiếu/thừa/sai, cho nghe lại từ nguồn và lưu lỗi. Phần giải thích nối âm lấy từ ghi chú được duyệt. |
| DailyDictation | Mở nguồn ngoài trong tab riêng khi được phép dùng. Giữ ô nhập trên web Bum. Không dựa vào đọc nội dung iframe, cookie hoặc đồng bộ tài khoản ngoài. Extension side panel là tùy chọn sau. |
| Phân tích transcript | Nhập văn bản, chia đoạn cục bộ; hiển thị câu đơn giản, cụm `/`, nghĩa và câu hỏi nếu đã có bản biên soạn. Thiếu trường thì cho bổ sung hoặc ẩn. Lưu từng phần, tìm theo mở đầu, mở lại, xóa và tiếp tục. |
| `chat-buddy-leo` | Bộ câu hỏi ngắn theo bài, mỗi lượt 1 câu, ví dụ và checklist mở dần. Tùy chọn `MediaRecorder` để tự nghe lại sau khi bấm ghi; dừng mic khi rời màn hình, xóa bản ghi khỏi bộ nhớ khi đóng, không gửi âm thanh đi. Có đường học bằng chữ nếu từ chối mic. |
| `grammar-vocab-coach` | Mẫu câu + 2 ví dụ + 1 câu kiểm tra, lấy từ bài/metadata. Sai thì chỉ ra dấu hiệu và mời làm lại. |
| `math-tutor` | Nêu dữ kiện → tìm ẩn, điều kiện → lập biểu thức → giải → thử lại. Gợi ý theo tầng như mục 4.3. |

Chọn cụm từ trong reader, ô nghe sai hoặc transcript mở cùng hộp lưu nhanh; giữ vùng chọn khi mở hộp, cho sửa nghĩa thủ công và trở lại vị trí đọc. Xuất danh sách đã chọn thành JSON/Markdown cho người hướng dẫn dùng với workflow soạn bài tuần tiếp theo.

### 5.3. Lỗi sai, bài kiểm tra và người hướng dẫn

- [Sổ Anh](../english/assessments/MISTAKE_LOG.md): giữ cả `Scheduled`, `Active`, `In-Review`, `Mastered`. Ví dụ `ERR-10` đang Scheduled cho tuần 06, không được tự kết luận đã sửa chỉ vì đã mở bài. Lỗi mới → Active; đúng khi luyện lại → In-Review; đúng ở kiểm tra tuần đã xác nhận → Mastered. Tái phạm thì mở lại. Tôn trọng trạng thái nhập lần đầu; build không ghi đè kết quả cá nhân.
- [Sổ Toán](../math/assessments/MISTAKE_LOG.md): `TRAP-01` đến `TRAP-07` là danh mục bẫy, **không phải 7 lỗi Bum đã mắc**. Ghi lần sai thực tế: bài, bước, lý do, cách sửa, ngày thử lại, kết quả. Cho phép “Lỗi khác”. Mỗi ngày gợi ý 1–2 lỗi cần thử lại, có nút quay về câu gốc.
- Luyện đề: lọc môn, tỉnh, năm, chủ đề, CEFR hoặc độ khó. Câu Anh chỉ chấm ngay khi đủ A–D, đáp án hợp lệ, đã xác nhận đủ ngữ cảnh, hình, đoạn đọc. Đề thật và đề tham khảo giữ nhãn nguồn. Câu thiếu dữ liệu → “Mở đề gốc” hoặc “Chờ kiểm tra”, không tính sai. Lưu lần thử, tránh lộ đáp án trước khi nộp ở chế độ kiểm tra.
- Người hướng dẫn xem tiến độ được chia sẻ theo tuần, số buổi, lỗi lặp lại, bài cần nhận xét. Có thể giao tuần Anh/Toán riêng và duyệt câu hỏi. Nháp riêng, bản ghi âm và bản sao cá nhân không tự chia sẻ. Với local một hồ sơ, chỉ cần chọn tuần và xem thống kê cá nhân; chưa giả lập phân quyền bằng nút đổi vai trò.

## 6. Kiến trúc và hợp đồng dữ liệu đề xuất

```text
english/ + math/ + cấu hình nhỏ do người soạn quản lý
        ↓ trình quét chạy local / khi build
manifest + bài đã render + tài sản cho phép + bộ thẻ + chỉ mục đề
        ↓
UI theo module → API cùng origin → nghiệp vụ thuần JS → SQLite local / D1 online
```

```text
public/                  index.html, styles/, js/{app,reader,session,study,math,progress,...}.js
src/content/             catalog.js, markdown.js, links.js, deck.js, exams.js
src/domain/              sessions.js, reviews.js, mistakes.js, backups.js
src/adapters/            sqlite.js, d1.js (khi làm online)
config/                  curriculum.json, overrides/ (chỉ ngoại lệ đã duyệt)
scripts/                 giữ Python hiện tại; thêm build/check nội dung JS
migrations/              SQL có phiên bản, dùng chung hai môi trường khi có thể
test/                    fixture nhỏ dựa trên tệp thật, unit/integration/browser
server.js                Express local; entry Worker riêng ở P3
```

Đây là cách tách trách nhiệm, không tạo module trống cho phần chưa làm. Dữ liệu sinh ra, DB và file `-wal`/`-shm` nằm ngoài `public/`, thêm vào `.gitignore` và `.dockerignore`. Chạy Docker phải có volume lưu SQLite và copy đủ module/config/migration mới.

### 6.1. Manifest và điều hướng

Ví dụ một mục sau khi quét (ID minh họa):

```json
{
  "id": "math:w07:homework:thu-4",
  "subject": "math",
  "week": 7,
  "kind": "homework",
  "weekday": 3,
  "title": "Thứ 4 — Điện máy và chuyển động lệch giờ",
  "path": "math/lessons/week-07-tong-on-toan-dien-lap-he-phuong-trinh/homework/thu-4.md",
  "items": [
    { "id": "math:w07:homework:thu-4:b7", "label": "Bài 7" },
    { "id": "math:w07:homework:thu-4:b8", "label": "Bài 8" }
  ]
}
```

- Chuẩn hóa đường dẫn `/`, xử lý Unicode, dấu cách, `#anchor`, sắp thứ tự số; quy ước `weekday` ISO 1 = thứ hai, 3 = thứ tư, 7 = chủ nhật. `day-03` là thứ tự buổi, chỉ gắn vào thứ nếu lịch đã quy định.
- Tách `docId` (tài liệu), `sessionId` (buổi có thể gồm 2 tệp), `itemId` (câu/bước). Không dùng tiêu đề dễ sửa hoặc chỉ số mảng làm khóa bền vững. Ưu tiên ID khai báo, sau đó đường dẫn chuẩn + khóa cục bộ; khi đổi tên dùng alias và báo xung đột. Không tách lại phần đáp án thành câu hỏi thứ hai.
- `week-overview.md` là tổng quan. Tệp chưa biết loại vẫn xuất hiện trong thư viện nếu được phép, ghi cảnh báo để phân loại sau. `config/overrides/` chỉ bổ sung ID, rubric, lịch, gợi ý, đáp án đã duyệt ở chỗ không suy ra chắc chắn. Không bắt sửa hàng loạt Markdown.
- Liên kết nội bộ giải theo thư mục của **tệp nguồn** trước khi chuyển thành route. Chỉ phục vụ mục có trong manifest đã phân quyền; từ chối đường dẫn ngoài root, file ẩn, đường dẫn thoát qua symlink và tệp cấu hình. Không phục vụ thẳng thư mục repo.
- Hỗ trợ `$…$`, `$$…$$`, `\(...\)`, `\[...\]`, `\begin{cases}`, `\text`, trị tuyệt đối trong bảng. Bảo toàn công thức trước khi parser Markdown xử lý dấu `|`, `_`, `\\`. Giữ `<details><summary>`, bảng, danh sách, ảnh, callout; chặn script, event handler và URL không an toàn. Typeset lại khi đổi bài hoặc mở lời giải. Bảng và công thức dài cuộn riêng trên màn hình hẹp.
- Index chỉ gồm metadata để mở trang nhanh. Tải chi tiết, PDF, ảnh và đề khi cần; ảnh phóng to được, PDF có liên kết mở riêng. Đừng gửi sẵn mọi tệp, đáp án kiểm tra hoặc dữ liệu cá nhân trong bundle client.

### 6.2. Lưu trạng thái

| Bảng/nhóm | Khóa chính gợi ý | Dữ liệu và quy tắc |
|---|---|---|
| `learning_progress` | `owner, item` | `content`, `revision`, `updated`. Khóa riêng cho `doc:…`, `step:…`, `star:…`, `notes:…`, `timer:…`, `resume:…`, `dict:…`. Xóa bằng tombstone khi có sync. |
| `study_cards`, `study_reviews` | `owner, id` và `owner, id, rep` | Thẻ cá nhân/ghi đè, trạng thái lưu trữ; từng lần chấm, ngày VN, rating, snapshot FSRS. Thẻ từ Git không cần chép vào DB mỗi lần chạy. |
| `attempts` | `owner, attemptId` | Môn, `itemId`, nguồn/version, câu trả lời, thời điểm, cách chấm `auto/self/mentor/pending` và kết quả. Nộp lại với cùng ID không nhân đôi. |
| `mistakes` | `owner, mistakeId` | Môn, mã lỗi tùy chọn, liên kết lần làm, ghi chú, trạng thái, lần thử lại. |
| `transcript_parts` | `owner, id, part` | ID từ bản gốc chuẩn hóa và phiên bản định dạng; lưu số phần, nguồn, cụm và ghi chú. Đọc lại theo thứ tự, không ghi đè phần đã lưu khi retry. |
| `assignments` (P3) | `learner, subject, assignmentId` | Người giao, tuần, buổi, hạn nếu có. Tách giao bài khỏi kết quả thực tế. |

Timer dùng thời điểm kết thúc khi chạy và số giây còn lại khi dừng. Không ghi DB mỗi giây. Sao tính từ 3 tiêu chí độc lập; nhấn lại không tích lũy vô hạn. Lưu `resume` theo môn với buổi, bước và anchor; tự lưu nháp có trì hoãn ngắn, hiển thị `Đang lưu / Đã lưu / Cần thử lại`.

### 6.3. API tối thiểu và đồng bộ

| Giai đoạn | Giao diện gợi ý |
|---|---|
| P0 | `GET /api/catalog`, `GET /api/document?id=…`, `GET /api/media?id=…`; route cũ hợp lệ tra manifest rồi chuyển hướng. |
| P1 | `POST /api/study/progress`, `/api/study/sync`, `GET /api/export` hoặc xuất từ các API đã phân trang. |
| P2 | `GET /api/study`, `/api/study/deck`; `POST /api/study/{save,archive,preview,rate,review-log}`; đọc/lưu lỗi và lần thử. |
| P3–P4 | Dịch vụ xác thực, giao bài, báo cáo được phép xem; `/api/study/{transcripts,transcript-read,transcript-save,transcript-delete}`; tra đề và nộp bài. |

1. Local: một hồ sơ riêng trong SQLite, chỉ nghe loopback khi chạy trực tiếp. Không cần email thật. Dùng truy vấn có tham số, xác thực kiểu/độ dài, kiểm tra mục thuộc môn/tài liệu được phép. Tách `query` adapter tương tự `study.js`.
2. Online: suy ra `owner` từ danh tính đã xác minh ở máy chủ. Bảo vệ toàn site, API, PDF/ảnh, đường dẫn phụ và preview; kiểm tra token Access và audience phù hợp, không tin `owner` do trình duyệt gửi. Thiếu danh tính thì từ chối. Giới hạn quyền người hướng dẫn theo từng API.
3. Gửi thay đổi từng mục kèm `mutationId` và `baseRevision`. Thiết bị A lưu bước 1, B lưu bước 2 thì giữ cả hai. Nếu cùng sửa một ghi chú cũ, trả `409` và giữ hai bản để chọn/gộp. Đây là **bổ sung** so với cơ chế ghi đè cùng khóa ở nguồn. Đừng gửi cả snapshot cũ khi tải lại.
4. Phân vùng hàng đợi theo ứng dụng + tài khoản. Khi chưa xác minh tài khoản hoặc phiên đổi, dừng gửi. Thử lại lúc có mạng, cho đồng bộ thủ công; không báo “đã lưu” khi server lỗi. Xử lý riêng lượt FSRS cũ: tải lại trạng thái khi `rep` không còn đúng, không tự chấm hai lần.
5. **Bản sao cá nhân**: `format: "bum-study-hub"`, `version`, `exportedAt`, phiên bản học liệu, tiến độ, sao, nháp đã lưu, ghi chú, lỗi, lần thử, thẻ và lịch sử ôn, nghe sai, transcript theo các tính năng đã làm. Gửi hết thay đổi chờ trước khi xuất, kiểm tra đủ trang. Không xuất bí mật, âm thanh hay dữ liệu người khác. Tải JSON không đồng nghĩa với đã có khôi phục.
6. **Chuyển local → online**: trước khi chuyển, làm import có xem trước, kiểm phiên bản, sao lưu đích, chống nhập lặp và báo xung đột; thử trên DB tạm. Không tự trộn tài khoản. Chỉ gỡ bản local sau khi người dùng kiểm tra. Khác với bản sao cá nhân, file từ vựng cho IDE chỉ chứa các thẻ được chọn.

## 7. Giữ quy trình thêm học liệu từ IDE

1. Dùng [workflow hiện có](../.antigravity/workflows/): `generate-daily-lesson.md`, `generate-math-weekly-lesson.md`, `generate-weekly-assessment.md`, `evaluate-daily-practice.md`, `evaluate-math-daily-practice.md`, `linearthinking.md`. Giữ quy tắc và thư mục của Bum. Đối chiếu mẫu tuần hiện tại trước khi tạo mới.
2. Tệp mới đúng mẫu được tự phát hiện. Chỉ cần metadata tùy chọn nếu muốn gán tiêu chí 3 sao, đáp án máy chấm, lịch khác mặc định, thẻ đặc biệt hoặc gợi ý nhiều tầng. Đề thi mới đi qua [scripts/README.md](../scripts/README.md) và quy trình kiểm tra lại registry; không yêu cầu Python để chạy web thông thường.
3. Đề xuất thêm `npm run content:check` để báo theo **tệp + dòng + lý do**: ID trùng, URL hỏng, ảnh thiếu, sai cặp ngày, công thức chưa render, câu thiếu ngữ cảnh, thẻ không có nghĩa, lịch mâu thuẫn. Tách lỗi làm hỏng build khỏi cảnh báo về học liệu cũ. Không tự sửa đề hoặc đổi đáp án để đạt test.
4. Xuất danh sách `term`, IPA, nghĩa, ví dụ, nguồn và mã lỗi đã chọn để người hướng dẫn xem, rồi mới dùng làm nguyên liệu tuần sau. Không ghi nháp cá nhân trực tiếp vào Git.

## 8. Phương án online khi cần

Đề xuất chọn Cloudflare để tận dụng phần đóng gói và SQL đã chạy ở Miscellaneous. Đây là phương án cho P3, không phải yêu cầu tạo hạ tầng ngay.

- Dùng project, Worker, D1, chính sách Access và hostname riêng. Ví dụ tên dự kiến `bum-study-hub`, `bum-study-data`; kiểm tra tên khả dụng trước khi tạo. Không chạy migration của Bum trên DB `EDITS` của Miscellaneous. Không dựa vào header tự gửi từ máy khách hoặc chỉ ẩn nút để phân quyền.
- Build trước nội dung nặng. Dùng Static Assets cho tài sản được phép, D1 cho trạng thái nhỏ; kiểm tra kích thước tệp, số lượng và hạn mức thực tế trước deploy. Không cần R2 nếu tệp hiện tại phù hợp. Không cam kết chi phí bằng 0.
- Dùng `cf` CLI theo hướng dẫn môi trường khi không có cấu hình Wrangler. Kiểm tra lại tài liệu Cloudflare hiện hành. Chạy migration **local** trước, thử preview và kiểm tra quyền truy cập. Chỉ tạo tài nguyên, áp migration remote hoặc deploy khi chủ repo yêu cầu rõ.
- Nếu đã có Supabase đang dùng, dừng quyết định đổi DB cho tới khi kiểm kê `allowed_users`, `vocab_notes`, `study_modes`, `chat_sessions`, `chat_messages`. Không chuyển lịch sử chat hay dữ liệu riêng mặc định. Tránh xây hai cơ chế đăng nhập và hai hệ đồng bộ cho cùng một tính năng.

## 9. Lộ trình triển khai và điểm dừng

| Giai đoạn | Kết quả bắt buộc | Khi nào coi là xong |
|---|---|---|
| **P0 — Nền đọc** | Sửa khởi động, quét danh mục, trang hai môn, tìm kiếm, reader, MathJax, ảnh/PDF, điều hướng cũ hợp lệ. | Mở được bài thật của cả 6 tuần Anh và 7 tuần Toán, kể cả các ngoại lệ. Thêm tệp mẫu không phải sửa HTML. |
| **P1 — Học được ngay** | Hôm nay, chọn tuần riêng, học tiếp, timer, checklist, ghi chú, đáp án, tự đánh giá 3 sao, SQLite, xuất JSON. | Hoàn thành hai hành trình ở mục 4 với phần học thủ công; tắt/mở server vẫn học tiếp. Chưa cần thẻ FSRS, tài khoản cloud hoặc AI. **Điểm dừng phiên đầu.** |
| **P2 — Ghi nhớ và sửa lỗi** | Tạo thẻ từ Word Power, FSRS, lưu cụm, sổ lỗi, luyện lại, sổ nghe sai, Leo dạng kịch bản. | Chọn từ trong bài → lưu → ôn → xem lịch; ghi lỗi một bài Toán → hôm sau làm lại đúng bài. |
| **P3 — Hai người, nhiều máy** | Danh tính, D1, đồng bộ, phục hồi JSON local, báo cáo người hướng dẫn và giao bài. | Hai thiết bị cùng hồ sơ nhận thay đổi; hồ sơ khác không đọc được dữ liệu riêng. Kiểm thử trước triển khai thật. |
| **P4 — Luyện đề và mở rộng** | Tra cả hai registry, câu đã duyệt có tự chấm, liên kết đoạn đọc/hình, lịch sử transcript, xuất từ cho IDE. | Làm một bộ câu Anh và một câu Toán nhiều ý, xem lại từng lần thử cùng nguồn gốc. |

## 10. Kiểm thử nghiệm thu để phiên sau tự xác minh

Các lệnh `content:check` và test mới dưới đây là **đầu việc cần bổ sung**. Hiện `package.json` chỉ có `dev` và `start`. Nếu chọn npm, ghi rõ cách cài sạch, phiên bản Node và lệnh thực tế trong README; ví dụ đích là `npm run content:check`, `node --test`, `npm run dev`.

### Trước khi bàn giao P0 + P1

- [ ] Cài mới và chạy được khi không có `.env`, API key, cloud hoặc repo nguồn bên cạnh. Nếu giữ Docker thì build và kiểm tra dữ liệu qua lần tạo lại container.
- [ ] Snapshot hiện tại: 6 tuần Anh, 20 cặp ngày + 2 cặp tuần; 7 tuần Toán, 12 homework, 12 chuyên đề. Báo cáo rõ tệp được lập chỉ mục, tệp loại ra và lý do. Số liệu thay đổi hợp lệ khi thêm học liệu.
- [ ] Chuỗi kiểm tra thật: Anh W01/D01 → W04/D01 → W06/Part 2; Toán W01 → W03 đủ 4 mục → W07/Thứ 4. Không có tuần rỗng giả, link `/day-01/` Toán giả, hoặc đếm đáp án thành bài mới.
- [ ] Đóng/mở lời giải thứ 4: hệ phương trình hiện đúng hai dòng và dấu phẩy thập phân. Thử `|A|` trong bảng ở `math/assessments/MISTAKE_LOG.md`, ảnh đề có đường dẫn `../images/`, một PDF gốc và đường dẫn có dấu cách. Link nội bộ ngoài manifest bị từ chối.
- [ ] Bài 7 trên lớp và Bài 7 homework có nháp, sao và trạng thái khác nhau. Sao bắt đầu 0/3, hoàn thành rồi bỏ chọn cập nhật đúng. Mở đáp án không tự đánh dấu đúng.
- [ ] Chuyển môn rồi quay lại, reload và khởi động lại server: đúng tuần, bài, bước, nháp, thời gian còn lại. Đổi ngày theo giờ Việt Nam và ngày không có bài đều có lối học tiếp.
- [ ] Tải JSON bằng trình duyệt, parse và so dữ liệu với thao tác vừa làm. DB lỗi phải hiện chưa lưu và không mất nội dung đang gõ.
- [ ] Kiểm tra ở 375px và desktop, tab bằng bàn phím, trình đọc không tràn ngang, không lỗi console. Lưu lại lệnh kiểm thử, kết quả thực tế và hạn chế còn lại.

### Các giai đoạn sau

- [ ] P2: trích đúng 100 dòng từ vựng ở mốc review, không lẫn bảng ngữ pháp; kiểm tra `health`/`unhealthy`, nhiều cụm một câu, lịch không mất khi sửa nghĩa. Hai lần chấm đồng thời không vượt giới hạn, đổi ngày lúc 00:00 Việt Nam.
- [ ] P2: `ERR-10` giữ Scheduled khi chưa đánh giá; `TRAP-01` không tự thành lỗi cá nhân. Leo vẫn dùng được khi từ chối mic; không gọi Gemini.
- [ ] P3: offline rồi kết nối lại, hai thiết bị sửa hai mục và cùng một mục, xóa rồi đồng bộ từ máy cũ, đổi tài khoản khi còn hàng đợi, nhập cùng JSON hai lần, đọc đủ nhiều trang lịch sử. Thử quyền trên API và URL tài sản trực tiếp.
- [ ] P4: đọc 391 + 112 bản ghi; 197 chỉ là số qua lọc cấu trúc Anh. Loại câu thiếu ngữ cảnh khỏi tự chấm. Mở đúng đề gốc có hình; không suy điểm Toán từ dữ liệu thiếu đáp án. Đổi thứ tự registry không làm đổi lịch sử câu.

**Thước đo thành công của bản đầu:** Bum mở web trên điện thoại, tự tìm được bài thứ 4, làm xong một bài, hiểu mình sai ở bước nào, chuyển sang Tiếng Anh rồi quay lại đúng chỗ. Người hướng dẫn thêm tuần sau vào Git mà không cần chạm vào HTML.
