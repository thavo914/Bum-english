# Dạng 2: Đường Kính – Dây Cung & Vị Trí Tương Đối

## 1. Kiến Thức Trọng Tâm

### A. Đường kính, dây cung & khoảng cách từ tâm đến dây
- Trong một đường tròn $(O; R)$, **đường kính là dây lớn nhất** ($AB \le 2R$).
- **Quan hệ vuông góc**:
  - Đường kính vuông góc với một dây $\implies$ đi qua **trung điểm** của dây ấy.
  - Đường kính đi qua trung điểm của một dây **không đi qua tâm** $\implies$ **vuông góc** với dây ấy.
- **Tính độ dài dây khi biết khoảng cách $OH$ đến tâm**:
  $$HA = \sqrt{R^2 - OH^2} \implies AB = 2HA = 2\sqrt{R^2 - OH^2}.$$
- **So sánh hai dây $AB, CD$** (khoảng cách đến tâm là $OH, OK$):
  $$AB = CD \iff OH = OK;\qquad AB > CD \iff OH < OK \text{ (dây lớn hơn thì gần tâm hơn)}.$$

![3 nét vẽ dựng hình phụ thường dùng nhất trong bài đường tròn](../../../topics/10-hinh-hoc-phang-lop-9/images/duong-tron/01-ba-net-ve-phu.png)

### B. Vị trí tương đối đường thẳng $a$ và đường tròn $(O; R)$
Gọi $d$ là khoảng cách từ tâm $O$ đến đường thẳng $a$:
- $d < R \iff a$ **cắt** $(O)$ tại $2$ điểm phân biệt.
- $d = R \iff a$ **tiếp xúc** với $(O)$ tại $1$ điểm ($a$ là tiếp tuyến).
- $d > R \iff a$ và $(O)$ **không giao nhau**.

### C. 5 vị trí tương đối của hai đường tròn $(O; R)$ và $(O'; r)$ ($R \ge r$, $d = OO'$)

| Hệ thức giữa $d = OO'$ và $R, r$ | Vị trí tương đối | Số điểm chung |
| :--- | :--- | :---: |
| $d > R + r$ | Ở ngoài nhau | $0$ |
| $d = R + r$ | Tiếp xúc ngoài *(tiếp điểm thuộc đoạn $OO'$)* | $1$ |
| $R - r < d < R + r$ | Cắt nhau *($OO'$ là trung trực dây chung)* | $2$ |
| $d = R - r$ ($R > r$) | Tiếp xúc trong *(tiếp điểm thuộc tia $OO'$)* | $1$ |
| $d < R - r$ ($R > r$) | Đựng nhau *(đồng tâm khi $d = 0$)* | $0$ |

![5 vị trí tương đối của hai đường tròn (O; R) và (O'; r)](../../../topics/10-hinh-hoc-phang-lop-9/images/duong-tron/06-vi-tri-tuong-doi-hai-duong-tron.png)

---

## 2. Cảnh Báo Bẫy Đề Thi

> [!WARNING]
> 1. **Bẫy quên nhân đôi nửa dây**: Tính ra $HA = \sqrt{R^2 - OH^2}$ mới là **nửa dây**, phải tính $AB = 2HA$.
> 2. **Bẫy 2 trường hợp khi 2 dây song song**: Đề cho $AB \parallel CD$ mà không nói nằm cùng phía hay khác phía đối với tâm $O$ $\implies$ bắt buộc tính **cả 2 trường hợp** ($HK = OH + OK$ và $HK = |OH - OK|$).
> 3. **Bẫy vị trí 2 đường tròn**: Luôn tính cả **tổng $R + r$** và **hiệu $R - r$** trước khi kết luận; quên so hiệu dễ trả lời sai bài tiếp xúc trong!

![Bẫy đề thi: Hai dây song song phải xét 2 trường hợp](../../../topics/10-hinh-hoc-phang-lop-9/images/duong-tron/03-hai-day-song-song-2-truong-hop.png)
