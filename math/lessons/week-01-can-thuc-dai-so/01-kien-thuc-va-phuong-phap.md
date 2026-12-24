---
rubric:
  - Phân biệt được căn số học với hai nghiệm của phương trình bình phương.
  - Xét đúng dấu khi bỏ trị tuyệt đối và biết chọn lượng liên hợp.
  - Tự làm lại ví dụ bốn bước, ghi đủ điều kiện và thử lại.
---
# Tuần 1: Căn bậc hai · Từ dấu căn đến phân thức

Một sân hình vuông trong game chiếm 64 ô vuông đơn vị. Mỗi cạnh dài mấy đơn vị? Em chọn **8**. Dù $(-8)^2=64$, độ dài không thể âm. Dấu căn $\sqrt{\phantom{x}}$ cũng chọn kết quả không âm như thế.

## Căn và điều kiện

### 1. Đọc đúng câu hỏi

- **Tính $\sqrt{64}$:** chỉ có một kết quả là $8$. Đây là căn bậc hai số học của $64$.
- **Tìm các căn bậc hai của $64$:** giải $y^2=64$, được $y=8$ hoặc $y=-8$.
- Với $a=0$, chỉ có $\sqrt{0}=0$. Nếu $a<0$, không có số thực nào bình phương bằng $a$.

### 2. Khi nào được thay số?

Xét trong tập số thực. Đọc biểu thức từ trong ra ngoài: **dưới căn không âm, mẫu khác 0, số chia khác 0**. Viết điều kiện từ đề gốc, trước khi rút gọn.

| Biểu thức | Điều kiện | Kết quả |
|---|---|---|
| $\sqrt{2x-6}$ | $2x-6\ge 0$ | $x\ge 3$ |
| $\dfrac{1}{\sqrt{x-3}}$ | $x-3\ge 0$ và $\sqrt{x-3}\ne 0$ | $x>3$ |
| $\dfrac{1}{\sqrt{x}-3}$ | $x\ge 0$ và $\sqrt{x}\ne 3$ | $x\ge 0,\ x\ne 9$ |
| $\sqrt{\dfrac{3}{x+2}}$ | Tử dương nên mẫu phải dương: $x+2>0$ | $x>-2$ |

> [!WARNING]
> **TRAP-01 · Quên điều kiện.** Ở hai dòng giữa, số $3$ nằm **trong** hay **ngoài** căn? Thử $x=0$: dòng thứ hai không xác định, dòng thứ ba bằng $-1/3$.

### 3. Vì sao phải lấy trị tuyệt đối?

Hai số $3$ và $-3$ cùng có bình phương là $9$. Khi lấy căn của $9$, em chỉ thu lại $3$. Vì thế, với mọi số thực $A$:

$$\sqrt{A^2}=|A|=\begin{cases}A&\text{khi }A\ge 0,\\-A&\text{khi }A<0.\end{cases}$$

**Ví dụ.** Tính $\sqrt{(2-\sqrt{5})^2}$.

1. Giữ nguyên cả ngoặc trong dấu trị tuyệt đối: $|2-\sqrt{5}|$.
2. So sánh $2=\sqrt{4}<\sqrt{5}$, suy ra $2-\sqrt{5}<0$.
3. Đổi dấu **cả ngoặc**: $-(2-\sqrt{5})=\sqrt{5}-2$.

> [!TIP]
> **TRAP-02 · Bỏ quên trị tuyệt đối.** Nếu đề cho $x<3$ thì $\sqrt{(x-3)^2}=3-x$. Nếu chưa biết dấu của $x-3$, hãy giữ $|x-3|$.

**Thử ngay:** Tìm ĐKXĐ của $\dfrac{\sqrt{x-2}}{x-5}$. Tính $\sqrt{(\sqrt{7}-3)^2}$.

<details>
<summary>Đối chiếu rồi làm chặng 1</summary>

1. Cần $x-2\ge 0$ và $x-5\ne 0$, tức $x\ge 2,\ x\ne 5$.
2. Vì $\sqrt{7}<3$ nên $|\sqrt{7}-3|=3-\sqrt{7}$. Kết quả dương.

</details>

