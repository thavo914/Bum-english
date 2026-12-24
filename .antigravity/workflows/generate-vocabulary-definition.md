---
description: Giải nghĩa từ hoặc cụm từ Anh–Việt cho Bum và chuẩn bị dữ liệu thẻ Study Hub khi soạn bài.
---

# Workflow: /generate-vocabulary-definition (or /explain-word)

Dùng khi Bum hỏi nghĩa một từ hoặc cụm từ. Chọn đúng nghĩa theo câu gốc, giải thích ở mức A1–A2. Nếu chỉ hỏi nghĩa, trả thẻ trong chat. Trên web, Bum bấm từ trong bảng hoặc chọn cụm rồi **Lưu để ôn**. Thẻ cá nhân thuộc tài khoản của Bum.

Khi được yêu cầu thêm vào học liệu, đọc [quy ước Study Hub](../../README.md#thêm-bài-và-kiểm-tra):

- Ý tưởng cho tuần tới: dùng [ghi chú người soạn](add-next-week-material.md).
- Từ của buổi học: làm theo [mẫu hai tệp](generate-daily-lesson.md). Giữ 5 từ trong bảng IPA, dùng [nhãn từ loại](../../public/js/word-types.js) như `n`, `adj`, `phrasal verb`. Không gộp IPA hoặc nhãn vào từ gốc in đậm.
- Đồng bộ dòng 6 cột trong [smart-review.md](../../english/flashcards/smart-review.md). Giữ nguyên từ gốc trong câu điền khuyết, dùng ` / ` giữa các cụm, không tách đôi cụm đích. Không cần API AI. Chạy `npm run content:check` và đối chiếu số thẻ đủ dữ liệu.

---

## 🎯 Output Format: Teen Power Flashcard

```markdown
# ⚡ Power Word: <Word / Phrase>

### 1. Quick Info 📌
- **Pronunciation (IPA)**: /.../ *(phát âm: ...)*
- **Word Type**: Noun / Verb / Adjective / Phrase
- **Vietnamese Meaning**: **<Nghĩa tiếng Việt cốt lõi>**

---

### 2. How to Use in Real Life (Ví dụ đời thường) 🎮
- **Example 1 (Gaming / Tech)**:
  *<Sentence in gaming or tech context>*  
  👉 *Dịch: <Bản dịch tự nhiên>*
- **Example 2 (School / Friends)**:
  *<Sentence in school or friendship context>*  
  👉 *Dịch: <Bản dịch tự nhiên>*

---

### 3. Watch Out! (Bẫy hay sai) ⚠️
- ❌ **Sai**: `<Lỗi học sinh Việt Nam hay dịch từng chữ>`
- ✅ **Đúng**: `<Cách nói tự nhiên của người bản xứ>`

---

### 4. Mini Quiz for You 🎯
*Can you fill in the blank?*  
> "My new gaming mouse is ____________ (không dây)."  

<details>
<summary>Đáp án</summary>

**wireless** — đây là tính từ mô tả con chuột không cần dây.

</details>
```
