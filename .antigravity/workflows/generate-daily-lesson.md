---
description: Soạn một buổi tiếng Anh cho Bum, gồm bài đọc, bài tập tự chấm, thẻ Smart Review và ba câu luyện nói với Leo trên Study Hub.
---

# /generate-daily-lesson

Đọc [quy ước Study Hub](../../README.md#thêm-bài-và-kiểm-tra), `AGENTS.md` và tổng quan tuần đích. Soạn từ gốc repo. Tham chiếu bài **đã chạy trên web**:

- [Buổi nền tảng](../../english/lessons/week-01-myself-tech-gaming/day-01/02-exercises.md): 4 phần, khoảng 25 phút.
- [Buổi luyện đề](../../english/lessons/week-06-future-tech-linearthinking/day-01/02-exercises.md): 5 phần, có thêm hai câu thi và bài nghe.

## 1. Chọn mục tiêu

Trong `english/lessons/week-NN-<chủ-đề>/day-MM/` (`day-01`…`day-05`) chỉ có hai tệp bài học dưới đây. Khi sửa, giữ đường dẫn, mã bước, thứ tự bài đã chấm và từ gốc. Đọc `config/curriculum.json` để biết cấu hình ghi đè. Không tách lại tuần cũ theo ngày nếu yêu cầu chỉ là sửa bài.

Chọn một việc Bum (14 tuổi) có thể làm sau buổi học, ví dụ hẹn đội bóng hoặc giới thiệu góc máy. Tuần 1–3 dùng câu A1–A2 và từ gợi ý khi cần. Từ tuần 4 tăng dần độ khó theo khả năng: lập luận, cấu tạo từ, đọc thông báo, tra mục từ hoặc viết lại câu. Đổi ngữ cảnh giữa các ngày. Nếu có lỗi đã được chia sẻ và còn cần ôn, lồng 1–2 câu cùng dạng với dữ kiện mới.

## 2. `01-knowledge.md` và thẻ từ

Mở bằng `# Day M: ...` và một tình huống. Bảng **đầu tiên có cột IPA** gồm đúng 5 dòng từ, theo [mẫu kiến thức](../../english/lessons/week-01-myself-tech-gaming/day-01/01-knowledge.md):

```markdown
| Từ gốc | IPA | Nghĩa | Ví dụ |
|---|---|---|---|
| **headset** *(n)* | /ˈhedset/ | tai nghe có mic | I've got a headset for team chat. |
```

- Để riêng từ gốc in đậm ở cột đầu để bấm nghe/lưu. Dùng [nhãn từ loại](../../public/js/word-types.js) theo nghĩa trong bài, ví dụ `phrasal verb`. Nếu cần, thêm `Word Family` trước `Ví dụ`. Câu ví dụ dùng được cho nghe chép chính tả.
- Dạy **một** mẫu ngữ pháp: công thức có chỗ thay, ví dụ từng bước, bẫy và cách sửa. Tách chủ ngữ, động từ và phần cần thiết theo [Linearthinking](linearthinking.md); giữ phủ định, điều kiện và bổ ngữ. Kết bằng hội thoại 4 lượt, một nhiệm vụ đổi vai và liên kết `[Làm bài](02-exercises.md)`.
- Bổ sung hoặc sửa đúng 5 dòng trong [smart-review.md](../../english/flashcards/smart-review.md). Khóa là số tuần.ngày **không đệm 0** và từ gốc, mỗi khóa một dòng. Đủ 6 cột: buổi, từ, nghĩa tiếng Anh đơn giản, cấu trúc, câu mẫu và bản dịch. Câu chứa đúng dạng từ/cụm liền nhau một lần; ngắt cụm bằng ` / `, không tiết lộ từ đích trong bản dịch. Ví dụ:

```text
| 1.2 | headset | headphones with a microphone | put on a headset | Put on your headset / and join us. | Đeo tai nghe có mic vào rồi tham gia cùng bọn mình nhé. |
```

## 3. `02-exercises.md`

Đặt YAML từ dòng đầu, rồi `# Day M: ...`. Không sao chép nguyên câu ví dụ thành câu hỏi. Dùng chính xác `## Part N` đầu dòng, không đặt biểu tượng trước `Part`. Mỗi phần kết thúc bằng **một** khối `<details>` riêng có `<summary>` và lời giải, kể cả phần nói. Đặt đoạn đọc và yêu cầu trong chính phần liên quan: khi mở riêng, Bum không thấy phần dẫn đầu tệp.

```yaml
---
quiz: { p1: 5 }
---
```

1. **Part 1 · Kiểm tra nhanh**: 5 câu, mỗi câu 4 lựa chọn có đúng một đáp án. Đánh số `#### Question 1` đến `#### Question 5`. Ví dụ cú pháp cho một câu và dòng đáp án tương ứng (gom 5 dòng giải thích vào một khối sau câu cuối):

```markdown
#### Question 1
Mai can ______ a bridge.

- A. builds
- B. build
- C. to build
- D. building

<details>
<summary>Đáp án và cách chọn</summary>

- **Câu 1: B** Sau *can* dùng động từ nguyên mẫu *build*, kể cả khi chủ ngữ là Mai.

</details>
```

2. **Part 2 · Lắp câu**: sắp xếp, đổi câu, sửa lỗi hoặc tự biến đổi từ gốc `(CAPITALS)`. Giải thích vị trí từ và vì sao cần sửa.
3. **Part 3 · Dịch ngắn**: 3–4 tin nhắn, có thể kết hợp viết lại hoặc tra một mục từ đã cho. Nêu tiêu chí chấp nhận cách diễn đạt tương đương. Hướng dẫn làm trong **Nháp của mình** hoặc trên giấy.
4. **Buổi luyện đề**: nếu cần, thêm Part 4 trắc nghiệm và chuyển nói sang Part 5 khi tạo buổi mới. Khai báo `quiz: { p1: 5, p4: 2 }`. Đánh số liên tiếp trong từng phần, lời giải theo đúng số câu. Tra [ngân hàng](classify-exam-questions.md), kiểm tra PDF và ghi rõ nguồn hay “phỏng theo”. Nếu có nghe, thêm `dictation: dd-451` hoặc mã phù hợp có thật trong `config/dailydictation.json`. DailyDictation có tiến độ riêng.
5. **Part cuối · Luyện nói cùng Leo**: nêu 3 ý cần nói, cho mẫu trong đáp án. Theo [workflow hội thoại](generate-daily-conversation.md), cập nhật đúng khóa `N.M` ở `config/leo.json` với **3 cặp** `[câu hỏi, gợi ý]`. Bum nói hoặc gõ trực tiếp trong Part cuối.

Kết tệp bằng đúng ba tiêu chí đo được, điều chỉnh theo bài:

```markdown
## 3-Star Scorecard

- [ ] ⭐ Đúng ít nhất 4/5 câu và giải thích được một đáp án.
- [ ] ⭐ Viết được một câu hỏi và một câu phủ định.
- [ ] ⭐ Trả lời cả ba câu của Leo bằng thông tin tự chọn.
```

## 4. Kiểm tra

Cập nhật liên kết trong `week-overview.md`. Chạy `npm run content:check`, kiểm tra đủ 5 mục nghe, 5 thẻ song ngữ, số câu và khóa Leo. Mở thử một câu sai để thấy lời giải tiếng Việt, kiểm tra đáp án riêng từng phần, Leo và ba sao. Chạy [kiểm tra trước khi đưa lên web](../../README.md#kiểm-tra-trước-khi-đưa-lên-web) cho cả đợt soạn.
