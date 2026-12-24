---
description: Soạn hội thoại tiếng Anh theo tình huống cho Bum, luyện trong chat hoặc đồng bộ Part cuối và ba câu hỏi Leo trên Study Hub.
---

# /generate-daily-conversation

Xác định chủ đề, từ và mẫu câu của buổi. Chọn một việc cần giải quyết: rủ bạn đi đá bóng, hẹn giờ sau khi làm bài, xin mượn sạc. Viết lời thoại tự nhiên, có câu hỏi và phản hồi thật sự liên quan.

## Khi luyện trong IDE

Trả lời trong chat nếu chỉ xin đoạn hội thoại. Tuần 1–3 dùng 8–10 lượt ngắn A1–A2; khi Bum đã sẵn sàng dùng 10–12 lượt, thêm *because*, *but*, *if* hoặc *so*. Đưa 2–3 cụm đáng nhớ kèm nghĩa Việt, rồi đổi vai để Bum tự nói. Với câu hỏi ý kiến, thử **trả lời → lý do → ví dụ → hành động**. Không ép câu chào hoặc câu có/không thành đoạn văn dài.

## Khi tích hợp vào buổi học

Theo [quy ước Study Hub](../../README.md#thêm-bài-và-kiểm-tra) và [mẫu buổi học](generate-daily-lesson.md):

1. Trong `english/lessons/week-NN-…/day-MM/01-knowledge.md`, cô đọng thành **4 lượt**, mỗi lượt một dòng có tên người nói; dùng `<br>` để xuống dòng. Ngắt cụm bằng ` / ` khi giúp dễ đọc, giữ liền cụm động từ.
2. Trong `02-exercises.md`, viết nhiệm vụ ở **Part cuối** trước Scorecard. Nêu ba ý, gợi ý cách cá nhân hóa và đặt câu trả lời mẫu trong `<details>` riêng. Giữ mã Part có sẵn; không thêm tệp hội thoại thứ ba.
3. Sửa đúng mục trong [config/leo.json](../../config/leo.json). Khóa `N.M` không đệm 0 (buổi theo tuần không có thư mục ngày dùng `N`). Đúng **ba** cặp chuỗi văn bản thuần `[câu hỏi, gợi ý]`, theo cùng thứ tự với nhiệm vụ. Ví dụ cho buổi 1.4:

```json
{
  "1.4": [
    ["What time do you wake up?", "I wake up / at six."],
    ["What do you usually do after school?", "I usually ride my bike / with my friends."],
    ["How do you relax?", "I listen to music / after dinner."]
  ]
}
```

4. Chạy `npm run content:check`. Trong bản xem thử, chọn riêng Part cuối (Leo không hiện ở **Toàn bài**). Kiểm tra **Gợi ý**, **Câu tiếp theo**, **Tập lại**. Leo dùng câu soạn sẵn, cho nói thành tiếng hoặc gõ câu trả lời; không thu âm hay chấm phát âm. Không giao nhiệm vụ bắt buộc mở công cụ ngoài.
