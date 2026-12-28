# Gemini: phân tích transcript và metadata trong Study Hub

Tài liệu chức năng Gemini cho việc học tiếng Anh. Không có hồ sơ Bum hoặc danh sách grant riêng quyết định quyền AI. Dữ liệu/ID/FSRS cũ không bị xóa; bỏ nhãn tuổi không thay đổi Access hoặc điều kiện sử dụng dịch vụ.

## Phạm vi và trạng thái

- Mọi người dùng đã đăng nhập đều thấy nút Gemini. Xác thực Access, cách ly owner/scope, FSRS, audio và chuỗi ngày học giữ nguyên.
- Thiếu key thì **tắt/chưa cấu hình**; mặc định model là Helium. Kiểm thử chỉ dùng model mock, không dùng quota hoặc lấy/sao chép secret. Bản phát hành được người dùng phê duyệt qua GitHub `main` → Workers Builds.
- Tham khảo chức năng trong working tree `thangvo-miscellaneous`: `card-validation.js`, `study.js`, `transcript-lesson.js`, `learning.js`, UI và tests tương ứng. Không sao chép dữ liệu, DB, tài khoản, hạ tầng hoặc `.env`; không mang theo chat, live voice, TTS/STT hay fallback provider.

## Xác thực và cấu hình

Server đọc `GEMINI_MODEL`, `GEMINI_API_KEY` và chính sách nhập tay tùy chọn `REQUIRE_COMPLETE_CARD_METADATA`. Không cần allowlist theo hồ sơ. Xem `.env.example`.

