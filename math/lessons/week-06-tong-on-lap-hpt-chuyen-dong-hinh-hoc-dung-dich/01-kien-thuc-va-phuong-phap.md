# ⚡ Tuần 6: Tổng Ôn 4 Dạng Lập Hệ Phương Trình Còn Lại
### Chuyên Đề Nền Tảng Tuyển Sinh Vào Lớp 10 – Dành Cho Bum (14 Tuổi)

> 🎯 **Mục tiêu buổi học Thứ 3 & Tuần 6**:
> Hoàn thiện 100% chuyên đề **Giải bài toán bằng cách lập hệ phương trình** với 4 nhóm dạng còn lại (Chuyển động trên bộ, Dòng nước 2 ẩn, Cấu tạo số & Hình học khử tích $xy$, Pha chế dung dịch & Thuê xe), đồng thời triệt tiêu các bẫy `TRAP-01`, `TRAP-03`, `TRAP-06`.

---

## 1. Bản Chất Kiến Thức Cốt Lõi (4 Nhóm Dạng) 💡

### 1.1. Dạng 5: Toán Chuyển Động Trên Bộ 🚗
Công thức gốc:
$$
S = v \cdot t \quad \Longleftrightarrow \quad v = \dfrac{S}{t} \quad \Longleftrightarrow \quad t = \dfrac{S}{v}
$$
- **Hai xe đi ngược chiều gặp nhau** (cùng lúc từ A, B cách nhau $S_{\text{AB}}$): $v_1 \cdot t + v_2 \cdot t = S_{\text{AB}}$.
- **Một xe tăng/giảm vận tốc (Dự định – Thực tế)**:
  - Gọi vận tốc dự định là $x\text{ (km/h)}$, thời gian dự định là $y\text{ (giờ)}$ $\implies$ quãng đường $S = xy$.
  - Khi thay đổi vận tốc: $(x \pm a)(y \mp b) = xy \implies$ **nhân phá ngoặc để triệt tiêu tích $xy$** ở hai vế!

### 1.2. Dạng 6: Chuyển Động Trên Dòng Nước (Hệ 2 Ẩn) 🚤
- Gọi vận tốc thực của ca nô (khi nước yên lặng) là $x\text{ (km/h)}$, vận tốc dòng nước là $y\text{ (km/h)}$ *(Điều kiện bắt buộc: $x > y > 0$)*.
- Công thức vận tốc:
  $$
  v_{\text{xuôi}} = x + y \qquad ; \qquad v_{\text{ngược}} = x - y
  $$
- **Kỹ thuật giải hệ phân thức**: Khi gặp hệ $\begin{cases} \dfrac{a_1}{x + y} + \dfrac{b_1}{x - y} = c_1 \\ \dfrac{a_2}{x + y} + \dfrac{b_2}{x - y} = c_2 \end{cases}$, đặt ẩn phụ $u = \dfrac{1}{x + y}, \ v = \dfrac{1}{x - y}$ ($u, v > 0$), giải ra $u, v$ rồi tìm $x + y, \ x - y \implies$ cộng/trừ ra $x, y$.

### 1.3. Dạng 3 & 4: Cấu Tạo Số $\overline{ab}$ & Hình Học Khử Tích $xy$ 🔢📐
- **Cấu tạo số có 2 chữ số**:
  $$
  \overline{ab} = 10a + b \quad (a, b \in \mathbb{N}; \ 1 \le a \le 9, \ 0 \le b \le 9)
  $$
  Khi đổi chỗ hai chữ số: $\overline{ba} = 10b + a$ *(nhớ thêm $b \ne 0$ nếu số mới vẫn có 2 chữ số)*.
- **Hình chữ nhật thay đổi kích thước**:
  - Chiều dài $x\text{ (m)}$, chiều rộng $y\text{ (m)}$ $\implies$ diện tích ban đầu $S = xy$.
  - Tăng dài thêm $a$, giảm rộng đi $b$: $S_{\text{mới}} = (x + a)(y - b) = xy + \Delta S \implies$ nhân phá ngoặc để **khử tích $xy$**.

