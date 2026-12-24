---
description: Đề xuất tuần tiếng Anh 5 buổi cho Bum, dựa vào nội dung đã học, ý tưởng của người hướng dẫn và các dạng cần ôn.
---

# /suggest-next-week-curriculum

## 1. Xác định tuần

Đọc `AGENTS.md` và [quy ước Study Hub](../../README.md#thêm-bài-và-kiểm-tra). Xem `english/lessons/`, tổng quan tuần trước và các bài đã có ở tuần đích. **Tuần học tiếp theo của Bum** có thể đã tồn tại; đề xuất điều chỉnh trên đường dẫn cũ. Chỉ tăng số lớn nhất trong kho khi yêu cầu là thêm một tuần mới. Không đổi tuần trong tài khoản.

Đọc `.data/authoring/english/week-NN/` và `pending/` cùng cấp nếu có. Nếu người hướng dẫn chia sẻ bài làm hoặc lỗi còn cần ôn, chọn 1–2 dạng và đổi tình huống. `english/assessments/MISTAKE_LOG.md` chỉ là tài liệu lịch sử; không suy diễn kết quả hiện tại từ đề, từ thư mục hay từ nhật ký thời gian. Khi thiếu dữ liệu, lên kế hoạch theo kiến thức nền và thêm một câu chẩn đoán ngắn.

## 2. Phác thảo năm buổi

Chọn một chủ đề xuyên suốt gần gũi với Bum (14 tuổi): làm quen đội mới, chuẩn bị giải bóng đá, chuyến đi cùng lớp. Mỗi buổi có 5 từ, một khung câu, một lỗi cần tránh, một việc cần làm và 3 câu hỏi Leo. Mỗi từ cần ví dụ nghe và một dòng Smart Review song ngữ. Buổi 5 dùng lại các mẫu chính trong ngữ cảnh mới.

| Buổi | Trọng tâm | Hoạt động gợi ý |
|---|---|---|
| 1 | Giới thiệu tình huống và vốn từ | Nhận diện tín hiệu, nói một câu về mình |
| 2 | Mở rộng một mẫu câu | Lắp câu và đổi chủ ngữ |
| 3 | Dùng từ đúng ngữ cảnh | Hội thoại, dịch ngắn hoặc tra mục từ |
| 4 | Liên kết thông tin | Đọc tin, biển báo, sắp xếp ý hoặc sửa lỗi |
| 5 | Tổng hợp | Đọc rồi viết và nói lại bằng thông tin của mình |

Tuần 1–3 dùng A1–A2, có gợi ý. Từ tuần 4 có thể tăng câu viết độc lập, cấu tạo từ, suy luận và thêm hai câu trắc nghiệm luyện thi. Tra `python -X utf8 scripts/query_registry.py --bum-week week-06 --limit 5` với tuần phù hợp, hoặc tìm theo chủ đề. Nhãn tuần chỉ là gợi ý; kiểm tra lại [đề gốc](classify-exam-questions.md).

## 3. Trình bày

- Nếu chỉ đề xuất, trả bảng kế hoạch trong chat, gồm mục tiêu cuối tuần, thời lượng theo [lịch mẫu](weekly-exercise-schedule.md), ngữ cảnh, từ, khung câu, nội dung luyện nói và tiêu chí đạt từng buổi. Nêu riêng cách ôn bẫy cho người hướng dẫn.
- Khi được yêu cầu ghi học liệu, tạo hoặc cập nhật `english/lessons/week-NN-<chủ-đề>/week-overview.md` theo [mẫu Tuần 1](../../english/lessons/week-01-myself-tech-gaming/week-overview.md). Viết trực tiếp cho Bum, không đưa lịch sử sai, lệnh IDE hay điểm riêng vào trang. Chỉ gắn liên kết đến `day-MM/01-knowledge.md`, `day-MM/02-exercises.md` và `../../assessments/test-week-NN.md` đã có.
- Dùng [soạn từng buổi](generate-daily-lesson.md) và [tạo đề tuần](generate-weekly-assessment.md) khi nằm trong yêu cầu. Kiểm tra đủ liên kết cuối đợt bằng `npm run content:check` rồi làm theo hướng dẫn kiểm tra ở README.
