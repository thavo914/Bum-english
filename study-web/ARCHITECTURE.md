# 🏗️ Bum Study Hub – Bản Đặc Tả Kỹ Thuật (Technical Architecture)

> **Mục tiêu**: Xây dựng nền tảng học tập cá nhân hóa cho **2 người dùng (Người hướng dẫn + Bum)** chạy trên hạ tầng Cloud **\$0/tháng**, kết hợp:
> 1. Học nghe chép chính tả trực tiếp trên `dailydictation.com` (giữ nguyên đăng nhập Gmail 100%) thông qua **Chrome Extension Side Panel**.
> 2. **Chatbot AI (Gemini 2.5 Flash Free Tier)** hỗ trợ đa chế độ học (V1 gồm 3 mode Tiếng Anh, dễ mở rộng thêm Toán 9).
> 3. **Kho từ vựng thông minh (Supabase PostgreSQL)** tự động điền IPA/nghĩa/ví dụ và xuất file JSON/Markdown kéo về repo `Bum-english` tạo bài học tuần mới.

---

## 1. Kiến Trúc Hệ Thống (System Architecture)

```mermaid
flowchart LR
    subgraph Chrome["Trình duyệt Chrome của Bum"]
        DD["Tab chính: dailydictation.com<br/>(Đăng nhập Gmail nguyên bản)"]
        SP["Chrome Extension (Manifest V3)<br/>Side Panel trỏ về /sidepanel"]
    end

    subgraph Vercel["Vercel Free Hosting ($0/tháng)"]
        FE["Frontend: React + Vite + Tailwind<br/>(Web Dashboard + /sidepanel UI)"]
        BE["Backend: FastAPI (Python 3.12)<br/>(SSE Chat, Vocab Enrich, Export)"]
    end

    subgraph Cloud["Dịch vụ bên ngoài ($0 Free Tier)"]
        SUPA["Supabase<br/>(Google Auth + Postgres + RLS)"]
        GEM["Google AI Studio<br/>(Gemini 2.5 Flash Free Tier)"]
    end

    SP -->|"Load UI /sidepanel"| FE
    FE <-->|"HTTPS + Bearer JWT"| BE
    FE <-->|"Google OAuth Login"| SUPA
    BE <-->|"Verify JWT + DB Query"| SUPA
    BE <-->|"Server-side GEMINI_API_KEY"| GEM
    FE -.->|"1-click Export JSON/MD"| REPO["Repo Bum-english"]
```

### Luồng Xác Thực & Bảo Mật 2 Gmail (Auth Flow)

```mermaid
sequenceDiagram
    actor User as Bum / Admin
    participant FE as React App (Web / Side Panel)
    participant SUPA as Supabase Auth (Google OAuth)
    participant BE as FastAPI Backend

    User->>FE: Bấm "Đăng nhập bằng Google"
    FE->>SUPA: OAuth Redirect (Google Login)
    SUPA-->>FE: Trả về Supabase JWT (access_token)
    FE->>BE: POST /api/chat (Header: Authorization: Bearer <jwt>)
    BE->>SUPA: Verify JWT & lấy user.email
    BE->>BE: Kiểm tra email có trong ALLOWED_EMAILS không?
    alt Email hợp lệ (thuộc 2 Gmail whitelist)
        BE-->>FE: Cho phép gọi Gemini API / đọc ghi DB (200 OK)
    else Email lạ
        BE-->>FE: Từ chối truy cập (403 Forbidden)
    end
```

---

## 2. Cấu Trúc Thư Mục Dự Án (Monorepo Layout)

