# Chuyển chức năng ôn thẻ từ Miscellaneous sang Bum Study Hub

## Phạm vi

Chuyển **chức năng**, không nhập học liệu/dữ liệu cá nhân của Miscellaneous. Tích hợp từ nhánh `integrate/platform-v2-local`, giữ cơ chế đồng bộ cũ. Người dùng đã phê duyệt phát hành ứng dụng 18+ cùng Helium mặc định qua GitHub `main` → Workers Builds.

Nguồn tham khảo: Miscellaneous commit `a184e1b`. Không sao chép nguyên ứng dụng hoặc tạo thêm một hệ thống D1/FSRS song song.

## Tính năng đã áp dụng

| Chức năng | Cách tích hợp cho Bum |
|---|---|
| Format thẻ | Từ/cụm, nghĩa Việt, Plain English, Level CEFR, nhóm thẻ, từ loại, ví dụ, pattern và nguồn bài/transcript |
| Ba nhóm | `vocab` = Từ vựng; `grammar` = quy tắc/đối chiếu; `structure` = khung câu có thể thay slot |
| CEFR | A1–C2, ghi rõ là ước lượng; thẻ cũ thiếu Level hiện **chưa đánh giá**, không tự đoán từ trình độ A1–A2 của Bum |
| Lọc và tra cứu | Nhóm thẻ + Level + từ loại + nguồn/tuần + tìm không dấu; giữ cả từ khóa và bộ lọc trong URL khi tải lại, vào/thoát ôn tự do |
| Ôn đúng kết quả tìm | Ôn tự do chỉ đi qua những thẻ khớp toàn bộ bộ lọc và từ khóa đang hiển thị; không đổi lịch FSRS hoặc tiêu hạn mức thẻ mới |
| Thẻ đang ôn | **Sửa thẻ**, **Xóa thẻ** ngay trước câu hỏi; sửa không tạo ID/lịch mới |
| Xóa an toàn | Gỡ thẻ gốc, thẻ biên soạn và thẻ cá nhân khỏi kho/hàng chờ/luyện nghe; xác nhận trước khi gỡ |
| Đã xóa | Xem thẻ đã gỡ và **Khôi phục thẻ**, giữ nguyên lịch sử FSRS |
| Chống bản gốc xuất hiện lại | Lưu tombstone theo ID ổn định, không chỉ xóa bookmark |
| Bản sao trùng hoàn toàn | Chỉ ẩn chung khi cùng cụm + nghĩa + ví dụ (chuẩn hóa nhịp `/`); xác nhận nêu rõ số bản sẽ gỡ |
| Nhiều nghĩa | Cùng chữ nhưng khác nghĩa/ví dụ vẫn độc lập; không gộp log đánh giá |
| Rà soát | Trong Kho thẻ có danh sách cụm lặp và trường thiếu; `npm run study:audit` xuất báo cáo chỉ-đọc cho học liệu của Bum |
| Đồng bộ/backup | Tận dụng scope tài khoản, CAS revision, hàng đợi offline và Xuất JSON có sẵn |

## Phân loại: không mang lỗi cũ sang Bum

- `a two-hour class` là **Từ vựng · Cụm danh từ**. Quy tắc “đơn vị số ít trong tính từ ghép” mới là mục Ngữ pháp.
- `cut down on [something]` vẫn có thể là **Từ vựng · Cụm động từ**. Có `[...]` không tự động thành Cấu trúc.
- `If + present simple, + will + verb` là một khung Cấu trúc; ví dụ là câu hoàn chỉnh thay slot.
- Nhóm không dựa vào tên file nguồn. Không tự quét tiêu đề, câu in đậm hoặc nội dung đề thi thành thẻ.
- Không chạy lại pipeline Gemini hay nhập các quyết định CEFR/phân loại chưa được duyệt từ Miscellaneous. Theo yêu cầu mới nhất, ứng dụng dành cho người từ 18 tuổi; Gemini chủ động có cho người đã đăng nhập, không còn grant riêng theo hồ sơ Bum. Xem [ADULT_ANALYSIS.md](ADULT_ANALYSIS.md). Không tự gửi nội dung.
- Ví dụ thêm thẻ là `after school`, liên quan trường học/bóng đá; không dùng ví dụ công sở làm mặc định cho Bum.