1. Việc vận hành Gemini phải tuân thủ [điều khoản dịch vụ của Google](https://ai.google.dev/gemini-api/terms). Thay đổi câu chữ giao diện không thay đổi các yêu cầu của nhà cung cấp.
2. Giữ nguyên chính sách Access hiện có; việc cấp/thu hồi quyền là thao tác vận hành riêng, không tự thực hiện khi đổi nhãn hoặc nội dung giới thiệu.
3. Không có ngoại lệ theo vai trò admin/learner hoặc tên tài khoản. Các API vẫn bắt buộc danh tính đã xác thực và đúng account scope. Khóa schema `study_roles.role='bum'` chỉ được giữ cho liên kết báo cáo tương thích, không quyết định quyền Gemini.
4. Mặc định `gemini-helium`, kể cả khi không khai báo `GEMINI_MODEL`. Có thể đổi mặc định bằng biến Text này; API key thiếu thì UI báo chưa cấu hình. Không tự dò model bằng lượt gọi có phí hay fallback.
5. Ô **Model Gemini** trên Transcript/form thẻ cho chọn Helium, 3.5 Flash-Lite, Neon hoặc Carbon. Lựa chọn ở `settings:gemini-model` đồng bộ riêng theo tài khoản; `null` nghĩa là theo mặc định server. API giới hạn ID vào danh sách hỗ trợ và model mặc định hợp lệ, không nhận endpoint tùy ý. Lượt transcript pin model lúc bắt đầu; cache lưu đúng model đã trả kết quả. Đổi lựa chọn không gọi model hay thay lịch sử.
6. Trên Worker dùng secret/binding phía server; trên Node dùng biến môi trường riêng của máy. Không tự xuất secret Cloudflare về local. Phát hành theo GitHub `main` → Workers Builds sau kiểm thử; không live deploy từ local.

Browser nhận `eligible/configured/strictCards/defaultModel/models`, không nhận key hay cấu hình nhạy cảm. Mỗi API kiểm tra lại danh tính, scope và model; sửa cờ UI không cấp quyền. Đây không phải hệ thống đăng nhập thứ hai.

## Thêm / sửa thẻ

Kết quả AI luôn được kiểm tra chặt. Form nhập tay giữ tương thích mặc định; đặt `REQUIRE_COMPLETE_CARD_METADATA=true` nếu muốn các điều kiện sau cũng bắt buộc với nội dung mới/chỉnh sửa bằng tay. Chỉ đọc, xóa và khôi phục không ép viết lại thẻ cũ:

- Bắt buộc: `term`, `kind`, `meaningVi`, `plain`, `level`, `pos`, `example` và nguồn từ khóa lưu trữ.
- `kind`: vocab / grammar / structure; CEFR: một giá trị A1–C2, ước lượng theo đúng nghĩa, không mặc định mọi từ là A1/A2.
- Vocab dùng các loại từ có sẵn; ví dụ giữ nguyên cụm từ, dấu `/` không được cắt giữa cụm.
- Grammar dùng `pos=grammar`, structure dùng `pos=sentence pattern`; cả hai bắt buộc có `pattern` là quy tắc/khung dùng lại được.
- IPA, họ từ, bản dịch ví dụ vẫn tùy chọn. Không thay ID, source hay lịch sử FSRS.
- Form hiển thị tên thẻ/trường lỗi, `aria-invalid`/mô tả lỗi, mở details và focus trường đầu tiên; không đóng hoặc xóa bản nhập khi lỗi. API kiểm tra lại trước SQL, trả 400 kèm `key`, `term`, `fields`.
- **Gemini bổ sung metadata** chạy ngay khi bấm nút, không có popup xác nhận. Thông tin gửi cụm/ngữ cảnh và phí được ghi cạnh nút. Kết quả đủ schema mới được điền vào **trường trống**. Nghĩa và trường người dùng đã nhập không bị ghi đè. Đổi cụm, nhóm, ngữ cảnh hoặc đóng form trong lúc chờ thì không áp kết quả cũ.
- Khi một thẻ offline/legacy bị API trả 400, bản nhập được giữ tại hàng lỗi local riêng theo tài khoản, không gửi lặp vô hạn. Các mục hợp lệ khác vẫn được gửi. Đám mây hiện **Cần sửa thẻ**; bấm để sửa hoặc xác nhận bỏ bản chưa lưu. Không báo “Đã lưu” khi còn lỗi.

## Phân tích lại transcript

- Trang transcript chỉ có một hành động chính **Phân tích transcript**, dùng Gemini. Bấm nút là chạy, không có popup xác nhận; tự lưu lời thoại mới/sửa và flush/pull để có parent/version đáng tin cậy trước khi gọi model, không cần thao tác “Lưu transcript” riêng. Lỗi ghi parent không gọi model. Bài sửa được giữ thành bản riêng, không ghi đè bài/metadata cũ.
- Mở bài chỉ đọc cache Gemini hoặc hiển thị nguyên văn lời thoại; không tự tạo Plain English, sound blocks, câu hỏi hay gợi ý phân tích bằng heuristic. Thiếu key/model hợp lệ thì nút vô hiệu hóa với thông báo rõ; không fallback cục bộ. **Phân tích lại · Gemini** trong lịch sử cũng chạy trực tiếp, vẫn có dừng/tiếp tục.
- Có thông tin phí/quyền riêng tư tại nút, khóa gửi lặp, trạng thái từng phần và **Dừng**. Dừng chặn phần tiếp theo và yêu cầu hủy request đang chạy; không bảo đảm nhà cung cấp hoàn quota đã tiêu. API vẫn nhận `consent:true` từ thao tác bấm chủ động; không nới xác thực, scope hoặc validation. Không gửi nội dung khi chỉ mở bài, sửa văn bản hay đổi model.
- Giữ giới hạn 30 câu hoặc 3.000 ký tự mỗi phần, tối đa 8.000 ký tự bài gốc.
- Kết quả từng phần chứa câu gốc, bản đơn giản, sound blocks, câu hỏi và tối đa 8 mục có quote, nhóm, loại chi tiết, nghĩa Việt, Plain English, CEFR, ví dụ, pattern. JSON thiếu enum/trường, quote không có nguyên vẹn trong câu, sound blocks thay chữ, quote chồng nhau hoặc thêm ID/source đều bị từ chối.
- Tham khảo `thangvo-miscellaneous/transcript-lesson.js` và `english/vocabulary/review-app/transcript.js`: `simple` phải viết lại **toàn bộ** lời thoại bằng tiếng Anh nói tự nhiên **A2–B1**, đổi từ khó/thành ngữ thành từ quen thuộc, giữ các câu đã đơn giản. Không dịch/tóm tắt/thêm/bớt thông tin; giữ câu hỏi, người nói, thời gian, phủ định, điều kiện, mức độ chắc chắn và quan hệ nguyên nhân. Validation không chứng nhận được CEFR hay ngữ nghĩa; người học vẫn cần kiểm tra kết quả.
- Giao diện hai cột luôn có sẵn: bản gốc/từ vựng bên trái; bản đơn giản/giải nghĩa `word.plain` bên phải. Chưa có cache thì cột phải hiển thị trạng thái trống, không dựng kết quả cục bộ. Khi mở bài đã lưu, editor thu gọn nhưng nút phân tích vẫn hiện. Không đổi schema, ID, cache version hay lịch sử cũ; muốn áp dụng prompt mới thì chủ động phân tích lại.
- Bản cũ không bị xóa trước. Chỉ thay phần sau khi JSON đủ và lệnh ghi D1 thành công; phần còn lại giữ bản Gemini trước hoặc chỉ hiển thị lời thoại gốc nếu chưa phân tích.
- Kết quả đã nhận nhưng chưa lưu được giữ **trong bộ nhớ phiên**, theo scope + transcript. Bấm **Tiếp tục** chỉ thử lưu lại phần đang giữ; không gọi lại Gemini vì lỗi ghi DB hoặc mất response. Đóng/reload tab sẽ mất phần chưa lưu này; UI nói rõ giới hạn, không khẳng định đã lưu cache khi chưa commit.
- Có thể **Bỏ lượt chưa xong** sau xác nhận; không xóa các phần đã commit. Các lần mới chủ động “Phân tích lại” có thể tốn quota lại.
- Câu chữ/JSON của transcript và model luôn được coi là dữ liệu, render bằng escape/textContent. Không đảm bảo tuyệt đối chất lượng/ngữ nghĩa chỉ bằng validation; người học cần kiểm tra nội dung trước khi lưu thẻ.

## D1, CAS và tương thích

Không migration, DB, engine FSRS hay hệ thống outbox thứ hai:

| Key trong `learning_progress` | Nội dung |
|---|---|
| `transcript:<UUID>` | Dữ liệu cũ `{text,source,part}` giữ nguyên |
| `analysis:<UUID>:<index>` | Cache từng phần, version 1, văn bản/nguồn khớp, model được dùng trong lượt, lesson đã kiểm tra |
| `settings:gemini-model` | Lựa chọn model của riêng tài khoản; null = theo mặc định server |
| `word:<source>:<UUID>` / `review:<ID>` / `archive:<ID>` | Giữ hợp đồng và danh tính hiện có |

API phân tích/save dùng owner từ Access, scope, revision transcript gốc và revision phần phân tích. Câu SQL điều kiện kiểm tra **parent tồn tại, content và revision còn khớp** ngay trong thao tác ghi. Transcript đổi hoặc bị xóa trả 409, không tạo lại. Di chuyển trang/đổi phần cũng tăng revision transcript nên có thể yêu cầu mở lại; không âm thầm nới CAS.

Mutation ID và giá trị khớp cho phép nhận lại kết quả đã commit sau mất response; bản cũ không thể ghi đè revision mới hơn. Title, category, audio, retell, dấu đã học và thẻ/log FSRS ở khóa khác, không bị thao tác phân tích sửa.

Cache đã lưu có trong snapshot, đồng bộ cùng tài khoản và Xuất JSON. Generic sync không được ghi khóa analysis; endpoint chuyên biệt kiểm tra parent/lesson. Legacy chỉ có text/source/part vẫn đọc nguyên văn được, nhưng không tự tạo phân tích; không nhập hoặc chuyển đổi schema Miscellaneous. Local dùng SQLite riêng; Worker dùng binding D1 `DB`.

## Tệp chính và kiểm thử

- `public/js/card-validation.js`, `analysis-model.js`: validation dùng chung browser/API.
- `src/domain/analysis.js`: xác thực/scoping, Gemini structured JSON, giới hạn response, lỗi quota, parent/part CAS và idempotency.
- `src/domain/routes.js`, `progress.js`, `server.js`, `worker.js`: tích hợp vào API/binding hiện có.
- `public/js/words.js`, `store.js`: form có lỗi/focus, điền trường trống, giữ metadata/ID, xử lý hàng đợi bị từ chối.
- `public/js/transcript-analysis.js`, `transcript.js`: lịch sử, dừng/tiếp tục, pending result, cache theo tài khoản và render an toàn.
- `public/js/app.js`, `word-types.js`, `public/styles/english.css`: chuyển capability server vào store, loại grammar/sentence pattern và giao diện lỗi/mobile.
- `.env.example`, `package.json`, `README.md`, `VOCABULARY_PORT.md`, `PLATFORM_V2_MERGE.md`: cấu hình server, lệnh kiểm thử và phạm vi chuyển giao. Các thay đổi local từ nhiệm vụ trước được giữ lại.
- `test/analysis.test.js`: trường bắt buộc, metadata model sai, role/scope, legacy, CAS race, retry, xóa và lỗi giữa phần.
- `scripts/browser-analysis-check.js`: model mock; form lỗi/focus, kết quả cũ, không gọi ngầm, DB lỗi trước write/mất response sau write, tiếp tục không gọi lại model, cross-device/backup, 320/375px và outbox recovery.
- `scripts/worker-check.js`: runtime Worker + D1 tạm; không lấy dữ liệu hoặc quota thật.

Chạy `npm run build:ci`, `npm run test:browser`, `git -c core.safecrlf=false diff --check`. Chưa xác nhận live Gemini hoặc production binding/schema; phát hành chỉ sau duyệt qua GitHub main → Workers Builds và đối chiếu SHA.

### Kết quả xác minh lịch sử trước khi mở quyền chung

- `npm run build:ci`: **đạt 49 Node tests**, build và Worker runtime trên D1 tạm; Gemini mock.
- `npm run test:browser`: **đạt cả 4 bộ** (main, platform, vocabulary, adult analysis), gồm dừng request, metadata/focus, DB lỗi trước ghi, mất response sau ghi, retry không gọi lại model cho kết quả đang giữ, cache/backup và 320/375px. Một lượt trước gặp timeout điều hướng ở bộ vocabulary; lượt chạy đầy đủ cuối đã đạt.
- `git -c core.safecrlf=false diff --check`: đạt. 21 cảnh báo học liệu cũ giữ nguyên.
- Trước khi làm mới preview, đã backup SQLite local tại `.data/backups/pre-adult-analysis-2026-12-28T04-52-53-079Z.sqlite` với **20 bản ghi tiến độ**. Không reset dữ liệu hay chạy migration mới.
- **Model hiện tại:** chỉ mock trong test; môi trường local/production chưa được cấp cấu hình/grant mới bởi nhiệm vụ này. Chưa kiểm định chất lượng phản hồi Gemini live, chưa bật cho tài khoản thật và chưa phát hành.
- **Giới hạn còn lại:** kết quả chưa commit chỉ giữ trong bộ nhớ phiên, không phục hồi qua reload; không nhập backup/schema Miscellaneous hoặc tự di chuyển dữ liệu v2; không tự động xác minh tuổi hay cấp quyền. Những thao tác vận hành này cần người dùng/người vận hành quyết định riêng.

## Cập nhật quyền dùng chung

- Giao diện là **Study Hub**, tập trung vào học tập, không gắn nhãn tuổi; tài khoản local dùng tên chung, không có lời chào/hồ sơ riêng của Bum. Môn học và chức năng hiện có được giữ nguyên.
- Owner local vẫn là `local`; giữ nguyên namespace lưu trữ, ID thẻ và lịch sử. Tên khóa role `bum` trong schema cũ không bị xóa/di chuyển; nó chỉ là liên kết báo cáo tương thích, không quyết định quyền Gemini.
- Cả người học và admin đã đăng nhập đều có `analysis.eligible=true`. Nút từ vựng nằm trong form thêm/sửa; nút transcript hiển thị ngay trên trang, không chỉ ở lịch sử.
- `configured=false` nếu thiếu `GEMINI_API_KEY` hoặc cấu hình model không hợp lệ: thấy nút nhưng bị vô hiệu hóa. Đã xác nhận tên secret `GEMINI_API_KEY` tồn tại trên Worker, không đọc giá trị. Local không tự nhận secret Cloudflare; chưa gọi Gemini live.
- Key ở `.env` local hoặc Secret phía server, không đưa vào JavaScript/Git/tin nhắn. Tên model không nhạy cảm và có trong capability/UI. `REQUIRE_COMPLETE_CARD_METADATA=false` mặc định giữ cách nhập tay cũ; AI response luôn được kiểm tra đủ metadata/schema.
- API vẫn từ chối khách chưa đăng nhập, scope khác tài khoản, nguồn không hợp lệ và transcript/phiên bản đã đổi. Không tự gọi model khi mở lịch sử, lật thẻ, đổi tuần, tải trang hay hover tiến độ.
- Sao lưu trước thay đổi: `.data/backups/pre-general-gemini-2026-12-28/` (mã/cấu hình cũ và SQLite). Không migration/xóa bảng, không ghi rating hay đổi điểm/streak.
- Ngày 28/12/2026, người dùng phê duyệt gỡ hai liên kết chính sách Access của Bum và thu hồi phiên ứng dụng trước phát hành. Đã thực hiện, kiểm tra chỉ còn **Cloudflare account members**, giữ nguyên audience/identity providers/quyền admin D1. Không xóa chính sách reusable hay dữ liệu học. Việc bỏ nhãn tuổi sau đó không đổi cấu hình Access này.

### Xác minh phiên bản hiện tại

- `npm run build:ci`: 58 Node tests, build và Worker/D1 runtime qua.
- `npm run test:browser`: đủ 5 suite qua; cả người học/admin đều có nút, luồng đã cấu hình được thử bằng mock, luồng chưa cấu hình hiển thị nút bị vô hiệu hóa và không gọi provider.
- `git -c core.safecrlf=false diff --check`: qua. Không thay đổi 96 ID thẻ hay cấu trúc DB.
- Snapshot trước phát hành: `.data/backups/helium-release-2026-12-28/` có 8 bảng D1 và cấu hình Access cũ, chỉ lưu local và bị Git ignore. Không đổi schema/reset dữ liệu trong lần chọn model.
