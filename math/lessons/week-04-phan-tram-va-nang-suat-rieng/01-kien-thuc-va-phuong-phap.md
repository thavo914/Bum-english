# ⚡ Tuần 4: Dạng 7 (Phần Trăm & Phân Chia) & Toán Năng Suất Riêng
### Chuyên Đề Nền Tảng Tuyển Sinh Vào Lớp 10 – Dành Cho Bum (14 Tuổi)

> 🎯 **Mục tiêu chuyên đề tuần này**: Làm chủ hoàn toàn kỹ thuật lập hệ phương trình cho **bài toán tăng/giảm phần trăm, phân chia học sinh** và **bài toán năng suất riêng** (làm chung – làm riêng, vòi nước chảy vào bể), đồng thời né sạch bẫy cộng nhầm thời gian và bẫy đọc sót câu hỏi cuối.

---

## 1. Bản Chất Kiến Thức Cốt Lõi (Core Theory) 💡

### 1.1. Dạng 7A: Bài Toán Tăng / Giảm Theo Phần Trăm ($p\%$)
Khi một đại lượng ban đầu có giá trị $A$ bị thay đổi theo tỉ lệ $p\%$:

| Tình huống thực tế | Phần chênh lệch (tăng / giảm) | Giá trị mới sau thay đổi |
| :--- | :---: | :---: |
| **Tăng thêm / Vượt mức $p\%$** | $+\dfrac{p}{100} \cdot A$ | $A \cdot \left(1 + \dfrac{p}{100}\right)$ |
| **Giảm giá / Hụt mức $p\%$** | $-\dfrac{p}{100} \cdot A$ | $A \cdot \left(1 - \dfrac{p}{100}\right)$ |

> [!TIP]
> **Mẹo chọn phương trình nhanh trong 3 giây**:
> - Đề cho *"tổng số tiền được giảm"* hoặc *"phần sản lượng vượt thêm"* $\implies$ lập PT theo **phần chênh lệch**: ví dụ $0{,}1x + 0{,}2y = 125$.
> - Đề cho *"tổng giá trị thực tế phải trả"* hoặc *"tổng sản lượng năm nay"* $\implies$ lập PT theo **giá trị mới**: ví dụ $1{,}1x + 1{,}2y = 685$.

### 1.2. Dạng 7B: Bài Toán Phân Chia / Chuyển Nhóm Học Sinh
- Đặt ẩn số lượng ban đầu của hai nhóm: $x, y \in \mathbb{N}^*$.
- Nếu chuyển $k$ học sinh từ nhóm A sang nhóm B:
  - Nhóm A còn $x - k$ *(nhớ thêm điều kiện $x > k$)*.
  - Nhóm B thành $y + k$.

---

### 1.3. Dạng Toán Năng Suất Riêng (Làm Chung – Làm Riêng, Vòi Nước) 🤝
- **Quy ước vàng**: Coi toàn bộ công việc (hoặc cả bể nước) hoàn thành là **$1$ đơn vị**.
- **Quy tắc tính năng suất riêng (trong $1$ giờ / $1$ ngày)**:
  - Nếu người/đội/vòi 1 làm một mình xong toàn bộ việc trong $x$ giờ $\implies$ Năng suất riêng của 1 là **$\dfrac{1}{x}$** (công việc/giờ).
  - Nếu người/đội/vòi 2 làm một mình xong toàn bộ việc trong $y$ giờ $\implies$ Năng suất riêng của 2 là **$\dfrac{1}{y}$** (công việc/giờ).
- **Công thức cộng năng suất khi làm chung**:
  $$
  \dfrac{1}{x} + \dfrac{1}{y} = \dfrac{1}{t_{\text{chung}}}
  $$
- **Kịch bản tách nhóm (làm chung rồi làm riêng)**:
  - Người 1 làm $a$ giờ, người 2 làm $b$ giờ thì xong cả công việc ($1$ đơn vị):
    $$
    \dfrac{a}{x} + \dfrac{b}{y} = 1
    $$
  - Nếu chỉ hoàn thành được phân số $\dfrac{m}{n}$ công việc (hoặc $\dfrac{2}{3}$ bể nước):
    $$
    \dfrac{a}{x} + \dfrac{b}{y} = \dfrac{m}{n}
    $$

---

## 2. Kỹ Thuật Đặt Ẩn Phụ Giải Hệ Năng Suất Riêng ⚔️

