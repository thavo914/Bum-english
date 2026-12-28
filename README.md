# 🚀 Study Hub (Tiếng Anh nền tảng & Toán)

**Study Hub** hỗ trợ học tiếng Anh nền tảng, luyện nghe, từ vựng, transcript và Toán. Giao diện và quyền Gemini không gắn với hồ sơ Bum. Giữ nguyên bộ học liệu, đề thi, dữ liệu học và lịch sử FSRS.

Gemini là công cụ tùy chọn, chỉ gửi nội dung khi người dùng chủ động bấm Phân tích, không hỏi lại bằng hộp xác nhận. Việc vận hành tuân thủ [điều khoản Gemini API](https://ai.google.dev/gemini-api/terms); bỏ nhãn tuổi không thay đổi chính sách Access đang áp dụng.

---

## 📂 Cấu Trúc Thư Mục Repository (Multi-Subject Architecture)

```
nephew-study/
├── english/                         # 🇬🇧 MÔN TIẾNG ANH (CEFR A1–A2)
│   ├── lessons/                     # Bài học hàng ngày (Hệ thống 2-file: Knowledge + Exercises)
│   │   ├── week-07-city-traffic-connectors/
│   │   ├── week-08-environment-energy-passive/
│   │   ├── week-09-travel-stories-reported/
│   │   └── week-10-full-exam-sprint/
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

Ứng dụng ở [studyhub.thangvo.workers.dev](https://studyhub.thangvo.workers.dev), đăng nhập bằng tài khoản có quyền Access. Thành viên tài khoản Cloudflare dùng nút **Cloudflare**. Mỗi danh tính có tiến độ riêng; dùng cùng tài khoản trên điện thoại/máy tính và bấm đám mây để đồng bộ.

1. Tiếng Anh dùng **Tuần 1–4**, bắt đầu 28/12/2026; tuần mặc định là **Tuần 1**. Toán giữ nguyên. Đường dẫn kỹ thuật 7–10 giữ nguyên để bảo toàn ID, nhưng bài học, bộ lọc và nguồn thẻ đều hiển thị 1–4. Bấm số tuần trong **Bài học** hoặc vào **Hôm nay → Chọn tuần** để đổi; không ghi đè lựa chọn đã lưu của tài khoản.
2. Chọn môn → **Bài học**, **Tài liệu** hoặc **Luyện đề**. Có thể tìm không dấu bằng `Ctrl+K`. Bài tập về nhà nằm dưới phần trên lớp.
3. Làm trên giấy hoặc nhập nháp. Mở đáp án để tự kiểm tra, đánh dấu tiêu chí sao và nhấn **Hoàn thành**. Tích sao, hoàn thành và xem đáp án là ba thao tác độc lập.
4. Trong bài Anh, bấm vào từ trong bảng hoặc chọn cụm rồi **Lưu để ôn**. Luyện nói với Leo bằng câu hỏi biên soạn, nói trực tiếp hoặc gõ câu trả lời. Không cần mic hoặc API AI.
5. **Ghi lỗi** để hẹn ngày thử lại trong **Ôn lại**. Di chuột lên **🔥** để xem tiến độ; điện thoại chạm để mở/đóng, bàn phím focus/Enter và Escape. Popup có **Xuất JSON**, thời gian 7/30 ngày, tuần học và ghi chú. Không còn mục Tiến độ/thanh chuỗi riêng; liên kết cũ `#progress` chuyển về Hôm nay và mở popup. Có thể xuất JSON từ Hồ sơ như trước.

Để ôn bài cũ, mở một tuần từ **Tiến độ** hoặc tìm bài bằng `Ctrl+K`. Tuần đang học vẫn giữ nguyên đến khi em chủ động đổi. Study Hub nhớ vị trí đọc riêng từng tuần để em có thể quay lại học tiếp.

### Bắt đầu giáo trình mới

- [Tiếng Anh · Tuần 1](english/lessons/week-07-city-traffic-connectors/week-overview.md): 5 ngày, mỗi ngày **20 phút Input + 20 phút Output** độc lập. Thứ Hai–Thứ Năm nạp 6 thẻ (4 vocab, 1 grammar, 1 structure); Thứ Sáu 0 thẻ mới. Toàn bộ Tuần 1–4 có **96 thẻ học liệu chung**, rút từ 9 đề thi trong thư viện. [Chi tiết chuyển giáo trình và D1](study-web/EXAM_COURSE.md).
- [Toán · Căn bậc hai](math/lessons/week-01-can-thuc-dai-so/week-overview.md): học theo 5 chặng. Dùng **Mục lục** để đến từng chặng, làm trên giấy rồi mở lời giải ngay dưới mỗi bài. Bài 3.1 có liên kết đến PDF đề tham khảo để đối chiếu.

### Tuần 1–4 và Luyện đề tiếng Anh

- Vào **Tiếng Anh → Bài học → Tuần 1** (`#english/lessons?week=1`). Bốn tuần lần lượt học City/Traffic/Connectors, Environment/Energy/Passive, Travel/Stories/Reported Speech và Full Exam Sprint. Mỗi ngày có câu nguồn và đáp án tham khảo. [Mini-test Tuần 1](english/assessments/test-week-07.md): 8 trắc nghiệm + 4 tự luận trong 15 phút; 5 phút cuối viết 50–60 từ. Tự cộng /12, không nhầm điểm tự chấm /8 là /12.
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
- Thanh tiến độ đếm số lượt đã chấm trong buổi. Ôn thẻ đến hạn trước; tối đa **8 thẻ mới/ngày** theo giờ Việt Nam (6 thẻ bài học + tối đa 2 thẻ nghe). Thẻ giáo trình không xuất hiện mới trước ngày dự kiến; thứ Sáu–Chủ Nhật chỉ ôn thẻ đã học. Đây là giới hạn hàng chờ trên giao diện, không tự ghi điểm hay sự kiện học.
- **Kho thẻ** (`#english/vocabulary?deck=all`) tìm không dấu, lọc theo tuần/nguồn, nhóm, CEFR và **từ loại**. Ví dụ: chọn **Tuần 2 → phrasal verb** để ôn *turn off, look for, cut down on*. **Ôn tự do** giữ đúng nhóm lọc và không đổi FSRS. Thẻ cũ đã ôn vẫn dùng ID/lịch sử cũ, không đưa lại cả giáo trình đã gỡ vào hàng thẻ mới.
- Từ loại nằm cạnh phiên âm: **predict** · **v** (động từ) · /prɪˈdɪkt/. Mở đáp án để xem họ từ: *prediction (n), predictable (adj)*. Thẻ **n/v** xuất hiện cả khi lọc danh từ lẫn động từ.
- Khi **Thêm thẻ** hoặc lưu từ bài nghe, em có thể chọn từ loại ngay hoặc lọc **Chưa phân loại** để bổ sung sau. Ví dụ thêm thẻ là *after school* (**prep phrase** · cụm giới từ). Có thể bổ sung Plain English, cấu trúc và bản dịch để tập nói cả câu. Nếu thiếu bản dịch, Việt → Anh dùng nghĩa của từ.
- **Kho thẻ:** hỗ trợ ba nhóm **Từ vựng / Ngữ pháp / Cấu trúc câu**, bộ lọc nhóm và **Level CEFR A1–C2**. Level chưa đánh giá không tự gán; ví dụ thêm thẻ mặc định là *after school*. Plain English/Level nằm ở form chính để dễ bổ sung.
- Có **Sửa thẻ / Xóa thẻ** ngay trong lượt ôn; nút Xóa cũng dùng được với thẻ gốc trong Kho thẻ. Xác nhận rồi chuyển vào **Đã xóa**, có thể **Khôi phục thẻ**. Giữ học liệu gốc, ID và log FSRS; thẻ đã gỡ không tự xuất hiện lại sau build. Các bản trùng tuyệt đối được nêu rõ số lượng trước khi gỡ; cùng từ khác nghĩa/ví dụ vẫn độc lập.
- **Kiểm tra thẻ thiếu thông tin và cụm lặp** trong Kho thẻ chỉ gợi ý, không tự sửa/xóa. Từ khóa tìm không dấu và các bộ lọc được giữ khi tải lại hoặc quay về từ **Ôn tự do**; lượt ôn tự do chỉ dùng đúng những thẻ đang khớp, không đổi lịch FSRS. `npm run study:audit` rà học liệu nguồn mà không gọi AI. Xem [tài liệu chuyển chức năng từ Miscellaneous](study-web/VOCABULARY_PORT.md) về mô hình, các tệp thay đổi, đồng bộ và kiểm thử.

### Transcript & Audio

**Xem thử không cần Gemini key:** chạy `npm run dev:demo`, mở [demo local](http://127.0.0.1:3001/#english/transcript?id=00000000-0000-4000-8000-000000000d01), rồi bấm **Phân tích transcript**. Banner **DEMO LOCAL** chỉ rõ kết quả soạn sẵn, không phải phản hồi Gemini. Chỉ hỗ trợ bài mẫu “Đổi lịch trận đấu” và nút **Dùng ví dụ**; không giả lập phân tích văn bản khác. Server demo chỉ nghe ở `127.0.0.1:3001`, dùng DB/audio riêng dưới `.generated/local-demo/`, không đọc `.env`, không gửi request provider, không thay dữ liệu local chính hoặc production. `npm run dev` vẫn giữ nguyên: thiếu key thì nút phân tích bị tắt, không fallback sang demo.

Mở **Tiếng Anh → Transcript** (`#english/transcript`), dán tối đa 8.000 ký tự tiếng Anh hoặc bấm **Dùng ví dụ**, chọn model rồi bấm **Phân tích transcript**. Đây là một thao tác dùng **Gemini**: bấm là chạy, không có hộp xác nhận; ứng dụng tự lưu lời thoại, chờ đồng bộ thành công rồi mới gọi model. Không còn bước/nút phân tích cục bộ hay fallback giải thích tự tạo. Lỗi lưu không gọi model và giữ bản nhập để thử lại. Mở lịch sử hoặc chỉ sửa nội dung không tự gọi model. Văn bản, vị trí, thẻ và lịch sử ôn đồng bộ theo tài khoản và có trong **🔥 → Xuất JSON**.

- **Kho bài nghe**: tìm không dấu theo tiêu đề/mã bài/lời thoại, lọc nhóm hoặc bài có audio, sắp theo lần cập nhật. C1/C2/N1/N2 trong danh sách là bốn dấu **Chép lần 1/2, Nghe lại lần 1/2**, không phải trình độ CEFR.
- **Playlist**: chọn nhiều audio hoặc tối đa bốn bài học chưa đủ N1/N2. Lựa chọn đồng bộ theo tài khoản; lọc thư viện không làm đổi hàng đợi đang phát. Audio lỗi được bỏ qua khi bật phát nối tiếp. Trình phát ghim trong trang transcript; chuyển sang trang khác sẽ dừng và giải phóng audio.
- **Thêm bài**: nhập tên/nhóm/mã, chọn audio đã lưu hoặc đính kèm tệp riêng. Audio tối đa 15 MB, giữ 90 ngày, không gửi sang Gemini. Tải lỗi giữ bản nhập và dùng lại ID tệp khi thử lại; có thể lưu/gắn audio riêng cho bài đã có.
- **Đọc và luyện nói**: phần phân tích luôn chia hai cột: **Bản gốc + từ/cụm cần học** bên trái, **Plain English · A2–B1 + giải nghĩa bằng tiếng Anh đơn giản** bên phải. Gemini được yêu cầu viết lại toàn bộ lời thoại bằng từ quen thuộc/câu ngắn hơn, không tóm tắt hoặc đổi thông tin, điều kiện, người nói. Tô màu theo metadata thật; giữ lưu thẻ từ vùng chọn, **Chunked Transcript** và nháp **Storytelling**. Chưa có kết quả thì cột phải báo trống và cho bấm Phân tích, không tự tạo nội dung.
- Khi mở bài đã lưu, khung **Hội thoại gốc · Chỉnh sửa bài** mặc định thu gọn; model/nút Phân tích vẫn hiển thị. Bài mới mở sẵn khung nhập. Kết quả Gemini cũ vẫn đọc nguyên trạng, không tự gọi lại model; muốn áp dụng prompt A2–B1 mới cho bài cũ thì chủ động phân tích lại.

Mỗi phần cho phép tối đa **30 câu hoặc 3.000 ký tự nội dung** (trước đây 6 câu/1.200 ký tự), giúp hội thoại ngắn như bài TOEIC mẫu giữ trong một phần. Bài dài hơn vẫn được chia và giữ đủ nội dung. Transcript cũ tự hiển thị theo giới hạn mới; nếu vị trí đã lưu vượt số phần mới thì hiển thị phần cuối hợp lệ, không sửa/xóa văn bản hoặc lịch sử đã lưu.

Bôi đen từ/cụm trong phần phân tích sẽ hiện pop-up **Lưu từ/cụm từ** ngay phía trên vùng chọn (nếu sát đầu màn hình thì hiện bên dưới). Pop-up bám theo chữ khi cuộn, không tràn mép màn hình; bấm ra ngoài hoặc `Esc` để ẩn. Có thể dùng `Tab` để chọn nút, rồi `Enter` để mở form lưu. Cụm được lưu kèm ngữ cảnh và dùng chung cơ chế đồng bộ D1 theo tài khoản.

### Gemini tùy chọn

Xem [phạm vi, cấu hình, validation, D1/CAS và kiểm thử](study-web/GEMINI_ANALYSIS.md). Mọi người dùng đã đăng nhập đều thấy nút, không cần danh sách cấp quyền theo hồ sơ. Thiếu API key thì nút bị vô hiệu hóa và báo rõ **Gemini chưa cấu hình**. Không xóa bảng người dùng hay dữ liệu cũ.

- Có **Phân tích từ vựng bằng Gemini** trong form thêm/sửa thẻ, nút **Phân tích transcript** ở trang transcript và **Phân tích lại · Gemini** trong lịch sử. Chỉ gọi khi bấm nút, không có popup hỏi lại; thông tin gửi nội dung/phí nằm ngay cạnh nút. Thiếu key thì nút bị vô hiệu hóa, không dùng phân tích cục bộ thay thế. Không tự tạo thẻ hàng loạt, không chat/TTS/STT.
- **Model mặc định: `gemini-helium`**. Đổi tại ô **Model Gemini** ở trang Transcript hoặc form thẻ: Helium, 3.5 Flash-Lite, Neon, Carbon. Lựa chọn đồng bộ riêng theo tài khoản; chọn **Mặc định** để quay về cấu hình server. Đổi lựa chọn không gọi API hay sửa kết quả/lịch ôn cũ. Một lượt nhiều phần giữ nguyên model lúc bắt đầu, kể cả khi tiếp tục sau lỗi.
- `GEMINI_MODEL` là biến Text phía server (có thể đổi mặc định); `GEMINI_API_KEY` là Secret, không gửi về trình duyệt. Server chỉ chấp nhận model trong danh sách hỗ trợ hoặc model mặc định hợp lệ do người vận hành cấu hình; không nhận URL/provider tùy ý và không tự fallback khi lỗi/quota.
- Kết quả Gemini luôn phải đủ cụm, nhóm, nghĩa Việt, Plain English, CEFR, loại chi tiết, ví dụ và nguồn; grammar/structure cần pattern. Form nhập tay giữ tương thích mặc định. Muốn bắt buộc metadata đầy đủ khi lưu/sửa thủ công, đặt `REQUIRE_COMPLETE_CARD_METADATA=true` phía server, độc lập với quyền dùng Gemini.
- Phân tích lại thay từng phần đã kiểm tra/lưu D1 thành công, giữ phần cũ khi lỗi/dừng. Retry kết quả đang giữ không gọi lại model; CAS ngăn ghi đè/tạo lại transcript đã đổi/xóa. Kết quả chưa lưu chỉ giữ trong bộ nhớ phiên; đừng reload trước khi thử lưu lại.
- Thẻ/học liệu legacy vẫn đọc/xóa/khôi phục được. Không sửa thầm ID hoặc lịch FSRS. Kiểm thử tự động chỉ dùng mock, không tiêu quota Gemini thật.

### Công cụ hợp nhất từ nhánh v2

Xem [bảng đối chiếu và quyết định hợp nhất](study-web/PLATFORM_V2_MERGE.md). Giữ dữ liệu, học liệu và quản trị của main; phát hành theo quy trình GitHub → Workers Builds bên dưới.

- **Luyện 25 phút** (`#english/practice`): năm chặng sửa lỗi, phản xạ, biến đổi câu, nói O-R-E-O và ghi lỗi nhanh. Nháp tự lưu; mẫu câu là bài tự soạn, không tự chấm FSRS.
- **Ngữ pháp** trong **Từ vựng**: thẻ mẫu được biên soạn và thẻ tự thêm, cùng lịch FSRS/hạn mức 10 thẻ mới với thẻ từ. Không quét ghi chú riêng của người soạn.
- **Phát âm** (`#english/pronunciation`): nghe giọng máy, ghi âm cục bộ và tự nghe lại. Azure là tùy chọn: đặt key/region trong `.env` local theo `.env.example`, khởi động lại server. Secret đã gắn trên Cloudflare không tự đồng bộ về máy và không thể tải lại giá trị qua API. Không dán key vào chat hay Git. Chỉ gửi văn bản hoặc bản ghi khi chủ động bấm nút tương ứng; chấm bản ghi cần đánh dấu cho phép. Chưa cấu hình local thì không chấm, không tạo điểm giả.
- **Audio** (`#english/audio`): tải tệp có quyền sử dụng vào kho riêng, tối đa 15 MB, giữ 90 ngày. Chỉnh tốc độ/âm lượng, lặp, playlist và A–B. Local lưu `.data/audio/`, không kết nối hoặc sửa kho R2 online đang có.
- **Transcript**: thêm tên, nhóm, mã bài, bốn dấu chép/nghe, nháp kể lại, gắn audio và ẩn chữ khi nghe. Xóa transcript không xóa thẻ hay audio riêng.
- **Luyện nghe → Lịch nghe**: tự ghi chép mới, chép lại và nghe lại Short Stories; không lấy điểm hoặc nội dung từ iframe DailyDictation.
- **Pomodoro 🍅** ở góc phải thanh đầu trang, cạnh chỉ báo chuỗi **🔥**: 15/25/40 phút hoặc nghỉ 5/15 phút, nhớ trạng thái qua chuyển trang. Không tự cộng thời gian học hoặc tăng chuỗi ngày. Bấm biểu tượng đám mây để đồng bộ; di chuột hoặc dùng trình đọc màn hình để biết trạng thái lưu.

Bản xuất JSON chứa nháp, metadata và lịch chấm mới, **không chứa audio**. Không chạy migrations từ nhánh v2 lên DB của main. Chưa chuyển dữ liệu riêng đã từng học bằng app v2 khi chưa có bản sao được người dùng cung cấp.

### Lưu tiến độ và đồng bộ nhiều thiết bị

- Trên website Cloudflare, **D1 `studyhub-progress` là nơi lưu tiến độ chính**, trong bảng `learning_progress`, tách theo tài khoản đăng nhập. Bài đã học, sao, điểm trắc nghiệm, nháp/ghi chú, tuần học, vị trí đọc, thẻ và lịch ôn, Daily Practice, lịch nghe và trạng thái Pomodoro đều đi qua API để lưu vào D1. Chuỗi 🔥 được tính từ các khoảng tương tác đã lưu, không lưu riêng trong trình duyệt.
- Dùng **cùng tài khoản trên cùng website** ở các thiết bị. Khi mở/tải lại trang, ứng dụng đọc tiến độ máy chủ; nếu trang đã mở sẵn, bấm biểu tượng đám mây hoặc **Hồ sơ → Đồng bộ tiến độ** để lấy thay đổi từ máy khác. Chờ trạng thái **Đã lưu** trước khi đổi máy.
- `localStorage` chỉ là hàng đợi tạm theo tài khoản khi thay đổi chưa gửi được. Có mạng trở lại thì tự gửi; nếu hai máy sửa cùng một mục, ứng dụng kiểm tra phiên bản và cho chọn bản cần giữ thay vì âm thầm ghi đè nháp. Xóa bộ nhớ trình duyệt không xóa dữ liệu đã đồng bộ, nhưng có thể mất thay đổi còn nằm trong hàng đợi.
- Bản `localhost` dùng SQLite `.data/study.sqlite` riêng, **không tự đồng bộ với D1 production**. File audio riêng dùng R2 khi cấu hình trên Worker, không nhét dữ liệu nhị phân vào D1.

### Thời gian học trên Study Hub

- Thanh **🔥 ngày liên tiếp** ở đầu trang cho biết số phút đã học và còn thiếu để giữ chuỗi. Đủ **10 phút tương tác/ngày**, cộng dồn Tiếng Anh, Toán và luyện nghe trong Study Hub, được tính một ngày. Chưa đủ hôm nay vẫn giữ chuỗi đến hôm qua cho tới hết ngày; bỏ lỡ cả một ngày thì chuỗi ngắt. Chuỗi tính lại từ thời gian đã ghi, không sửa/xóa dữ liệu học cũ.
- **Lưu chuỗi:** nguồn dữ liệu là các khoảng thời gian `active:<ngày>:<mã-lô>` trong bảng D1 `learning_progress` (database `studyhub-progress`, binding `DB`), riêng theo tài khoản. Không dùng bộ đếm chuỗi chỉ ở localStorage. Ngay khi tổng thời gian xác nhận đủ **600 giây**, ứng dụng lưu và gửi đồng bộ ngay, không chờ chu kỳ 30 giây; khi rời trang cũng gửi phần đã xác nhận. Nếu offline, hàng đợi localStorage giữ bản ghi để gửi lại khi có mạng. Chỉ trạng thái **Đã lưu** mới xác nhận server đã nhận; chuỗi có thể hiện tạm theo dữ liệu đang chờ. Bản Express local dùng SQLite riêng, không tự ghi vào D1 online.
- **Hôm nay** vẫn có mục tiêu riêng 60 phút/ngày và tổng từ thứ Hai. Trong **Tiến độ → Thời gian học**, chọn 7 hoặc 30 ngày, bấm vào một ngày để xem Tiếng Anh, Luyện nghe và Toán. Mốc nửa đêm theo giờ Việt Nam.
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

Dùng Node.js 24 LTS và npm từ thư mục gốc. Học bình thường không cần `.env`, Python, dịch vụ cloud hoặc repo khác; `.env` chỉ cần nếu tự cấu hình Azure Speech hoặc Gemini.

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
- Có thể đặt `id` ổn định trong YAML đầu tệp. Nếu chỉ đổi tên, đặt `overrides[đường_dẫn_mới].originalPath` bằng đường dẫn đầu tiên trong `config/curriculum.json`; dùng `aliases` cho tên trung gian. Khi thay bằng giáo trình khác, tạo ID mới, không tái sử dụng ID bài cũ. `overrides` hỗ trợ `title`, `weekday` (1 = thứ hai), `rubric`, `hints`. `config/leo.json` dùng khóa `tuần.ngày` hoặc `tuần`.
- Khi sửa bài đã học, giữ mã bước (`main`, `p1`, `b7`…), thứ tự câu, lựa chọn và từ gốc. Kết quả trắc nghiệm được tính từ lựa chọn lưu theo vị trí và đáp án hiện hành. Tạo bài mới nếu thay bằng bộ câu hỏi khác.

### Dữ liệu tương tác

- Bộ thẻ lấy từ bảng IPA trong `day-NN/01-knowledge.md`: 96 dòng Tuần 1–4 (đường dẫn kỹ thuật 7–10); Thứ Sáu không có bảng thẻ. Dùng đúng 9 cột Word, Type, IPA, Meaning, Example, Plain English, Level, Card kind, Pattern. [Danh sách từ loại](public/js/word-types.js) dùng chung cho học liệu và thẻ cá nhân.
- Với bài theo tuần, khai báo `words` ở `overrides` của `01-knowledge.md` như tuần 5. Mỗi mục có `term`, `pos`, `ipa`, `meaningVi`, `example` và có thể thêm `wordFamily`. Giữ nguyên dạng từ trong câu, ví dụ từ gốc `health` nhưng trong câu là `unhealthy`. Nhãn `pos` tách khỏi `term`, nên việc sửa từ loại không đổi mã thẻ, phát âm hay đáp án điền từ.
- Bổ sung câu tập nói trong [english/flashcards/smart-review.md](english/flashcards/smart-review.md): `tuần.ngày` (hoặc `tuần`), từ gốc, Plain English, cấu trúc, câu mẫu chứa nguyên cụm và bản dịch. Dùng ` / ` giữa các cụm đọc, không ngắt giữa các từ của đáp án. Kho thẻ được tạo tại `/api/vocabulary`; ID phụ thuộc mã bài và từ, không phụ thuộc thứ tự bảng hoặc câu mẫu.
- Đề tuần đã soát: `<môn>/assessments/test-week-NN.md` tự vào **Luyện đề**. Với tuần có `day-NN/`, web còn gắn đề vào cuối danh sách buổi. Đề trắc nghiệm dùng YAML `quiz: 20` (số câu tự chấm), `written: 10` (nếu có tự luận) và `minutes: 45`. Viết `#### Question 1`, nội dung và bốn dòng `- A. ...` đến `- D. ...`. Sau `## ĐÁP ÁN` đặt lời giải dạng `- **Câu 1: B** Vì ...` trong `<details>`. Câu True/False dùng `T` hoặc `F` và không liệt kê hai lựa chọn. Đánh số liên tiếp, xếp tự luận sau phần trắc nghiệm. [Bộ chấm](src/content/quiz.js) kiểm tra số câu, lựa chọn, lời giải và đối chiếu bảng đáp án nếu có.
- Bài tập mới: [mẫu 4 phần](english/lessons/week-07-city-traffic-connectors/day-01/02-exercises.md) dùng `quiz: { p1: 5, p3: 2 }`, `minutes: 20`, `dictation: dd-1400` và `rubric` 3 tiêu chí. Mỗi `## Part N` có `<details>` riêng. Mini-test có `quiz: { p1: 8 }`, Part 2 tự luận 4 câu, Part 3 sản sinh. Chỉ mã trong `quiz` được chấm tự động; Leo xuất hiện ở Part cuối.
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

`content:check` báo tệp loại, cảnh báo đường dẫn/công thức/lịch và thống kê. `build:ci` chạy `npm test`, `npm run build` rồi `npm run test:worker` trên gói vừa tạo với Miniflare, Access mô phỏng và D1 tạm. `test:browser` chạy năm bộ trên máy có Chrome (hoặc `CHROME_CHANNEL=msedge`), SQLite tạm, desktop và 320/375px; Azure/Gemini đều dùng mock, không tiêu quota thật.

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

Để vào [Study Hub](https://studyhub.thangvo.workers.dev), dùng tài khoản đã được cấp Access. Việc cấp quyền tuân thủ quy trình vận hành và điều khoản dịch vụ liên quan, không phụ thuộc nhãn trên giao diện.

Theo phê duyệt trước đó, đã gỡ hai liên kết chính sách **Study Hub - Bum (Google)** / **Study Hub - Bum** khỏi ứng dụng và thu hồi phiên; chỉ giữ **Cloudflare account members** hiện có. Không xóa chính sách reusable toàn tài khoản, danh tính, bảng role hay lịch sử học. Việc bỏ nhãn tuổi không đổi chính sách này hoặc quyền quản trị trong D1. Quản lý quyền truy cập/OAuth trong Access, không lưu email hoặc secret vào mã nguồn.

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
