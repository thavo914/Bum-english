# 📝 Homework Thứ 5 – Tuần 6 (Dòng Nước 2 Ẩn & Pha Dung Dịch HCl)
### Dành Cho Bum (14 Tuổi) • Thời gian làm bài: 30 – 35 phút

> 🎯 **Nhiệm vụ hôm nay**: Làm trọn vẹn **2 bài** (1 bài Ca nô xuôi/ngược dòng dùng ẩn phụ + 1 câu Đề tham khảo Hà Nội 2025 về pha chế dung dịch HCl).  
> ⚠️ **Cảnh báo bẫy**: Nhớ đặt điều kiện $x > y > 0$ cho bài ca nô và kiểm tra kỹ phép nhân nồng độ 8%, 20%, 12%!

---

## 📌 Bài 1 (Dạng 6 – Ca Nô Xuôi Dòng & Ngược Dòng Bằng Hệ 2 Ẩn)
Một ca nô chạy trên sông xuôi dòng $84\text{ km}$ và ngược dòng $44\text{ km}$ mất tổng cộng $5$ giờ. Nếu ca nô chạy xuôi dòng $112\text{ km}$ và ngược dòng $110\text{ km}$ thì mất tổng cộng $9$ giờ. Tính vận tốc riêng của ca nô (khi nước yên lặng) và vận tốc dòng nước.

---

## 📌 Bài 2 (Đề Tham Khảo Hà Nội 2025 – Đề 10 – Câu 3.1 – Pha Dung Dịch HCl)
> 📌 **Nguồn**: Trích từ [`math-question-registry.json`](../../../exams/math-question-registry.json) – Câu 3.1 (Đề Hà Nội số 10).

Trong một thí nghiệm, Bình muốn pha để được $36\text{ ml}$ dung dịch HCl nồng độ 12%. Trong phòng thí nghiệm chỉ có sẵn dung dịch HCl nồng độ 8% và dung dịch HCl nồng độ 20%. Hỏi Bình cần sử dụng bao nhiêu mililit mỗi loại dung dịch để có được dung dịch mong muốn?

---

## 🔑 Đáp Án Tự Kiểm Tra (Chỉ Mở Sau Khi Làm Xong!)

<details>
<summary>👉 Nhấn vào đây để đối chiếu đáp án Thứ 5</summary>

- **Bài 1**:
  - Gọi vận tốc riêng của ca nô là $x\text{ (km/h)}$, vận tốc dòng nước là $y\text{ (km/h)}$ ($x > y > 0$).
  - Vận tốc xuôi dòng là $x + y\text{ (km/h)}$, vận tốc ngược dòng là $x - y\text{ (km/h)}$.
  - Hệ PT: $\begin{cases} \dfrac{84}{x + y} + \dfrac{44}{x - y} = 5 \\ \dfrac{112}{x + y} + \dfrac{110}{x - y} = 9 \end{cases}$.
  - Đặt $u = \dfrac{1}{x + y}, \ v = \dfrac{1}{x - y}$ ($u, v > 0$):
    $\begin{cases} 84u + 44v = 5 \\ 112u + 110v = 9 \end{cases} \iff \begin{cases} 420u + 220v = 25 \\ 224u + 220v = 18 \end{cases} \implies 196u = 7 \implies u = \dfrac{1}{28}, \ v = \dfrac{1}{22}$.
  - Trả ẩn: $\begin{cases} x + y = 28 \\ x - y = 22 \end{cases} \implies \begin{cases} x = 25 \\ y = 3 \end{cases}$ (TMĐK).
  - **Kết luận**: Vận tốc riêng của ca nô là **$25\text{ km/h}$**, vận tốc dòng nước là **$3\text{ km/h}$**.

- **Bài 2**:
  - Gọi thể tích dung dịch HCl 8% cần dùng là $x\text{ (ml)}$, dung dịch HCl 20% là $y\text{ (ml)}$ ($0 < x, y < 36$).
  - Tổng thể tích dung dịch sau khi pha: $x + y = 36$.
  - Lượng HCl nguyên chất trong $36\text{ ml}$ dung dịch 12%: $36 \times 0{,}12 = 4{,}32\text{ (ml)}$.
  - Hệ PT: $\begin{cases} x + y = 36 \\ 0{,}08x + 0{,}2y = 4{,}32 \end{cases} \iff \begin{cases} 0{,}08x + 0{,}08y = 2{,}88 \\ 0{,}08x + 0{,}2y = 4{,}32 \end{cases} \implies 0{,}12y = 1{,}44 \implies y = 12, \ x = 24$ (TMĐK).
  - **Kết luận**: Bình cần dùng **$24\text{ ml}$ dung dịch HCl 8%** và **$12\text{ ml}$ dung dịch HCl 20%**.

</details>
