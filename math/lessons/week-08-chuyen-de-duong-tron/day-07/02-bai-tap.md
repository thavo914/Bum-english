# Bài Tập Dạng 7: Quỹ Tích Điểm & Bài Hình Tổng Hợp Ôn Thi Vào 10

> **Thời gian gợi ý**: 35 phút · **Mục tiêu**: Vận dụng tổng hợp tất cả các kỹ thuật Đường tròn đã học trong Tuần 8.

---

### Bài 1 (Quỹ tích trung điểm dây cung — Kết hợp Cách 1 và Cách 2)
Cho đường tròn $(O; R)$ và một điểm $A$ cố định nằm trên $(O)$. Điểm $B$ di động trên $(O)$ ($B \neq A$). Gọi $M$ là trung điểm của dây $AB$.
- a) Chứng minh $OM \perp AB$ (khi $AB$ không là đường kính) và suy ra $\widehat{OMA} = 90^\circ$.
- b) Khi $B$ di động trên $(O)$ ($B \neq A$), điểm $M$ di động trên đường nào?

![Hình minh họa Bài 1](../images/d7-b1.png)

<details>
<summary>Xem lời giải chi tiết Bài 1</summary>

**a) Chứng minh $\widehat{OMA} = 90^\circ$:**
- Khi $AB$ không đi qua tâm $O$, vì $M$ là trung điểm của dây $AB$ nên theo quan hệ đường kính và dây cung: $OM \perp AB \implies \widehat{OMA} = 90^\circ$.
- Khi $AB$ là đường kính thì $M \equiv O$ (vẫn thuộc đường tròn đường kính $OA$).

**b) Tìm quỹ tích điểm $M$:**
- **Cách 1 (góc vuông nhìn đoạn cố định)**: Vì $O, A$ cố định và $\widehat{OMA} = 90^\circ$ (hoặc $M \equiv O$), nên điểm $M$ luôn thuộc **đường tròn đường kính $OA$** (trừ điểm $A$ vì $B \neq A$).
- **Cách 2 (khoảng cách không đổi)**: Gọi $K$ là trung điểm của bán kính $OA$ ($K$ cố định). Trong $\triangle OAB$, $KM$ là đường trung bình $\implies KM = \dfrac{1}{2}OB = \dfrac{R}{2}$ (không đổi). Vậy $M$ di động trên đường tròn $\left(K; \dfrac{R}{2}\right)$ (chính là đường tròn đường kính $OA$, trừ điểm $A$).

</details>

---

### Bài 2 (Quỹ tích điểm bằng tam giác đồng dạng & điểm đối xứng)
Cho đường tròn $(O; R)$ đường kính $AB$, điểm $C$ di động trên $(O)$ ($C \neq A, B$).
- a) Trên đoạn $AC$ lấy điểm $M$ sao cho $AM = \dfrac{1}{3}AC$. Chứng minh khi $C$ di động trên $(O)$ thì $M$ di động trên một đường tròn cố định.
- b) Kéo dài $BC$ một đoạn $CD = CB$. Chứng minh khi $C$ di động trên $(O)$ thì $D$ di động trên một đường tròn cố định.

![Hình minh họa Bài 2](../images/d7-b2.png)

<details>
<summary>Xem lời giải chi tiết Bài 2</summary>

**a) Tìm quỹ tích điểm $M$:**
- Trên đường kính $AB$, lấy điểm $K$ cố định sao cho $AK = \dfrac{1}{3}AB$ *(tức $AK = \dfrac{2R}{3}$ cố định)*.
- Xét $\triangle AMK$ và $\triangle ACB$ có:
  - $\widehat{A}$ chung,
  - $\dfrac{AM}{AC} = \dfrac{AK}{AB} = \dfrac{1}{3}$.
  $\implies \triangle AMK \sim \triangle ACB$ (c.g.c).
- Suy ra $\widehat{AMK} = \widehat{ACB}$.
- Vì $C \in (O)$ đường kính $AB$ ($C \neq A, B$) nên $\widehat{ACB} = 90^\circ \implies \widehat{AMK} = 90^\circ$.
- Vì $A, K$ cố định và $\widehat{AMK} = 90^\circ$, điểm $M$ di động trên **đường tròn đường kính $AK$** (bán kính $\dfrac{R}{3}$, trừ hai điểm $A$ và $K$).

