# 📝 Homework Thứ 5 – Tuần 5 (Luyện Đề Hà Nội & Đổi Giờ)
### Dành Cho Bum (14 Tuổi) • Thời gian làm bài: 30 – 35 phút

> 🎯 **Nhiệm vụ hôm nay**: Làm trọn vẹn **2 bài** (1 câu Đề tham khảo Hà Nội 2025 về thuế VAT + 1 bài vòi nước có đổi phút $\to$ giờ).  
> ⚠️ **Cảnh báo bẫy**: Nhớ trừ tiền thuế VAT trước khi lập phương trình $x + y = \dots$ và đổi $4\text{ giờ } 48\text{ phút}$ bằng cách chia $48$ cho $60$!

---

## 📌 Bài 1 (Đề Tham Khảo Hà Nội 2025 – Đề 11 – Thuế VAT)
> 📌 **Nguồn**: Trích từ [`math-question-registry.json`](../../../exams/math-question-registry.json) – Câu 3.1 (Đề số 11).

Mai mua hai loại hàng và phải trả tổng cộng $165\,000$ đồng, trong đó đã tính $15\,000$ đồng là thuế giá trị gia tăng (viết tắt là VAT). Biết rằng thuế VAT với loại hàng thứ nhất là $12\%$, thuế VAT với loại hàng thứ hai là $9\%$. Hỏi nếu không kể thuế thì Mai phải trả bao nhiêu tiền cho mỗi loại hàng?

---

## 📌 Bài 2 (Dạng Năng Suất Riêng – Vòi Nước Đổi Phút $\to$ Giờ)
Hai vòi nước cùng chảy vào một bể không có nước thì sau $4\text{ giờ } 48\text{ phút}$ đầy bể. Nếu mở vòi thứ nhất chảy trong $3$ giờ rồi khóa lại, sau đó mở tiếp vòi thứ hai chảy trong $4$ giờ thì cả hai vòi chảy được $\dfrac{3}{4}$ bể nước. Hỏi mỗi vòi chảy một mình thì sau bao lâu đầy bể?

---

## 🔑 Đáp Án Tự Kiểm Tra (Chỉ Mở Sau Khi Làm Xong!)
<details>
<summary>👉 Nhấn vào đây để đối chiếu đáp án Thứ 5</summary>

- **Bài 1**:
  - Tổng tiền hàng chưa tính thuế VAT: $165\,000 - 15\,000 = 150\,000$ (đồng).
  - Gọi giá chưa thuế của loại hàng thứ nhất là $x$, loại thứ hai là $y$ (đồng; $0 < x, y < 150\,000$).
  - Hệ PT: $\begin{cases} x + y = 150\,000 \\ 0{,}12x + 0{,}09y = 15\,000 \end{cases} \iff \begin{cases} 3x + 3y = 450\,000 \\ 4x + 3y = 500\,000 \end{cases} \implies x = 50\,000, \ y = 100\,000$ (TMĐK).
  - **Kết luận**: Không kể thuế, loại 1 giá **$50\,000$ đồng**, loại 2 giá **$100\,000$ đồng**.

- **Bài 2**:
  - Đổi: $4\text{ giờ } 48\text{ phút} = 4 + \dfrac{48}{60} = \dfrac{24}{5}\text{ giờ}$.
  - Gọi thời gian vòi 1 chảy một mình đầy bể là $x$, vòi 2 là $y$ (giờ; $x, y > \dfrac{24}{5}$).
  - Hệ PT: $\begin{cases} \dfrac{1}{x} + \dfrac{1}{y} = \dfrac{5}{24} \\ \dfrac{3}{x} + \dfrac{4}{y} = \dfrac{3}{4} \end{cases}$. Đặt $u = \dfrac{1}{x}, \ v = \dfrac{1}{y}$ ($u, v > 0$): $3u + 3v = \dfrac{5}{8}$, trừ cho PT(2) $\implies v = \dfrac{6}{8} - \dfrac{5}{8} = \dfrac{1}{8}, \ u = \dfrac{5}{24} - \dfrac{1}{8} = \dfrac{1}{12}$.
  - Trả ẩn: $x = 12, \ y = 8$ (TMĐK).
  - **Kết luận**: Vòi 1 chảy **$12$ giờ**, vòi 2 chảy **$8$ giờ**.

</details>
