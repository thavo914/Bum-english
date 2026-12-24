---
description: Soạn bài Toán 9 theo tuần cho Bum với ví dụ từng bước, năm chặng luyện tập, lời giải KaTeX, mã bẫy và tiêu chí ba sao trên Study Hub.
---

# /generate-math-weekly-lesson

Đọc `AGENTS.md`, [quy ước Study Hub](../../README.md#thêm-bài-và-kiểm-tra) và [kế hoạch tuần](suggest-math-curriculum.md). Xác định tuần, chuyên đề, kiến thức nền và thời lượng. Dùng ví dụ gần gũi với học sinh 14 tuổi. Nêu mục tiêu có thể tự kiểm tra, không gán mức bài với điểm thi chắc chắn.

## 1. Chọn đúng cấu trúc

Với tuần học theo chuyên đề, dùng `math/lessons/week-NN-<chủ-đề>/`:

- [week-overview.md](../../math/lessons/week-01-can-thuc-dai-so/week-overview.md): lộ trình, thời lượng và liên kết tương đối tới từng phần.
- [01-kien-thuc-va-phuong-phap.md](../../math/lessons/week-01-can-thuc-dai-so/01-kien-thuc-va-phuong-phap.md): quy tắc và ví dụ.
- [02-bai-tap-thuc-chien.md](../../math/lessons/week-01-can-thuc-dai-so/02-bai-tap-thuc-chien.md): bài luyện và lời giải.

Khi sửa tuần có `day-MM/01-knowledge.md` + `02-exercises.md`, các phần đánh số hoặc `homework/`, giữ nguyên cách tổ chức và mã bước. Kiểm tra `config/curriculum.json` vì `overrides` được ưu tiên hơn YAML.

## 2. Viết cặp bài học

Đặt YAML trước tiêu đề `# Tuần N: ...` ở **từng tệp** kiến thức và bài tập. Viết `rubric` gồm đúng 3 chuỗi riêng cho nội dung tệp. Ví dụ cho bài tập:

```yaml
---
rubric:
  - Ghi đủ điều kiện và làm đúng ít nhất bốn trong năm câu cơ bản.
  - Tự quy đồng và thử lại kết quả ở chặng 3.
  - Giải được một câu nâng cao và sửa được hai lỗi trong bài mẫu.
---
```

**Kiến thức**: mở bằng một tình huống hoặc hai kết quả trái nhau. Nêu điều kiện áp dụng trước công thức. Giải trọn một ví dụ theo 4 bước: dữ kiện và điều kiện → chọn cách làm → biến đổi, giải thích từng phép → thử lại, kết luận kèm đơn vị. Với hình, định nghĩa đủ điểm, nêu giả thiết trước khi viện dẫn định lý. Thêm một câu “thử ngay” có đáp án gập và chỉ rõ dòng dễ sai.

**Bài tập**: dùng `## Chặng 1` … `## Chặng 5`, `### Bài 1.1 · ...` cho từng bài. Mỗi chặng có thể làm trong một buổi:

1. Nhận biết: kiểm tra nhanh công thức, điều kiện và trường hợp biên.
2. Thông hiểu: biến đổi từng bước; tăng dần số bước, giảm gợi ý.
3. Vận dụng: tra [kho đề Toán](classify-math-exam-questions.md). So trực tiếp với PDF cả mẫu số, dấu, hình, giả thiết và yêu cầu. Liên kết PDF, ghi tên, loại đề, năm, số câu, trang. Nếu đã thay dữ kiện, ghi “phỏng theo”; nếu chưa xác minh, dùng bài tự soạn, không gắn nguồn thi.
4. Nâng cao: thêm một câu hỏi phụ (nghiệm nguyên, cực trị, chứng minh…). Cho gợi ý nhỏ trước lời giải nếu cần.
5. Săn bẫy: cho một bài làm sai, yêu cầu tìm **dòng sai đầu tiên** và sửa. Dùng mã đúng từ [bảng bẫy](../../math/assessments/MISTAKE_LOG.md): `TRAP-01` điều kiện, `02` trị tuyệt đối, `03` đổi dấu, `04` quy đồng, `05` điều kiện Vi-ét, `06` kết luận, `07` vẽ hình.

Soạn bằng KaTeX `$...$` và `$$...$$`. Tách dòng dài, dùng `aligned` khi cần. Đặt lời giải có thể gập ngay dưới bài:

```markdown
### Bài 1.1 · Xét dấu

Tính $\sqrt{(2-\sqrt{5})^2}$.

<details>
<summary>Đối chiếu cách xét dấu</summary>

Vì $2=\sqrt{4}<\sqrt{5}$ nên $2-\sqrt{5}<0$.
Do đó $\sqrt{(2-\sqrt{5})^2}=|2-\sqrt{5}|=\sqrt{5}-2$.

</details>
```

Trong cấu trúc này, mỗi tệp là một bước `main`: tiêu đề tạo mục lục, không tạo điểm hay nháp riêng cho từng chặng. Hướng dẫn Bum làm trên giấy hoặc trong nháp, mở lời giải, **Ghi lỗi** và tự đánh giá. Không khai báo `quiz: { p1: ... }` cho bài tập Toán.

## 3. Nếu tuần có bài về nhà hoặc tách từng bài

- `homework/thu-4.md`…`thu-7.md`: dùng `## Bài 7 · ...`, `## Bài 8 · ...`. Cuối tệp đặt `## Đáp án`, sau đó **một** `<details>` có `<summary>` trên một dòng, lời giải bắt đầu bằng `- **Bài 7**:` rồi `- **Bài 8**:`. Số nguyên, không trùng, đúng thứ tự. Đây là cú pháp riêng để web tách `b7`, `b8`.
- Nếu tệp trên lớp đã dùng `numberedClass: true`, giữ mẫu `- **Bài 7 (Tên bài)**: ...` và khối đáp án chung như trên. Web tách thêm `intro`. `hints` và `check` trong `config/curriculum.json` theo đúng mã `b7`… Kiểm tra [bộ tách](../../src/content/sections.js) trước khi thay cấu trúc.
- Đếm riêng bài trên lớp và bài về nhà. Kiểm tra từng bước chỉ hiện đề, gợi ý và đáp án của chính bài đó.

## 4. Tự soát

Giải lại từ đề, thử một bộ số hợp lệ và kiểm tra biên. Với căn, không suy ra căn của một số nguyên là số nguyên. Trước khi chia phải loại 0; khi nhân bất phương trình phải biết dấu. Cực trị cần cả cận và điều kiện đạt cận. Chạy `npm run content:check`, mở các liên kết tới chặng, bung lời giải trên điện thoại và chạy [kiểm tra trước khi đưa lên web](../../README.md#kiểm-tra-trước-khi-đưa-lên-web).
