# Đối chiếu và hợp nhất chức năng local — 28/12/2026

## Mốc mã nguồn

- Nền giữ lại: `main` tại `bcb8abacd9fbf6f733da981d09a182674fff24d1`.
- Nhánh đối chiếu: `english-platform-v2` tại `123035ab7e628ebd1e1b55fed52c1f4601b1b4fd`.
- Tổ tiên chung: `d7f3e93e6edadff7d9595cca80c5430844d74b87`.
- Nhánh làm việc: `integrate/platform-v2-local`. Đây là **hợp nhất chức năng có chọn lọc**, không ghi đè cây thư mục bằng v2, không tạo merge commit hoặc đưa lên GitHub trong bước thử local này.

V2 là một nhánh phát triển độc lập, không phải bản kế tiếp đã chứa toàn bộ `main`. Những tên tính năng trùng nhau không có nghĩa chúng dùng chung hợp đồng API hoặc dữ liệu.

## Bảng đối chiếu

| Chức năng | Khác biệt tìm được | Bản hợp nhất |
|---|---|---|
| Thư viện, reader, Toán, PDF | V2 dùng đường dẫn và renderer khác; quét thêm cả tài liệu riêng. | Giữ manifest, IDs, KaTeX, bộ lọc HTML, ảnh/PDF và chuyển hướng của main. Không đưa ghi chú người soạn lên web. |
| Tuần hiện tại | V2 liệt kê tuần mới nhất trước, không có cùng cơ chế chọn tuần. | Giữ Tuần 1 mặc định, chọn tuần từng môn, nhãn Đang học và bookmark riêng từng tuần. |
| Bài tập, luyện đề | Main có cấu trúc câu hỏi, khóa đáp án và kiểm thử mà v2 chưa kế thừa. | Giữ tất cả trắc nghiệm, lời giải và bản sửa học liệu main. |
| Tài khoản và quản trị | V2 Worker tin header email hoặc dùng chung `bum`; main xác minh JWT và kiểm tra vai trò ở máy chủ. | Giữ Access/JWT, khóa theo tài khoản, báo cáo chỉ đọc, nhật ký 168 giờ. Công cụ mới không lộ nháp, transcript hoặc audio cho quản trị viên. |
| Tiến độ và đồng bộ | Cùng tên `learning_progress` nhưng v2 thiếu `revision`/`mutation`; ghi đè theo khóa. | Giữ nguyên bảng và cơ chế compare-and-swap, hàng đợi ngoại tuyến, chọn bản khi xung đột, xuất JSON của main. Không chạy migrations v2 lên SQLite/D1 main. |
| FSRS | Cùng dùng ts-fsrs 5.2.3; v2 lưu snapshot ở bảng riêng, main dựng lại từ lịch đánh giá. | Giữ main, không đổi IDs thẻ cũ hoặc lịch ôn. Bổ sung nhóm thẻ ngữ pháp, thẻ mẫu đã biên soạn và tự thêm thẻ. Chung hạn mức 10 thẻ mới/ngày. |
| Daily Practice | V2 có năm chặng 25 phút nhưng nhiều nháp chỉ giữ trong RAM; một số mẫu viết lại chưa giữ nghĩa. | Chuyển thành module mới: sửa lỗi → phản xạ → biến đổi câu → O-R-E-O → ghi lỗi. Lưu riêng từng mục; soạn lại ví dụ sai/mơ hồ. Bài tự soạn không giả nhãn đề chính thức. |
| Luyện phát âm | V2 có Azure assessment, sáu giọng TTS và mẹo IPA. | Dùng chung adapter cho Node/Worker; kiểm tra WAV và kích thước thật, giới hạn thời gian gọi. Có sự cho phép trước khi gửi giọng nói. Không có key thì nghe bằng máy và ghi âm cục bộ; không tạo điểm giả. |
| Micro | V2 chưa dọn đầy đủ recorder, tracks và object URLs khi đổi màn hình. | Module ghi âm cục bộ, chỉ xin quyền khi bấm, dừng micro và thu hồi URL khi rời trang. Không lưu bản ghi vào kho nếu người dùng chưa chủ động tải tệp. |
| Transcript | V2 thêm tiêu đề, nhóm, mã bài, C1/C2/N1/N2, kể lại, audio. Phân tích gốc phụ thuộc Gemini. | Giữ xử lý cục bộ của main (tối đa 8.000 ký tự), bổ sung metadata, bốn dấu tự đánh giá, nháp kể lại, gắn audio và chế độ ẩn chữ. |
| Audio | V2 dùng R2 và hạn 90 ngày; kiểm tra upload chủ yếu theo header. | Kho filesystem riêng khi chạy Node; adapter R2 tùy chọn cho Worker. 15 MB, kiểm tra số byte thật; prefix theo tài khoản, GET/HEAD/Range 206/416, xóa riêng, lọc hết hạn và dọn file. Có playlist, tốc độ, âm lượng, lặp và A–B. |
| DailyDictation | V2 có lịch Short Stories riêng; không thể đọc điểm của iframe. | Giữ trải nghiệm và thống kê độc lập của main, thêm lịch tự đánh dấu chép mới/chép lại/nghe lại. Số Story là số người học tự theo dõi, không phải catalog lấy từ nguồn. |
| Pomodoro | V2 tự đánh dấu ngày học khi đồng hồ chạy hết và lưu chung localStorage. | Đồng hồ tập trung/nghỉ lưu theo tài khoản, chạy qua chuyển trang/reload; không biến thời gian hẹn giờ thành thời gian hoạt động hay chuỗi ngày học. |
| Gemini/STT/chấm kể lại | Có trong v2 và có thể gửi dữ liệu người học ra ngoài. | Theo yêu cầu mới nhất, ứng dụng chuyển sang chỉ dành cho người 18+. Gemini text chủ động mở cho người dùng đã đăng nhập, không cần hồ sơ/allowlist riêng; xem [ADULT_ANALYSIS.md](ADULT_ANALYSIS.md). Không chuyển chat/STT/TTS/live voice hoặc chấm kể lại sang nhiệm vụ này. |
| Editor Markdown trên web | V2 cho sửa/tạo bài qua API không kiểm tra vai trò người soạn. | Không bật. Giữ IDE/Git là nguồn học liệu chuẩn cùng 15 workflow đã sửa của main. |
| Giao diện | V2 là bộ HTML/CSS toàn cục khác main. | Giữ một giao diện và router của main; đưa các công cụ mới vào tab Tiếng Anh và lối tắt Hôm nay, không dựng hai app cạnh nhau. |

