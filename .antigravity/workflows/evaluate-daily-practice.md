---
description: Chữa bài tiếng Anh, bài viết và lời đáp Leo mà Bum chia sẻ, đối chiếu đúng phiên bản bài trên Study Hub.
---

# /evaluate-daily-practice

## 1. Xác định bài làm

Đọc [quy ước Study Hub](../../README.md#thêm-bài-và-kiểm-tra). Dùng câu trả lời, ảnh, transcript hoặc phần dữ liệu do người học/người hướng dẫn gửi. Ghép đúng tuần, buổi, phần và phiên bản với `english/lessons/week-NN-…/day-MM/02-exercises.md`, bài theo tuần hoặc `english/assessments/test-week-NN.md`. Đọc cả kiến thức, đáp án, `config/leo.json` và tiêu chí sao thực tế.

Nếu được gửi bản **Tiến độ → Xuất JSON** (`format: bum-study-hub`), dùng `progress[]`. Tra `docId` theo danh mục đúng phiên bản; đối chiếu `contentVersion` khi có thể. Không quy lựa chọn cũ cho câu hỏi đã đổi.

- `quiz:<docId>:<bước>`: `value.submitted` cho biết đã nộp chưa, `choices` theo vị trí trong bước, `-` là bỏ trống. Ví dụ `p1` và `p4` có thể là hai lần nộp độc lập. Đề tuần dùng `main`.
- `draft:<docId>:<bước>` là nháp; `leo:<docId>:<bước>:1`…`:3` là câu trả lời gõ. Đọc các mục được chia sẻ và còn giá trị. Không coi thiếu bản ghi là làm sai: Bum có thể nói thành tiếng hoặc làm trên giấy.
- Sao, dấu hoàn thành, thời gian học và nhật ký quản trị không phải bài nộp. Nếu chỉ có tổng điểm, nêu phần đánh giá được và hỏi đúng câu cần xem.

## 2. Chữa theo nội dung thật

1. Nêu một điểm làm tốt có dẫn chứng. Dùng tiếng Việt ngắn gọn, ví dụ phù hợp tuổi 14.
2. Trắc nghiệm: đối chiếu từng phần với số câu và đáp án thật. Nêu đúng, sai, bỏ trống; phân biệt bản nháp với kết quả đã nộp. Nếu đề mơ hồ hoặc khóa có lỗi, giải thích và đề xuất sửa đề, không trừ oan.
3. Lắp câu, dịch, viết lại: kiểm tra đủ ý, thì, trật tự, chính tả. Chấp nhận cách nói tự nhiên tương đương. Với câu sai, chỉ ra từ quyết định và cho Bum tự thử trước khi xem mẫu.
4. Leo ở **Part cuối** (có thể là Part 4 hoặc Part 5). Đối chiếu với từng câu hỏi thay vì bắt chép gợi ý. Từ văn bản chỉ đánh giá ý và ngữ pháp, gợi ý ngắt cụm ` / `. Không suy đoán phát âm.

## 3. Phản hồi trong chat

Nêu kết quả từng phần với mẫu số thực, phần chưa đủ dữ liệu và một việc cần làm lại. Ví dụ:

> Em đã chọn đúng *does* cho chủ ngữ *she*. Còn một chỗ thừa: *Does she plays?* → *Does she play?* Vì *does* đã mang dấu hiệu ngôi thứ ba. Thử đặt câu hỏi với *he / watch football* nhé.

Đề xuất sao theo đúng ba tiêu chí của bài nếu đủ bằng chứng. Đề kiểm tra có tự luận thì ghi điểm viết riêng. Hướng dẫn **Ghi lỗi** → **Ôn lại → Sổ lỗi sai**. Không tự sửa tệp học liệu, `MISTAKE_LOG.md`, điểm đã nộp hay tiến độ tài khoản khi chỉ được yêu cầu chữa bài.