### 1.4. Dạng 8: Pha Chế Dung Dịch (Nồng Độ %) & Thuê Xe 🧪🚌
- **Pha chế dung dịch**: Trộn $x$ (ml hoặc g) dung dịch nồng độ $C_1$% với $y$ (ml hoặc g) dung dịch nồng độ $C_2$% để được $M$ (ml hoặc g) dung dịch nồng độ $C$%:
  $$
  \begin{cases}
  x + y = M \\
  \dfrac{C_1}{100}x + \dfrac{C_2}{100}y = \dfrac{C}{100}M
  \end{cases}
  $$
- **Thuê xe / Xếp chỗ**: $x, y \in \mathbb{N}^*$, tổng số xe $x + y = N$, tổng số người $a x + b y = T$.

---

## 2. Quy Tắc Đổi Đơn Vị & Bẫy Tử Thần Cần Né ⚠️

- 🚨 **TRAP-01 (Đặt thiếu điều kiện & quên đổi đơn vị)**:
  - Dòng nước phải ghi chặt $x > y > 0$ (nếu $x \le y$ ca nô không thể đi ngược dòng!).
  - Bài pha dung dịch cho tổng $0{,}5\text{ kg}$ nhưng hỏi bao nhiêu **gam** $\implies$ phải đổi $0{,}5\text{ kg} = 500\text{ g}$ ngay dòng đầu tiên!
- 🚨 **TRAP-03 (Nhân phá ngoặc sai dấu khi khử tích $xy$)**:
  - Kiểm tra kỹ từng tích: $(x + 3)(y - 2) = xy - 2x + 3y - 6$ (không nhầm thành $+2x - 3y$).
- 🚨 **TRAP-06 (Đổi nhầm phút $\to$ giờ & đọc sót câu hỏi cuối)**:
  - $3\text{ giờ } 20\text{ phút} = 3 + \dfrac{20}{60} = \dfrac{10}{3}\text{ giờ}$ (KHÔNG phải $3{,}2\text{ giờ}$).
  - Nếu đề hỏi thêm **quãng đường $AB$** hoặc **diện tích ban đầu**, phải nhân $x \cdot y$ ở bước kết luận!

---

## 3. Luyện Tập Trên Lớp Thứ 3: Level 1 & Thợ Săn Bẫy ⚔️

### 🟢 Cấp Độ 1 (Level 1) – Trắc Nghiệm Phản Xạ Nhanh (10 giây/câu)
1. Một ca nô có vận tốc thực là $x\text{ (km/h)}$ và vận tốc dòng nước là $y\text{ (km/h)}$. Điều kiện và vận tốc khi ca nô đi **ngược dòng** là:
   - A. $x, y > 0$ và $x + y$
   - B. $x > y > 0$ và $x - y$
   - C. $y > x > 0$ và $y - x$
   - D. $x > 0$ và $x - y$

2. Số tự nhiên có hai chữ số viết là $\overline{ab}$. Khi viết đổi chỗ hai chữ số thành $\overline{ba}$, hiệu $\overline{ba} - \overline{ab}$ bằng:
   - A. $9a - 9b$
   - B. $9b - 9a$
   - C. $b - a$
   - D. $10b - 10a$

3. Khai triển phương trình $(x + 3)(y - 2) = xy$ rồi rút gọn $xy$ ở hai vế, ta được phương trình bậc nhất nào?
   - A. $2x - 3y = 6$
   - B. $-2x + 3y = 6$
   - C. $-2x + 3y = -6$
   - D. $3x - 2y = 6$

4. Trong $500\text{ g}$ dung dịch acid nồng độ 16%, khối lượng acid nguyên chất (chất tan) là:
   - A. $16\text{ g}$
   - B. $80\text{ g}$
   - C. $160\text{ g}$
   - D. $8\text{ g}$

---

### 🟡 Cấp Độ 2 (Level 2) – Thông Hiểu & Lập Hệ Chuẩn Trên Lớp (6.5 – 7.5 điểm)

- **Bài 2.1 (Đề tham khảo Hà Nội 2025 – Đề 7 – Câu 3.2 – Chuyển động đổi phút $\to$ giờ)**:  
  > 📌 **Nguồn**: Trích từ [`math-question-registry.json`](../../exams/math-question-registry.json) – Câu 3.2 (Đề Hà Nội số 7).

  Xe máy thứ nhất đi quãng đường từ Hà Nội về Nam Định hết $3\text{ giờ } 20\text{ phút}$. Xe máy thứ hai đi hết $3\text{ giờ } 40\text{ phút}$. Mỗi giờ xe máy thứ nhất đi nhanh hơn xe máy thứ hai là $3\text{ km}$. Tính vận tốc của mỗi xe máy và độ dài quãng đường từ Hà Nội về Nam Định.

