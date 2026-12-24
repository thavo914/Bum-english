---
description: Tra cứu hoặc số hóa đề thi tiếng Anh vào 10, đối chiếu PDF, phân loại câu và kiểm tra bản trắc nghiệm trên Study Hub.
---

# /classify-exam-questions

Chạy từ gốc repo. Đọc [quy ước Study Hub](../../README.md#thêm-bài-và-kiểm-tra). Website dùng `english/exams/md/` và PDF, ảnh đi kèm. `english/exams/question-registry.json` và `QUESTION_REGISTRY.md` là chỉ mục cho người soạn, không phải dữ liệu chấm trên web.

## 1. Nếu chỉ tìm câu, dừng sau khi xác minh nguồn

```bash
python -X utf8 scripts/query_registry.py --stats
python -X utf8 scripts/query_registry.py --bum-week week-01 --limit 5
python -X utf8 scripts/query_registry.py --category communication --level A2 --limit 5
python -X utf8 scripts/query_registry.py --sub-category pronunciation_ed --limit 5
python -X utf8 scripts/query_registry.py --category reading --province "Hà Nội" --limit 5
```

Các lựa chọn khác: `--keyword`, `--bloom`, `--random`. Dùng `--export-quiz` chỉ để phác thảo vào thư mục riêng đã tạo trong `.data/authoring/english/`. Tệp xuất cần được biên tập theo [mẫu bài tập](generate-daily-lesson.md) hoặc [đề kiểm tra](generate-weekly-assessment.md) trước khi dùng.

Đối chiếu `source_file`, số câu, đoạn đọc/hình, bốn lựa chọn và đáp án với PDF. Nhãn tự động có thể nhầm chỉ dẫn của câu sau với nội dung câu trước. Xác minh tỉnh, năm, loại đề, trang và số câu. Khi thay dữ kiện, ghi “phỏng theo”. Không lấy ID tuần hay ID sinh theo thứ tự làm bằng chứng về nguồn.

## 2. Nếu thêm đề mới

1. Kiểm tra đã có đề hay bản sửa tay chưa. Lưu PDF ở `english/exams/<tên>.pdf`. Dùng cùng tên gốc cho `md/<tên>.md` để nút **Mở PDF gốc** hoạt động. Dùng ảnh tương đối `../images/<tên>/...` tính từ Markdown.
2. Cài `python -m pip install -r scripts/requirements.txt` nếu thiếu PyMuPDF. Chỉ chuyển **tệp cần thêm**, thay tên ví dụ bằng tên thật. Dùng đầu ra tạm để tránh ghi đè bài đã soát và YAML cũ:

```bash
python -X utf8 scripts/convert_exam_pdf_to_md.py "english/exams/de-moi.pdf" -o ".data/authoring/english/exams/md"
```

3. Soát cả Markdown lẫn ảnh trong thư mục tạm, đưa bản đã sửa vào `english/exams/md/` và `english/exams/images/`. Kiểm tra dấu gạch chân `<u>`, trọng âm, thứ tự lựa chọn, đoạn văn dùng chung, số câu viết và đáp án in theo cột. Với dữ liệu thiếu, ghi rõ phần cần xác minh trong nháp.
4. Để **cả hai bộ đọc** nhận đề mới, dùng `Question 1. ...` đầu dòng, sau đó bốn dòng `- A. ...` tới `- D. ...`. Python không nhận tiêu đề `#### Question 1` của bài tập hằng ngày. Tách khóa bằng `## 📖 ĐÁP ÁN & HƯỚNG DẪN GIẢI CHI TIẾT`. Giữ bảng khóa dạng `| 1. B | 2. A |` cho chỉ mục Python, cùng lời giải riêng `- **Câu 1: B** Vì ...` trong `<details>` cho web. Hai nguồn phải khớp. Câu đúng/sai dùng `True`/`False` trong bảng, `T`/`F` trong lời giải và không thêm A–D.
5. Trước `# ...`, khai báo YAML theo số liệu thật: `quiz` là số câu máy chấm liên tiếp ở đầu, `written` là số câu viết tiếp theo nếu có, `minutes` là số phút (1–120). Đáp án viết tách riêng, không gắn nhãn khóa trắc nghiệm. Xem [bộ chấm](../../src/content/quiz.js) và [bộ lập chỉ mục](../../scripts/build_question_registry.py).

## 3. Kiểm tra phân loại và hiển thị

Sau khi thay đổi đề, chạy:

```bash
python -X utf8 scripts/build_question_registry.py
python -X utf8 scripts/query_registry.py --stats
npm run content:check
```

Script tạo lại cả hai chỉ mục. So sánh diff, số câu theo tệp và đáp án mẫu ở đầu, giữa, cuối. Xem lại câu bị gộp, mất lựa chọn, sai tỉnh/năm hoặc thiếu khóa. Sửa nguồn hoặc bộ đọc nếu cần; sửa tay riêng JSON sẽ mất khi tạo lại.

| Trường | Cách dùng khi chọn câu |
|---|---|
| `category`, `sub_category` | `phonetics`, `grammar`, `vocabulary`, `communication`, `sign_notice`, `reading`, `word_formation`, `sentence_transformation`; ví dụ `word_stress`, `dialogue_ordering`, `cloze_test` |
| `cefr_level` | A1 nhận diện cơ bản, A2 vận dụng quen thuộc, B1 suy luận, B2 nâng cao. Ưu tiên A1–A2 cho Bum. |
| `bloom_taxonomy` | `NB` nhận biết, `TH` thông hiểu, `VD` vận dụng, `VDC` vận dụng cao |
| `bum_curriculum_week` | Gợi ý chọn câu; đối chiếu với `week-overview.md` thực tế trước khi dùng. |

Đối chiếu kết quả với PDF và mở thử **Tiếng Anh → Luyện đề**: xem hình, nộp thử, xem giải thích tiếng Việt và lời giải viết. Chạy [kiểm tra trước khi đưa lên web](../../README.md#kiểm-tra-trước-khi-đưa-lên-web).
