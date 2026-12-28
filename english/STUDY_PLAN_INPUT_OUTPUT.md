# 🗓️ Kế Hoạch Học Tiếng Anh 5 Ngày / Tuần – Chuẩn 2 Session (20p Input + 20p Output)
> **Đối tượng hiện tại**: Người học từ 18 tuổi – CEFR A2 $\rightarrow$ A2+/B1; giữ nguồn bài luyện thi lớp 10 từ kế hoạch gốc.
>
> **Nguồn học liệu gốc**: **100% bóc tách từ 9 đề thi vào lớp 10 chính thức** trong [`question-registry.json`](exams/question-registry.json) *(391 câu hỏi từ Hà Nội 2025–2026, TP.HCM 2025–2026, Cần Thơ 2024–2026, Thừa Thiên Huế 2023–2026)*
> **Nhịp học cố định**: **5 ngày / tuần** (Thứ 2 $\rightarrow$ Thứ 6), mỗi ngày đúng **40 phút** chia làm **2 phiên độc lập**: **20 phút INPUT** + **20 phút OUTPUT**.

---

## 1. Kiến Trúc 2 Session Mỗi Ngày (40 Phút Chuẩn Study Hub v2)

```mermaid
flowchart LR
    subgraph S1["📥 SESSION 1 · INPUT (20 phút)"]
        I1["🎧 10 phút · Nghe chép chính tả A2<br/>1 bài mới ngắn (6-7p) + 1 bài cũ không chữ (3-4p)<br/>→ Nhặt 1-2 cụm khó nghe"]
        I2["🧠 10 phút · Ôn FSRS & Nạp thẻ từ Đề thi thật<br/>Quét thẻ đến hạn (5-6p) + Nạp 6 thẻ mới 9 cột v2 (4-5p)<br/>(4 vocab + 1 grammar + 1 structure)"]
    end

    subgraph S2["📤 SESSION 2 · OUTPUT (20 phút)"]
        O1["📝 14 phút · Thực chiến câu hỏi Đề thi thật<br/>Part 1: 5 câu MCQ (5p) + Part 2: 3 câu Tự luận (5p)<br/>+ Part 3: 1 đoạn Đọc/Cloze/Sign (4p)"]
        O2["🎙️ 6 phút · Sản sinh Nói & Viết ngắn<br/>Đặt 2 câu theo Pattern đề thi + Đọc to với Leo<br/>+ Tự chấm 3 sao & ghi lỗi sai"]
    end

    I1 -->|"1-2 thẻ cá nhân A2"| I2
    I2 -->|"Áp dụng ngay vào đề thi"| O1
    O1 -->|"Chuyển câu sai thành thẻ grammar"| I2
    O1 --> O2
```

### 📥 Session 1: INPUT (20 Phút – Nạp Âm Thanh & Nguyên Liệu Đề Thi)

| Khung giờ | Hoạt động | Cách thực hiện chi tiết | Giới hạn chống quá tải |
| :---: | :--- | :--- | :--- |
| **Phút 1 – 10** | **Nghe chép chính tả A2** | - **6–7 phút**: Chép mới **1 bài ngắn A2** (5–8 câu) trên DailyDictation / Audio Hub (không bấm nghe lại quá 3 lần/câu).<br/>- **3–4 phút**: Mở lại **1 bài của 2 ngày trước**, nghe **không nhìn chữ** và đọc đuổi theo cụm `/`. | Chỉ nhặt **tối đa 1–2 cụm khó nghe** vào Kho thẻ (`Level: A2`). |
| **Phút 11 – 20** | **Ôn FSRS & Nạp 6 thẻ từ Đề thi thật** | - **5–6 phút**: Mở **Smart Review (FSRS 90%)**, xử lý hết **thẻ đến hạn** thuộc cả 3 nhóm `vocab`, `grammar`, `structure`.<br/>- **4–5 phút**: Đọc nhanh `01-knowledge.md` để nạp **6 thẻ mới bóc trực tiếp từ đề thi thật** của ngày hôm đó (4 `vocab` + 1 `grammar` + 1 `structure`). | Tổng thẻ mới toàn ngày **$\le 8$ thẻ** (6 thẻ bài ngày + tối đa 2 thẻ chép chính tả) $\implies$ không bao giờ tồn đọng hàng chờ FSRS. |