- **Bài 2.2 (Dạng 3 – Cấu tạo số $\overline{ab}$)**:  
  Tìm một số tự nhiên có hai chữ số, biết rằng chữ số hàng chục lớn hơn chữ số hàng đơn vị là $3$. Nếu đổi chỗ hai chữ số cho nhau thì tổng của số ban đầu và số mới bằng $99$.

---

### 🟠 Cấp Độ 3 (Level 3) – Vận Dụng Thực Chiến Trên Lớp (7.5 – 8.5 điểm)

- **Bài 3.1 (Dạng 6 – Chuyển động dòng nước bằng HPT 2 ẩn)**:  
  Một chiếc thuyền chạy trên sông xuôi dòng $60\text{ km}$ và ngược dòng $48\text{ km}$ hết tổng cộng $6$ giờ. Nếu thuyền đó chạy xuôi dòng $40\text{ km}$ và ngược dòng $80\text{ km}$ thì hết tổng cộng $7$ giờ. Tính vận tốc riêng của thuyền (khi nước yên lặng) và vận tốc dòng nước.

- **Bài 3.2 (Dạng 8 – Pha chế dung dịch nước muối)**:  
  Trong phòng thực hành, cô giáo cần pha $200\text{ g}$ dung dịch nước muối nồng độ 12% từ hai loại dung dịch nước muối có sẵn: loại I nồng độ 10% và loại II nồng độ 15%. Hỏi cô giáo cần lấy bao nhiêu gam dung dịch mỗi loại?

---

### 🔴 Cấp Độ 4 (Level 4) – Thử Thách Khử Tích $xy$ & Đuổi Kịp Nhau (8.5 – 9.25 điểm)

- **Bài 4.1 (Dạng 4 – Hình chữ nhật khử tích $xy$)**:  
  Một sân bóng mini hình chữ nhật có diện tích tăng thêm $12\text{ m}^2$ nếu tăng chiều dài thêm $4\text{ m}$ và giảm chiều rộng đi $2\text{ m}$. Còn nếu giảm chiều dài đi $4\text{ m}$ và tăng chiều rộng thêm $5\text{ m}$ thì diện tích sân tăng thêm $20\text{ m}^2$. Tính chiều dài, chiều rộng và diện tích ban đầu của sân bóng.

- **Bài 4.2 (Dạng 5 – Chuyển động cùng chiều đuổi kịp nhau)**:  
  Một đoàn tàu hỏa xuất phát từ ga Hà Nội đi TP. Hồ Chí Minh. Sau $1\text{ giờ } 48\text{ phút}$, một đoàn tàu khác khởi hành từ ga Nam Định cũng đi TP. Hồ Chí Minh với vận tốc nhỏ hơn vận tốc của đoàn tàu thứ nhất là $5\text{ km/h}$. Hai đoàn tàu gặp nhau tại một ga sau $4\text{ giờ } 48\text{ phút}$ kể từ khi đoàn tàu thứ nhất khởi hành. Tính vận tốc của mỗi đoàn tàu, biết ga Nam Định nằm trên đường từ Hà Nội đi TP. Hồ Chí Minh và cách ga Hà Nội $87\text{ km}$.

---

### 🕵️ Góc Thợ Săn Bẫy (Trap Buster)
1. **Tình huống 1 (Bài trộn dung dịch Đề Hà Nội 2025 – Đề 7)**:  
   Đề cho trộn hai dung dịch 10% và 20% để được $0{,}5\text{ kg}$ dung dịch 16%, hỏi cần bao nhiêu **gam** mỗi loại. Một bạn đặt ẩn $x, y$ (gam) rồi viết ngay hệ $\begin{cases} x + y = 0{,}5 \\ 0{,}1x + 0{,}2y = 0{,}08 \end{cases}$. Bạn ấy sai ở đâu?