```text
study-web/
├── ARCHITECTURE.md              # Tài liệu đặc tả kiến trúc (file này)
├── SETUP_GUIDE.md               # Hướng dẫn cấu hình từng bước (Google/Supabase/Vercel/Chrome)
├── supabase/
│   └── schema.sql               # PostgreSQL schema + Seed 3 study modes + RLS policies
├── backend/                     # FastAPI (Python 3.12)
│   ├── api/
│   │   └── index.py             # Entry point cho Vercel Python Serverless Functions
│   ├── app/
│   │   ├── main.py              # Khởi tạo FastAPI app, CORS, routers
│   │   ├── config.py            # Pydantic Settings đọc biến môi trường
│   │   ├── auth.py              # Dependency get_current_user() verify Supabase JWT + Whitelist
│   │   ├── db.py                # Supabase client (service role / user scoped)
│   │   ├── gemini.py            # Wrapper gọi google-genai (Streaming + Structured Output)
│   │   ├── schemas.py           # Pydantic models (ChatRequest, VocabCreate, VocabEnriched...)
│   │   └── routers/
│   │       ├── chat.py          # POST /api/chat (SSE streaming), GET /api/modes
│   │       └── vocab.py         # CRUD /api/vocab + GET /api/vocab/export
│   ├── requirements.txt
│   ├── vercel.json
│   ├── Dockerfile               # Dự phòng chạy local / VPS nếu cần sau này
│   └── .env.example
├── frontend/                    # React + Vite + TypeScript + Tailwind
│   ├── src/
│   │   ├── lib/supabase.ts      # Supabase Auth client
│   │   ├── lib/api.ts           # Fetch wrapper tự đính kèm Bearer JWT + đọc SSE stream
│   │   ├── pages/
│   │   │   ├── LoginPage.tsx    # Màn hình đăng nhập Google
│   │   │   ├── SidePanelPage.tsx# UI gọn (~380px) cho Chrome Side Panel: Mode + Chat + Quick Vocab
│   │   │   └── DashboardPage.tsx# UI rộng cho Admin/Bum: quản lý kho từ vựng, lọc, Export JSON/MD
│   │   └── components/
│   │       ├── ModeSelector.tsx # Thanh chuyển đổi 3 chế độ học
│   │       ├── ChatBox.tsx      # Khung chat streaming + nút "+ Lưu từ" trên mỗi tin nhắn
│   │       └── QuickVocabBar.tsx# Ô gõ từ nhanh + hiện IPA/nghĩa tự động điền
│   ├── package.json
│   └── .env.example
└── extension/                   # Chrome Extension Manifest V3 (~3 file siêu nhẹ)
    ├── manifest.json            # Quyền sidePanel + host dailydictation.com
    ├── background.js            # Mở Side Panel khi bấm icon extension
    └── sidepanel.html           # Nhúng iframe tới chính Web App /sidepanel của mình
```

> [!NOTE]
> **Tại sao `sidepanel.html` lại nhúng được `/sidepanel` của chính mình bằng `<iframe>`, trong khi `dailydictation.com` thì không?**  
> Vì Web App `/sidepanel` là **do chính bạn sở hữu**, ta chủ động cấu hình header `Content-Security-Policy: frame-ancestors 'self' chrome-extension://*` trên Vercel! Còn `dailydictation.com` chạy ở tab chính Chrome (không nằm trong iframe nào cả) nên đăng nhập Gmail hoạt động 100% nguyên bản.
>
> **Lưu ý về Google OAuth trong Side Panel**: Khi Bum bấm "Đăng nhập bằng Google" lần đầu từ Side Panel, nút đăng nhập sẽ mở tab Web App (`/login`) bằng `window.open(..., '_blank')` để hoàn tất Google OAuth, sau đó Side Panel nhận session ngay lập tức mà không bị Google chặn popup/iframe.

---

## 3. Tech Stack & Thư Viện Chuẩn

### Backend (`backend/requirements.txt`)
- `fastapi>=0.115.0` & `uvicorn[standard]>=0.32.0`
- `google-genai>=1.0.0` *(Official Google GenAI Python SDK — hỗ trợ Gemini 2.5 Flash & Pydantic Structured Outputs)*
- `supabase>=2.10.0` *(Kết nối PostgreSQL & verify JWT Supabase Auth)*
- `pydantic-settings>=2.6.0` *(Quản lý biến môi trường an toàn)*
- `python-dotenv>=1.0.1`

### Frontend (`frontend/package.json`)
- `react`, `react-dom`, `react-router-dom`
- `vite`, `typescript`, `tailwindcss`
- `@supabase/supabase-js`
- `lucide-react` *(Icons gọn nhẹ)*
- `react-markdown` *(Render phản hồi từ Gemini đẹp mắt)*

