# Bài Tập Dạng 5: Hình Viên Phân & Diện Tích Hình Ghép / Phần Tô Đậm

> **Thời gian gợi ý**: 25 phút · **Mục tiêu**: Luôn viết phép cộng/trừ hình bằng chữ trước khi thay số và giữ nguyên $\pi$ đến bước cuối.

---

### Bài 1 (Hình viên phân góc $90^\circ$ và góc $60^\circ$)
Cho đường tròn $(O; 6\text{ cm})$. Tính diện tích hình viên phân giới hạn bởi dây $AB$ và cung nhỏ $AB$ trong 2 trường hợp (làm tròn kết quả đến chữ số thập phân thứ nhất, lấy $\pi \approx 3,14$ và $\sqrt{3} \approx 1,732$):
- a) $\widehat{AOB} = 90^\circ$.
- b) $\widehat{AOB} = 60^\circ$.

![Hình minh họa Bài 1](../images/d5-b1.png)

<details>
<summary>Xem lời giải chi tiết Bài 1</summary>

**a) Trường hợp $\widehat{AOB} = 90^\circ$:**
- Viết phép trừ trước: $S_{\text{vp}} = S_{\text{quạt } OAB} - S_{\triangle OAB}$.
- Diện tích hình quạt tròn ($R = 6\text{ cm}, n = 90^\circ$):
  $$S_{\text{quạt}} = \dfrac{90}{360}\pi \cdot 6^2 = 9\pi\text{ (cm}^2\text{)}.$$
- $\triangle OAB$ vuông cân tại $O$:
  $$S_{\triangle OAB} = \dfrac{1}{2} \cdot 6 \cdot 6 = 18\text{ (cm}^2\text{)}.$$
- Diện tích hình viên phân:
  $$S_{\text{vp}} = 9\pi - 18 \approx 9 \cdot 3,14 - 18 = 28,26 - 18 = 10,26 \approx 10,3\text{ (cm}^2\text{)}.$$

**b) Trường hợp $\widehat{AOB} = 60^\circ$:**
- Diện tích hình quạt tròn ($R = 6\text{ cm}, n = 60^\circ$):
  $$S_{\text{quạt}} = \dfrac{60}{360}\pi \cdot 6^2 = 6\pi\text{ (cm}^2\text{)}.$$
- Vì $OA = OB = 6\text{ cm}$ và $\widehat{AOB} = 60^\circ$ nên $\triangle OAB$ đều cạnh $6\text{ cm}$:
  $$S_{\triangle OAB} = \dfrac{6^2\sqrt{3}}{4} = 9\sqrt{3}\text{ (cm}^2\text{)}.$$
- Diện tích hình viên phân:
  $$S_{\text{vp}} = 6\pi - 9\sqrt{3} \approx 6 \cdot 3,14 - 9 \cdot 1,732 = 18,84 - 15,588 = 3,252 \approx 3,3\text{ (cm}^2\text{)}.$$

</details>

---

### Bài 2 (Hình ghép: Tấm bìa hình vuông cắt bỏ hình tròn & 4 góc quạt)
- a) Từ một tấm bìa hình vuông cạnh $12\text{ cm}$, người ta cắt bỏ một hình tròn lớn nhất chạm cả bốn cạnh của hình vuông. Tính diện tích phần bìa còn lại (làm tròn đến chữ số thập phân thứ nhất, lấy $\pi \approx 3,14$).
- b) Cũng từ hình vuông $ABCD$ cạnh $10\text{ cm}$, vẽ hai cung tròn tâm $A$ và tâm $C$ cùng bán kính $10\text{ cm}$ đi qua $B$ và $D$ (tạo thành hình "chiếc lá" ở giữa). Tính diện tích hình "chiếc lá" đó (làm tròn đến chữ số thập phân thứ nhất, lấy $\pi \approx 3,14$).

![Hình minh họa Bài 2](../images/d5-b2.png)

<details>
<summary>Xem lời giải chi tiết Bài 2</summary>