Khi gặp hệ phương trình dạng phân thức:
$$
\begin{cases}
\dfrac{1}{x} + \dfrac{1}{y} = \dfrac{1}{5} \\
\dfrac{3}{x} + \dfrac{4}{y} = \dfrac{2}{3}
\end{cases}
$$
**Cách giải chuẩn không bao giờ sai dấu**:
1. Đặt $u = \dfrac{1}{x}$ và $v = \dfrac{1}{y}$ (điều kiện $u, v > 0$).
2. Đưa về hệ bậc nhất 2 ẩn $u, v$:
   $$
   \begin{cases}
   u + v = \dfrac{1}{5} \\
   3u + 4v = \dfrac{2}{3}
   \end{cases}
   $$
3. Giải ra $u, v$, sau đó **trả lại ẩn cũ**: $x = \dfrac{1}{u}, \ y = \dfrac{1}{v}$ rồi đối chiếu điều kiện $x, y > t_{\text{chung}}$.

---

## 3. Thuật Toán Chuẩn 4 Bước Trình Bày Lấy Điểm Tuyệt Đối 📋

- **Bước 1 (Gọi ẩn & Đặt điều kiện chặt chẽ)**:
  - Ghi rõ **đơn vị** ($\text{nghìn đồng}$, $\text{học sinh}$, $\text{giờ}$, $\text{ngày}$).
  - Số người/học sinh $\implies x, y \in \mathbb{N}^*$ *(và $x > k$ nếu có chuyển $k$ người)*.
  - Thời gian làm riêng $\implies x, y > t_{\text{chung}}$ *(vì làm một mình bao giờ cũng lâu hơn hai người làm chung!)*.
- **Bước 2 (Biểu diễn năng suất riêng / đại lượng & Lập hệ PT)**:
  - Ghi rõ câu: *"Trong $1$ giờ, người/vòi thứ nhất làm được $\dfrac{1}{x}$ công việc..."*
- **Bước 3 (Giải hệ phương trình)**:
  - Dùng phương pháp đặt ẩn phụ $u, v$ cho bài toán năng suất riêng để tránh nhầm lẫn khi quy đồng.
- **Bước 4 (Đối chiếu ĐKXĐ & Kết luận đúng câu hỏi)**:
  - Ghi rõ **(TMĐK)** hoặc **(Loại)**.
  - **Đọc lại câu hỏi cuối cùng của đề** xem đề hỏi giá niêm yết hay số tiền chênh lệch, hỏi thời gian làm riêng hay hỏi năng suất!

---

## 4. Bẫy Tử Thần Đề Thi Cần Né (Watch Out Traps!) ⚠️

- 🚨 **TRAP-03 (Đọc sót câu hỏi cuối)**:  
  Đề hỏi *"số tiền chênh lệch giữa giá niêm yết và giá thực tế"* chứ không hỏi giá niêm yết! Tìm được $x, y$ xong phải nhân với $\% $ giảm giá mới kết luận.  
  *Cách khắc phục*: Gạch chân từ khóa ở câu hỏi cuối cùng ngay khi đọc đề.

- 🚨 **TRAP-06 (Cộng nhầm thời gian thay vì cộng năng suất & Quên ĐK $x, y > t_{\text{chung}}$)**:  
  - Tuyệt đối **KHÔNG** viết $x + y = 5$ khi hai vòi cùng chảy $5$ giờ đầy bể! Phải là $\dfrac{1}{x} + \dfrac{1}{y} = \dfrac{1}{5}$.
  - Đặt điều kiện $x, y > 0$ là chưa đủ chặt; chuẩn nhất là $x, y > t_{\text{chung}}$.
  *Cách khắc phục*: Luôn kiểm tra câu *"Trong $1$ giờ làm được bao nhiêu phần việc?"* trước khi lập phương trình.

---

## 5. Bài Tập Thực Chiến Theo Cấp Độ (Level 1 $\rightarrow$ Level 4) ⚔️

### 🟢 Cấp Độ 1 (Level 1) – Khởi Động Nhận Biết (5.0 – 6.0 điểm)
1. Một chiếc quạt điện có giá niêm yết là $y$ (nghìn đồng). Khi giảm giá $20\%$, giá bán thực tế của chiếc quạt là:
   - A. $0{,}2y$
   - B. $0{,}8y$
   - C. $1{,}2y$
   - D. $y - 20$
2. Lớp 9A có $x$ học sinh, lớp 9B có $y$ học sinh. Nếu chuyển $5$ học sinh từ lớp 9A sang lớp 9B thì số học sinh lúc sau của hai lớp lần lượt là:
   - A. $x - 5$ và $y - 5$
   - B. $x + 5$ và $y - 5$
   - C. $x - 5$ và $y + 5$
   - D. $5x$ và $5y$
