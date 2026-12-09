# 🛠️ Hướng Dẫn Setup Từng Bước (Google OAuth • Supabase • Gemini API • Vercel • Chrome Extension)

Làm đúng theo 5 bước dưới đây để dựng toàn bộ hệ thống với chi phí **\$0/tháng**. Tổng thời gian setup lần đầu khoảng **25 – 35 phút**.

---

## Bước 1: Tạo Project Supabase & Khởi Tạo Database (5 phút)

1. Truy cập https://supabase.com $\to$ đăng nhập bằng GitHub $\to$ bấm **New project**.
2. Chọn **Organization**, đặt tên project (ví dụ: `bum-study-hub`), đặt **Database Password** (lưu lại mật khẩu này), chọn Region gần Việt Nam nhất (**Singapore – `ap-southeast-1`**) $\to$ **Create new project**.
3. Sau khi project khởi tạo xong (~2 phút), vào menu bên trái: **SQL Editor** $\to$ **New query**.
4. Copy toàn bộ nội dung file [supabase/schema.sql](supabase/schema.sql), **sửa 2 địa chỉ Gmail thật của bạn và Bum ở phần cuối (mục 6)** và bỏ dấu comment `--`, sau đó bấm **Run**.
5. Lấy sẵn các khóa kết nối tại **Project Settings** $\to$ **API**:
   - `Project URL` (dạng `https://xxxx.supabase.co`)
   - `anon / public` key (dùng cho Frontend)
   - `service_role` key *(bí mật tuyệt đối — CHỈ dùng ở Backend FastAPI)*

---

## Bước 2: Cấu Hình Google OAuth Cho Supabase Auth (8 phút)

1. Truy cập https://console.cloud.google.com $\to$ tạo 1 Project mới (ví dụ: `Bum Study Auth`).
2. Vào **APIs & Services** $\to$ **OAuth consent screen**:
   - User Type: chọn **External** $\to$ **Create**.
   - App name: `Bum Study Hub`, điền email của bạn vào Support email & Developer contact $\to$ **Save and Continue**.
   - Scopes: bấm **Save and Continue** (không cần thêm scope nhạy cảm).
   - **Test users**: bấm **+ ADD USERS** $\to$ thêm đúng **2 Gmail của bạn và Bum** $\to$ **Save and Continue**. *(Để chế độ Testing giúp không phải chờ Google duyệt app mà 2 email test vẫn đăng nhập vĩnh viễn bình thường!)*
3. Vào **APIs & Services** $\to$ **Credentials** $\to$ **+ CREATE CREDENTIALS** $\to$ **OAuth client ID**:
   - Application type: **Web application**.
   - Name: `Supabase Web Auth`.
   - **Authorized JavaScript origins**: thêm
     - `http://localhost:5173`
     - `https://<ten-frontend>.vercel.app` *(cập nhật lại sau Bước 4)*
   - **Authorized redirect URIs**: lấy từ Supabase (**Authentication** $\to$ **Providers** $\to$ **Google** $\to$ copy ô **Callback URL**, có dạng `https://xxxx.supabase.co/auth/v1/callback`).
   - Bấm **Create** $\to$ copy **Client ID** và **Client Secret**.
4. Quay lại **Supabase Dashboard** $\to$ **Authentication** $\to$ **Providers** $\to$ **Google**:
   - Bật **Enable Sign in with Google**.
   - Dán **Client ID** và **Client Secret** vào $\to$ **Save**.
5. Vào **Authentication** $\to$ **URL Configuration**:
   - **Site URL**: `https://<ten-frontend>.vercel.app` *(lúc dev local tạm để `http://localhost:5173`)*.
   - **Redirect URLs**: thêm cả `http://localhost:5173/**` và `https://<ten-frontend>.vercel.app/**`.

---

## Bước 3: Lấy Gemini API Key Gói Free Tier (2 phút)

1. Truy cập https://aistudio.google.com/apikey (đăng nhập bằng Gmail của bạn).
2. Bấm **Create API key** $\to$ chọn project Google Cloud vừa tạo (hoặc tạo mới).
3. Copy chuỗi `AIza...` làm giá trị cho `GEMINI_API_KEY`.
   > ⚠️ **Lưu ý bảo mật**: Tuyệt đối không đưa `GEMINI_API_KEY` lên Frontend (`VITE_*`) hay push lên GitHub. Chỉ khai báo trong `.env` local và **Environment Variables** của Vercel Backend.

---

## Bước 4: Deploy Backend (FastAPI) & Frontend (React) Lên Vercel (\$0/tháng)

Bạn có thể deploy **2 project Vercel từ cùng 1 GitHub repo** bằng cách chọn khác **Root Directory**:

