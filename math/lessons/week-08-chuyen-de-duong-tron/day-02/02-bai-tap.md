# Bài Tập Dạng 2: Đường Kính – Dây Cung & Vị Trí Tương Đối

> **Thời gian gợi ý**: 25 phút · **Mục tiêu**: Thuần thục nét vẽ phụ $OH \perp AB$ và tránh toàn bộ 3 bẫy của Dạng 2.

---

### Bài 1 (Tính khoảng cách đến tâm & độ dài dây — Chống bẫy quên nhân đôi)
Cho đường tròn $(O; 13\text{ cm})$.
- a) Dây $AB$ có độ dài $24\text{ cm}$. Tính khoảng cách từ tâm $O$ đến dây $AB$.
- b) Một đường thẳng $d$ cách tâm $O$ một khoảng $12\text{ cm}$ cắt $(O)$ tại $C$ và $D$. Tính độ dài dây $CD$.
- c) So sánh khoảng cách từ tâm $O$ đến hai dây $AB$ và $CD$ rồi kết luận dây nào dài hơn.

![Hình minh họa Bài 1](../images/d2-b1.png)

<details>
<summary>Xem lời giải chi tiết Bài 1</summary>

**a) Tính khoảng cách từ $O$ đến dây $AB$:**
- Kẻ $OH \perp AB$ tại $H$. Theo tính chất đường kính vuông góc với dây cung, $H$ là trung điểm của $AB$:
  $$AH = \dfrac{AB}{2} = \dfrac{24}{2} = 12\text{ (cm)}.$$
- Xét $\triangle OHA$ vuông tại $H$ (với $OA = R = 13\text{ cm}$), áp dụng định lý Pythagore:
  $$OH = \sqrt{OA^2 - AH^2} = \sqrt{13^2 - 12^2} = \sqrt{169 - 144} = \sqrt{25} = 5\text{ (cm)}.$$
- Vậy khoảng cách từ $O$ đến dây $AB$ là $5\text{ cm}$.

**b) Tính độ dài dây $CD$:**
- Kẻ $OK \perp CD$ tại $K \implies OK = 12\text{ cm}$ và $K$ là trung điểm của $CD$.
- Xét $\triangle OKC$ vuông tại $K$ ($OC = R = 13\text{ cm}$):
  $$KC = \sqrt{OC^2 - OK^2} = \sqrt{13^2 - 12^2} = 5\text{ (cm)}.$$
- **Nhớ nhân đôi**: $CD = 2KC = 2 \cdot 5 = 10\text{ (cm)}$.

**c) So sánh:**
- Vì $OH = 5\text{ cm} < OK = 12\text{ cm}$ nên dây $AB$ gần tâm hơn dây $CD \implies AB > CD$ *(kiểm tra đúng: $24\text{ cm} > 10\text{ cm}$)*.

</details>

---

### Bài 2 (Hai dây song song — Bẫy 2 trường hợp)
Cho đường tròn $(O; 10\text{ cm})$. Hai dây $MN$ và $PQ$ song song với nhau có độ dài lần lượt là $MN = 16\text{ cm}$ và $PQ = 12\text{ cm}$. Tính khoảng cách giữa hai dây $MN$ và $PQ$.

![Hình minh họa Bài 2](../images/d2-b2.png)

<details>
<summary>Xem lời giải chi tiết Bài 2</summary>

- Kẻ $OH \perp MN$ ($H \in MN$) và $OK \perp PQ$ ($K \in PQ$).
- Vì $MN \parallel PQ$ nên $H, O, K$ thẳng hàng và khoảng cách giữa hai dây chính là độ dài đoạn $HK$.
- Theo tính chất đường kính vuông góc với dây cung:
  - $HM = \dfrac{MN}{2} = 8\text{ (cm)}$.
  - $KP = \dfrac{PQ}{2} = 6\text{ (cm)}$.