[Làm chặng 1](02-bai-tap-thuc-chien.md#chặng-1)

## Biến đổi căn

### 1. Tách thừa số chính phương

- Với $A,B\ge 0$: $\sqrt{AB}=\sqrt{A}\sqrt{B}$.
- Với $A\ge 0,\ B>0$: $\sqrt{\dfrac{A}{B}}=\dfrac{\sqrt{A}}{\sqrt{B}}$.
- Với $B\ge 0$: $\sqrt{A^2B}=|A|\sqrt{B}$. Theo chiều ngược lại, $A\sqrt{B}=\sqrt{A^2B}$ nếu $A\ge 0$; nếu $A<0$, giữ dấu trừ ở ngoài: $A\sqrt{B}=-\sqrt{A^2B}$.

**Ví dụ.** Với $\sqrt{48}-\sqrt{12}$, tìm ước là số chính phương lớn nhất của từng số dưới căn:

1. $48=16\cdot 3$ nên $\sqrt{48}=4\sqrt{3}$.
2. $12=4\cdot 3$ nên $\sqrt{12}=2\sqrt{3}$.
3. Cùng có $\sqrt{3}$, ta trừ hệ số: $(4-2)\sqrt{3}=2\sqrt{3}$.

**Tự bắt lỗi:** $\sqrt{9+16}=5$, còn $\sqrt{9}+\sqrt{16}=7$. Quy tắc tách tích không dùng cho tổng.

### 2. Trục căn thức ở mẫu

Muốn mẫu hết căn, nhân **cả tử và mẫu** với cùng một số khác 0. Nếu mẫu có hai hạng tử, thử đổi dấu ở giữa để dùng $(u-v)(u+v)=u^2-v^2$.

| Mẫu ban đầu | Nhân cả tử và mẫu với | Mẫu mới | Điều kiện để làm bước này |
|---|---|---|---|
| $\sqrt{A}$ | $\sqrt{A}$ | $A$ | $A>0$ |
| $\sqrt{A}-B$ | $\sqrt{A}+B$ | $A-B^2$ | $A\ge 0,\ A\ne B^2$ |
| $\sqrt{A}+\sqrt{B}$ | $\sqrt{A}-\sqrt{B}$ | $A-B$ | $A,B\ge 0,\ A\ne B$ |

**Ví dụ.** Mẫu $\sqrt{3}-1$ có lượng liên hợp $\sqrt{3}+1$. Mẫu mới là $3-1=2$.

$$\frac{2}{\sqrt{3}-1}=\frac{2(\sqrt{3}+1)}{3-1}=\sqrt{3}+1.$$

**Nếu lượng liên hợp bằng 0 thì sao?** Với $\dfrac{1}{\sqrt{2}+\sqrt{2}}$, hãy cộng mẫu thành $2\sqrt{2}$ rồi nhân với $\sqrt{2}$ để được $\dfrac{\sqrt{2}}{4}$. Nhân với $\sqrt{2}-\sqrt{2}$ sẽ tạo mẫu 0.

[Làm chặng 2](02-bai-tap-thuc-chien.md#chặng-2)

## Bốn bước rút gọn

**Ví dụ.** Tìm ĐKXĐ và rút gọn:

$$P=\left(\frac{\sqrt{x}}{\sqrt{x}-1}-\frac{1}{x-\sqrt{x}}\right):\frac{\sqrt{x}+1}{x-1}.$$

### Bước 1 · Đặt ẩn phụ và ghi điều kiện

Đặt $t=\sqrt{x}$ nên $t\ge 0$ và $x=t^2$. Ta có:

- $\sqrt{x}-1=t-1$ nên loại $t=1$.
- $x-\sqrt{x}=t(t-1)$ nên loại thêm $t=0$.
- $x-1=(t-1)(t+1)$. Vì $t+1>0$, không cần loại thêm giá trị nào. Tử của số chia cũng là $t+1$, luôn khác 0.

Vậy **$t>0,\ t\ne 1$**, hay **$x>0,\ x\ne 1$**.

### Bước 2 · Quy đồng trong ngoặc

Mẫu chung là $t(t-1)$. Phân thức thứ nhất thiếu thừa số $t$ ở mẫu, nên nhân cả tử và mẫu với $t$:

$$\frac{t}{t-1}-\frac{1}{t(t-1)}=\frac{t^2-1}{t(t-1)}.$$

### Bước 3 · Phân tích rồi chia

Tách $t^2-1=(t-1)(t+1)$. Vì $t\ne 1$, trong ngoặc còn $\dfrac{t+1}{t}$. Đổi phép chia thành nhân với phân thức nghịch đảo:

$$P=\frac{t+1}{t}\cdot\frac{t^2-1}{t+1}=\frac{t^2-1}{t}.$$

### Bước 4 · Thay lại và thử số

Vậy $P=\dfrac{x-1}{\sqrt{x}}$ với **$x>0,\ x\ne 1$**. Dù biểu thức cuối tính được tại $x=1$, đề ban đầu vẫn có mẫu bằng 0 ở đó.

Thử $x=4$: đề gốc cho $(2-\frac12):\frac33=\frac32$. Kết quả rút gọn cũng cho $\frac{4-1}{2}=\frac32$.

> [!WARNING]
> **TRAP-03 · Dấu trừ trước ngoặc.** Viết $3t+1-2(t-1)$ thành $3t+1-2t+2=t+3$. Hãy gạch chân hai hạng tử chịu dấu trừ.

[Làm chặng 3](02-bai-tap-thuc-chien.md#chặng-3)

## Khoanh vùng giá trị

**Muốn tìm giá trị nguyên:** nếu $x$ nguyên, $\sqrt{x}$ chưa chắc nguyên. Chẳng hạn $x=2$. Hãy tìm khoảng chứa kết quả trước.

Ví dụ với $x\ge 0$, ta có $\sqrt{x}+3\ge 3$, nên $0<\dfrac{2}{\sqrt{x}+3}\le\dfrac23$. Cả khoảng nằm giữa 0 và 1, không chứa số nguyên nào.

**Muốn tìm giá trị nhỏ nhất:** tìm một cận dưới rồi chỉ ra khi nào đạt cận đó. Ví dụ với $u>0$:

$$u+\frac{9}{u}-6=\frac{u^2-6u+9}{u}=\frac{(u-3)^2}{u}\ge 0.$$

Tử là bình phương, mẫu dương. Vậy $u+\dfrac9u\ge 6$. Khi $u=3$, tử bằng 0 nên giá trị nhỏ nhất đúng là $6$.

[Thử chặng 4](02-bai-tap-thuc-chien.md#chặng-4) rồi [sửa ba lỗi ở chặng 5](02-bai-tap-thuc-chien.md#chặng-5).