### 📤 Session 2: OUTPUT (20 Phút – Thực Chiến Đề Thi Thật & Sản Sinh Câu)

| Khung giờ | Hoạt động | Cấu trúc file `02-exercises.md` (khớp parser `sections.js`) | Hình thức chấm |
| :---: | :--- | :--- | :--- |
| **Phút 21 – 25** | **Part 1 · 5 câu MCQ Đề thi thật** | Trích nguyên văn từ 9 đề (Hà Nội / TP.HCM / Cần Thơ / Huế): 3 câu ngữ pháp–từ vựng trọng tâm ngày + 1 câu giao tiếp/phát âm + 1 câu **Rematch** lỗi cũ từ [`MISTAKE_LOG.md`](assessments/MISTAKE_LOG.md). | Bấm **Nộp bài** tự động (`quiz: { p1: 5 }`) |
| **Phút 26 – 30** | **Part 2 · 3 câu Tự luận Đề thi thật** | Sản sinh không có trắc nghiệm: **1 câu Word Formation** (kiểu TP.HCM/Cần Thơ) + **2 câu Viết lại câu / Lắp câu** (`Sentence Transformation` kiểu Cần Thơ/TP.HCM/Hà Nội). | Tự làm $\to$ mở `<details>` tự đối chiếu |
| **Phút 31 – 34** | **Part 3 · 1 Mini-Task Đề thi thật** | Luân phiên mỗi ngày 1 dạng thực tế: **Biển báo/Tin nhắn (`Sign & Notice`)**, **Cloze Test 3–4 chỗ trống**, **Sắp xếp đoạn văn a–b–c**, hoặc **Đọc hiểu ngắn 3 câu Linearthinking**. | Bấm **Nộp bài** tự động (`quiz: { p3: 2-3 }`) |
| **Phút 35 – 40** | **Part 4 · Sản sinh Nói/Viết & Check-out** | Tự viết **2 câu cá nhân hóa** (chủ đề game/bóng đá/trường học) dùng đúng `Pattern` của ngày + đọc to 3 lượt với Leo theo nhịp `/` + tự tick **3-Star Scorecard**. | Tự chấm 3 sao & ghi lại câu sai nếu có |

---

## 2. Nguyên Tắc "Exam-First": Rút Ngược Thẻ Học Từ Đề Thi Thật

Thay vì dạy lý thuyết chung chung rồi mới tìm bài tập, **mọi bài ngày đều đi ngược từ đề thi thật**:
1. Chọn trước **8–10 câu hỏi thật** trong [`question-registry.json`](exams/question-registry.json) cho ngày đó.
2. Rút ra đúng **4 từ/cụm (`vocab`)**, **1 bẫy ngữ pháp (`grammar`)**, và **1 khung câu thay slot (`structure`)** xuất hiện trong chính các câu đề thi vừa chọn.
3. Đưa 6 thẻ đó vào bảng chuẩn **9 cột của Study Hub v2** trong `01-knowledge.md` để hệ thống tự nạp vào FSRS (khớp 100% [`VOCABULARY_PORT.md`](../study-web/VOCABULARY_PORT.md)):

```text
Word | Type | IPA | Meaning | Example | Plain English | Level | Card kind | Pattern
```

> [!IMPORTANT]
> **Quy tắc phân loại thẻ chuẩn Study Hub v2**:
> - `vocab`: từ đơn, cụm danh từ, cụm động từ (*ví dụ: `cut down on`, `tourist attraction`, `avoid + V-ing`*).
> - `grammar`: quy tắc đối chiếu hoặc bẫy sai cụ thể (*ví dụ: `Although + S + V vs Despite + N/V-ing`*).
> - `structure`: khung câu có thể thay slot (*ví dụ: `Although + [mệnh đề 1], [mệnh đề 2]`*).
> - Bắt buộc khai báo tường minh `Level` (`A2` hoặc `B1`) cho từng thẻ, không để trống.

