# Dạng 5: Hình Viên Phân & Diện Tích Hình Ghép / Phần Tô Đậm

## 1. Kiến Thức Trọng Tâm

### A. Hình viên phân là gì?
**Hình viên phân** là phần hình phẳng giới hạn bởi một **cung tròn** và **dây căng cung** đó.
- Công thức tính diện tích hình viên phân (ứng với cung nhỏ $AB$):
  $$S_{\text{viên phân}} = S_{\text{quạt } OAB} - S_{\triangle OAB}.$$

### B. Diện tích $\triangle OAB$ hay gặp nhất theo góc ở tâm $\widehat{AOB}$
Vì $OA = OB = R$, $\triangle OAB$ luôn cân tại $O$:
- **$\widehat{AOB} = 90^\circ$**: $\triangle OAB$ vuông cân tại $O \implies S_{\triangle OAB} = \dfrac{1}{2}R^2$.
- **$\widehat{AOB} = 60^\circ$**: $\triangle OAB$ là tam giác đều cạnh $R \implies S_{\triangle OAB} = \dfrac{R^2\sqrt{3}}{4}$.
- **$\widehat{AOB} = 120^\circ$**: Hạ đường cao $OH \perp AB$ ($OH = \dfrac{R}{2}$, $AB = R\sqrt{3}$) $\implies S_{\triangle OAB} = \dfrac{R^2\sqrt{3}}{4}$.

![4 hình tròn hay gặp nhất: Cung, Hình quạt, Vành khuyên và Viên phân](../../../topics/10-hinh-hoc-phang-lop-9/images/duong-tron/05-cung-quat-vanh-khuyen-vien-phan.png)

### C. Phương pháp giải mọi bài hình ghép / phần tô đậm (3 bước)
1. **Bước 1 — Viết phương trình hình học bằng chữ trước**: Ví dụ `S_tô đậm = S_hình vuông - S_hình tròn` hoặc `S_tô đậm = S_nửa đường tròn lớn - 2 · S_nửa đường tròn nhỏ`.
2. **Bước 2 — Tính từng phần giữ nguyên $\pi$ và căn thức**: Không làm tròn giữa chừng.
3. **Bước 3 — Cộng / trừ rồi mới bấm máy làm tròn** theo đúng yêu cầu đề bài.

---

## 2. Cảnh Báo Bẫy Đề Thi

> [!WARNING]
> - **Bẫy làm tròn quá sớm**: Nếu thay $\pi \approx 3,14$ và $\sqrt{3} \approx 1,73$ ngay từ bước 1 rồi trừ nhau, kết quả dễ lệch $0,1 - 0,2$ đơn vị so với đáp án chuẩn. Luôn rút gọn biểu thức theo $\pi$ trước!
> - **Bẫy nhầm diện tích tam giác $120^\circ$**: Tam giác cân $OA = OB = R$ có góc ở đỉnh $60^\circ$ và $120^\circ$ đều có diện tích bằng nhau là $\dfrac{R^2\sqrt{3}}{4}$ *(vì $\sin 60^\circ = \sin 120^\circ = \dfrac{\sqrt{3}}{2}$)*.
