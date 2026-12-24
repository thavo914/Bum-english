---
description: Lập lộ trình Toán 9 theo tuần cho Bum từ nhận biết đến tự sửa lỗi, có lịch, bài trên lớp và bài về nhà phù hợp Study Hub.
---

# /suggest-math-curriculum

## 1. Chọn tuần và chuyên đề

Đọc `AGENTS.md`, [quy ước Study Hub](../../README.md#thêm-bài-và-kiểm-tra), [lộ trình Toán](../../math/lessons/README.md) và tuần liền trước trong `math/lessons/`. Xác định tuần đích theo yêu cầu. Nếu Bum đang học tuần 1, tuần tiếp theo là tuần 2 dù kho đã có tuần 7. Chỉ lấy số lớn nhất + 1 khi mở rộng kho. Kiểm tra thư mục hiện có trước khi đề xuất đường dẫn mới.

Chọn một kỹ năng cần đạt, một kiến thức nền và một sai lầm cần tự phát hiện. Dùng [bảng bẫy Toán](../../math/assessments/MISTAKE_LOG.md) để gọi đúng mã. Ví dụ `TRAP-02` là trị tuyệt đối, `TRAP-03` là đổi dấu. Nếu được gửi bài làm, ưu tiên lỗi chưa sửa được; nếu chưa có, nêu đây là bẫy thường gặp. Không gán kết quả giả định cho Bum.

## 2. Chia thành các buổi vừa sức

Đối chiếu `math/topics/` và `math/cheatsheets/`. Tra theo nhãn thực tế, ví dụ `python -X utf8 scripts/query_math_registry.py --category can_thuc --limit 5`. Nếu thiếu, bỏ lọc độ khó hoặc tìm theo từ khóa. Kiểm tra đề và nguồn với [quy trình số hóa](classify-math-exam-questions.md).

| Chặng | Mục tiêu | Cách kiểm tra |
|---|---|---|
| 1 | Điều kiện và quy tắc cơ bản | Thử một trường hợp biên |
| 2 | Biến đổi hoặc dựng hình | Giải thích được từng dòng |
| 3 | Áp dụng vào câu nhiều ý | Tự chọn phương pháp và thử lại |
| 4 | Mở rộng | Giải một câu phụ, xét đủ trường hợp |
| 5 | Săn bẫy | Tìm dòng sai đầu tiên, tự trình bày lại |

Nêu thời lượng dự kiến, mục cần đọc, bài làm trên giấy và một tiêu chí quan sát được cho mỗi chặng. Nếu có bài về nhà, lập danh sách số bài, thứ và thời lượng **riêng**. Không tính một bài hai lần. Mức khó là gợi ý sắp xếp bài, không suy ra điểm thi.

## 3. Đầu ra

Trả kế hoạch trong chat nếu chỉ được hỏi ý kiến. Khi cần ghi học liệu, dùng `math/lessons/week-NN-<chủ-đề>/week-overview.md`, xem [mẫu Tuần 1](../../math/lessons/week-01-can-thuc-dai-so/week-overview.md). Gắn liên kết tương đối tới tiêu đề có thật, ví dụ `02-bai-tap-thuc-chien.md#chặng-3`. Trang dành cho Bum chỉ chứa tình huống, lịch và cách tự kiểm tra. Không chép nhận xét riêng hay lệnh của người soạn vào đó.

Theo [soạn bài tuần](generate-math-weekly-lesson.md) và [đề tự luận](generate-math-weekly-assessment.md) nếu được yêu cầu. Đối chiếu tổng số bài với tệp thực tế, chạy `npm run content:check` và thử từng liên kết trong bản xem trước.