3. Một vòi nước chảy một mình đầy bể trong $x$ giờ ($x > 0$). Trong $1$ giờ, vòi nước đó chảy được bao nhiêu phần bể?
   - A. $x$ bể
   - B. $\dfrac{1}{x}$ bể
   - C. $1 - x$ bể
   - D. $\dfrac{x}{1}$ bể
4. Hai đội công nhân cùng làm chung một công việc thì hoàn thành sau $6$ giờ. Năng suất làm chung trong $1$ giờ của cả hai đội là:
   - A. $6$ công việc
   - B. $\dfrac{1}{3}$ công việc
   - C. $\dfrac{1}{6}$ công việc
   - D. $\dfrac{1}{12}$ công việc

### 🟡 Cấp Độ 2 (Level 2) – Thông Hiểu & Lập Hệ Chuẩn (6.5 – 7.5 điểm)
- **Bài 2.1 (Dạng 7 – Tỉ lệ phần trăm học sinh)**:  
  Hai lớp 8A và 8B có tổng cộng $94$ học sinh. Biết rằng $25\%$ số học sinh lớp 8A và $20\%$ số học sinh lớp 8B đạt loại giỏi. Tổng số học sinh giỏi của hai lớp là $21$ học sinh. Tính số học sinh của mỗi lớp.
- **Bài 2.2 (Năng suất riêng – Tỉ số năng suất)**:  
  Hai người cùng làm chung một công việc trong $24$ giờ thì xong. Năng suất của người thứ nhất bằng $\dfrac{2}{3}$ năng suất của người thứ hai. Hỏi nếu mỗi người làm công việc đó một mình thì hoàn thành sau bao lâu?

### 🟠 Cấp Độ 3 (Level 3) – Vận Dụng Đề Thi Vào 10 (7.5 – 8.5 điểm)
- **Bài 3.1 (Đề tham khảo Hà Nội 2025 – Đề 6)**:  
  > 📌 **Nguồn**: Trích từ [`math-question-registry.json`](../../exams/math-question-registry.json) – Câu 3.1.

  Anh Bình đến siêu thị để mua $1$ cái bàn ủi và $1$ cái quạt điện có tổng giá niêm yết là $850$ nghìn đồng. Tuy nhiên, thực tế khi trả tiền, nhờ siêu thị khuyến mãi nên giá bán bàn ủi và quạt điện đã giảm lần lượt $10\%$ và $20\%$ so với giá niêm yết. Do đó, anh Bình đã được giảm $125$ nghìn đồng khi mua hai sản phẩm trên.  
  Hỏi **số tiền chênh lệch** giữa giá bán niêm yết với giá bán thực tế của mỗi sản phẩm mà anh Bình đã mua nói trên là bao nhiêu?

- **Bài 3.2 (Đề tham khảo Hà Nội 2025 – Đề 5)**:  
  > 📌 **Nguồn**: [`de-tham-khao-thi-vao-10-mon-toan-ha-noi-nam-2025-de-so-5`](../../exams/md/de-tham-khao-thi-vao-10-mon-toan-ha-noi-nam-2025-de-so-5-1743412970.md) – Câu 3.1.

  Một trường THCS tổ chức cho $250$ người bao gồm giáo viên và học sinh đi tham quan khu du lịch Đảo Ngọc Xanh. Biết giá vé vào cổng của một giáo viên là $80\,000$ đồng, vé vào cổng của một học sinh là $60\,000$ đồng. Nhà trường tổ chức đi vào đúng dịp Khai trương nên được giảm giá $5\%$ cho mỗi vé vào cổng, vì vậy nhà trường chỉ phải trả tổng số tiền là $14\,535\,000$ đồng. Hỏi có bao nhiêu giáo viên và học sinh của trường đi tham quan?

- **Bài 3.3 (Đề tham khảo Hà Nội 2025 – Đề 9 – Năng suất riêng vòi nước)**:  
  > 📌 **Nguồn**: Trích từ [`math-question-registry.json`](../../exams/math-question-registry.json) – Câu 3.1 (Đề số 9).

  Hai vòi nước cùng chảy vào một cái bể không có nước thì trong $5$ giờ sẽ đầy bể. Nếu vòi thứ nhất chảy trong $3$ giờ và vòi thứ hai chảy trong $4$ giờ thì được $\dfrac{2}{3}$ bể nước. Hỏi nếu mỗi vòi nước chảy một mình thì sau bao nhiêu giờ mới đầy bể?

