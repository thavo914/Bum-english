---
description: Tạo đề tự luận Toán theo nội dung tuần, có đáp án, thang tự chấm 10 điểm và kiểm tra từng phép biến đổi trước khi đưa lên Study Hub.
---

# /generate-math-weekly-assessment

Đọc [quy ước Study Hub](../../README.md#thêm-bài-và-kiểm-tra), tổng quan tuần và các bài Bum đã học. Tạo đề theo chủ đề của tuần; chỉ ra đề tổng hợp nhiều chuyên đề khi người hướng dẫn yêu cầu.

## 1. Lập đề

- **Kiểm tra tuần (45 phút)**: ví dụ 2 điểm nhận biết, 3 điểm biến đổi, 2,5 điểm vận dụng, 1,5 điểm tìm và sửa lỗi, 1 điểm nâng cao. Dùng lại 1–2 dạng dễ sai với dữ kiện mới. Không bắt làm hình học nếu tuần mới học căn thức.
- **Thi thử (90–120 phút)**: chọn một địa phương và năm làm mẫu, kiểm tra bố cục, số câu và thời lượng bằng PDF. Tra [kho đề Toán](classify-math-exam-questions.md) theo từng chuyên đề. Không ghép ngẫu nhiên năm câu rồi gọi đó là đề chính thức.
- Ghi nháp ở `.data/authoring/math/week-NN/`. Khi đã soát, dùng `math/assessments/test-week-NN.md` (NN có hai chữ số). Không ghi đè đề đã làm. Tệp xuất hiện trong **Toán → Luyện đề**; thêm liên kết từ tổng quan tuần khi tệp đã tồn tại.

## 2. Viết tệp Markdown

Mở bằng `# Tuần N: ...`, ghi thời lượng và cách làm trên giấy hoặc trong **Nháp của mình**. Đề thuần tự luận **tự đối chiếu**; không khai báo `quiz`, không hứa tự chấm hoặc tự đặt đồng hồ bằng `minutes` (chỉ áp dụng cho đề có `quiz`). Trình bày hết đề trước lời giải. Mỗi bài có tiêu đề, số điểm, dữ kiện đủ và hướng dẫn rõ. Dùng KaTeX `$...$`, `$$...$$`. Với hình, chỉ dùng hình thật có trong danh mục và mô tả cách dựng.

Sau `## Đáp án và thang tự chấm`, tạo một `<details>` riêng mỗi bài. Chia điểm cho bước lập luận, tính, đối chiếu và kết luận; chấp nhận cách khác đúng. Biểu điểm do người soạn đề xuất, chỉ gọi là hướng dẫn chính thức khi đã đối chiếu nguồn. Mẫu một bài tự soạn:

```markdown
### Bài 1 · Rút gọn (2,5 điểm)

Với $x\ge 0,\ x\ne 4$, cho

$$A=\frac{\sqrt{x}+1}{\sqrt{x}-2},\qquad B=\frac{\sqrt{x}}{\sqrt{x}+2}+\frac{2\sqrt{x}}{x-4}.$$

1. Tính $A$ tại $x=9$.
2. Rút gọn $B$.
3. Tìm $x$ để $\dfrac BA<\dfrac12$.

<details>
<summary>Bài 1 · Tự chấm 2,5 điểm</summary>

1. **0,5 điểm.** $9$ thỏa điều kiện, $A=(3+1)/(3-2)=4$.
2. **1 điểm.** Đặt $t=\sqrt{x}\ge0,\ t\ne2$. Quy đồng với mẫu $(t-2)(t+2)$, tử là $t(t-2)+2t=t^2$. Vậy $B=\dfrac{x}{x-4}$.
3. **1 điểm.** Vì $t+1>0$ và $t\ne2$ nên $A\ne0$. Nhân $B$ với nghịch đảo của $A$ được $\dfrac BA=\dfrac{t^2}{(t+2)(t+1)}$.
   Mẫu dương nên $2t^2<(t+2)(t+1)$, tức $t^2-3t-2<0$.
   Tam thức có hai nghiệm $\dfrac{3\pm\sqrt{17}}2$, hệ số đầu dương nên nhận khoảng giữa hai nghiệm.
   Kết hợp điều kiện: $0\le t<\dfrac{3+\sqrt{17}}2,\ t\ne2$.
   Bình phương hai đầu không âm: $0\le x<\dfrac{13+3\sqrt{17}}2,\ x\ne4$.

</details>
```

## 3. Soát trước khi dùng

Tính tổng từng ý và toàn đề đúng 10 điểm. Tự giải lại, thay số vào cả đề và kết quả rút gọn (ví dụ trên: $x=9$ cho $B/A=9/20$, còn $x=4$ phải loại). Kiểm tra điều kiện chia, dấu bất phương trình, đơn vị, hình và trường hợp dấu bằng. Chạy `npm run content:check`, mở **Luyện đề**, kiểm tra các lời giải rồi [kiểm tra bản build](../../README.md#kiểm-tra-trước-khi-đưa-lên-web). Khi nhận bài làm, dùng [workflow chữa Toán](evaluate-math-daily-practice.md).