---

## 4. Đặc Tả API Backend (FastAPI Endpoints)

Mọi endpoint (trừ `/api/health`) đều yêu cầu header `Authorization: Bearer <supabase_jwt>` và đi qua dependency `get_current_user()`.

| Method | Endpoint | Mô tả | Request / Response chính |
| :---: | :--- | :--- | :--- |
| `GET` | `/api/health` | Kiểm tra server sống & keep-alive Supabase | `{"status": "ok"}` |
| `GET` | `/api/modes` | Lấy danh sách chế độ học đang bật (`is_active = true`) | `[{slug, name, icon, description}]` |
| `POST` | `/api/chat` | Chat với Gemini theo chế độ đã chọn (**SSE Streaming**) | Req: `{mode_slug, message, session_id?, dictation_context?}`<br/>Res: `text/event-stream` từng chunk text + `session_id` |
| `POST` | `/api/vocab` | Lưu 1 từ/cụm từ mới (**AI tự điền IPA, nghĩa, ví dụ**) | Req: `{word, context_note?, source, auto_enrich: true}`<br/>Res: Record đầy đủ vừa lưu vào `vocab_notes` |
| `GET` | `/api/vocab` | Lấy danh sách từ vựng (lọc theo `status`, `search`, `source`) | `?status=new&limit=50` $\to$ `{items: [...], total}` |
| `PATCH` | `/api/vocab/{id}` | Chỉnh sửa từ vựng hoặc đổi trạng thái (`new` $\to$ `exported`/`mastered`) | Req: `{meaning_vi?, status?, exported_week?}` |
| `DELETE` | `/api/vocab/{id}` | Xóa từ vựng lưu nhầm | `204 No Content` |
| `GET` | `/api/vocab/export` | **Xuất từ vựng `status=new`** làm nguyên liệu tạo bài học tuần mới | `?format=markdown` hoặc `?format=json` *(kèm tùy chọn `mark_exported=true&week=week-06`)* |

### Cấu Trúc Structured Output Khi Auto-Enrich Từ Vựng (Pydantic + Gemini)
Khi Bum gõ nhanh 1 từ (ví dụ: `"hang out"`), FastAPI gọi Gemini 2.5 Flash với `response_schema=VocabEnrichResult`:

```python
class VocabEnrichResult(BaseModel):
    word: str                # Chuẩn hóa chính tả, vd: "hang out"
    ipa: str                 # Phiên âm IPA chuẩn, vd: "/hæŋ aʊt/"
    part_of_speech: str      # Từ loại ngắn: "phrasal verb", "noun", "verb", "adj"
    meaning_vi: str          # Nghĩa tiếng Việt dễ hiểu cho học sinh 14 tuổi
    example_en: str          # Câu ví dụ ngắn CEFR A1-A2 (chủ đề game, bạn bè, trường học)
    example_vi: str          # Dịch nghĩa câu ví dụ
```

---

## 5. Thiết Kế 3 Chế Độ Học V1 (Study Modes)

Các mode được lưu ngay trong bảng `study_modes` ở Supabase (có sẵn trong `supabase/schema.sql`), giúp bạn chỉnh prompt hoặc thêm mode **Toán 9 (`math-tutor`)** sau này mà **không cần sửa code hay deploy lại**:

1. **`dictation-helper` (🎧 Trợ Lý Dictation)**
   - **Vai trò**: Giải thích ngắn gọn vì sao Bum nghe nhầm từ trên `dailydictation.com` (nối âm linking sounds, âm câm, trọng âm, cụm từ tự nhiên).
   - **Quy tắc**: Giải thích bằng tiếng Việt thân thiện, giữ dưới 120 từ, cuối câu gợi ý 1–2 từ khóa đáng lưu vào sổ từ vựng.
2. **`chat-buddy-leo` (💬 Bạn Chat Leo – CEFR A1–A2)**
   - **Vai trò**: Nhân vật Leo (15 tuổi, thích Minecraft, Roblox, bóng đá, công nghệ).
   - **Quy tắc**: Nói tiếng Anh đơn giản (mỗi câu $\le 12$ từ), hỏi lại 1 câu mở để Bum phản xạ; nếu Bum viết sai ngữ pháp thì khen trước rồi gợi ý câu tự nhiên hơn trong ngoặc vuông `[Tip: ...]`.