---

## 3. Lịch Học 5 Ngày / Tuần (Khung Mẫu Áp Dụng Từ Tuần 7 Trở Đi)

Tổng thẻ mới mỗi tuần: **24 thẻ chuẩn v2** (Thứ 2 – Thứ 5 × 6 thẻ/ngày; **Thứ 6 = 0 thẻ mới** để xả tải FSRS và làm Mini-Test từ đề thi thật ngay trong 20 phút Output).

| Ngày | Vai trò trong tuần | Session 1 · INPUT (20p) | Session 2 · OUTPUT (20p – 100% Đề Thi Thật) |
| :---: | :--- | :--- | :--- |
| **Day 1**<br/>*(Thứ 2)* | **Ngữ pháp cốt lõi #1 + Giao tiếp** | 10p Chép A2 + 10p FSRS & nạp 6 thẻ bóc từ đề thi ngày 1 | **Part 1**: 5 câu MCQ ngữ pháp & giao tiếp<br/>**Part 2**: 3 câu Viết lại câu (`Sentence Transformation`)<br/>**Part 3**: 2 câu Biển báo / Thông báo (`Sign & Notice`)<br/>**Part 4**: Đặt 2 câu + nói với Leo |
| **Day 2**<br/>*(Thứ 3)* | **Ngữ pháp cốt lõi #2 + Word Formation** | 10p Chép A2 + 10p FSRS & nạp 6 thẻ bóc từ đề thi ngày 2 | **Part 1**: 5 câu MCQ đối chiếu ngữ pháp & từ vựng ngữ cảnh<br/>**Part 2**: 3 câu **Word Formation** (không gợi ý)<br/>**Part 3**: 2 câu Phát âm `-ed` / Trọng âm (`Phonetics`)<br/>**Part 4**: Đặt 2 câu + nói với Leo |
| **Day 3**<br/>*(Thứ 4)* | **Liên từ / Mệnh đề + Sắp xếp câu** | 10p Chép A2 + 10p FSRS & nạp 6 thẻ bóc từ đề thi ngày 3 | **Part 1**: 5 câu MCQ liên từ & cụm động từ (`Phrasal Verbs`)<br/>**Part 2**: 3 câu Nối câu / Biến đổi câu (`Rewrite Connectors`)<br/>**Part 3**: 2 câu **Sắp xếp đoạn văn a–b–c / Biển báo**<br/>**Part 4**: Đặt 2 câu + nói với Leo |
| **Day 4**<br/>*(Thứ 5)* | **Đọc hiểu Linearthinking + Cloze Test** | 10p Chép A2 + 10p FSRS & nạp 6 thẻ bóc từ đề thi ngày 4 | **Part 1**: 4–5 câu Đọc hiểu đoạn văn thật (`Simplify & Read Connection`)<br/>**Part 2**: 3 câu Word Formation / Dictionary Entry<br/>**Part 3**: 2–3 câu Cloze Test điền từ ngữ cảnh<br/>**Part 4**: Tóm tắt 2 ý chính đoạn đọc thành tiếng với Leo |
| **Day 5**<br/>*(Thứ 6)* | **Khóa Sổ Tuần – Mini-Test Đề Thi Thật** *(0 thẻ mới)* | 10p Chép A2 + 10p Quét sạch thẻ FSRS đến hạn & đọc Sổ tay 1 trang (4 `grammar` + 4 `structure` của tuần) | **Mini-Test 15 phút (12 câu đề thi thật)**:<br/>– 8 câu MCQ (2 Ngữ âm + 4 Ngữ pháp/Từ vựng + 2 Biển báo/Giao tiếp)<br/>– 4 câu Tự luận (2 Word Formation + 2 Viết lại câu)<br/>**5 phút cuối**: Viết 1 đoạn **50–60 từ** dùng $\ge 2$ `structure` của tuần + chấm 3 sao |

---

## 4. Lộ Trình 4 Tuần Kế Tiếp (Phủ Toàn Bộ Dạng Đề Thi Vào 10)

Dựa trên phân bổ 391 câu trong [`QUESTION_REGISTRY.md`](exams/QUESTION_REGISTRY.md):