### 🔴 Cấp Độ 4 (Level 4) – Vận Dụng Cao Phân Hóa (8.5 – 9.25 điểm)
- **Bài 4.1 (Dạng 7 – Phân chia học sinh)**:  
  Tìm số học sinh của hai lớp 8A và 8B, biết rằng nếu chuyển $3$ học sinh từ lớp 8A sang lớp 8B thì số học sinh hai lớp bằng nhau; nếu chuyển $5$ học sinh từ lớp 8B sang lớp 8A thì số học sinh lớp 8B bằng $\dfrac{11}{19}$ số học sinh lớp 8A.
- **Bài 4.2 (Năng suất riêng – Làm chung rồi tách nhóm)**:  
  Hai người cùng làm chung một công việc thì $15$ giờ sẽ xong. Hai người làm chung được $8$ giờ thì người thứ nhất được điều đi làm công việc khác, người thứ hai tiếp tục làm một mình trong $21$ giờ nữa thì xong công việc. Hỏi nếu làm một mình thì mỗi người phải làm trong bao lâu mới xong công việc?

### 🕵️ Thợ Săn Bẫy (Trap Buster)
1. **Tình huống 1 (Bài 3.1 – Đề Hà Nội 2025)**: Sau khi giải hệ ra $x = 450$ và $y = 400$, một bạn kết luận luôn: *"Vậy giá niêm yết của bàn ủi là $450$ nghìn đồng, quạt điện là $400$ nghìn đồng"* rồi nộp bài. Bạn ấy đã mất $0{,}25$đ vì lỗi gì?
2. **Tình huống 2 (Bài 3.3 – Vòi nước)**: Một bạn gọi thời gian chảy một mình đầy bể của hai vòi là $x, y\text{ (giờ)}$ rồi lập ngay phương trình đầu tiên là $x + y = 5$. Chỉ ra lỗi sai nghiêm trọng này và viết lại phương trình đúng.

---

## 🔑 Đáp Án Chi Tiết & Barem Chấm Điểm

<details>
<summary>👉 Nhấn vào đây để xem lời giải chi tiết từng bước và tự chấm điểm</summary>

- **Level 1**: 1. **B** ($0{,}8y$); 2. **C** ($x - 5$ và $y + 5$); 3. **B** ($\dfrac{1}{x}$ bể); 4. **C** ($\dfrac{1}{6}$ công việc).

- **Bài 2.1**:
  - Gọi số HS lớp 8A là $x$, lớp 8B là $y$ ($x, y \in \mathbb{N}^*; \ x, y < 94$).
  - Hệ PT: $\begin{cases} x + y = 94 \\ 0{,}25x + 0{,}2y = 21 \end{cases} \iff \begin{cases} x + y = 94 \\ 1{,}25x + y = 105 \end{cases} \implies \begin{cases} x = 44 \\ y = 50 \end{cases}$ (TMĐK).
  - **Kết luận**: Lớp 8A có **$44$ HS**, lớp 8B có **$50$ HS**.

- **Bài 2.2**:
  - Gọi thời gian làm một mình của người 1 là $x$, người 2 là $y$ (giờ; $x, y > 24$).
  - Hệ PT: $\begin{cases} \dfrac{1}{x} + \dfrac{1}{y} = \dfrac{1}{24} \\ \dfrac{1}{x} = \dfrac{2}{3} \cdot \dfrac{1}{y} \end{cases}$. Đặt $u = \dfrac{1}{x}, \ v = \dfrac{1}{y}$ ($u, v > 0$): $\dfrac{5}{3}v = \dfrac{1}{24} \implies v = \dfrac{1}{40}, \ u = \dfrac{1}{60}$.
  - Trả ẩn: $x = 60, \ y = 40$ (TMĐK).
  - **Kết luận**: Người 1 làm **$60$ giờ**, người 2 làm **$40$ giờ**.

- **Bài 3.1 (Đề Hà Nội 2025 – Đề 6)**:
  - Gọi giá niêm yết bàn ủi là $x$, quạt điện là $y$ (nghìn đồng; $0 < x, y < 850$).
  - Hệ PT: $\begin{cases} x + y = 850 \\ 0{,}1x + 0{,}2y = 125 \end{cases} \iff \begin{cases} x + y = 850 \\ x + 2y = 1250 \end{cases} \implies y = 400, \ x = 450$ (TMĐK).
  - Số tiền chênh lệch: Bàn ủi $10\% \times 450 = \mathbf{45}$ nghìn đồng; Quạt điện $20\% \times 400 = \mathbf{80}$ nghìn đồng.