3. **`grammar-vocab-coach` (📘 Huấn Luyện Ngữ Pháp & Từ Vựng)**
   - **Vai trò**: Gia sư luyện thi vào lớp 10 (mức A1–A2).
   - **Quy tắc**: Đưa công thức dạng lắp ghép (slot formula), 2 ví dụ gắn với sở thích tuổi 14, và ra 1 câu kiểm tra nhanh cuối mỗi lượt.

---

## 6. Thiết Kế Chrome Extension (Manifest V3)

Extension chỉ cần **3 file tối giản** (không cần build tool phức tạp):
- **`manifest.json`**: Khai báo `"manifest_version": 3`, `"permissions": ["sidePanel", "activeTab"]`, `"side_panel": {"default_path": "sidepanel.html"}`, `"action": {"default_title": "Mở Bum Study Helper"}`.
- **`background.js`**: Gọi `chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true })` để bấm 1 click vào icon là bật/tắt Side Panel ngay bên cạnh `dailydictation.com`.
- **`sidepanel.html`**: Toàn màn hình (`width: 100vw; height: 100vh; border: none;`) chứa `<iframe src="https://bum-study-web.vercel.app/sidepanel"></iframe>`.

---

## 7. An Toàn Hạ Tầng & Kinh Phí (\$0/tháng)

| Rủi ro thường gặp trên gói Free | Biện pháp phòng ngừa đã thiết kế sẵn |
| :--- | :--- |
| **Supabase Free tự pause DB sau 7 ngày không có request** | Tạo 1 GitHub Actions Workflow chạy `curl https://<backend>.vercel.app/api/health` mỗi **3 ngày 1 lần** (hoặc Bum học đều hàng tuần). |
| **Người lạ đoán URL gọi tốn quota Gemini API** | Bảo vệ 2 lớp: (1) FastAPI kiểm tra Supabase JWT + `ALLOWED_EMAILS`; (2) Supabase bật **Row Level Security (RLS)** chặn mọi email ngoài bảng `allowed_users`. |
| **Rate Limit Gemini Free Tier (RPM/RPD)** | Dùng `gemini-2.5-flash` (quota Free Tier cao nhất), thêm debounce 500ms trên nút gửi chat và trả thông báo thân thiện nếu chạm giới hạn. |
| **Lỗi mất session Google Login trên Side Panel** | Đăng nhập Google trên tab thường (`/login`) để lấy session chung origin, Side Panel tự đồng bộ trạng thái đăng nhập. |

---

## 8. Lộ Trình Triển Khai Từng Bước (Phased Roadmap)

- **Giai đoạn 1 – Hạ tầng (30 phút)**: Làm theo [SETUP_GUIDE.md](SETUP_GUIDE.md) để tạo project Supabase, chạy [supabase/schema.sql](supabase/schema.sql), tạo Google OAuth Client ID và lấy `GEMINI_API_KEY`.
- **Giai đoạn 2 – Backend FastAPI (1–2 giờ)**: Dựng `backend/` với auth whitelist 2 Gmail, `/api/modes`, `/api/chat` (streaming), `/api/vocab` (auto-enrich) và `/api/vocab/export`, deploy lên Vercel.
- **Giai đoạn 3 – Frontend React + Vite (2–3 giờ)**: Dựng `LoginPage`, `SidePanelPage` (chọn 3 mode + chat + ô lưu từ nhanh), và `DashboardPage` (xem/sửa/xóa/Export từ vựng), deploy lên Vercel.
- **Giai đoạn 4 – Chrome Extension (15 phút)**: Load Unpacked thư mục `extension/` lên Chrome của Bum, mở `dailydictation.com` test học song song!
- **Giai đoạn 5 – Nâng cấp về sau (Optional)**: Thêm mode `math-tutor`, nút bôi đen chữ trên `dailydictation.com` gửi thẳng vào Side Panel, và script CLI kéo từ vựng về `Bum-english`.