| Tuần | Chủ đề & Nguồn Đề Chính | Trọng tâm Ngữ pháp & Cấu trúc (rút từ đề thi thật) | Dạng đề ưu tiên trong Session Output |
| :---: | :--- | :--- | :--- |
| **Tuần 7** | **City Life, Traffic & Connectors**<br/>*(Cần Thơ 2024–2025, Hà Nội 2025, TP.HCM 2025–2026)* | • `Although / Though` vs `Despite / In spite of` (`CNTH_2024_Q05_0040`)<br/>• `Avoid + V-ing`, `Prefer V-ing to V-ing`, `It is + adj + to V` (`CNTH_2024_Q03, Q05, Q06`)<br/>• Câu điều kiện loại 1 & 2 (`HNI_2025_Q10`, `CNTH_2024_Q08_0043`)<br/>• Biển báo giao thông & nơi công cộng (`CNTH_2025_Q14–15`, `HNI_2025_Q29`) | Rewrite liên từ, Sign & Notice, Word Formation (`COMMUNICATE`, `BEAUTIFUL`, `DIFFERENT`), Đọc hiểu ngắn |
| **Tuần 8** | **Environment, Energy & Passive Voice**<br/>*(Hà Nội 2026, Cần Thơ 2024–2026, Huế 2026)* | • Câu bị động hiện tại & quá khứ (`CNTH_2024_Q06_0041`)<br/>• Cụm động từ tiết kiệm năng lượng (`turn off`, `cut down on`, `CNTH_2026_Q02`)<br/>• Câu gợi ý & lời khuyên (`suggest + V-ing`, `should / ought to`)<br/>• Phát âm `-ed` & trọng âm 2–3 âm tiết | Rewrite chủ động $\to$ bị động, Cloze Test môi trường, Sắp xếp câu Hà Nội 2026 |
| **Tuần 9** | **Travel, Stories & Reported Speech**<br/>*(Cần Thơ 2024–2026, TP.HCM 2025–2026)* | • Câu tường thuật câu kể & câu hỏi (`CNTH_2024_Q07_0042`)<br/>• Quá khứ tiếp diễn kết hợp Quá khứ đơn (`when / while`, `CNTH_2025_Q09`)<br/>• Đại từ quan hệ cơ bản (`who, which, that, where`) | Rewrite trực tiếp $\to$ gián tiếp, Reading Linearthinking tự sự, Communication |
| **Tuần 10** | **Full Exam Sprint – Tổng Ôn Đề Thật**<br/>*(Trộn 4 tỉnh: Hà Nội, TP.HCM, Cần Thơ, Huế)* | • Ôn lại toàn bộ lỗi 🔴 Active trong [`MISTAKE_LOG.md`](assessments/MISTAKE_LOG.md)<br/>• Tổng hợp bẫy Word Formation, Dictionary Entry & Gapped Text | Mỗi ngày giải 1 lát cắt đề thi thật đúng áp lực thời gian 20 phút |

---

## 5. Vòng Lặp Cải Thiện Sau Mỗi Thứ 6 (Day 5)

1. Sau khi Bum nộp Mini-Test 12 câu ở **Day 5**:
   - Đạt **$\ge 9/12$ câu** $\implies$ Đổi các lỗi đã xử lý trong [`MISTAKE_LOG.md`](assessments/MISTAKE_LOG.md) sang 🟢 **Mastered** (dừng lặp lại).
   - Câu nào làm sai $\implies$ Ghi vào `MISTAKE_LOG.md` với trạng thái 🔴 **Active** và biến lỗi đó thành **1 thẻ `grammar`** ở Day 1 tuần kế tiếp để FSRS nhắc lại tự động trong 10 phút Input.
2. Trước khi đưa bài tuần mới lên Study Hub, luôn kiểm tra bằng lệnh:
   ```sh
   npm run study:audit
   npm run build:ci
   ```
   để bảo đảm 100% thẻ mới có đủ `Level`, `Card kind`, `Pattern` và bài tập tách đúng Part theo YAML `quiz:`.