- Áp dụng định lý Pythagore vào $\triangle OHM$ vuông tại $H$ và $\triangle OKP$ vuông tại $K$ ($OM = OP = R = 10\text{ cm}$):
  $$OH = \sqrt{10^2 - 8^2} = \sqrt{36} = 6\text{ (cm)},$$
  $$OK = \sqrt{10^2 - 6^2} = \sqrt{64} = 8\text{ (cm)}.$$
- **Xét 2 trường hợp**:
  - **Trường hợp 1**: Tâm $O$ nằm giữa hai dây $MN$ và $PQ$:
    $$HK = OH + OK = 6 + 8 = 14\text{ (cm)}.$$
  - **Trường hợp 2**: Hai dây $MN$ và $PQ$ nằm cùng phía đối với tâm $O$:
    $$HK = |OK - OH| = 8 - 6 = 2\text{ (cm)}.$$
- **Kết luận**: Khoảng cách giữa hai dây $MN$ và $PQ$ là $14\text{ cm}$ hoặc $2\text{ cm}$.

</details>

---

### Bài 3 (Vị trí tương đối 2 đường tròn & dây chung vuông góc đường nối tâm)
- a) Xác định vị trí tương đối và số điểm chung của hai đường tròn $(O; R)$ và $(O'; r)$ trong 4 trường hợp sau:
  1. $R = 7\text{ cm}, r = 4\text{ cm}, OO' = 11\text{ cm}$.
  2. $R = 10\text{ cm}, r = 6\text{ cm}, OO' = 4\text{ cm}$.
  3. $R = 8\text{ cm}, r = 5\text{ cm}, OO' = 9\text{ cm}$.
  4. $R = 9\text{ cm}, r = 3\text{ cm}, OO' = 5\text{ cm}$.
- b) Cho hai đường tròn $(O; 5\text{ cm})$ và $(O'; 5\text{ cm})$ cắt nhau tại $A$ và $B$ sao cho $OO' = 6\text{ cm}$. Tính độ dài dây chung $AB$.

![Hình minh họa Bài 3](../images/d2-b3.png)

<details>
<summary>Xem lời giải chi tiết Bài 3</summary>

**a) Xác định vị trí tương đối:**
1. $R + r = 11 = OO' \implies$ **Tiếp xúc ngoài** ($1$ điểm chung).
2. $R - r = 4 = OO' \implies$ **Tiếp xúc trong** ($1$ điểm chung).
3. $R - r = 3 < OO' = 9 < R + r = 13 \implies$ **Cắt nhau** ($2$ điểm chung).
4. $OO' = 5 < R - r = 6 \implies$ **Đựng nhau** ($0$ điểm chung).

**b) Tính dây chung $AB$:**
- Gọi $I$ là giao điểm của $OO'$ và $AB$.
- Vì hai đường tròn cắt nhau tại $A, B$ nên đường nối tâm $OO'$ là đường trung trực của dây chung $AB \implies OO' \perp AB$ tại trung điểm $I$ của $AB$.
- Hơn nữa $OA = O'A = OB = O'B = 5\text{ cm} \implies$ tứ giác $OAO'B$ là **hình thoi**, nên $I$ cũng là trung điểm của $OO'$:
  $$OI = \dfrac{OO'}{2} = \dfrac{6}{2} = 3\text{ (cm)}.$$
- Trong $\triangle OIA$ vuông tại $I$:
  $$IA = \sqrt{OA^2 - OI^2} = \sqrt{5^2 - 3^2} = 4\text{ (cm)}.$$
- Suy ra dây chung $AB = 2IA = 8\text{ (cm)}$.

</details>

---

## ⭐ Tự Đánh Giá Ngày 2
- [ ] Không quên nhân đôi nửa dây ở Bài 1 (⭐)
- [ ] Xét đủ 2 trường hợp dây song song ở Bài 2 (⭐)
- [ ] Xác định đúng cả 4 vị trí tương đối và tính được dây chung $AB$ ở Bài 3 (⭐)