**b) Tìm quỹ tích điểm $D$:**
- Vì $C \in (O)$ đường kính $AB$ nên $\widehat{ACB} = 90^\circ \implies AC \perp BD$ tại $C$.
- Xét $\triangle ABD$ có $AC \perp BD$ và $CB = CD$ (gt) $\implies AC$ vừa là đường cao vừa là đường trung tuyến của $\triangle ABD$.
- Suy ra $\triangle ABD$ cân tại $A \implies AD = AB = 2R$ (không đổi).
- Vì $A$ cố định và $AD = 2R$ không đổi, điểm $D$ di động trên **đường tròn $(A; 2R)$** (trừ điểm $B$ và điểm đối xứng của $B$ qua $A$).

</details>

---

### Bài 3 (Bài hình tổng hợp ôn thi vào 10 — Tiếp tuyến, 4 điểm thuộc đường tròn & Đẳng thức tích)
Cho hai đường tròn $(O; 9\text{ cm})$ và $(O'; 4\text{ cm})$ tiếp xúc ngoài tại $A$. Kẻ tiếp tuyến chung ngoài $BC$ với $B \in (O)$ và $C \in (O')$. Tiếp tuyến chung trong tại $A$ cắt $BC$ tại $M$.
- a) Chứng minh $M$ là trung điểm của $BC$ và $\widehat{BAC} = 90^\circ$.
- b) Chứng minh $\triangle OMO'$ vuông tại $M$ và tính độ dài $AM, BC$.
- c) Chứng minh bốn điểm $O, B, M, A$ cùng thuộc một đường tròn và $OM \perp AB$.

![Hình minh họa Bài 3](../images/d7-b3.png)

<details>
<summary>Xem lời giải chi tiết Bài 3</summary>

**a) Chứng minh $M$ là trung điểm $BC$ và $\widehat{BAC} = 90^\circ$:**
- Theo tính chất hai tiếp tuyến cắt nhau tại $M$:
  - Đối với $(O)$: $MB = MA$.
  - Đối với $(O')$: $MC = MA$.
- Suy ra $MB = MC = MA = \dfrac{BC}{2} \implies M$ là trung điểm của $BC$.
- Xét $\triangle ABC$ có đường trung tuyến $AM = \dfrac{BC}{2} \implies \triangle ABC$ vuông tại $A$, tức $\widehat{BAC} = 90^\circ$.

**b) Chứng minh $\triangle OMO'$ vuông tại $M$ và tính $AM, BC$:**
- Theo tính chất hai tiếp tuyến cắt nhau:
  - $MO$ là tia phân giác của $\widehat{BMA}$;
  - $MO'$ là tia phân giác của $\widehat{CMA}$.
- Mà $\widehat{BMA}$ và $\widehat{CMA}$ là hai góc kề bù ($\widehat{BMA} + \widehat{CMA} = 180^\circ$).
- Tia phân giác của hai góc kề bù thì vuông góc với nhau $\implies MO \perp MO' \implies \triangle OMO'$ vuông tại $M$.
- Vì hai đường tròn tiếp xúc ngoài tại $A$ nên $A$ nằm trên đoạn $OO'$ và $MA \perp OO'$ (tính chất tiếp tuyến chung trong tại $A$).
- Áp dụng hệ thức lượng trong $\triangle OMO'$ vuông tại $M$, đường cao $MA$:
  $$MA^2 = OA \cdot O'A = 9 \cdot 4 = 36 \implies MA = 6\text{ (cm)}.$$
- Vì $BC = 2MA$ nên $BC = 2 \cdot 6 = 12\text{ (cm)}$.

**c) Chứng minh $O, B, M, A$ cùng thuộc đường tròn & $OM \perp AB$:**
- Vì $MB, MA$ là hai tiếp tuyến của $(O)$ nên $\widehat{OBM} = \widehat{OAM} = 90^\circ$.
- Hai tam giác vuông $\triangle OBM$ và $\triangle OAM$ chung cạnh huyền $OM \implies$ bốn điểm $O, B, M, A$ cùng thuộc đường tròn đường kính $OM$.
- Vì $OA = OB = 9\text{ cm}$ và $MA = MB \implies OM$ là đường trung trực của $AB \implies OM \perp AB$.

</details>

---

## ⭐ Tự Đánh Giá Ngày 7 (Hoàn Thành Tuần 8)
- [ ] Làm chủ 2 cách chứng minh quỹ tích ở Bài 1 và Bài 2 (⭐)
- [ ] Giải trọn vẹn 3 ý bài tiếp tuyến chung 2 đường tròn ở Bài 3 (⭐)
- [ ] Hoàn tất trọn bộ **7 dạng (21 bài)** Chuyên đề Đường tròn Tuần 8 (⭐)
