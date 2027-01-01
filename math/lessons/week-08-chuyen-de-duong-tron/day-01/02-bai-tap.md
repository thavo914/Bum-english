# Bài Tập Dạng 1: Góc Ở Tâm, Góc Nội Tiếp & 4 Điểm Thuộc Đường Tròn

> **Thời gian gợi ý**: 25 phút · **Mục tiêu**: Tự vẽ hình, ghi đủ lý do từng bước, không vướng bẫy cung lớn.

---

### Bài 1 (Tính góc nội tiếp chắn cung nhỏ & cung lớn)
Cho đường tròn $(O)$ có hai điểm $A, B$ sao cho $\widehat{AOB} = 120^\circ$. Lấy điểm $M$ thuộc cung lớn $AB$ và điểm $N$ thuộc cung nhỏ $AB$.
- a) Tính số đo cung nhỏ $AB$ và cung lớn $AB$.
- b) Tính $\widehat{AMB}$ và $\widehat{ANB}$.
- c) Kiểm tra tổng $\widehat{AMB} + \widehat{ANB}$ và rút ra nhận xét.

![Hình minh họa Bài 1](../images/d1-b1.png)

<details>
<summary>Xem lời giải chi tiết Bài 1</summary>

**a) Số đo cung nhỏ và cung lớn $AB$:**
- Vì $\widehat{AOB} = 120^\circ$ là góc ở tâm chắn cung nhỏ $AB$ nên:
  $$\text{sđ}\;\overset{\frown}{AB}_{\text{nhỏ}} = 120^\circ.$$
- Số đo cung lớn $AB$ là:
  $$\text{sđ}\;\overset{\frown}{AB}_{\text{lớn}} = 360^\circ - 120^\circ = 240^\circ.$$

**b) Tính $\widehat{AMB}$ và $\widehat{ANB}$:**
- $M$ thuộc cung lớn $AB \implies \widehat{AMB}$ là góc nội tiếp chắn **cung nhỏ** $AB$:
  $$\widehat{AMB} = \dfrac{1}{2}\,\text{sđ}\;\overset{\frown}{AB}_{\text{nhỏ}} = \dfrac{1}{2} \cdot 120^\circ = 60^\circ.$$
- $N$ thuộc cung nhỏ $AB \implies \widehat{ANB}$ là góc nội tiếp chắn **cung lớn** $AB$:
  $$\widehat{ANB} = \dfrac{1}{2}\,\text{sđ}\;\overset{\frown}{AB}_{\text{lớn}} = \dfrac{1}{2} \cdot 240^\circ = 120^\circ.$$

**c) Nhận xét:**
- $\widehat{AMB} + \widehat{ANB} = 60^\circ + 120^\circ = 180^\circ$ *(hai góc đối của tứ giác nội tiếp $AMBN$ bù nhau)*.

</details>

---

### Bài 2 (Góc nội tiếp chắn nửa đường tròn kết hợp tính cạnh)
Cho đường tròn $(O; 5\text{ cm})$ đường kính $AB$. Lấy điểm $C$ trên đường tròn sao cho $\widehat{CAB} = 30^\circ$.
- a) Chứng minh $\triangle ABC$ vuông tại $C$ và tính $\widehat{CBA}$, số đo cung nhỏ $BC$.
- b) Tính độ dài các cạnh $BC$ và $AC$.

![Hình minh họa Bài 2](../images/d1-b2.png)

<details>
<summary>Xem lời giải chi tiết Bài 2</summary>

**a) Chứng minh $\triangle ABC$ vuông tại $C$ và tính góc, cung:**
- Vì $C \in (O)$ đường kính $AB$ ($C \neq A, B$) nên $\widehat{ACB} = 90^\circ$ (góc nội tiếp chắn nửa đường tròn). Vậy $\triangle ABC$ vuông tại $C$.
- Trong $\triangle ABC$ vuông tại $C$:
  $$\widehat{CBA} = 90^\circ - \widehat{CAB} = 90^\circ - 30^\circ = 60^\circ.$$
