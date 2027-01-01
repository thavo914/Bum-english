# Bài Tập Dạng 3: Tiếp Tuyến & Hai Tiếp Tuyến Cắt Nhau

> **Thời gian gợi ý**: 30 phút · **Mục tiêu**: Biết tính độ dài/góc tiếp tuyến, chứng minh tiếp tuyến đủ 2 điều kiện và làm tốt ý chứng minh $OH \cdot OM = R^2$.

---

### Bài 1 (Tính độ dài tiếp tuyến & tính góc hai tiếp tuyến cắt nhau)
- a) Cho đường tròn $(O; 8\text{ cm})$. Từ điểm $M$ cách tâm $O$ một khoảng $OM = 17\text{ cm}$, kẻ tiếp tuyến $MA$ tới $(O)$ ($A$ là tiếp điểm). Tính độ dài đoạn $MA$.
- b) Từ điểm $P$ nằm ngoài $(O)$, kẻ hai tiếp tuyến $PA, PB$ tới $(O)$ ($A, B$ là tiếp điểm) biết $\widehat{APB} = 70^\circ$. Tính số đo $\widehat{AOB}$ và $\widehat{PAB}$.

![Hình minh họa Bài 1](../images/d3-b1.png)

<details>
<summary>Xem lời giải chi tiết Bài 1</summary>

**a) Tính độ dài tiếp tuyến $MA$:**
- Vì $MA$ là tiếp tuyến của $(O)$ tại $A$ nên $MA \perp OA \implies \triangle OAM$ vuông tại $A$ (cạnh huyền $OM$).
- Áp dụng định lý Pythagore cho $\triangle OAM$:
  $$MA = \sqrt{OM^2 - OA^2} = \sqrt{17^2 - 8^2} = \sqrt{289 - 64} = \sqrt{225} = 15\text{ (cm)}.$$

**b) Tính $\widehat{AOB}$ và $\widehat{PAB}$:**
- Vì $PA, PB$ là hai tiếp tuyến của $(O)$ nên $\widehat{PAO} = \widehat{PBO} = 90^\circ$.
- Trong tứ giác $PAOB$:
  $$\widehat{AOB} = 360^\circ - \widehat{PAO} - \widehat{PBO} - \widehat{APB} = 360^\circ - 90^\circ - 90^\circ - 70^\circ = 110^\circ.$$
- Theo tính chất hai tiếp tuyến cắt nhau, $PA = PB \implies \triangle PAB$ cân tại $P$:
  $$\widehat{PAB} = \dfrac{180^\circ - \widehat{APB}}{2} = \dfrac{180^\circ - 70^\circ}{2} = 55^\circ.$$

</details>

---

### Bài 2 (Chứng minh một đường thẳng là tiếp tuyến của đường tròn)
Cho đường tròn $(O; R)$ và điểm $M$ nằm ngoài $(O)$. Kẻ tiếp tuyến $MA$ với $(O)$ ($A$ là tiếp điểm). Kẻ dây $AB \perp OM$ tại $H$.
- a) Chứng minh $H$ là trung điểm của $AB$ và $\triangle OAM = \triangle OBM$.
- b) Chứng minh $MB$ là tiếp tuyến của đường tròn $(O)$.

![Hình minh họa Bài 2](../images/d3-b2.png)

<details>
<summary>Xem lời giải chi tiết Bài 2</summary>

**a) Chứng minh $H$ là trung điểm $AB$ và $\triangle OAM = \triangle OBM$:**
- Vì $OM \perp AB$ tại $H$ nên $H$ là trung điểm của dây $AB$ (quan hệ đường kính vuông góc với dây cung).
- Suy ra $OM$ là đường trung trực của đoạn $AB \implies MA = MB$.
- Xét $\triangle OAM$ và $\triangle OBM$ có:
  - $OM$ chung,
  - $OA = OB = R$,
  - $MA = MB$ (chứng minh trên).
  $\implies \triangle OAM = \triangle OBM$ (c.c.c).

