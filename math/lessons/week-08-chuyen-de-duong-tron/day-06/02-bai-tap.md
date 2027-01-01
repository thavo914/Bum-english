# Bài Tập Dạng 6: Ngoại Tiếp – Nội Tiếp, Đa Giác Đều & Phép Quay

> **Thời gian gợi ý**: 25 phút · **Mục tiêu**: Thuộc nhanh công thức $R, r$ của tam giác vuông, tam giác đều, lục giác đều và xác định chuẩn góc quay.

---

### Bài 1 (Đường tròn ngoại tiếp & nội tiếp tam giác vuông)
Cho $\triangle ABC$ vuông tại $A$ có $AB = 6\text{ cm}$ và $AC = 8\text{ cm}$.
- a) Tính bán kính $R$ của đường tròn ngoại tiếp $\triangle ABC$.
- b) Tính bán kính $r$ của đường tròn nội tiếp $\triangle ABC$ bằng **hai cách** ($r = \dfrac{S}{p}$ và $r = \dfrac{a+b-c}{2}$).

![Hình minh họa Bài 1](../images/d6-b1.png)

<details>
<summary>Xem lời giải chi tiết Bài 1</summary>

- Áp dụng định lý Pythagore cho $\triangle ABC$ vuông tại $A$:
  $$BC = \sqrt{AB^2 + AC^2} = \sqrt{6^2 + 8^2} = \sqrt{100} = 10\text{ (cm)}.$$

**a) Bán kính đường tròn ngoại tiếp $R$:**
- Tâm đường tròn ngoại tiếp tam giác vuông là trung điểm cạnh huyền $BC$, nên:
  $$R = \dfrac{BC}{2} = \dfrac{10}{2} = 5\text{ (cm)}.$$

**b) Bán kính đường tròn nội tiếp $r$:**
- **Cách 1 (dùng $r = \dfrac{S}{p}$)**:
  - Diện tích: $S = \dfrac{1}{2} \cdot AB \cdot AC = \dfrac{1}{2} \cdot 6 \cdot 8 = 24\text{ (cm}^2\text{)}$.
  - Nửa chu vi: $p = \dfrac{6 + 8 + 10}{2} = 12\text{ (cm)}$.
  - Suy ra: $r = \dfrac{S}{p} = \dfrac{24}{12} = 2\text{ (cm)}$.
- **Cách 2 (công thức nhanh cho tam giác vuông)**:
  $$r = \dfrac{AB + AC - BC}{2} = \dfrac{6 + 8 - 10}{2} = 2\text{ (cm)}.$$

</details>

---

### Bài 2 (Tam giác đều nội tiếp & ngoại tiếp đường tròn)
Cho $\triangle ABC$ đều có cạnh $a = 6\sqrt{3}\text{ cm}$.
- a) Tính bán kính đường tròn ngoại tiếp $R$ và bán kính đường tròn nội tiếp $r$ của $\triangle ABC$.
- b) Tính diện tích hình vành khuyên giới hạn bởi đường tròn ngoại tiếp và đường tròn nội tiếp $\triangle ABC$ (viết theo $\pi$).

![Hình minh họa Bài 2](../images/d6-b2.png)

<details>
<summary>Xem lời giải chi tiết Bài 2</summary>

**a) Tính $R$ và $r$ với $a = 6\sqrt{3}\text{ cm}$:**
- Bán kính đường tròn ngoại tiếp tam giác đều:
  $$R = \dfrac{a\sqrt{3}}{3} = \dfrac{6\sqrt{3} \cdot \sqrt{3}}{3} = \dfrac{18}{3} = 6\text{ (cm)}.$$
- Bán kính đường tròn nội tiếp tam giác đều:
  $$r = \dfrac{a\sqrt{3}}{6} = \dfrac{R}{2} = 3\text{ (cm)}.$$

**b) Diện tích hình vành khuyên giữa $(O; R)$ và $(O; r)$:**
$$S_{\text{vk}} = \pi(R^2 - r^2) = \pi(6^2 - 3^2) = \pi(36 - 9) = 27\pi\text{ (cm}^2\text{)}.$$

</details>

---

### Bài 3 (Lục giác đều, hình vuông & phép quay tâm $O$)
Cho lục giác đều $ABCDEF$ nội tiếp đường tròn $(O; 5\text{ cm})$, các đỉnh $A, B, C, D, E, F$ xếp theo chiều kim đồng hồ.
- a) Tính chu vi và diện tích của lục giác đều $ABCDEF$.
- b) Tìm phép quay thuận chiều kim đồng hồ tâm $O$ (góc quay nhỏ nhất trong khoảng $(0^\circ; 360^\circ)$) biến:
  1. Điểm $A$ thành điểm $B$.
  2. Điểm $A$ thành điểm $D$.
  3. Điểm $B$ thành điểm $F$.

![Hình minh họa Bài 3](../images/d6-b3.png)

<details>
<summary>Xem lời giải chi tiết Bài 3</summary>

**a) Chu vi và diện tích lục giác đều $ABCDEF$ ($R = 5\text{ cm}$):**
- Lục giác đều nội tiếp $(O; R)$ có độ dài mỗi cạnh bằng bán kính: $a = R = 5\text{ (cm)}$.
- Chu vi lục giác đều:
  $$P = 6a = 6 \cdot 5 = 30\text{ (cm)}.$$
- Lục giác đều gồm $6$ tam giác đều cạnh $5\text{ cm}$ ghép quanh tâm $O$ ($\triangle OAB, \triangle OBC, \dots$), nên diện tích:
  $$S = 6 \cdot \dfrac{a^2\sqrt{3}}{4} = 6 \cdot \dfrac{25\sqrt{3}}{4} = \dfrac{75\sqrt{3}}{2}\text{ (cm}^2\text{)}.$$

**b) Tìm góc quay thuận chiều kim đồng hồ tâm $O$:**
Mỗi bước nhảy từ một đỉnh sang đỉnh kề tiếp theo theo chiều kim đồng hồ ứng với góc quay $\dfrac{360^\circ}{6} = 60^\circ$.
1. $A \to B$ ($1$ cạnh thuận chiều): góc quay **$60^\circ$**.
2. $A \to D$ ($A \to B \to C \to D$: $3$ cạnh thuận chiều): góc quay $3 \cdot 60^\circ =$ **$180^\circ$**.
3. $B \to F$ ($B \to C \to D \to E \to F$: $4$ cạnh thuận chiều): góc quay $4 \cdot 60^\circ =$ **$240^\circ$**. *(Chú ý: nếu quay ngược chiều thì $B \to A \to F$ chỉ là $120^\circ$, nhưng đề yêu cầu **thuận chiều kim đồng hồ** nên đáp án là $240^\circ$!)*

</details>

---

## ⭐ Tự Đánh Giá Ngày 6
- [ ] Tính đúng $R$ và $r$ tam giác vuông bằng cả 2 cách ở Bài 1 (⭐)
- [ ] Nhớ và áp dụng chuẩn $R = \dfrac{a\sqrt{3}}{3}, r = \dfrac{a\sqrt{3}}{6}$ ở Bài 2 (⭐)
- [ ] Không bị nhầm chiều quay ở Bài 3b ý 3 (⭐)