**a) Diện tích phần bìa còn lại:**
- Hình tròn lớn nhất nội tiếp hình vuông cạnh $12\text{ cm}$ có đường kính $12\text{ cm} \implies R = 6\text{ cm}$.
- Viết phép trừ trước:
  $$S_{\text{còn lại}} = S_{\text{vuông}} - S_{\text{tròn}} = 12^2 - \pi \cdot 6^2 = 144 - 36\pi$$
  $$\approx 144 - 36 \cdot 3,14 = 144 - 113,04 = 30,96 \approx 31,0\text{ (cm}^2\text{)}.$$

**b) Diện tích hình "chiếc lá" (gồm 2 hình viên phân $90^\circ$ ghép lại):**
- Nối đường chéo $BD$, hình chiếc lá được chia đôi thành **2 hình viên phân bằng nhau**, mỗi hình có bán kính $R = 10\text{ cm}$ và góc ở tâm $90^\circ$.
- Diện tích $1$ hình viên phân:
  $$S_1 = S_{\text{quạt } 90^\circ} - S_{\triangle ABD} = \dfrac{90}{360}\pi \cdot 10^2 - \dfrac{1}{2} \cdot 10 \cdot 10 = 25\pi - 50\text{ (cm}^2\text{)}.$$
- Diện tích cả hình chiếc lá:
  $$S_{\text{lá}} = 2S_1 = 50\pi - 100 \approx 50 \cdot 3,14 - 100 = 157 - 100 = 57,0\text{ (cm}^2\text{)}.$$

</details>

---

### Bài 3 (Hình ghép 3 nửa đường tròn — Bài hay ra thi giữa kỳ & vào 10)
Cho đoạn thẳng $AB = 12\text{ cm}$ có trung điểm $M$. Trên cùng một nửa mặt phẳng bờ $AB$, vẽ nửa đường tròn lớn đường kính $AB$ và hai nửa đường tròn nhỏ đường kính $AM, MB$.
- a) Tính chu vi (độ dài đường viền bao quanh) của phần hình phẳng nằm giữa nửa đường tròn lớn và hai nửa đường tròn nhỏ.
- b) Tính diện tích phần hình phẳng nằm giữa nửa đường tròn lớn và hai nửa đường tròn nhỏ (lấy $\pi \approx 3,14$).

![Hình minh họa Bài 3](../images/d5-b3.png)

<details>
<summary>Xem lời giải chi tiết Bài 3</summary>

- Bán kính nửa đường tròn lớn đường kính $AB = 12\text{ cm}$ là $R = 6\text{ cm}$.
- Vì $M$ là trung điểm $AB$ nên $AM = MB = 6\text{ cm} \implies$ bán kính mỗi nửa đường tròn nhỏ là $r = 3\text{ cm}$.

**a) Chu vi phần hình phẳng ở giữa:**
- Đường viền gồm $1$ nửa đường tròn lớn + $2$ nửa đường tròn nhỏ:
  $$P = \pi R + 2(\pi r) = 6\pi + 2(3\pi) = 12\pi \approx 12 \cdot 3,14 = 37,68\text{ (cm)}.$$

**b) Diện tích phần hình phẳng ở giữa:**
- Viết phép trừ trước: $S = S_{\text{nửa đ.tròn lớn}} - 2 \cdot S_{\text{nửa đ.tròn nhỏ}}$.
- Tính theo $\pi$:
  $$S = \dfrac{1}{2}\pi R^2 - 2 \cdot \left(\dfrac{1}{2}\pi r^2\right) = \dfrac{1}{2}\pi \cdot 6^2 - \pi \cdot 3^2 = 18\pi - 9\pi = 9\pi$$
  $$\approx 9 \cdot 3,14 = 28,26\text{ (cm}^2\text{)}.$$

</details>

---

## ⭐ Tự Đánh Giá Ngày 5
- [ ] Tính đúng diện tích viên phân $90^\circ$ và $60^\circ$ ở Bài 1 (⭐)
- [ ] Tách được hình "chiếc lá" thành 2 viên phân ở Bài 2b (⭐)
- [ ] Giữ nguyên $\pi$ đến bước cuối và tính đúng Bài 3 (⭐)