**b) Chứng minh $MB$ là tiếp tuyến của $(O)$:**
- Từ $\triangle OAM = \triangle OBM \implies \widehat{OBM} = \widehat{OAM}$.
- Vì $MA$ là tiếp tuyến của $(O)$ tại $A$ nên $MA \perp OA \implies \widehat{OAM} = 90^\circ$.
- Suy ra $\widehat{OBM} = 90^\circ \implies MB \perp OB$ tại $B$.
- Lại có $B \in (O)$ (vì $AB$ là dây của $(O)$).
- Đủ $2$ điều kiện ($B \in (O)$ và $MB \perp OB$ tại $B$) $\implies MB$ là tiếp tuyến của đường tròn $(O)$.

</details>

---

### Bài 3 (Hai tiếp tuyến cắt nhau kết hợp hệ thức lượng — Chuẩn đề vào 10)
Từ điểm $M$ nằm ngoài đường tròn $(O; 6\text{ cm})$ sao cho $OM = 12\text{ cm}$, kẻ hai tiếp tuyến $MA, MB$ với $(O)$ ($A, B$ là hai tiếp điểm). Gọi $H$ là giao điểm của $OM$ và $AB$.
- a) Chứng minh $4$ điểm $M, A, O, B$ cùng thuộc một đường tròn và $OM \perp AB$ tại $H$.
- b) Tính độ dài $MA, OH, AB$ và số đo $\widehat{AMB}$.
- c) Kẻ đường kính $AC$ của $(O)$. Chứng minh $BC \parallel OM$.

![Hình minh họa Bài 3](../images/d3-b3.png)

<details>
<summary>Xem lời giải chi tiết Bài 3</summary>

**a) Chứng minh $M, A, O, B$ cùng thuộc đường tròn & $OM \perp AB$:**
- Vì $MA, MB$ là hai tiếp tuyến của $(O)$ nên $\widehat{MAO} = \widehat{MBO} = 90^\circ$.
- Hai tam giác vuông $\triangle MAO$ và $\triangle MBO$ chung cạnh huyền $MO \implies 4$ điểm $M, A, O, B$ cùng thuộc đường tròn đường kính $MO$.
- Ta có $MA = MB$ (tính chất hai tiếp tuyến cắt nhau) và $OA = OB = 6\text{ cm} \implies OM$ là đường trung trực của $AB \implies OM \perp AB$ tại trung điểm $H$ của $AB$.

**b) Tính $MA, OH, AB$ và $\widehat{AMB}$:**
- Trong $\triangle MAO$ vuông tại $A$:
  $$MA = \sqrt{OM^2 - OA^2} = \sqrt{12^2 - 6^2} = \sqrt{108} = 6\sqrt{3}\text{ (cm)}.$$
- Áp dụng hệ thức lượng trong $\triangle MAO$ vuông tại $A$, đường cao $AH$:
  - $OA^2 = OH \cdot OM \implies OH = \dfrac{OA^2}{OM} = \dfrac{6^2}{12} = 3\text{ (cm)}$.
  - $AH \cdot OM = OA \cdot MA \implies AH = \dfrac{6 \cdot 6\sqrt{3}}{12} = 3\sqrt{3}\text{ (cm)} \implies AB = 2AH = 6\sqrt{3}\text{ (cm)}$.
- Trong $\triangle MAO$ vuông tại $A$:
  $$\sin \widehat{AMO} = \dfrac{OA}{OM} = \dfrac{6}{12} = \dfrac{1}{2} \implies \widehat{AMO} = 30^\circ.$$
- Vì $MO$ là tia phân giác của $\widehat{AMB}$ nên $\widehat{AMB} = 2 \cdot 30^\circ = 60^\circ$.

**c) Chứng minh $BC \parallel OM$:**
- Vì $AC$ là đường kính của $(O)$ và $B \in (O)$ ($B \neq A, C$) nên $\widehat{ABC} = 90^\circ$ (góc nội tiếp chắn nửa đường tròn) $\implies BC \perp AB$.
- Lại có $OM \perp AB$ (câu a) $\implies BC \parallel OM$ (cùng vuông góc với $AB$).

</details>

---

## ⭐ Tự Đánh Giá Ngày 3
- [ ] Tính đúng độ dài tiếp tuyến và góc ở Bài 1 (⭐)
- [ ] Chứng minh tiếp tuyến ghi đủ 2 điều kiện ở Bài 2 (⭐)
- [ ] Giải trọn vẹn 3 ý chuẩn đề thi vào 10 ở Bài 3 (⭐)
