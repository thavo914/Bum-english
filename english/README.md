# 🇬🇧 Study Hub English · 18+ (CEFR A1–A2)

Ứng dụng hiện dành cho **người dùng từ 18 tuổi**. Bộ học liệu gốc được giữ lại để học tiếng Anh nền tảng qua game, công nghệ, bóng đá và sinh hoạt thường ngày; tên nhân vật trong câu nguồn không còn là hồ sơ đăng nhập.

---

## 🗓️ Giáo trình hiện hành · Tuần 1–4

| Week | Theme | Target Grammar | Daily Folders |
| :--- | :--- | :--- | :--- |
| [1 · 28/12/2026–01/01/2027](lessons/week-07-city-traffic-connectors/week-overview.md) | City Life, Traffic & Connectors | Although/Despite, V-ing, điều kiện | `day-01` to `day-05` |
| [2 · 04–08/01/2027](lessons/week-08-environment-energy-passive/week-overview.md) | Environment, Energy & Passive Voice | Bị động, lời khuyên, gợi ý | `day-01` to `day-05` |
| [3 · 11–15/01/2027](lessons/week-09-travel-stories-reported/week-overview.md) | Travel, Stories & Reported Speech | Tường thuật, quá khứ, quan hệ | `day-01` to `day-05` |
| [4 · 18–22/01/2027](lessons/week-10-full-exam-sprint/week-overview.md) | Full Exam Sprint | Word Formation, Dictionary Entry, đọc hiểu | `day-01` to `day-05` |

Đã đổi số hiển thị 7–10 thành 1–4 theo yêu cầu. Giữ đường dẫn kỹ thuật, mã tài liệu và mã thẻ để không reset FSRS/bookmark.

Theo [kế hoạch Input/Output](STUDY_PLAN_INPUT_OUTPUT.md): **20 phút Input + 20 phút Output**, học độc lập. Thứ Hai–Thứ Năm: **4 vocab + 1 grammar + 1 structure/ngày**. Thứ Sáu: **0 thẻ mới**, mini-test 12 câu và đoạn viết 50–60 từ.

**96 thẻ thuộc kho học liệu chung**, không tự chép vào bộ thẻ cá nhân hay tạo lịch sử FSRS. Mỗi thẻ có CEFR A2/B1 ước lượng, IPA (không áp dụng cho nhãn quy tắc), nghĩa Việt, Plain English, ví dụ, bản dịch, pattern và dấu vết câu/đề/ngày. Bài tập giữ câu nguồn; gợi ý, bản dịch, lời giải và nhiệm vụ nói/viết được ghi là nội dung biên soạn.

Tuần 1–6 và các bài kiểm tra tuần cũ đã được thay theo phê duyệt; bản sao nằm trong `.data/backups/pre-exam-course-2026-12-28`. Đề gốc, bài đầu vào, sổ lỗi và dữ liệu học cá nhân không đổi. Xem [hướng dẫn chuyển giáo trình](../study-web/EXAM_COURSE.md) về D1 và kiểm thử. Chưa commit/push/phát hành ứng dụng.

---

## 📂 English Directory Architecture (Strict 2-File Daily System)

```
english/
├── lessons/
│   ├── week-07-city-traffic-connectors/
│   │   ├── week-overview.md
│   │   ├── day-01/
│   │   │   ├── 01-knowledge.md      # Input 20p; 6 cards (Friday: 0)
│   │   │   └── 02-exercises.md      # Output 20p; original exam questions + answers
│   │   └── ...
│   ├── week-08-environment-energy-passive/
│   ├── week-09-travel-stories-reported/
│   └── week-10-full-exam-sprint/
│
├── exams/                           # Đề thi Tuyển sinh vào lớp 10 môn Tiếng Anh
│   ├── md/                          # Markdown versions with collapsible answer keys
│   ├── images/                      # Extracted illustrations from exams
│   ├── question-registry.json       # 380+ question database categorized by CEFR & Bloom
│   └── QUESTION_REGISTRY.md         # Full question catalog & filter table
│
├── assessments/                     # Placement tests, weekly tests, and mistake logs
│   ├── MISTAKE_LOG.md
│   └── placement-test-a1-a2.md
│
├── documents/                       # Comprehensive methodology guides (Linearthinking & Sound-Block Chunking)
│   ├── README.md
│   ├── 01-linearthinking-comprehensive-guide.md
│   └── 02-sound-block-chunking-comprehensive-guide.md
│
└── flashcards/                      # Vocabulary flashcard decks
```

---

## 🎙️ AI Voice Mission with Buddy "Leo"
Mỗi buổi có ba câu hỏi luyện nói với Leo đã biên soạn sẵn. Người học tự đọc to hoặc gõ câu trả lời; không cần AI tạo sinh. Phân tích Gemini là công cụ tùy chọn cho người dùng đã đăng nhập trong ứng dụng 18+, chỉ gọi sau khi bấm và xác nhận.
