---
description: Chữa lời giải Toán trên giấy hoặc nháp Study Hub cho Bum, chỉ dòng sai đầu tiên, chấm từng ý và hướng dẫn thử lại.
---

# /evaluate-math-daily-practice

## 1. Ghép bài làm với đề

Theo [quy ước Study Hub](../../README.md#thêm-bài-và-kiểm-tra), dùng bài viết, ảnh hoặc nháp người học chia sẻ. Xác định tuần, tên tệp, số bài và ý. Đọc đề và lời giải trong `math/lessons/week-NN-…/` hoặc `math/assessments/test-week-NN.md`.

- `02-bai-tap-thuc-chien.md` có thể chứa nhiều chặng trong một bước `main`. Hỏi số bài nếu không xác định được từ lời giải. Với tuần có `day-MM/`, dùng cặp tệp thực tế.
- Bài `homework/thu-K.md` hoặc tệp trên lớp có `numberedClass` có thể tách bước `b7`, `b8`… Kiểm tra danh mục và `config/curriculum.json` để phân biệt cùng số bài ở hai tệp.
- Nếu được chia sẻ bản **Tiến độ → Xuất JSON**, chỉ đọc `progress[]` liên quan đến `draft:<docId>:<bước>` và phiên bản phù hợp. Nháp có thể chưa hoàn tất. Dấu hoàn thành, thời gian hoạt động, thời gian ước tính làm giấy và báo cáo quản trị không cho biết từng dòng bài giải.

## 2. Kiểm tra từng bước

1. Tự giải từ đề, đối chiếu PDF nếu có. Kiểm tra giả thiết, ký hiệu, điều kiện căn, mẫu và số chia trước khi rút gọn. Khi ảnh khó đọc, hỏi về dòng cụ thể thay vì đoán dấu.
2. Chỉ **dòng sai đầu tiên**. Ghi nhận phần đúng trước đó và cách giải khác hợp lệ. Kiểm tra nhân/chia bất phương trình theo dấu, nghiệm ngoại lai, đơn vị, kết luận, điều kiện đạt cực trị. Với hình, kiểm tra định lý và giả thiết, không suy ra tính chất chỉ vì hình trông có vẻ đúng.
3. Chấm theo thang điểm của đề nếu có; ghi rõ điểm từng ý. Không tự gán barem chính thức khi chỉ có lời giải tham khảo. Nếu đề hoặc đáp án sai, giải thích riêng. Không quy lỗi đó cho Bum.
4. Dùng [bảng TRAP-01…07](../../math/assessments/MISTAKE_LOG.md) đúng nghĩa; nếu không khớp, dùng **Lỗi khác**. Không ghi đè sổ lỗi, sao, bài nộp hay trạng thái tài khoản.

## 3. Phản hồi bằng tiếng Việt

Nêu một bước làm đúng, kết quả từng ý, phần thiếu dữ liệu, dòng cần sửa và một bài thử lại. Ví dụ:

> Em đã phân tích mẫu thành $(t-1)(t+3)$ đúng. **TRAP-03 · Đổi dấu:** ở dòng 3, $-2(t-1)$ phải bằng $-2t+2$. Thử $t=0$ để kiểm tra dấu. Bây giờ em tự rút gọn $3t+1-2(t-1)$ nhé.

Đối chiếu ba tiêu chí `rubric` của bài nếu có. Gợi ý Bum bấm **Ghi lỗi**, điền “Lần sau mình sẽ…” và hẹn ngày thử lại trong **Ôn lại**. Chỉ nhận xét phần đã thấy; nếu thiếu trang, nói rõ cần xem ý nào để chấm tiếp.