2. **Tình huống 2 (Bài hình chữ nhật)**:  
   Sau khi giải hệ ra chiều dài $x = 24\text{ m}$ và chiều rộng $y = 18\text{ m}$, một bạn kết luận xong nộp bài luôn dù đề hỏi: *"Tính chiều dài, chiều rộng và diện tích ban đầu của mảnh vườn"*. Bạn ấy bị trừ điểm vì lỗi gì?

---

## 🔑 Đáp Án Buổi Học Thứ 3

<details>
<summary>👉 Nhấn vào đây để đối chiếu đáp án chi tiết (Level 1 $\to$ Level 4 & Trap Buster)</summary>

- **Level 1**:
  1. **B** ($x > y > 0$ và $v_{\text{ngược}} = x - y$)
  2. **B** ($(10b + a) - (10a + b) = 9b - 9a$)
  3. **B** ($xy - 2x + 3y - 6 = xy \iff -2x + 3y = 6$)
  4. **B** ($500 \times \dfrac{16}{100} = 80\text{ g}$)

- **Bài 2.1 (Đề Hà Nội 2025 – Đề 7 – Câu 3.2)**:
  - Đổi: $3\text{ giờ } 20\text{ phút} = \dfrac{10}{3}\text{ giờ}$; $3\text{ giờ } 40\text{ phút} = \dfrac{11}{3}\text{ giờ}$.
  - Gọi vận tốc xe máy thứ nhất là $x\text{ (km/h)}$, xe máy thứ hai là $y\text{ (km/h)}$ ($x > 3; \ y > 0$).
  - Hai xe đi cùng quãng đường Hà Nội – Nam Định $\implies \dfrac{10}{3}x = \dfrac{11}{3}y \iff 10x - 11y = 0$.
  - Xe thứ nhất nhanh hơn xe thứ hai $3\text{ km/h} \implies x - y = 3 \iff 10x - 10y = 30$.
  - Trừ theo vế: $y = 30$ (TMĐK) $\implies x = 33$ (TMĐK).
  - Độ dài quãng đường Hà Nội – Nam Định: $S = \dfrac{10}{3} \times 33 = \mathbf{110\text{ (km)}}$.
  - **Kết luận**: Vận tốc xe 1 là **$33\text{ km/h}$**, xe 2 là **$30\text{ km/h}$**, quãng đường dài **$110\text{ km}$**.

- **Bài 2.2**:
  - Gọi chữ số hàng chục là $a$, chữ số hàng đơn vị là $b$ ($a, b \in \mathbb{N}; \ 1 \le a \le 9, \ 0 \le b \le 9$).
  - Hệ PT: $\begin{cases} a - b = 3 \\ (10a + b) + (10b + a) = 99 \end{cases} \iff \begin{cases} a - b = 3 \\ a + b = 9 \end{cases} \implies \begin{cases} a = 6 \\ b = 3 \end{cases}$ (TMĐK).
  - **Kết luận**: Số tự nhiên cần tìm là **$63$**.

- **Bài 3.1**:
  - Gọi vận tốc riêng của thuyền là $x\text{ (km/h)}$, vận tốc dòng nước là $y\text{ (km/h)}$ ($x > y > 0$).
  - Hệ PT: $\begin{cases} \dfrac{60}{x + y} + \dfrac{48}{x - y} = 6 \\ \dfrac{40}{x + y} + \dfrac{80}{x - y} = 7 \end{cases}$.
  - Đặt $u = \dfrac{1}{x + y}, \ v = \dfrac{1}{x - y}$ ($u, v > 0$):
    $\begin{cases} 10u + 8v = 1 \\ 40u + 80v = 7 \end{cases} \iff \begin{cases} 40u + 32v = 4 \\ 40u + 80v = 7 \end{cases} \implies 48v = 3 \implies v = \dfrac{1}{16}, \ u = \dfrac{1}{20}$.
  - Trả ẩn: $\begin{cases} x + y = 20 \\ x - y = 16 \end{cases} \implies \begin{cases} x = 18 \\ y = 2 \end{cases}$ (TMĐK).
  - **Kết luận**: Vận tốc riêng của thuyền là **$18\text{ km/h}$**, vận tốc dòng nước là **$2\text{ km/h}$**.