## Các tệp chính

### Mô hình và dữ liệu

- `public/js/card-model.js`: nhãn nhóm, CEFR, ID hợp lệ, ghép thẻ, nhóm alias, tombstone, audit chỉ-đọc.
- `public/js/card-bank.js`: ghép thẻ từ bài, bookmark/cá nhân và thẻ ngữ pháp biên soạn sẵn.
- `src/domain/progress.js`: xác thực `level`, `structure`, `cardId`, snapshot đã xóa; chặn chấm tiếp thẻ đã xóa trên máy chủ.
- `src/content/markdown.js`, `src/content/sections.js`: hỗ trợ metadata khai báo tường minh từ bảng hoặc YAML `words`.

### Giao diện

- `public/js/words.js`: form, nhãn nhóm/Level, ví dụ phù hợp độ tuổi, xác nhận xóa.
- `public/js/vocabulary.js`: bộ lọc, kiểm tra thẻ, Đã xóa/Khôi phục.
- `public/js/recall.js`, `public/js/review.js`: sửa/xóa trên thẻ, loại thẻ đã gỡ khỏi hàng chờ, lời nhắc phù hợp ngữ pháp/khung câu.
- `public/js/listening.js`: dùng cùng kho đang hoạt động, không đưa thẻ đã gỡ vào lượt luyện từ.
- `public/js/store.js`: khi máy khác đã xóa thẻ, bỏ lượt chấm cũ đang chờ, tải lại tombstone và thông báo; không mất các log hợp lệ trước đó.
- `public/styles/english.css`: nhãn, bộ lọc và nút trên màn hình nhỏ.

## Tương thích lưu trữ

Không migration hay backfill production; không đổi bảng. Vẫn dùng `learning_progress` theo chủ tài khoản.

| Key | Vai trò |
|---|---|
| `word:<source>:<UUID>` | Nội dung cá nhân/bookmark, như trước |
| `review:<ID>` | Log tự chấm FSRS, như trước; không sửa/xóa khi quản lý thẻ |
| `archive:<ID>` | `{source, word}` = snapshot thẻ đã gỡ; `null` = đã khôi phục |

- Thẻ nguồn giữ ID hash 20 ký tự đã có. Thẻ biên soạn và tự thêm giữ UUID đã có.
- Thuộc tính tùy chọn `word.cardId` nối nội dung đã sửa với ID ôn tập ban đầu. Nhờ vậy đổi tên từ không tạo một lịch mới.
- Bookmark cũ không có `cardId` vẫn được nối theo nguồn + cụm như trước.
- Tombstone độc lập với nội dung Markdown: build/deploy không đưa thẻ đã gỡ trở lại.
- Khi gỡ các alias, mỗi tombstone đi qua hàng đợi đồng bộ/CAS hiện có. Có thể thấy trạng thái **Cần thử lại** nếu offline hoặc xung đột; không tuyên bố là một giao dịch DB nhiều thẻ.
- Khôi phục chỉ gỡ tombstone, không ghi lại review. Thẻ đến hạn trước khi xóa có thể vẫn đến hạn sau khôi phục.
- Cơ chế tombstone mới không thể khôi phục những bookmark đã bị xóa cứng trước bản nâng cấp này.
- Trong Worker, các khóa tiến độ trên được ghi vào **D1** qua binding `DB`, không chỉ lưu ở trình duyệt. `localStorage` chỉ xếp hàng tạm khi chưa gửi được; cùng tài khoản tải lại trang hoặc bấm đám mây để nhận dữ liệu máy khác. `localhost` dùng SQLite độc lập. Bộ lọc và từ khóa là trạng thái điều hướng trong URL, không phải log học tập hay lượt chấm.

### Metadata mới

`kind`, `level`, `plain`, `pattern`, `exampleVi` đều hỗ trợ trong bản ghi cá nhân; `cardId` là trường nội bộ. Không bắt buộc điền lại toàn bộ thẻ cũ.

