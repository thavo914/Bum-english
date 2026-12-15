# 📝 Homework Thứ 6 – Tuần 6 (Cấu Tạo Số & Trộn Dung Dịch Acid)
### Dành Cho Bum (14 Tuổi) • Thời gian làm bài: 30 – 35 phút

> 🎯 **Nhiệm vụ hôm nay**: Làm trọn vẹn **2 bài** (1 bài Cấu tạo số 2 chữ số $\overline{ab}$ + 1 câu Đề tham khảo Hà Nội 2025 trộn dung dịch acid có bẫy đổi đơn vị `kg` $\to$ `gam`).

---

## 📌 Bài 1 (Dạng 3 – Cấu Tạo Số Tự Nhiên 2 Chữ Số)
Tìm một số tự nhiên có hai chữ số, biết rằng tổng hai chữ số của nó bằng $11$. Nếu đổi chỗ hai chữ số hàng chục và hàng đơn vị cho nhau thì ta được một số mới lớn hơn số ban đầu $27$ đơn vị.

---

## 📌 Bài 2 (Đề Tham Khảo Hà Nội 2025 – Đề 7 – Câu 3.1 – Trộn Dung Dịch Acid)
> 📌 **Nguồn**: Trích từ [`math-question-registry.json`](../../../exams/math-question-registry.json) – Câu 3.1 (Đề Hà Nội số 7).

Có hai loại dung dịch acid cùng loại có nồng độ acid lần lượt là 10% và 20%, trộn hai dung dịch acid đó để được $0{,}5\text{ kg}$ dung dịch có nồng độ acid là 16%. Hỏi cần dùng bao nhiêu **gam** mỗi loại dung dịch acid nói trên?

---

## 🔑 Đáp Án Tự Kiểm Tra (Chỉ Mở Sau Khi Làm Xong!)

<details>
<summary>👉 Nhấn vào đây để đối chiếu đáp án Thứ 6</summary>

- **Bài 1**:
  - Gọi chữ số hàng chục là $a$, chữ số hàng đơn vị là $b$ ($a, b \in \mathbb{N}; \ 1 \le a \le 9, \ 0 \le b \le 9$).
  - Số ban đầu là $\overline{ab} = 10a + b$; số mới sau khi đổi chỗ là $\overline{ba} = 10b + a$.
  - Tổng hai chữ số bằng $11 \implies a + b = 11$.
  - Số mới lớn hơn số ban đầu $27$ đơn vị $\implies (10b + a) - (10a + b) = 27 \iff 9b - 9a = 27 \iff -a + b = 3$.
  - Hệ PT: $\begin{cases} a + b = 11 \\ -a + b = 3 \end{cases} \implies \begin{cases} 2b = 14 \\ a = 11 - b \end{cases} \implies \begin{cases} b = 7 \\ a = 4 \end{cases}$ (TMĐK).
  - **Kết luận**: Số tự nhiên cần tìm là **$47$**.

- **Bài 2**:
  - Đổi đơn vị: $0{,}5\text{ kg} = 500\text{ g}$.
  - Gọi khối lượng dung dịch acid 10% là $x\text{ (g)}$, dung dịch acid 20% là $y\text{ (g)}$ ($0 < x, y < 500$).
  - Tổng khối lượng dung dịch: $x + y = 500$.
  - Khối lượng acid nguyên chất trong $500\text{ g}$ dung dịch 16%: $500 \times 0{,}16 = 80\text{ (g)}$.
  - Hệ PT: $\begin{cases} x + y = 500 \\ 0{,}1x + 0{,}2y = 80 \end{cases} \iff \begin{cases} 0{,}1x + 0{,}1y = 50 \\ 0{,}1x + 0{,}2y = 80 \end{cases} \implies 0{,}1y = 30 \implies y = 300, \ x = 200$ (TMĐK).
  - **Kết luận**: Cần dùng **$200\text{ g}$ dung dịch acid 10%** và **$300\text{ g}$ dung dịch acid 20%**.

</details>
