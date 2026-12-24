---
rubric:
  - Giải thích được dấu của căn ở chặng 1 và tự rút gọn đúng ít nhất 4/5 câu ở chặng 2.
  - Tự quy đồng Bài 3.1 và giải thích vì sao Bài 3.2 vô nghiệm.
  - Giải được một bài chặng 4 và sửa được cả ba lỗi ở chặng 5.
---
# Tuần 1: Luyện căn thức qua 5 chặng

Mỗi buổi làm một chặng. Viết điều kiện trước, ghi từng dòng biến đổi rồi mới mở lời giải. Nếu bí, xem lại [ví dụ bốn bước](01-kien-thuc-va-phuong-phap.md#bốn-bước-rút-gọn).

## Chặng 1

### Bài 1.1 · Chọn nhanh

Mỗi câu chọn **một** đáp án. Với câu 2 và 4, thử cả giá trị ở biên.

1. Căn bậc hai **số học** của $64$ là số nào?
   - A. $8$
   - B. $-8$
   - C. Cả $8$ và $-8$
   - D. $32$
2. $\sqrt{4-2x}$ xác định khi và chỉ khi nào?
   - A. $x>2$
   - B. $x\le 2$
   - C. $x\ge 2$
   - D. $x<2$
3. $\sqrt{(3-\sqrt{11})^2}$ bằng bao nhiêu?
   - A. $3-\sqrt{11}$
   - B. $3+\sqrt{11}$
   - C. $8$
   - D. $\sqrt{11}-3$
4. Điều kiện xác định của $\dfrac{1}{\sqrt{x-3}}$ là gì?
   - A. $x\ge 3$
   - B. $x\ne 3$
   - C. $x>3$
   - D. $x<3$

<details>
<summary>Đối chiếu 4 câu và xem cách thử biên</summary>

1. **A.** $8^2=64$ và $8\ge 0$. Đề không yêu cầu tìm cả hai nghiệm của $y^2=64$.
2. **B.** $4-2x\ge 0\iff 4\ge 2x\iff x\le 2$. Thử $x=2$: $\sqrt{0}=0$, nhận.
3. **D.** $3=\sqrt{9}<\sqrt{11}$ nên $|3-\sqrt{11}|=-(3-\sqrt{11})=\sqrt{11}-3$.
4. **C.** Căn ở mẫu phải khác 0 nên $x-3>0\iff x>3$. Thử $x=3$: mẫu bằng 0, loại.

</details>

### Bài 1.2 · Xét dấu trước khi bỏ căn

1. $A=\sqrt{(\sqrt{7}-3)^2}+\sqrt{7}$.
2. $B=\sqrt{(2\sqrt{3}-4)^2}+2\sqrt{3}$.
3. $C=\sqrt{(5-\sqrt{26})^2}-\sqrt{26}$.

<details>
<summary>Đối chiếu từng dấu</summary>

1. Vì $\sqrt{7}<\sqrt{9}=3$ nên $|\sqrt{7}-3|=3-\sqrt{7}$. Vậy $A=3-\sqrt{7}+\sqrt{7}=3$.
2. Vì $2\sqrt{3}=\sqrt{12}<\sqrt{16}=4$ nên $|2\sqrt{3}-4|=4-2\sqrt{3}$. Vậy $B=4-2\sqrt{3}+2\sqrt{3}=4$.
3. Vì $5=\sqrt{25}<\sqrt{26}$ nên $|5-\sqrt{26}|=\sqrt{26}-5$. Vậy $C=\sqrt{26}-5-\sqrt{26}=-5$. **Phần căn** không âm, nhưng **cả hiệu** có thể âm.

</details>

## Chặng 2

### Bài 2.1 · Rút gọn căn số

1. $M=2\sqrt{12}-3\sqrt{27}+\sqrt{75}$.
2. $N=(\sqrt{18}+\sqrt{50}-\sqrt{8}):\sqrt{2}$.
3. $P=\sqrt{9-4\sqrt{5}}-\sqrt{5}$. Gợi ý: tìm hai số có tổng bằng $9$ và tích bằng $20$.

<details>
<summary>Xem cách tách các số dưới căn</summary>

1. $12=4\cdot3$, $27=9\cdot3$, $75=25\cdot3$. Do đó $M=2\cdot2\sqrt{3}-3\cdot3\sqrt{3}+5\sqrt{3}=(4-9+5)\sqrt{3}=0$.
2. $18=9\cdot2$, $50=25\cdot2$, $8=4\cdot2$. Trong ngoặc còn $(3+5-2)\sqrt{2}=6\sqrt{2}$. Vậy $N=6$.
3. Chọn $5$ và $4$. Ta có $5+4-2\sqrt{5\cdot4}=(\sqrt{5}-2)^2$. Vì $\sqrt{5}>2$, suy ra $P=|\sqrt{5}-2|-\sqrt{5}=\sqrt{5}-2-\sqrt{5}=-2$.

</details>

### Bài 2.2 · Trục căn ở mẫu

1. $E=\dfrac{6}{\sqrt{3}}-\dfrac{2}{\sqrt{3}-1}$.
2. $F=\dfrac{\sqrt{5}+1}{\sqrt{5}-1}+\dfrac{\sqrt{5}-1}{\sqrt{5}+1}$.

<details>
<summary>Xem cách chọn lượng liên hợp</summary>

1. Phân thức đầu nhân cả tử và mẫu với $\sqrt{3}$, được $\dfrac{6\sqrt{3}}3=2\sqrt{3}$. Phân thức sau nhân với $\dfrac{\sqrt{3}+1}{\sqrt{3}+1}$, được $\dfrac{2(\sqrt{3}+1)}{3-1}=\sqrt{3}+1$. Giữ ngoặc sau dấu trừ: $E=2\sqrt{3}-(\sqrt{3}+1)=\sqrt{3}-1$.
2. Hai mẫu liên hợp với nhau, mẫu chung là $(\sqrt{5}-1)(\sqrt{5}+1)=4$. Tử chung là $(\sqrt{5}+1)^2+(\sqrt{5}-1)^2$. Khai triển được $6+2\sqrt{5}+6-2\sqrt{5}=12$. Vậy $F=12:4=3$.

</details>

## Chặng 3

### Bài 3.1 · Rút gọn và giải bất phương trình

Theo [đề tham khảo Hà Nội 2025 số 7, câu 2, trang 1 · PDF](../../exams/pdf/de-tham-khao-thi-vao-10-mon-toan-ha-noi-nam-2025-de-so-7-1744343290.pdf) của Ban chuyên môn Loigiaihay.com.

Với $x\ge 0,\ x\ne 1$, cho

$$A=\frac{\sqrt{x}+4}{\sqrt{x}-1},\qquad B=\frac{3\sqrt{x}+1}{x+2\sqrt{x}-3}-\frac{2}{\sqrt{x}+3}.$$

1. Tính $A$ khi $x=9$.
2. Chứng minh $B=\dfrac{1}{\sqrt{x}-1}$.
3. Tìm tất cả $x$ để $\dfrac AB\ge\dfrac{x}{4}+5$.

<details>
<summary>Gợi ý nếu chưa tìm được mẫu chung</summary>

Đặt $t=\sqrt{x}$. Để tách $t^2+2t-3$, tìm hai số có tổng bằng $2$ và tích bằng $-3$. Một trong hai thừa số phải trùng với mẫu $t+3$.

</details>

<details>
<summary>Lời giải 3.1 · Từ mẫu chung đến nghiệm</summary>

**1. Thay số.** $9\ge 0$ và $9\ne 1$, nên $A=\dfrac{3+4}{3-1}=\dfrac72$.

**2. Quy đồng.** Đặt $t=\sqrt{x}$, suy ra $t\ge 0,\ t\ne 1$. Mẫu đầu là $t^2+2t-3=(t-1)(t+3)$. Mẫu thứ hai thiếu $t-1$.

$$B=\frac{3t+1-2(t-1)}{(t-1)(t+3)}.$$

Tử số bằng $3t+1-2t+2=t+3$. Vì $t+3>0$, ta chia cả tử và mẫu cho $t+3$:

$$B=\frac{1}{t-1}=\frac{1}{\sqrt{x}-1}.$$

**3. Giải bất phương trình.** $B$ có tử bằng 1 và mẫu khác 0 nên $B\ne 0$. Rút gọn thương trước để khỏi phải đoán dấu của $B$:

$$\frac AB=\frac{t+4}{t-1}\cdot(t-1)=t+4.$$

Thay $x=t^2$ rồi nhân hai vế với $4>0$:

$$t+4\ge\frac{t^2}{4}+5\iff 4t+16\ge t^2+20.$$

Chuyển vế: $t^2-4t+4\le 0$, tức $(t-2)^2\le 0$. Bình phương luôn không âm nên chỉ có $t=2$. Suy ra **$x=4$**, thỏa ĐKXĐ.

**Thử lại:** tại $x=4$, $A=6$, $B=\dfrac75-\dfrac25=1$. Hai vế đều bằng $6$.

</details>

**Đổi một chi tiết:** vẫn với $A,B$ trên, nếu đề yêu cầu $\dfrac AB\le 6$ thì sao?

<details>
<summary>Kiểm tra xem em đã loại giá trị làm mẫu bằng 0 chưa</summary>

$t+4\le 6\iff t\le 2$. Vì $t\ge 0$ nên $0\le t\le 2$, tức $0\le x\le 4$. Giữ điều kiện ban đầu: **$0\le x\le 4,\ x\ne 1$**.

</details>

### Bài 3.2 · Chia hai phân thức

Với $x\ge 0,\ x\ne 9$, đặt

$$H=\frac{\sqrt{x}}{\sqrt{x}+3}+\frac{2\sqrt{x}}{\sqrt{x}-3}-\frac{3x+9}{x-9},$$

$$Q=H:\frac{\sqrt{x}+1}{\sqrt{x}-3}.$$

1. Rút gọn $Q$.
2. Có giá trị nào của $x$ để $Q=\dfrac12$ không? Giải thích.

<details>
<summary>Gợi ý · Viết riêng tử chung của H</summary>

Đặt $t=\sqrt{x}$. Tử chung là $t(t-3)+2t(t+3)-(3t^2+9)$. Hãy kiểm tra xem còn hạng tử chứa $t^2$ nào không.

</details>

<details>
<summary>Lời giải 3.2 · Kiểm tra phép chia và kết luận</summary>

**Bước 1.** Đặt $t=\sqrt{x}\ge 0,\ t\ne 3$. Số chia $\dfrac{t+1}{t-3}$ khác 0 vì $t+1>0$.

**Bước 2.** Quy đồng $H$ với mẫu $(t-3)(t+3)$. Tử chung là

$$\begin{aligned}
&t(t-3)+2t(t+3)-(3t^2+9)\\
&=t^2-3t+2t^2+6t-3t^2-9\\
&=3t-9=3(t-3).
\end{aligned}$$

Vì $t\ne 3$, ta có $H=\dfrac{3}{t+3}$.

**Bước 3.** Nhân với nghịch đảo của số chia:

$$Q=\frac{3}{t+3}\cdot\frac{t-3}{t+1}=\frac{3(\sqrt{x}-3)}{(\sqrt{x}+3)(\sqrt{x}+1)}.$$

Vẫn giữ $x\ge 0,\ x\ne 9$. Thử $x=0$: đề gốc cho $H=1$, $Q=1:(-1/3)=-3$. Công thức rút gọn cũng cho $-3$.

**Bước 4.** Vì $(t+3)(t+1)>0$, điều kiện $Q=\dfrac12$ tương đương

$$6(t-3)=(t+3)(t+1)\iff 6t-18=t^2+4t+3.$$

Suy ra $t^2-2t+21=0$, hay $(t-1)^2+20=0$. Vế trái luôn lớn hơn hoặc bằng $20$. Vậy **phương trình vô nghiệm**.

</details>

## Chặng 4

### Bài 4.1 · Giá trị nguyên

Cho $P=\dfrac{\sqrt{x}+5}{\sqrt{x}+2}$ với $x\ge 0$. Tách $P$ thành tổng của $1$ và một phân thức. Tìm mọi số nguyên $x$ để $P$ nguyên.

<details>
<summary>Lời giải 4.1 · Không cần giả sử căn của số nguyên là số nguyên</summary>

1. Viết $\sqrt{x}+5=(\sqrt{x}+2)+3$. Vậy $P=1+\dfrac{3}{\sqrt{x}+2}$.
2. Vì $\sqrt{x}+2\ge 2$ nên $0<\dfrac{3}{\sqrt{x}+2}\le\dfrac32$. Suy ra $1<P\le\dfrac52$. Số nguyên duy nhất trong khoảng là $2$.
3. $P=2\iff \dfrac{3}{\sqrt{x}+2}=1\iff\sqrt{x}+2=3$. Do đó $\sqrt{x}=1$, suy ra **$x=1$**. Thử lại: $P=6:3=2$.

</details>

### Bài 4.2 · Giá trị nhỏ nhất

Tìm giá trị nhỏ nhất của $M=\sqrt{x}+\dfrac4{\sqrt{x}+1}$ với $x\ge 0$. Giá trị ấy đạt được khi nào?

<details>
<summary>Lời giải 4.2 · Tạo một bình phương</summary>

1. Đặt $u=\sqrt{x}+1\ge 1$. Khi đó $\sqrt{x}=u-1$ nên $M=u+\dfrac4u-1$.
2. Vì $4=2^2$, thử tạo bình phương $(u-2)^2=u^2-4u+4$. Ta có

$$M=\frac{u^2-u+4}{u}=\frac{(u-2)^2+3u}{u}=3+\frac{(u-2)^2}{u}.$$

3. Tử $(u-2)^2\ge 0$ và mẫu $u>0$, nên $M\ge 3$. Dấu bằng xảy ra khi $u=2$, tức $\sqrt{x}=1$ hay $x=1$. Thử lại: $1+4:2=3$.

Vậy **giá trị nhỏ nhất là $3$ tại $x=1$**.

</details>

## Chặng 5

### Săn lỗi · Dòng đầu tiên sai ở đâu?

1. Nam viết: “$\dfrac{\sqrt{x}-1}{\sqrt{x}-1}=1$ với mọi số thực $x$ vì tử giống mẫu.”
2. An viết: “$\sqrt{(3-\sqrt{11})^2}=3-\sqrt{11}$ vì căn và bình phương triệt tiêu.”
3. Minh rút gọn $K=\dfrac{3x+1}{x-4}-\dfrac{\sqrt{x}-1}{\sqrt{x}+2}$ với $x\ge 0,\ x\ne 4$. Bạn ấy tính tử chung như sau:

$$3x+1-(\sqrt{x}-1)(\sqrt{x}-2)=3x+1-x-3\sqrt{x}+2.$$

<details>
<summary>Sửa cả ba lỗi và chọn mã để ghi vào sổ</summary>

1. **TRAP-01 · Quên ĐKXĐ.** Căn cần $x\ge 0$; mẫu cần $\sqrt{x}\ne 1$. Đẳng thức chỉ đúng với $x\ge 0,\ x\ne 1$. Tại $x=1$, phân thức có dạng $0/0$.
2. **TRAP-02 · Trị tuyệt đối.** Dòng đúng là $|3-\sqrt{11}|=\sqrt{11}-3$ vì $\sqrt{11}>3$.
3. **TRAP-03 · Đổi dấu.** Minh quy đồng đúng, nhưng khi phá ngoặc phải đổi dấu cả ba hạng tử:

$$-(x-3\sqrt{x}+2)=-x+3\sqrt{x}-2.$$

Tử chung đúng là $3x+1-x+3\sqrt{x}-2=2x+3\sqrt{x}-1$. Vậy $K=\dfrac{2x+3\sqrt{x}-1}{x-4}$ với $x\ge 0,\ x\ne 4$.

</details>

## Tự đánh giá · 3 sao

- ⭐ Chặng 1–2: em giải thích được dấu của căn và tự rút gọn đúng ít nhất 4/5 câu ở chặng 2.
- ⭐ Chặng 3: em tự quy đồng Bài 3.1 và giải thích được vì sao Bài 3.2 vô nghiệm.
- ⭐ Chặng 4–5: em giải được ít nhất một bài nâng cao và sửa được cả ba lỗi.
