---
description: Tạo đề kiểm tra tiếng Anh 30 câu cho Study Hub, có thời gian làm bài, chấm trắc nghiệm và đáp án viết riêng.
---

# /generate-weekly-assessment

Đọc [quy ước Study Hub](../../README.md#thêm-bài-và-kiểm-tra), tổng quan và các buổi thực có của tuần. Đề đã soát đặt ở `english/assessments/test-week-NN.md` (hai chữ số). Kiểm tra xem đã có đề trước khi ghi. Bản nháp ở `.data/authoring/english/week-NN/`. Tệp đúng tên có thể xuất hiện ngay trong **Luyện đề** sau khi build.

## 1. Chọn cấu trúc 45 phút

- **Tuần 1–3**: 30 câu A–D A1–A2. Chọn `quiz: 30`, `minutes: 45`, bỏ `written`. Phối hợp từ vựng, ngữ pháp, phản hồi hội thoại, đọc tin nhắn, tìm chi tiết và sửa câu. Tham khảo [đề tuần 2](../../english/assessments/test-week-02.md).
- **Từ tuần 4**: 20 câu trắc nghiệm rồi 10 câu viết; xem [đề tuần 6](../../english/assessments/test-week-06.md). Gợi ý: 1–4 ngữ âm/trọng âm, 5–10 từ và câu trong hội thoại, 11–12 thông báo, 13–16 đọc điền, 17–18 sắp xếp hoặc suy luận, 19–20 ôn bẫy. Câu 21–24 cấu tạo từ, 25–26 tra mục từ cho sẵn, 27–30 viết lại hoặc viết tin nhắn.
- Kiểm tra đúng những gì đã dạy. Ưu tiên 1–2 lỗi còn cần ôn nếu được chia sẻ, dùng tình huống mới. Khi lấy câu từ [kho đề](classify-exam-questions.md), so với PDF cả phương án, hình và đáp án. Đánh dấu rõ câu phỏng theo.

## 2. Định dạng web

Đặt YAML từ dòng đầu. Mẫu dưới minh họa **một** câu và cấu trúc khóa; hoàn thiện đủ 30 câu và lời giải trước khi kiểm tra.

```markdown
---
quiz: 20
written: 10
minutes: 45
---
# Tuần 6: Hẹn giờ ra sân

Chọn đáp án, làm phần viết trong nháp hoặc trên giấy rồi bấm **Nộp bài**.

## I. Trắc nghiệm

#### Question 1
My sister usually ______ the bus at seven.

- A. catch
- B. catches
- C. catching
- D. to catch

## II. Viết

21. My ______ was right. (PREDICT)

## ĐÁP ÁN

<details>
<summary>Giải thích trắc nghiệm</summary>

- **Câu 1: B** *My sister* là một người. Động từ *catch* kết thúc bằng *-ch* nên thêm *-es*.

</details>

<details>
<summary>Bài viết mẫu</summary>

21. **prediction** — điền danh từ chỉ lời dự đoán sau *my*.

</details>
```

- `quiz` là **số nguyên** chỉ phần máy chấm. Không dùng `## Part N` hay bản đồ `p1` của bài hằng ngày. Viết từng phương án trên một dòng, số câu liên tiếp. Với phát âm, dùng `<u>...</u>` đánh dấu phần cần xét. Đặt đoạn đọc trước nhóm câu liên quan.
- Đặt mọi lời giải sau tiêu đề `## ĐÁP ÁN`. Mỗi câu máy chấm có đúng một dòng `- **Câu N: B** ...` và lý do tiếng Việt. Phần viết dùng `21. ...` v.v. trong khối riêng để không bị đọc thành khóa trắc nghiệm. Nêu cách chấp nhận câu tương đương.
- Dùng 1 điểm/câu nếu tự tính tổng 30. Web chấm và hiển thị phần trắc nghiệm theo đúng mẫu số 20 hoặc 30. Đối chiếu bài viết riêng, không dùng phần trăm trắc nghiệm làm điểm toàn đề.

## 3. Nghiệm thu

Tự làm độc lập, so lại từng đáp án, kiểm tra một đáp án đúng duy nhất. Chạy `npm run content:check` và [kiểm tra trước khi đưa lên web](../../README.md#kiểm-tra-trước-khi-đưa-lên-web). Mở **Luyện đề**, thử đồng hồ, nộp bài và xem lời giải. Chỉ [chữa bài](evaluate-daily-practice.md) khi có bài làm được gửi; không cập nhật sổ lỗi từ việc tạo đề.
