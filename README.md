# 🚀 Bum Study Hub (Tiếng Anh & Toán Lớp 9 Ôn Thi Vào 10)

Chào mừng đến với **Bum Study Hub**!  
Kho học liệu thông minh được xây dựng riêng cho **Bum (14 tuổi)** nhằm trang bị kiến thức vững chắc và kỹ năng làm bài tự tin trước kỳ thi **Tuyển sinh vào lớp 10 THPT** với hai bộ môn trọng tâm: **Tiếng Anh** và **Toán Học**.

---

## 📂 Cấu Trúc Thư Mục Repository (Multi-Subject Architecture)

```
nephew-study/
├── english/                         # 🇬🇧 MÔN TIẾNG ANH (CEFR A1–A2)
│   ├── lessons/                     # Bài học hàng ngày (Hệ thống 2-file: Knowledge + Exercises)
│   │   ├── week-01-myself-tech-gaming/
│   │   ├── week-02-school-life-friends/
│   │   ├── week-03-past-adventures-stories/
│   │   ├── …
│   │   └── week-06-future-tech-linearthinking/  # 5 buổi Life in 2045
│   ├── exams/                       # Bộ đề thi vào 10 môn Tiếng Anh (PDF + Markdown + Ngân hàng câu hỏi)
│   ├── assessments/                 # Bài kiểm tra đánh giá & Sổ tay lỗi sai (MISTAKE_LOG.md)
│   └── flashcards/                  # Bộ flashcards từ vựng
│
├── math/                            # 📐 MÔN TOÁN HỌC (LỚP 9 & ÔN THI VÀO 10)
│   ├── topics/                      # Chuyên đề kiến thức trọng tâm (Căn thức, Đồ thị, Hệ PT, Vi-ét, Hình 9...)
│   ├── lessons/                     # Cặp kiến thức/bài tập theo tuần, buổi hoặc bài về nhà
│   │   └── week-01-can-thuc-dai-so/
│   ├── exams/                       # Bộ đề thi vào 10 môn Toán (Hà Nội, TP.HCM, Cần Thơ,...)
│   ├── assessments/                 # Sổ tay bẫy tử thần (MISTAKE_LOG.md) & Bài test định kỳ
│   └── cheatsheets/                 # Sổ tay công thức 1 trang (Đại số 9 & Hình học 9)
│
├── public/                          # Giao diện tiếng Việt, minh họa và trình đọc
├── src/content/                     # Quét, lọc, xử lý Markdown và đóng gói học liệu
├── src/domain/                      # API tiến độ, điều hướng và xác thực Access
├── config/                          # Ngoại lệ học liệu và câu hỏi luyện nói
├── migrations/                      # SQL dùng chung cho SQLite và D1
├── scripts/                         # Bộ công cụ số hóa OCR PDF, phân loại câu hỏi & tra cứu đề thi
├── server.js                        # Express và SQLite trên máy cá nhân
├── worker.js, cloudflare.config.ts   # Worker studyhub, Static Assets, D1 và Access
├── Dockerfile & docker-compose.yml  # Đóng gói và chạy môi trường tự động
└── AGENTS.md                        # Quy chuẩn sư phạm & hướng dẫn dành cho AI Pair Programmer
```

---

## Học trên web