- **Bài 3.2 (Đề Hà Nội 2025 – Đề 5)**:
  - Gọi số giáo viên là $x$, số học sinh là $y$ ($x, y \in \mathbb{N}^*; \ x, y < 250$).
  - Tổng tiền vé trước khi giảm $5\%$: $14\,535\,000 : 0{,}95 = 15\,300\,000$ (đồng).
  - Hệ PT: $\begin{cases} x + y = 250 \\ 80\,000x + 60\,000y = 15\,300\,000 \end{cases} \iff \begin{cases} x + y = 250 \\ 4x + 3y = 765 \end{cases} \implies x = 15, \ y = 235$ (TMĐK).
  - **Kết luận**: Có **$15$ giáo viên** và **$235$ học sinh**.

- **Bài 3.3 (Đề Hà Nội 2025 – Đề 9)**:
  - Gọi thời gian vòi 1 chảy một mình đầy bể là $x$, vòi 2 là $y$ (giờ; $x, y > 5$).
  - Hệ PT: $\begin{cases} \dfrac{1}{x} + \dfrac{1}{y} = \dfrac{1}{5} \\ \dfrac{3}{x} + \dfrac{4}{y} = \dfrac{2}{3} \end{cases}$. Đặt $u = \dfrac{1}{x}, \ v = \dfrac{1}{y}$ ($u, v > 0$) $\implies v = \dfrac{2}{3} - \dfrac{3}{5} = \dfrac{1}{15}, \ u = \dfrac{2}{15}$.
  - Trả ẩn: $x = 7{,}5, \ y = 15$ (TMĐK).
  - **Kết luận**: Vòi 1 chảy **$7{,}5$ giờ** ($7$ giờ $30$ phút), vòi 2 chảy **$15$ giờ**.

- **Bài 4.1**:
  - Gọi số HS lớp 8A là $x$, 8B là $y$ ($x, y \in \mathbb{N}^*; \ x > 3, \ y > 5$).
  - Hệ PT: $\begin{cases} x - 3 = y + 3 \\ y - 5 = \dfrac{11}{19}(x + 5) \end{cases} \iff \begin{cases} x - y = 6 \\ 11x - 19y = -150 \end{cases} \implies y = 27, \ x = 33$ (TMĐK).
  - **Kết luận**: Lớp 8A có **$33$ HS**, lớp 8B có **$27$ HS**.

- **Bài 4.2**:
  - Gọi thời gian người 1 làm một mình xong việc là $x$, người 2 là $y$ (giờ; $x, y > 15$).
  - Người 1 làm $8$ giờ, người 2 làm $8 + 21 = 29$ giờ thì xong việc.
  - Hệ PT: $\begin{cases} \dfrac{1}{x} + \dfrac{1}{y} = \dfrac{1}{15} \\ \dfrac{8}{x} + \dfrac{29}{y} = 1 \end{cases}$. Đặt $u = \dfrac{1}{x}, \ v = \dfrac{1}{y}$ ($u, v > 0$) $\implies 21v = \dfrac{7}{15} \implies v = \dfrac{1}{45}, \ u = \dfrac{2}{45}$.
  - Trả ẩn: $x = 22{,}5, \ y = 45$ (TMĐK).
  - **Kết luận**: Người 1 làm **$22{,}5$ giờ**, người 2 làm **$45$ giờ**.

- **Trap Buster**:
  1. **TRAP-03**: Đề hỏi **số tiền chênh lệch** ($45$ nghìn và $80$ nghìn), không hỏi giá niêm yết.
  2. **TRAP-06**: Không được cộng thời gian trực tiếp ($x + y = 5$), phải cộng **năng suất**: $\dfrac{1}{x} + \dfrac{1}{y} = \dfrac{1}{5}$.

</details>

---

## ⭐ Bảng Tự Đánh Giá (3-Star Scorecard)
- ⭐ ⭐ ⭐: **Bậc Thầy Lập Hệ** – Hoàn thành trọn vẹn Level 1, 2, 3, 4 và Trap Buster.
- ⭐ ⭐: **Chiến Binh Chắc Điểm** – Hoàn thành tốt Level 1, 2, 3 (trọn vẹn 3 câu đề Hà Nội 2025).
- ⭐: **Đang Rèn Luyện** – Mới làm xong Level 1 & Level 2.
