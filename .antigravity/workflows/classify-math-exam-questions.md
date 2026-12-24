---
description: Tra cứu hoặc số hóa đề Toán vào 10, xác minh công thức theo PDF, cập nhật chỉ mục và kiểm tra KaTeX trên Study Hub.
---

# /classify-math-exam-questions

Chạy từ gốc repo. Đọc [quy ước Study Hub](../../README.md#thêm-bài-và-kiểm-tra). Website đọc `math/exams/md/`, `math/exams/pdf/` và ảnh; `math/exams/math-question-registry.json` cùng `QUESTION_REGISTRY.md` phục vụ người soạn.

## 1. Tra cứu

```bash
python -X utf8 scripts/query_math_registry.py --stats
python -X utf8 scripts/query_math_registry.py --category can_thuc --limit 5
python -X utf8 scripts/query_math_registry.py --category hinh_hoc_phang --difficulty 3 --limit 5
python -X utf8 scripts/query_math_registry.py --keyword "năng suất" --limit 5
```

Dùng đúng nhãn từ [bộ phân loại](../../scripts/build_math_registry.py):

| Nhãn | Dạng bài |
|---|---|
| `can_thuc` | Điều kiện, rút gọn, tính giá trị, câu hỏi phụ |
| `do_thi_ham_so` | Đồ thị, parabol, giao điểm |
| `pt_bac_hai_viet` | Phương trình bậc hai và Vi-ét |
| `toan_thuc_te` | Lập phương trình/hệ, kinh tế, chuyển động, năng suất |
| `thong_ke_xac_suat` | Bảng tần số, biểu đồ, xác suất |
| `hinh_khong_gian` | Diện tích, thể tích, hình khối |
| `hinh_hoc_phang` | Đường tròn, đồng dạng, chứng minh hình học |
| `bat_dang_thuc_cuc_tri` | Bất đẳng thức, giá trị lớn nhất/nhỏ nhất |

`difficulty_level` 1–5 lần lượt gợi ý nhận biết, thông hiểu, vận dụng, vận dụng cao và thử thách mở rộng. Nếu không tìm thấy, bỏ lọc độ khó, thử `--keyword` rồi đọc đề. Một bài nhiều ý có thể chỉ được gán một nhãn. `estimated_points` là ước tính.

**Bắt buộc xem PDF trước khi trích.** Chỉ mục cắt ngắn `question_text`, công cụ tìm kiếm còn rút gọn thêm. Kiểm tra tử/mẫu, độ dài dấu căn, dấu bất đẳng thức, hình, đơn vị, điều kiện và từng ý. Ghi loại đề, tỉnh, năm, số đề, trang, số câu. Thay dữ kiện thì ghi “phỏng theo”. Nếu chỉ tìm bài, dừng ở đây. Bản `--export-quiz` chỉ để tham khảo trong `.data/authoring/math/`; cần kiểm tra cả dòng giới thiệu nguồn.

## 2. Thêm đề mới

1. Dùng `math/exams/pdf/<tên>.pdf`, `math/exams/md/<tên>.md` và `math/exams/images/<tên>/`. Tên gốc phải trùng để web ghép PDF. Xem diff và bản sửa tay hiện có trước khi chuyển.
2. Nếu thiếu PyMuPDF, chạy `python -m pip install -r scripts/requirements.txt`. Chuyển **một tệp** (thay tên ví dụ). Script ghi ra `md/` và `images/` bên cạnh `pdf/`. Nếu đã có bản sửa, làm trên bản sao PDF đặt trong `.data/authoring/math/exams/pdf/` rồi đối chiếu. Chạy không có đối số sẽ xử lý cả thư mục, có thể ghi đè bài khác.

```bash
python -X utf8 scripts/format_math_exams.py "math/exams/pdf/de-moi.pdf"
```

3. Dùng `### Câu 1: ...` hoặc `### Bài 1: ...` đầu dòng. Tách lời giải khỏi đề bằng `## 📖 ĐÁP ÁN & HƯỚNG DẪN GIẢI CHI TIẾT` để script không đếm cả lời giải. Chỉnh công thức thành KaTeX `$...$` hoặc `$$...$$`, ảnh `../images/<tên>/...`. So với PDF và tự giải lại; phần chưa đọc được giữ trong nháp.
4. Sau khi soát, tạo lại chỉ mục từ bản Markdown cuối:

```bash
python -X utf8 scripts/build_math_registry.py
python -X utf8 scripts/query_math_registry.py --stats
npm run content:check
```

5. Xem diff JSON và Markdown, so số bài, năm, tỉnh, nhãn, độ khó, phát hiện đếm đôi và câu bị gộp. ID theo thứ tự có thể thay đổi. Trên **Toán → Luyện đề**, kiểm tra nút **Mở PDF gốc**, ảnh, công thức trong lời giải đã mở và bố cục điện thoại. Làm theo [kiểm tra trước khi đưa lên web](../../README.md#kiểm-tra-trước-khi-đưa-lên-web).