Mở [studyhub.thangvo.workers.dev](https://studyhub.thangvo.workers.dev). Trên màn hình **Log in to Study Hub**, Bum chọn **Google ・ Study Hub** và dùng Gmail đã được cấp quyền. Nếu cần, nhập cùng địa chỉ vào ô **Email**, bấm **Send login code** rồi nhập mã nhận qua Gmail. Thành viên tài khoản Cloudflare chọn **Cloudflare**. Mỗi danh tính có tiến độ riêng; dùng cùng tài khoản trên điện thoại và máy tính để học tiếp. Bấm biểu tượng đám mây để tải thay đổi từ máy kia.

1. Tiếng Anh và Toán bắt đầu ở **Tuần 1**. Bấm số tuần trong **Bài học** hoặc vào **Hôm nay → Chọn tuần** để đổi. Study Hub tự lưu ngay, riêng từng môn theo tài khoản. Nhãn **Đang học** cho biết tuần hiện tại. Ngày học tính theo giờ Việt Nam.
2. Chọn môn → **Bài học**, **Tài liệu** hoặc **Luyện đề**. Có thể tìm không dấu bằng `Ctrl+K`. Bài tập về nhà nằm dưới phần trên lớp.
3. Làm trên giấy hoặc nhập nháp. Mở đáp án để tự kiểm tra, đánh dấu tiêu chí sao và nhấn **Hoàn thành**. Tích sao, hoàn thành và xem đáp án là ba thao tác độc lập.
4. Trong bài Anh, bấm vào từ trong bảng hoặc chọn cụm rồi **Lưu để ôn**. Luyện nói với Leo bằng câu hỏi biên soạn, nói trực tiếp hoặc gõ câu trả lời. Không cần mic hoặc API AI.
5. **Ghi lỗi** để hẹn ngày thử lại trong **Ôn lại**. **Tiến độ → Xuất JSON** tải bản sao cá nhân sau khi lưu xong. Khi hiện **Cần thử lại**, bấm để gửi lại hoặc chọn bản ghi khi hai thiết bị cùng sửa. Tệp JSON hiện là bản sao, chưa có chức năng nhập lại.

Để ôn bài cũ, mở một tuần từ **Tiến độ** hoặc tìm bài bằng `Ctrl+K`. Tuần đang học vẫn giữ nguyên đến khi em chủ động đổi. Study Hub nhớ vị trí đọc riêng từng tuần để em có thể quay lại học tiếp.

### Bắt đầu Tuần 1

- [Tiếng Anh · Game và thiết bị](english/lessons/week-01-myself-tech-gaming/week-overview.md): 5 buổi, mỗi buổi 5 từ và 5 câu trắc nghiệm tự chấm ở Part 1. Viết câu ở Part 2–3 rồi trả lời Leo ở Part 4. Cuối tuần ghép bốn mẫu câu thành lời giới thiệu của mình.
- [Toán · Căn bậc hai](math/lessons/week-01-can-thuc-dai-so/week-overview.md): học theo 5 chặng. Dùng **Mục lục** để đến từng chặng, làm trên giấy rồi mở lời giải ngay dưới mỗi bài. Bài 3.1 có liên kết đến PDF đề tham khảo để đối chiếu.

### Tuần 6 và Luyện đề tiếng Anh

- Vào **Tiếng Anh → Bài học → Tuần 6** (`#english/lessons?week=6`). [Life in 2045](english/lessons/week-06-future-tech-linearthinking/week-overview.md) có 5 buổi: dự đoán và kế hoạch, nhà thông minh, lịch xe, đọc hiểu Huế 2026, viết và nói tổng hợp. Mỗi buổi có hai phần chấm riêng (Part 1 và Part 4), câu viết có lời giải, bài nghe, Leo và bảng ba sao. [Đề cuối tuần](english/assessments/test-week-06.md) gồm 20 câu trắc nghiệm và 10 câu tự luận trong 45 phút.
- **Tiếng Anh → Luyện đề** (`#english/exams`) có 9 đề thi và 5 bài kiểm tra. Chọn A–D hoặc True/False ngay dưới từng câu. Bấm **Đã chọn** để mở bảng số câu và chuyển nhanh. Với đề có tự luận, viết ở **Nháp của mình** cuối đề hoặc trên giấy.
- Bấm **Nộp bài** để xem số câu đúng, sai, bỏ trống và tỉ lệ đúng trên **toàn bộ phần trắc nghiệm**. Câu bỏ trống không được điểm. Bấm số câu trong bảng kết quả để xem lựa chọn, đáp án đúng và giải thích tiếng Việt. **Đối chiếu đáp án cuối bài** để tự chấm phần viết. Đồng hồ bấm giờ thủ công theo thời lượng của đề.
- Lựa chọn và trạng thái nộp của lượt hiện tại được lưu riêng theo tài khoản, đề và phần. **Làm lại** xóa lựa chọn và kết quả của lượt đó, giữ nháp và ghi chú. Đánh dấu **Hoàn thành** độc lập với nộp bài.
- Có thể **Mở PDF gốc** để đối chiếu. Đề TP.HCM 2026 dùng đáp án tham khảo do Study Hub biên soạn. Đề Cần Thơ trong tệp 2026 có nội dung luyện tập thay hai hình bị thiếu ở câu 14–15. Các điều chỉnh khác với bảng đáp án PDF được ghi trong lời giải (Cần Thơ 2026 câu 13, Huế 2026 câu 14).

### Luyện nghe

1. **Hôm nay → Nghe DailyDictation** hoặc **Tiếng Anh → Luyện nghe** (`#english/listening`) nhúng [DailyDictation](https://dailydictation.com/) ngay trong trang. Chọn **Trang chủ**, **Kho bài nghe** hoặc một trong 6 bài gợi ý A1–A2. Nghe, gõ, bấm **Check** và **Replay** trong khung. Có thể mở toàn màn hình trên trình duyệt hỗ trợ hoặc **Mở tab mới**.
2. Để ôn câu khó, chép câu đã gõ và đáp án từ **Full transcript** vào **Ghi lại câu khó**. Xem từ thiếu, thừa và cần sửa. Bấm **Lưu câu** để đưa câu vào **Ôn lại → Sổ nghe sai**. Bôi đen cụm rồi bấm **Lưu cụm đã chọn** hoặc bấm **Phân tích transcript** để chuyển đáp án gốc sang trang riêng.
3. Mỗi bài gợi ý có nháp riêng. **Câu mới** xóa nháp hiện tại. Tích **Đã luyện bài này** để cập nhật **Tiến độ**. Khi quay lại sẽ mở bài gợi ý gần nhất. Study Hub không đọc câu trả lời, điểm hay thời gian bên trong khung DailyDictation.
4. **Nghe từ/câu** (`#english/listening?source=words`) cho phép chọn tuần, bài hoặc từ đã lưu. Chọn **Nghe từ** hoặc **Nghe câu**, nghe thường hoặc chậm rồi gõ đáp án. Điểm tính theo lần đầu; vị trí và điểm lưu riêng theo bộ từ và chế độ. Trong bài Anh, bấm biểu tượng loa để nghe hoặc **Luyện nghe** để vào đúng bộ từ.
5. **Tự nhập** (`#english/listening?source=custom`) dành cho câu tự soạn hoặc nguồn khác. Giọng đọc tiếng Anh của trình duyệt dùng để nghe lại câu và luyện từ vựng. Không cần micro hay khóa API.

### Từ vựng · Smart Review

- Mở **Hôm nay → Ôn từ vựng** hoặc **Tiếng Anh → Từ vựng** (`#english/vocabulary`). **Smart Review** mặc định bắt đầu bằng **Flashcard**. Có thể chọn thủ công từng dạng ở **Kiểu ôn**.

| Dạng | Cách học |
|---|---|
| Flashcard | Nghe phát âm, nhớ nghĩa rồi nhấn **Space** hoặc **Hiện đáp án**. Xem nghĩa, Plain English, cấu trúc, ví dụ và nghe cả câu. |
| Multiple Choice | Chọn một trong bốn nghĩa lấy từ kho thẻ. Xem đáp án và đối chiếu ngay với cách dùng đúng. |
| Điền từ | Điền cụm bị ẩn trong câu. Nhấn **Enter** để so với cụm gốc. |
| Active Recall · Việt → Anh | Nói bản tiếng Anh trước, có thể gõ nháp. So với câu mẫu theo cụm `/`. Cách nói khác vẫn có thể đúng. |
| Tự đặt câu | Dùng từ đang ôn để nói một câu về chính mình, sau đó nghe và so với ví dụ. |

- Sau khi xem đáp án, tự chấm bằng **1 · Again** (quên, quay về lật thẻ), **2 · Hard** (nghĩ lâu, giữ dạng), **3 · Good** (nhớ ngay) hoặc **4 · Easy** (dùng tự nhiên). Good và Easy tiến một bước trong Smart Review. Mỗi nút hiển thị khoảng ôn kế tiếp do FSRS tính với mục tiêu 90%. Chọn đáp án trắc nghiệm chưa ghi điểm FSRS.
- Thanh tiến độ đếm số lượt đã chấm trong buổi. Ôn thẻ đến hạn trước, sau đó ưu tiên thẻ đã lưu và tuần đang học. Mỗi tài khoản được học **10 thẻ mới/ngày** theo giờ Việt Nam. Chỉ lần tự chấm đầu tiên của mỗi thẻ tính vào hạn mức. Lịch ôn dựng lại từ lịch sử đánh giá riêng của tài khoản.
- **Kho thẻ** (`#english/vocabulary?deck=all`) tìm không dấu, lọc theo tuần hoặc nguồn kết hợp với **từ loại**, nghe từ và câu, lưu, sửa hoặc xóa thẻ cá nhân. Ví dụ: chọn **Tuần 6 → phrasal verb** để ôn *turn off* và hai cách dùng *pick up*. **Ôn tự do** giữ nhóm đã lọc và không đổi lịch FSRS.
- Từ loại nằm cạnh phiên âm: **predict** · **v** (động từ) · /prɪˈdɪkt/. Mở đáp án để xem họ từ: *prediction (n), predictable (adj)*. Thẻ **n/v** xuất hiện cả khi lọc danh từ lẫn động từ.
- Khi **Thêm thẻ** hoặc lưu từ bài nghe, em có thể chọn từ loại ngay hoặc lọc **Chưa phân loại** để bổ sung sau. Có sẵn ví dụ *keep me in the loop* (**idiom** · thành ngữ). Có thể bổ sung Plain English, cấu trúc và bản dịch để tập nói cả câu. Nếu thiếu bản dịch, Việt → Anh dùng nghĩa của từ.

### Phân tích transcript

Mở **Tiếng Anh → Transcript** (`#english/transcript`), dán tối đa 8.000 ký tự tiếng Anh hoặc bấm **Dùng ví dụ**. Trình duyệt chia lời thoại theo phần, mở rộng dạng viết tắt và cụm đã biên soạn, gợi ý mối quan hệ giữa các vế, ngắt nhịp `/` và đặt câu hỏi luyện nói. Chọn cụm tô màu để xem nghĩa hoặc bôi đen cụm bất kỳ trong một câu để lưu thẻ kèm ngữ cảnh. **Lịch sử phân tích** cho tìm, tiếp tục đúng phần và xóa bài; thẻ đã lưu độc lập với bài. Cả phân tích và ôn tập dùng dữ liệu cục bộ, không gọi Gemini. Văn bản, vị trí, thẻ và lịch sử ôn đồng bộ theo tài khoản và có trong **Tiến độ → Xuất JSON**.

### Thời gian học trên Study Hub

- **Hôm nay** hiển thị mục tiêu 60 phút/ngày, tổng từ thứ Hai và số ngày liên tiếp học ít nhất 1 phút. Trong **Tiến độ → Thời gian học**, chọn 7 hoặc 30 ngày, bấm vào một ngày để xem Tiếng Anh, Luyện nghe và Toán. Mốc nửa đêm theo giờ Việt Nam.
- Thời gian chỉ được ghi nhận giữa hai thao tác học cách nhau **tối đa 90 giây** ở trang đang hiện và có tiêu điểm: cuộn bài, nhập câu trả lời, bấm kiểm tra, ôn bài hoặc nghe giọng đọc. Nếu hai thao tác cách nhau 5 phút, bỏ cả 5 phút. Chuyển tab hoặc cửa sổ sẽ ngắt lượt ngay. Mở web, rê chuột hay chạy đồng hồ 25 phút không tự cộng thời gian. Đọc lâu hoặc làm bài trên giấy có thể được ghi nhận ít hơn thực tế.
- DailyDictation có thống kê riêng. Màn DailyDictation và tab ngoài không cộng giờ vào Study Hub. **Tiến độ → Luyện nghe** hiển thị số bài đã tự đánh dấu và số câu còn lưu trong sổ. Luyện từ vựng, câu tự nhập hoặc làm lại lỗi ngay trong Study Hub thuộc mục **Luyện nghe**.
- Các khoảng đã xác nhận được gom để lưu sau 30 giây hoặc khi rời bài. Bản sao JSON có khóa `active:ngày:mã-lô` và các bộ `[giây bắt đầu, giây kết thúc, môn]` tính từ đầu ngày. Bấm biểu tượng đám mây để nhận thêm dữ liệu từ máy khác. Báo cáo chỉ tính một lần những giây trùng nhau giữa các tab và thiết bị.

### Quản trị · Tiến độ của Bum

- Đăng nhập bằng tài khoản được cấp quyền, mở **Quản trị** (`#admin`) và bấm **Làm mới** để xem dữ liệu Bum đã đồng bộ. Nếu thấy **Chờ Bum đăng nhập**, hãy để Bum mở Study Hub bằng tài khoản của em rồi tải lại báo cáo.
- Xem thời gian học theo môn trong 7 hoặc 30 ngày. Mở từng tuần Tiếng Anh hoặc Toán để xem bài đã xong, số phần đã hoàn thành và số sao. Báo cáo còn có kết quả trắc nghiệm của lượt đang lưu, lượt ôn từ, lỗi cần ôn và số bài DailyDictation tự đánh dấu. Chỉ bài đã nộp mới tính vào tỉ lệ đúng.
- **Toán · Có thể làm trên giấy** là ước tính từ các khoảng tương tác đã đồng bộ. Báo cáo tìm khoảng trống **hơn 90 giây đến 30 phút** giữa hai lượt Toán liên tiếp trong cùng lô, bỏ khoảng có hoạt động xen vào từ thiết bị hoặc tab khác. Chỉ mở bài hay chỉ có một lượt học thì chưa đủ dữ liệu. Khoảng trống có thể là lúc giải bài, đọc đề hoặc nghỉ, nên hiển thị riêng theo ngày và không tính vào mục tiêu 60 phút. Bum không cần bật đồng hồ hay trả lời câu hỏi xác nhận.
- **Nhật ký học tập** lọc theo ngày (giờ Việt Nam), môn và nhóm **Bài học**, **Trắc nghiệm**, **Từ vựng**, **Luyện nghe**, **Sổ lỗi**. Bấm **Xem thêm** để xem tiếp. Nhật ký dùng thời điểm máy chủ lưu thay đổi thành công, có thể muộn hơn khi học ngoại tuyến. Các thao tác gộp trong một lần đồng bộ chỉ có một mốc; chuyển vị trí đọc trong cùng phần không tạo liên tiếp các mốc mở bài.
- Nhật ký chỉ ghi mốc học của tài khoản đã liên kết, từ khi tính năng được bật. Không ghi từng lần bấm phím, rê chuột, nội dung tự nhập hay lựa chọn từng câu. Mỗi mốc hết hạn sau **168 giờ**; việc xóa nhật ký không ảnh hưởng bài đã hoàn thành, điểm hiện tại, lịch FSRS hay thống kê thời gian.
- Quản trị viên chỉ xem báo cáo tổng hợp. Ghi chú, nháp, nội dung thẻ cá nhân, transcript và lựa chọn từng câu vẫn riêng tư. **Tiến độ**, đồng bộ và **Xuất JSON** luôn dùng tài khoản đang đăng nhập.

## Chạy local

Dùng Node.js 24 LTS và npm từ thư mục gốc. Không cần `.env`, Python, dịch vụ cloud hoặc repo khác.

```bash
npm ci
npm run dev
```

Mở [http://127.0.0.1:3000](http://127.0.0.1:3000) để học. Có thể đặt biến môi trường `PORT` và `STUDY_DB` trước khi chạy. Dữ liệu mặc định trong `.data/study.sqlite`, độc lập với D1 online.

Để xem báo cáo local, chạy `npm run dev -- --admin` ở cửa sổ thứ hai rồi mở [http://127.0.0.1:3002/#admin](http://127.0.0.1:3002/#admin). Dùng cùng `STUDY_DB` và hai cổng khác nhau. Hai tiến trình mô phỏng hai danh tính riêng, chỉ trang quản trị trên máy này được cấp quyền xem hồ sơ học ở cổng 3000.

### Docker
```bash
docker compose up -d --build
```

Mở [http://127.0.0.1:3001](http://127.0.0.1:3001). Dữ liệu SQLite trong volume `study-data` được giữ khi tạo lại container. `docker compose down -v` sẽ xóa volume.

## Thêm bài và kiểm tra

Các [workflow](.antigravity/workflows/) chạy trong IDE để **soạn học liệu**. Website đọc Markdown và cấu hình khi build. Bum dùng các nút trên web; không cần nhập lệnh `/...`, dùng dịch vụ AI hay sửa tệp.

| Công việc | Tiếng Anh | Toán |
|---|---|---|
| Lập kế hoạch | [Gom ý tưởng](.antigravity/workflows/add-next-week-material.md) → [Chọn chủ đề](.antigravity/workflows/suggest-next-week-curriculum.md) | [Chọn chuyên đề](.antigravity/workflows/suggest-math-curriculum.md) |
| Soạn bài | [Từng buổi](.antigravity/workflows/generate-daily-lesson.md) · [Lịch học](.antigravity/workflows/weekly-exercise-schedule.md) | [Theo tuần](.antigravity/workflows/generate-math-weekly-lesson.md) |
| Tạo đề | [Kiểm tra Anh](.antigravity/workflows/generate-weekly-assessment.md) | [Kiểm tra Toán](.antigravity/workflows/generate-math-weekly-assessment.md) |
| Chữa bài được gửi | [Chữa tiếng Anh](.antigravity/workflows/evaluate-daily-practice.md) | [Chữa Toán](.antigravity/workflows/evaluate-math-daily-practice.md) |
| Số hóa đề | [Đề Anh](.antigravity/workflows/classify-exam-questions.md) | [Đề Toán](.antigravity/workflows/classify-math-exam-questions.md) |

Hỗ trợ trong IDE: [Hội thoại](.antigravity/workflows/generate-daily-conversation.md), [Giải nghĩa từ](.antigravity/workflows/generate-vocabulary-definition.md), [Linearthinking](.antigravity/workflows/linearthinking.md).

### Quy ước chung khi soạn

- Đọc `AGENTS.md`, xác định môn và tuần đích. Tuần đang học của từng tài khoản khác với tuần cuối trong kho. Nếu soạn cho buổi kế tiếp của Bum, dùng tuần người hướng dẫn cung cấp. Chỉ chọn số lớn nhất + 1 khi cần **thêm tuần mới**.
- Ghi nháp, ý tưởng và nhận xét riêng ở `.data/authoring/<môn>/week-NN/` trên máy soạn (ngoài Git và website). Sổ lỗi, sao, nháp và bài nộp trên web thuộc từng tài khoản. Chỉ dùng phần người học chia sẻ; `MISTAKE_LOG.md` không tự đồng bộ với web. Không chép dữ liệu riêng vào bài, ghi tiến độ thay Bum hay dùng báo cáo quản trị làm bài nộp.
- Soạn Markdown trong `english/lessons/week-NN-…` hoặc `math/lessons/week-NN-…`. Hỗ trợ cặp tệp ngay dưới tuần, `day-NN/`, các phần đánh số, `week-overview.md` và `homework/thu-4.md` đến `thu-7.md`. Bài chưa phân loại vẫn có thể lên web. Thư mục `notes/` cũ trong tuần được loại khi đóng gói.
- Dùng liên kết tương đối từ tệp Markdown tới tài liệu hoặc PDF có trong [danh mục](src/content/catalog.js). Không liên kết tới ổ đĩa cá nhân, mã workflow, JSON hay hồ sơ riêng. Ngân hàng câu hỏi chỉ giúp tìm đề; kiểm tra lại PDF, ghi số đề, trang, câu và phân biệt đề tham khảo, đề chính thức, bài phỏng theo.
- Có thể đặt `id` ổn định trong YAML đầu tệp. Nếu đổi tên, đặt `overrides[đường_dẫn_mới].originalPath` bằng đường dẫn đầu tiên trong `config/curriculum.json` để giữ khóa tiến độ và tự chuyển hướng đường dẫn cũ. Khai báo thêm `aliases` cho các tên trung gian. Hai tệp tuần 6 cũ chuyển sang buổi 4, giữ khóa bài, nháp và bộ nghe. `overrides` cũng hỗ trợ `title`, `weekday` (1 = thứ hai), `rubric` gồm ba tiêu chí và `hints` theo mã bài. `config/leo.json` dùng khóa `tuần.ngày` hoặc `tuần`.
- Khi sửa bài đã học, giữ mã bước (`main`, `p1`, `b7`…), thứ tự câu, lựa chọn và từ gốc. Kết quả trắc nghiệm được tính từ lựa chọn lưu theo vị trí và đáp án hiện hành. Tạo bài mới nếu thay bằng bộ câu hỏi khác.

### Dữ liệu tương tác

- Bộ nghe lấy từ bảng có cột IPA trong `day-NN/01-knowledge.md` (125 dòng ở tuần 1–4 và 6). Ghi từ loại ngay trong ô từ gốc, ví dụ `**predict** *(v)*`, `**pick up** *(phrasal verb)*`, hoặc dùng cột `Type` riêng. Chọn theo nghĩa trong bài; ghi các từ liên quan ở cột `Word Family`. [Danh sách nhãn](public/js/word-types.js) dùng chung cho học liệu và thẻ cá nhân.
- Với bài theo tuần, khai báo `words` ở `overrides` của `01-knowledge.md` như tuần 5. Mỗi mục có `term`, `pos`, `ipa`, `meaningVi`, `example` và có thể thêm `wordFamily`. Giữ nguyên dạng từ trong câu, ví dụ từ gốc `health` nhưng trong câu là `unhealthy`. Nhãn `pos` tách khỏi `term`, nên việc sửa từ loại không đổi mã thẻ, phát âm hay đáp án điền từ.
- Bổ sung câu tập nói trong [english/flashcards/smart-review.md](english/flashcards/smart-review.md): `tuần.ngày` (hoặc `tuần`), từ gốc, Plain English, cấu trúc, câu mẫu chứa nguyên cụm và bản dịch. Dùng ` / ` giữa các cụm đọc, không ngắt giữa các từ của đáp án. Kho thẻ được tạo tại `/api/vocabulary`; ID phụ thuộc mã bài và từ, không phụ thuộc thứ tự bảng hoặc câu mẫu.
- Đề tuần đã soát: `<môn>/assessments/test-week-NN.md` tự vào **Luyện đề**. Với tuần có `day-NN/`, web còn gắn đề vào cuối danh sách buổi. Đề trắc nghiệm dùng YAML `quiz: 20` (số câu tự chấm), `written: 10` (nếu có tự luận) và `minutes: 45`. Viết `#### Question 1`, nội dung và bốn dòng `- A. ...` đến `- D. ...`. Sau `## ĐÁP ÁN` đặt lời giải dạng `- **Câu 1: B** Vì ...` trong `<details>`. Câu True/False dùng `T` hoặc `F` và không liệt kê hai lựa chọn. Đánh số liên tiếp, xếp tự luận sau phần trắc nghiệm. [Bộ chấm](src/content/quiz.js) kiểm tra số câu, lựa chọn, lời giải và đối chiếu bảng đáp án nếu có.
- Bài tập tiếng Anh theo buổi: [mẫu 4 phần](english/lessons/week-01-myself-tech-gaming/day-01/02-exercises.md) dùng `quiz: { p1: 5 }`; [mẫu 5 phần](english/lessons/week-06-future-tech-linearthinking/day-01/02-exercises.md) dùng `quiz: { p1: 5, p4: 2 }` và `dictation: dd-451`. Mỗi `## Part N` có một `<details>` riêng. Chỉ phần có mã trong `quiz` được chấm tự động. Leo hiện ở Part cuối khi mở riêng, dùng đúng ba cặp câu hỏi và gợi ý. Sau `## 3-Star Scorecard` đặt đúng ba dòng `- [ ] ...`.
- Chọn bài DailyDictation trong `config/dailydictation.json`. `path` là phần giữa `/exercises/` và `/listen-and-type` của bài hội thoại hoặc truyện ngắn. Số cuối đường dẫn là mã lưu tiến độ, ví dụ `.451` → `dd-451`.
- Toán: xem [mẫu chia chặng](math/lessons/week-01-can-thuc-dai-so/02-bai-tap-thuc-chien.md). Dùng KaTeX `$...$`, `$$...$$`, tiêu đề cho mục lục, `<details>` cho lời giải và `rubric` ba tiêu chí trong YAML. Các chặng chung một bước `main`; tách bài về nhà theo [quy tắc tách phần](src/content/sections.js).
- Tuần 7 Toán ghi 6 bài trên lớp ở tổng quan nhưng có 14 bài trong tệp chính. Website giữ đủ, phân biệt với 8 bài về nhà. Với tài liệu OCR lỗi, dùng **Mở PDF gốc**.

### Kiểm tra trước khi đưa lên web

Chạy từ gốc repo, xử lý cảnh báo của bài vừa soạn. Khởi động lại server cục bộ hoặc `docker compose restart app` để xem học liệu mới. Kiểm tra đúng tuần, đáp án, công thức và các liên kết trong bài. Chỉ commit và push khi người dùng yêu cầu; bản online cập nhật qua GitHub `main` và Workers Builds.

```bash
npm run content:check
npm run build:ci
npm run test:browser
```

`content:check` báo tệp loại, cảnh báo đường dẫn/công thức/lịch và thống kê. `build:ci` chạy `npm test`, `npm run build` rồi `npm run test:worker` trên gói vừa tạo với Miniflare, Access mô phỏng và D1 tạm. `test:browser` chạy riêng trên máy có Chrome (hoặc `CHROME_CHANNEL=msedge`), SQLite tạm và hai kích thước màn hình.

## Triển khai qua GitHub → Cloudflare Workers Builds

**Workers Builds theo dõi nhánh [`main`](https://github.com/thavo914/Bum-english/tree/main) trên GitHub.** Chạy các kiểm tra trên trước khi đưa mã lên GitHub. Không deploy trực tiếp từ máy cá nhân.

Trong Cloudflare → `studyhub` → **Settings → Build**, cấu hình cho nhánh `main`:

| Thiết lập | Giá trị |
| --- | --- |
| Thư mục gốc | `/` |
| Build command | `npm run build:ci` |
| Deploy command (chỉ chạy trên Cloudflare) | `npx cf deploy --prebuilt --message GitHub:main@$WORKERS_CI_COMMIT_SHA` |
| Preview cho nhánh khác | Tắt |

Workers Builds chỉ triển khai khi các bước kiểm thử và build thành công. Kiểm tra SHA trong **Builds** và thông điệp phiên bản trong **Deployments** trùng với commit trên GitHub. Mở trang bằng cửa sổ ẩn danh để kiểm tra chuyển hướng đăng nhập. Nếu build lỗi, xem log, sửa rồi đưa thay đổi lên GitHub hoặc thử lại chính build đó khi lỗi do hạ tầng.

### Khi đã push nhưng không thấy build

Kiểm tra quyền của [Cloudflare Workers and Pages](https://github.com/settings/installations) với `Bum-english` và nhánh `main` trong **Settings → Build**. Xem commit mới nhất và lịch sử build bằng PowerShell. Cột `Trigger` cho biết nguồn kích hoạt: `manual` là chạy thủ công, kể cả khi SHA trùng với `main`.

```powershell
$sha = (git ls-remote origin refs/heads/main).Split("`t")[0]
$tag = (cf workers get studyhub | ConvertFrom-Json).id
$sha
(cf builds list --worker $tag | ConvertFrom-Json) |
  Select-Object status, build_outcome, @{N='Trigger'; E={$_.build_trigger_metadata.build_trigger_source}},
    @{N='SHA'; E={$_.build_trigger_metadata.commit_hash}}
```

Chỉ khi `$sha` đúng là commit cần phát hành và chưa có build cho SHA đó, dùng `cf builds create $tag --branch main --commit-hash $sha`. Lệnh này yêu cầu Cloudflare tải mã từ GitHub và chạy quy trình trên. Sau đó đối chiếu lại SHA ở **Deployments**.

### Cấu hình Worker và D1

Worker `studyhub` sử dụng D1 `studyhub-progress`. Mọi request đi qua Worker trước Static Assets; Worker xác minh JWT, hostname và tài khoản. Preview URL bị tắt. `ACCESS_AUD` trong `cloudflare.config.ts` phải khớp với ứng dụng Cloudflare Access **Study Hub** trên đúng hostname `studyhub.thangvo.workers.dev`. Khi chuyển ứng dụng Access, phối hợp đổi hostname với lần phát hành Worker tương ứng; khác audience sẽ trả về 403.

Để vào [Study Hub](https://studyhub.thangvo.workers.dev), Bum chọn **Google ・ Study Hub** rồi chọn tài khoản Google đã được cấp quyền. Nếu cần, nhập cùng địa chỉ email và chọn **Send login code** để nhận mã dùng một lần.

Ứng dụng Access **Study Hub** dùng ba chính sách Allow: **Cloudflare account members**, **Study Hub - Bum (Google)** và **Study Hub - Bum** (One-time PIN). Hai chính sách của Bum đều giới hạn đúng địa chỉ email và phương thức đăng nhập tương ứng, chỉ gắn vào ứng dụng này. Quản lý email và thông tin OAuth trong Access, không lưu vào mã nguồn. Để thu hồi quyền, gỡ cả hai chính sách của Bum và thu hồi phiên đăng nhập của người học.

Sau khi `npm ci`, dùng CLI `cf` (có thể thay `cf` bằng `npx cf`). Khi có migration mới, thử `cf d1 migrations apply <id-D1-trong-cloudflare.config.ts> --local` trước, rồi mới áp dụng cùng lệnh bỏ `--local` cho D1 thật. Không cần migration khi chỉ thêm bài.

Nhật ký cần `0003_study_events.sql` trước khi phát hành. `GET /api/admin/events` kiểm tra lại quyền mỗi lần lọc hoặc phân trang, loại ngay bản ghi đã đủ 7 ngày. Cron của Worker và tiến trình local dọn bảng `study_events` mỗi phút, kể cả khi không có người truy cập. SQLite cũng dọn khi mở lại máy chủ. Kiểm tra Cron sau khi phát hành qua Workers Builds.

### Cấp và thu hồi quyền xem báo cáo

Cloudflare Access kiểm tra quyền vào website. Quyền xem báo cáo do người vận hành cấp riêng trong D1 sau migration `0002_study_roles.sql`. Mặc định mọi người chỉ xem được tiến độ của chính mình, kể cả thành viên Cloudflare. Worker kiểm tra cả email và ID người dùng (`sub`) trong JWT đã xác minh ở mỗi lần đọc `GET /api/admin/progress`.

Để thiết lập lần đầu, người quản trị cần đăng nhập Study Hub ít nhất một lần. Chạy PowerShell sau với đúng tài khoản Cloudflare và ID D1 trong `cloudflare.config.ts`. Nhập email quản trị và email đúng theo chính sách Access của Bum, không ghi vào mã nguồn:

```powershell
$db = Read-Host 'ID D1 studyhub-progress'
$adminEmail = (Read-Host 'Email quản trị').Trim().ToLowerInvariant()
$bumEmail = (Read-Host 'Email của Bum').Trim().ToLowerInvariant()
$admins = @((cf zero-trust access users list --email $adminEmail | ConvertFrom-Json) |
  Where-Object { $_.email -eq $adminEmail })
if ($admins.Count -ne 1 -or !$admins[0].id -or !$bumEmail -or $bumEmail -eq $adminEmail) {
  throw 'Cần một tài khoản quản trị Access duy nhất và một email học sinh riêng.'
}
$sql = "INSERT INTO study_roles(role,email,subject) VALUES ('admin',?,?),('bum',?,NULL)"
cf d1 query $db --sql $sql --params $adminEmail ($admins[0].id) $bumEmail
```

Lần đầu Bum mở ứng dụng sau khi cấp quyền, Worker gắn `sub` đã xác minh với email học sinh đang chờ. Báo cáo đọc cả tiến độ cũ của đúng `sub` đó. Nếu xóa rồi tạo lại người dùng Access, cần kiểm tra lại liên kết vì `sub` có thể đổi; ứng dụng không tự chuyển hồ sơ. Để thu hồi quyền xem, chạy `cf d1 query $db --sql "DELETE FROM study_roles WHERE role='admin'"`. Lần đọc báo cáo tiếp theo sẽ bị từ chối, dữ liệu học vẫn còn.

---

## 📝 Công Cụ Tra Cứu Đề Thi Tuyển Sinh Vào 10
Tra cứu 390+ câu hỏi đề thi vào 10 chính thức đã được phân loại:
```bash
# Thống kê phân bố câu hỏi
py scripts/query_registry.py --stats

# Lọc câu hỏi ngữ pháp trình độ A2
py scripts/query_registry.py --category grammar --level A2 --limit 5

# Tạo bài tập trắc nghiệm ngẫu nhiên cho Bum
py scripts/query_registry.py --category grammar --level A2 --random --limit 10 --export-quiz "english/assessments/bum-quiz.md"
```