- Góc nội tiếp $\widehat{CAB} = 30^\circ$ chắn cung nhỏ $BC$ nên:
  $$\text{sđ}\;\overset{\frown}{BC} = 2\widehat{CAB} = 2 \cdot 30^\circ = 60^\circ.$$

**b) Tính độ dài $BC$ và $AC$:**
- Đường kính $AB = 2R = 2 \cdot 5 = 10\text{ (cm)}$.
- Trong $\triangle ABC$ vuông tại $C$:
  - $BC = AB \cdot \sin 30^\circ = 10 \cdot \dfrac{1}{2} = 5\text{ (cm)}$.
  - $AC = AB \cdot \cos 30^\circ = 10 \cdot \dfrac{\sqrt{3}}{2} = 5\sqrt{3}\text{ (cm)}$.
  *(Hoặc dùng Pythagore: $AC = \sqrt{AB^2 - BC^2} = \sqrt{10^2 - 5^2} = \sqrt{75} = 5\sqrt{3}\text{ cm}$.)*

</details>

---

### Bài 3 (Chứng minh 4 điểm cùng thuộc một đường tròn — Chuẩn câu a đề vào 10)
Cho $\triangle ABC$ nhọn ($AB < AC$) có hai đường cao $BD$ và $CE$ cắt nhau tại $H$ ($D \in AC, E \in AB$).
- a) Chứng minh bốn điểm $B, E, D, C$ cùng thuộc một đường tròn. Xác định tâm và bán kính của đường tròn đó.
- b) Chứng minh bốn điểm $A, E, H, D$ cùng thuộc một đường tròn. Xác định tâm và bán kính của đường tròn đó.

![Hình minh họa Bài 3](../images/d1-b3.png)

<details>
<summary>Xem lời giải chi tiết Bài 3</summary>

**a) Chứng minh $B, E, D, C$ cùng thuộc một đường tròn:**
- Vì $BD \perp AC$ tại $D$ nên $\widehat{BDC} = 90^\circ \implies \triangle BDC$ vuông tại $D$.
- Vì $CE \perp AB$ tại $E$ nên $\widehat{BEC} = 90^\circ \implies \triangle BEC$ vuông tại $E$.
- Gọi $M$ là trung điểm của $BC$. Theo tính chất đường trung tuyến ứng với cạnh huyền của tam giác vuông:
  - Trong $\triangle BDC$ vuông tại $D$: $MD = MB = MC = \dfrac{BC}{2}$.
  - Trong $\triangle BEC$ vuông tại $E$: $ME = MB = MC = \dfrac{BC}{2}$.
- Suy ra $MB = MC = MD = ME = \dfrac{BC}{2}$.
- Vậy bốn điểm $B, E, D, C$ cùng thuộc đường tròn đường kính $BC$, tâm là trung điểm $M$ của $BC$, bán kính $R_1 = \dfrac{BC}{2}$.

**b) Chứng minh $A, E, H, D$ cùng thuộc một đường tròn:**
- Vì $CE \perp AB$ tại $E$ nên $\widehat{AEH} = 90^\circ \implies \triangle AEH$ vuông tại $E$.
- Vì $BD \perp AC$ tại $D$ nên $\widehat{ADH} = 90^\circ \implies \triangle ADH$ vuông tại $D$.
- Hai tam giác vuông $\triangle AEH$ và $\triangle ADH$ chung cạnh huyền $AH$.
- Vậy bốn điểm $A, E, H, D$ cùng thuộc đường tròn đường kính $AH$, tâm là trung điểm $I$ của $AH$, bán kính $R_2 = \dfrac{AH}{2}$.

</details>

---

## ⭐ Tự Đánh Giá Ngày 1
- [ ] Làm đúng cả hai ý cung nhỏ và cung lớn ở Bài 1 (⭐)
- [ ] Vận dụng thành thạo góc chắn nửa đường tròn ở Bài 2 (⭐)
- [ ] Trình bày chặt chẽ chứng minh 4 điểm thuộc đường tròn ở Bài 3 (⭐)