### 4A. Deploy Backend FastAPI (`study-web/backend`)
1. Vào https://vercel.com $\to$ **Add New Project** $\to$ chọn repo GitHub của bạn.
2. Ở mục **Root Directory**, bấm **Edit** và chọn `study-web/backend`.
3. Thêm các **Environment Variables**:
   ```env
   GEMINI_API_KEY=AIza...
   SUPABASE_URL=https://xxxx.supabase.co
   SUPABASE_SERVICE_ROLE_KEY=eyJhbGci...
   ALLOWED_EMAILS=your.email@gmail.com,bum.email@gmail.com
   FRONTEND_ORIGIN=https://<ten-frontend>.vercel.app
   ```
4. Bấm **Deploy** $\to$ nhận URL backend, ví dụ `https://bum-study-api.vercel.app`.
5. Mở thử `https://bum-study-api.vercel.app/api/health` thấy `{"status":"ok"}` là thành công!

### 4B. Deploy Frontend React/Vite (`study-web/frontend`)
1. Tạo thêm 1 Project trên Vercel từ cùng repo, chọn **Root Directory** là `study-web/frontend`.
2. Thêm các **Environment Variables**:
   ```env
   VITE_SUPABASE_URL=https://xxxx.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJhbGci...
   VITE_API_BASE_URL=https://bum-study-api.vercel.app
   ```
3. Trong `study-web/frontend/vercel.json`, thêm header cho phép Chrome Extension nhúng `/sidepanel`:
   ```json
   {
     "headers": [
       {
         "source": "/sidepanel(.*)",
         "headers": [
           {
             "key": "Content-Security-Policy",
             "value": "frame-ancestors 'self' chrome-extension://*"
           }
         ]
       }
     ],
     "rewrites": [
       { "source": "/(.*)", "destination": "/index.html" }
     ]
   }
   ```
4. Bấm **Deploy** $\to$ nhận URL frontend `https://bum-study-web.vercel.app`.
5. Quay lại **Bước 2** & **Bước 4A** cập nhật đúng URL frontend này vào `Authorized JavaScript origins` (Google Cloud), `Site URL` (Supabase) và `FRONTEND_ORIGIN` (Vercel Backend).

### 4C. Mẹo Giữ Supabase Free Không Bao Giờ Tự Pause (0đ)
Supabase Free sẽ tự tạm dừng database nếu **7 ngày liên tiếp không có truy vấn nào**. Tạo file `.github/workflows/keep-supabase-alive.yml` chạy tự động mỗi 3 ngày gọi `GET https://bum-study-api.vercel.app/api/health` (có kèm 1 truy vấn `SELECT 1` nhẹ lên Supabase) là DB luôn online 24/7.

---

## Bước 5: Cài Chrome Extension (Side Panel) Trên Máy Của Bum (3 phút)

1. Mở file `study-web/extension/sidepanel.html`, sửa URL iframe thành URL Frontend vừa deploy:
   `https://bum-study-web.vercel.app/sidepanel`
2. Trên trình duyệt Chrome của Bum, gõ vào thanh địa chỉ: `chrome://extensions/`
3. Bật công tắc **Developer mode (Chế độ dành cho nhà phát triển)** ở góc trên bên phải.
4. Bấm **Load unpacked (Tải tiện ích đã giải nén)** $\to$ chọn thư mục `study-web/extension/`.
5. Bấm biểu tượng mảnh ghép 🧩 trên thanh công cụ Chrome $\to$ bấm **Ghim (Pin)** bên cạnh **Bum Study Helper**.
6. **Trải nghiệm sử dụng hàng ngày**:
   - Bum mở `https://dailydictation.com` và đăng nhập bằng Gmail như bình thường.
   - Bấm vào icon **Bum Study Helper** $\to$ thanh Side Panel bật ra ngay bên phải màn hình với đủ **3 chế độ Chatbot Gemini + khung ghi từ vựng 1-click**!
   - Lần đầu sử dụng, bấm **Đăng nhập Google** (mở tab mới đăng nhập 1 lần là dùng mãi).

---

## ✅ Checklist Kiểm Tra Trước Khi Giao Cho Bum
- [ ] Đăng nhập bằng Gmail của bạn và Bum đều vào được Web & Side Panel.
- [ ] Thử đăng nhập bằng 1 Gmail thứ 3 (không nằm trong whitelist) $\to$ bị chặn `403 Forbidden`.
- [ ] Mở `dailydictation.com` + bật Side Panel song song, test đủ 3 mode chat streaming.
- [ ] Gõ thử 1 từ (ví dụ `hang out`) vào khung ghi từ vựng $\to$ kiểm tra Supabase đã tự lưu đủ `ipa`, `meaning_vi`, `example_en`.
- [ ] Vào Web Dashboard bấm **Export Markdown** $\to$ kiểm tra ra đúng bảng từ vựng sẵn sàng nạp vào repo `Bum-english`.