- **Bài 3.2**:
  - Gọi khối lượng dung dịch loại I (10%) là $x\text{ (g)}$, loại II (15%) là $y\text{ (g)}$ ($0 < x, y < 200$).
  - Khối lượng muối nguyên chất trong $200\text{ g}$ dung dịch 12%: $200 \times 0{,}12 = 24\text{ (g)}$.
  - Hệ PT: $\begin{cases} x + y = 200 \\ 0{,}1x + 0{,}15y = 24 \end{cases} \iff \begin{cases} 0{,}1x + 0{,}1y = 20 \\ 0{,}1x + 0{,}15y = 24 \end{cases} \implies 0{,}05y = 4 \implies y = 80, \ x = 120$ (TMĐK).
  - **Kết luận**: Cần **$120\text{ g}$ dung dịch loại I (10%)** và **$80\text{ g}$ dung dịch loại II (15%)**.

- **Bài 4.1**:
  - Gọi chiều dài ban đầu là $x\text{ (m)}$, chiều rộng ban đầu là $y\text{ (m)}$ ($x > 4; \ y > 2$). Diện tích ban đầu là $xy\text{ (m}^2\text{)}$.
  - PT(1): $(x + 4)(y - 2) = xy + 12 \iff -2x + 4y = 20$.
  - PT(2): $(x - 4)(y + 5) = xy + 20 \iff 5x - 4y = 40$.
  - Cộng vế theo vế: $3x = 60 \implies x = 20$ (TMĐK) $\implies 4y = 60 \implies y = 15$ (TMĐK).
  - Diện tích ban đầu: $S = 20 \times 15 = \mathbf{300\text{ (m}^2\text{)}}$.
  - **Kết luận**: Chiều dài **$20\text{ m}$**, chiều rộng **$15\text{ m}$**, diện tích ban đầu **$300\text{ m}^2$**.

- **Bài 4.2**:
  - Đổi: $1\text{ giờ } 48\text{ phút} = 1{,}8\text{ giờ}$; $4\text{ giờ } 48\text{ phút} = 4{,}8\text{ giờ}$.
  - Gọi vận tốc tàu thứ nhất là $x\text{ (km/h)}$, tàu thứ hai là $y\text{ (km/h)}$ ($x > 5; \ y > 0$).
  - Tàu 1 đi trong $4{,}8\text{ giờ}$, tàu 2 đi trong $4{,}8 - 1{,}8 = 3\text{ giờ}$.
  - Hệ PT: $\begin{cases} x - y = 5 \\ 4{,}8x - 3y = 87 \end{cases}$. Thế $y = x - 5$ vào PT(2): $4{,}8x - 3(x - 5) = 87 \iff 1{,}8x = 72 \implies x = 40$ (TMĐK) $\implies y = 35$ (TMĐK).
  - **Kết luận**: Vận tốc tàu thứ nhất là **$40\text{ km/h}$**, tàu thứ hai là **$35\text{ km/h}$**.

- **Trap Buster**:
  1. **TRAP-01 (Lệch đơn vị kg và gam)**: Ẩn $x, y$ tính bằng **gam** nhưng vế phải lại để $0{,}5\text{ kg}$! Phải đổi $0{,}5\text{ kg} = 500\text{ g}$ để được $\begin{cases} x + y = 500 \\ 0{,}1x + 0{,}2y = 80 \end{cases}$.
  2. **TRAP-06 (Đọc sót câu hỏi cuối)**: Quên tính diện tích ban đầu $S = 24 \times 18 = 432\text{ m}^2$.

</details>

---

## 📅 Lịch Giao Homework 4 Ngày (Mỗi Ngày 2 Bài)
- **Thứ 4**: [`homework/thu-4.md`](homework/thu-4.md) *(Chuyển động ngược chiều & Thuê xe Đề TP.HCM 2025)*
- **Thứ 5**: [`homework/thu-5.md`](homework/thu-5.md) *(Ca nô xuôi/ngược dòng HPT 2 ẩn & Pha HCl Đề Hà Nội 2025)*
- **Thứ 6**: [`homework/thu-6.md`](homework/thu-6.md) *(Cấu tạo số $\overline{ab}$ & Trộn acid đổi gam Đề Hà Nội 2025)*
- **Thứ 7**: [`homework/thu-7.md`](homework/thu-7.md) *(Kỹ thuật khử tích $xy$: Hình chữ nhật & Ô tô tăng/giảm vận tốc)*