## Dữ liệu và hạ tầng

- Theo yêu cầu bổ sung, chuỗi ngày học cần **10 phút tương tác/ngày**, cộng dồn theo giờ Việt Nam, tách khỏi mục tiêu 60 phút và Pomodoro. Thanh tiến độ đầu trang và chỉ báo 🔥 ở góc phải dùng cùng phép tính. Pomodoro 🍅 nằm ngay cạnh chỉ báo 🔥, không còn nút nổi che nội dung.

- Không sửa/xóa DB hay localStorage hiện có để làm app chạy được. Các khóa mới là `workout`, `pron`, `speech`, `focus`, `listen-plan` và `transcript-meta`; vẫn lưu ở `learning_progress` theo tài khoản với revision.
- Cache `analysis:<transcript>:<index>` nằm trong cùng bảng, có parent/part CAS và kiểm tra metadata AI. Ứng dụng chỉ cho người 18+, không chặn riêng hồ sơ; thiếu key thì không gọi Gemini. Helium mặc định, bộ chọn model đồng bộ theo tài khoản. Validation nhập tay là chính sách tùy chọn. Test bằng mock, không dùng quota; phát hành được phê duyệt qua Workers Builds.
- **Đồng bộ nhiều thiết bị:** Worker lưu tiến độ vào D1 qua binding `DB`; localStorage chỉ giữ hàng đợi chưa gửi, không phải nguồn tiến độ chính. Mở/tải lại trang hoặc bấm đám mây để nhận dữ liệu mới từ cùng tài khoản. Đã kiểm thử hai phiên Worker trên D1 tạm (đọc trực tiếp bảng để xác nhận), hai browser context không chung localStorage, phục hồi sau mất mạng và xóa cache sau khi lưu. Không dùng các kiểm thử này để khẳng định schema/binding production hiện tại đã khớp; local vẫn dùng SQLite riêng.
- Không có bản sao dữ liệu v2 được cung cấp để di chuyển. Nếu từng học ở v2, cần bản sao riêng và bước kiểm kê/chuyển đổi có xem trước; không trỏ DB main vào schema v2 hoặc tự gán email sang `owner`.
- Không thay D1, audience/issuer, lịch dọn nhật ký mỗi phút, binding, secrets hay production. Không gọi dịch vụ Azure thật để kiểm thử.
- Azure để trống mặc định. Nếu được người hướng dẫn cho phép, tự cấu hình `AZURE_SPEECH_KEY` và `AZURE_SPEECH_REGION` trong `.env` local; app đọc bằng Node `--env-file-if-exists`. Không chép key từ dự án khác.
- Audio local ở `.data/audio/` cạnh SQLite; không nằm dưới `public/`, không phục vụ bằng đường dẫn file thật. Bản sao JSON có tiến độ/metadata nhưng **không bao gồm tệp audio**. Muốn sao lưu đầy đủ local thì giữ cả SQLite và thư mục audio.
- Worker đã có code và runtime test với R2 mô phỏng. Cấu hình trong checkout vẫn giữ binding DB của main, chưa tự thêm R2 hoặc Azure vào file cấu hình.
- **Đối chiếu môi trường online ngày 28/12:** Worker `studyhub` đang đưa 100% lưu lượng vào phiên bản 18 (`6f007285-f56f-47f6-8007-e95b717c844e`, tạo ngày 27/12), không còn là phiên bản 13 từng triển khai từ main. Metadata xác nhận có các secret `AZURE_SPEECH_KEY`, `AZURE_SPEECH_REGION`, cùng R2 `AUDIO`, D1 `EDITS` và `GEMINI_API_KEY`. Chỉ kiểm tra tên/loại binding; không tải giá trị secret. Phiên bản này không có annotation GitHub SHA để khẳng định trùng hoàn toàn commit v2.
- Secret online **không tự xuất hiện ở local** và Cloudflare không cung cấp lại giá trị secret. Cần lấy key từ nguồn quản lý của chủ tài khoản để đặt vào `.env` trên máy, không gửi qua chat/Git. Khi chưa có, phần Azure local được báo chưa cấu hình dù online đã có key.
- **Lựa chọn của người dùng:** không cần chấm Azure thật ở local. Giữ local không có key, kiểm thử adapter bằng phản hồi mô phỏng; không tìm cách lấy secret hoặc chuyển tiếp bản ghi local qua Worker online.
- Trước bất kỳ lần phát hành tiếp theo, cần đối chiếu lại binding, schema và dữ liệu online; không dùng file cấu hình main để ghi đè mù cấu hình hiện tại. Bước local này không tạo/sửa tài nguyên, không gọi Azure và không triển khai Worker.

## Kiểm tra

```powershell
npm test
npm run build:ci
npm run test:browser
git -c core.safecrlf=false diff --check
```

`test:browser` chạy bộ cũ của main, `browser-platform-check.js`, `browser-vocabulary-check.js` và `browser-analysis-check.js`. Các bộ dùng DB/audio tạm, fake micro, WAV im lặng làm fixture, Azure/Gemini mock; không gọi provider thật. Bảo vệ nháp, FSRS, đồng hồ, chuỗi, quyền quản trị và các công cụ audio; bộ 18+ kiểm tra quyền/validation/CAS/retry/cache/outbox ở desktop và 320/375px. Chất lượng Azure/Gemini live chưa được kiểm định khi chưa cấu hình/cho phép.

## Mở local

- `npm run dev` → `http://127.0.0.1:3000`
- `npm run dev -- --admin` → `http://127.0.0.1:3002/#admin`
- Daily Practice: `/#english/practice`.
- Luyện phát âm: `/#english/pronunciation`.
- Audio riêng: `/#english/audio`.
- Ngữ pháp: `/#english/vocabulary?deck=grammar`.
- Lịch nghe: `/#english/listening?source=schedule`.
