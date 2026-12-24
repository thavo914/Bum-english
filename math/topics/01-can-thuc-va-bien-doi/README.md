# Chuyên Đề 01: Căn Thức Bậc Hai & Các Phép Biến Đổi Cốt Lõi

> **Câu hỏi trước khi tính:** Căn có nghĩa không? Mẫu và số chia có khác 0 không? Giữ các điều kiện này đến khi kết luận.

---

## 🎯 4 Dạng Toán Bắt Buộc Phải Thành Thạo

### Dạng 1: Tìm Điều Kiện Xác Định (ĐKXĐ)
- $\sqrt{A}$ xác định $\iff A \ge 0$.
- $\dfrac{1}{\sqrt{A}}$ xác định $\iff A > 0$.
- $\dfrac{\sqrt{A}}{B}$ xác định $\iff A \ge 0$ và $B \ne 0$.
- Nếu còn phép chia $P:Q$, cần cả $P$ và $Q$ xác định và $Q\ne 0$.

### Dạng 2: Rút Gọn Biểu Thức Chứa Căn Số Học (Không Chứa Biến)
- Phương pháp: Đưa thừa số ra ngoài căn, trục căn thức, đưa về hằng đẳng thức $\sqrt{(a \pm b)^2} = |a \pm b|$.
- Ví dụ: $A = \sqrt{12} - \sqrt{27} + \sqrt{75} = 2\sqrt{3} - 3\sqrt{3} + 5\sqrt{3} = 4\sqrt{3}$.

### Dạng 3: Rút Gọn Biểu Thức Chứa Biến $x$
- **Quy trình 4 bước chuẩn**:
  1. *Ghi ĐKXĐ* từ đề gốc. Nếu đặt $t=\sqrt{x}$ thì $t\ge 0$ và $x=t^2$.
  2. *Phân tích đa thức thành nhân tử* ở mẫu để tìm mẫu thức chung (MTC).
  3. *Quy đồng mẫu thức* và giữ nguyên mẫu chung.
  4. *Rút gọn tử thức*, chỉ giản ước nhân tử chung khác 0. Thay lại biến ban đầu và đối chiếu ĐKXĐ.

### Dạng 4: Các câu hỏi sau khi rút gọn
1. **Tính giá trị biểu thức tại $x = x_0$**: Nhớ kiểm tra $x_0$ có thỏa mãn ĐKXĐ không, rút gọn $x_0$ trước khi thay (ví dụ $x_0 = 4 - 2\sqrt{3} = (\sqrt{3}-1)^2 \implies \sqrt{x_0} = \sqrt{3}-1$).
2. **Giải $P=k$ hoặc $P<k$:** Với phương trình, có thể nhân hai vế với mẫu khác 0. Với bất phương trình, mẫu dương thì giữ chiều, mẫu âm thì đổi chiều. Chưa biết dấu? Chuyển về một thương rồi xét dấu tử và mẫu. Ví dụ $\dfrac{1}{\sqrt{x}-2}<0$ khi và chỉ khi $0\le x<4$ vì tử dương và mẫu phải âm.
3. **Tìm $x$ nguyên để $P$ nguyên:** $x$ nguyên không đảm bảo $\sqrt{x}$ nguyên. Chỉ xét ước khi đã biết tử và mẫu là số nguyên, mẫu khác 0. Cách khác: chặn giá trị của $P$. Ví dụ $P=1+\dfrac{3}{\sqrt{x}+2}$ với $x\ge 0$ cho $1<P\le\dfrac52$. Chỉ cần giải $P=2$ rồi thử lại ở [Bài 4.1](../../lessons/week-01-can-thuc-dai-so/02-bai-tap-thuc-chien.md#chặng-4).
4. **Tìm giá trị lớn nhất / nhỏ nhất:** Chứng minh cận bằng một bình phương không âm hoặc bất đẳng thức phù hợp. Tìm giá trị của biến để dấu bằng xảy ra và kiểm tra giá trị đó có thỏa ĐKXĐ.

---

## 📚 Tài Liệu Luyện Tập Đi Kèm
- [Lịch học 5 chặng của Tuần 1](../../lessons/week-01-can-thuc-dai-so/week-overview.md)
- [Bảng công thức đại số](../../cheatsheets/cong-thuc-dai-so-9.md)
- [Bảy bẫy thường gặp](../../assessments/MISTAKE_LOG.md)