Trong học liệu có thể thêm các cột:

```text
Word | Type | IPA | Meaning | Example | Plain English | Level | Card kind | Pattern
```

`Level` phải là một giá trị A1/A2/B1/B2/C1/C2; `Card kind` là vocab/grammar/structure. YAML `words` có thể dùng các tên tương ứng `level`, `kind`, `plain`, `pattern`, `exampleVi`. Metadata không hợp lệ cần sửa ở nguồn; không đặt Level theo tên tuần.

Nguồn lấy từ bài/transcript hiện tại, không phải URL/đường dẫn do người học tự nhập tùy ý. Bộ lọc **Chưa đánh giá** và báo cáo audit hỗ trợ bổ sung có chủ đích.

## Không mang sang

- Bộ 1.514 thẻ/notes tiếng Anh công sở của người lớn.
- Snapshot cá nhân, owner/email, review log, D1 ID, secret, file `.env` hoặc báo cáo riêng của Miscellaneous.
- Pipeline Gemini enrichment hàng loạt, pipeline deploy hoặc hạ tầng của repo kia. Chức năng phân tích chủ động 18+ được tích hợp riêng theo [phạm vi mới](ADULT_ANALYSIS.md), không nhập dữ liệu/quyết định phân loại cũ.
- Các đề xuất đổi loại hàng loạt chưa được duyệt.

Smart Review/FSRS 90%, thẻ đến hạn trước và 10 thẻ mới/ngày Việt Nam đã có ở Bum, được **tái sử dụng**, không tạo engine thứ hai. Xóa không hoàn lại hạn mức đã học trong ngày; lịch sử vẫn là lịch sử thật.

## Kiểm thử và phát hành

```sh
npm run study:audit
npm run build:ci
npm run test:browser
```

- `test/card-model.test.js`: ID không đổi khi sửa tên, nhiều nghĩa, alias, tombstone qua build, restore/log, CEFR, phân quyền và CAS.
- `scripts/browser-vocabulary-check.js`: hủy/xác nhận xóa, thẻ gốc/cá nhân, khôi phục ở trình duyệt khác, bộ lọc/từ khóa sau reload và quay lại từ ôn tự do, chỉ ôn kết quả đang tìm, truy vấn có ký tự đặc biệt, cấu trúc, backup, màn hình 320px; không gọi AI.
- `scripts/worker-check.js`: chạy Worker thực với D1 tạm, kiểm tra nội dung thẻ Cấu trúc/CEFR, log ôn và xóa/khôi phục giữa hai phiên cùng tài khoản; không mất lịch sử và tài khoản khác không đọc được.
- Kiểm kê hiện tại có **136 thẻ nguồn** (gồm 6 thẻ ngữ pháp biên soạn), **13 nhóm cùng cụm**, chưa có Level khai báo cho các thẻ nguồn. Đây là báo cáo trường còn thiếu, không phải khẳng định cả 136 thẻ đều sai hoặc cần xóa; không tự đánh giá CEFR hàng loạt trong đợt chuyển chức năng.
- Bộ kiểm thử giao diện và Worker sẵn có vẫn phải chạy để bảo vệ các chức năng v2 đang tích hợp.

Đã xác minh local: `npm run build:ci` qua (38 Node tests, build và Worker runtime); `npm run test:browser` qua cả ba bộ kiểm thử, gồm xóa offline rồi đồng bộ, khôi phục từ trình duyệt khác, giữ tìm kiếm khi tải lại/ôn tự do và màn hình 320px. D1 runtime xác nhận metadata, xóa/khôi phục và lịch ôn theo tài khoản. Build còn 21 cảnh báo học liệu đã có từ trước, không tự sửa các học liệu đó trong lần chuyển chức năng này.

**Phát hành:** giữ local đến khi chủ repo duyệt. Sau đó commit/push đúng nhánh được duyệt; production chỉ qua GitHub `main` → Workers Builds. Không deploy CLI từ checkout này.
