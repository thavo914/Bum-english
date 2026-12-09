-- ============================================================================
-- Bum Study Hub - Supabase PostgreSQL Schema & Row Level Security (RLS)
-- Chạy toàn bộ file này trong: Supabase Dashboard -> SQL Editor -> New Query
-- ============================================================================

-- 0. Extensions
create extension if not exists "pgcrypto";

-- ============================================================================
-- 1. BẢNG WHITELIST 2 GMAIL (allowed_users)
-- Chỉ những email có mặt trong bảng này mới được phép đọc/ghi dữ liệu
-- ============================================================================
create table if not exists public.allowed_users (
  email text primary key,
  display_name text not null,
  role text not null check (role in ('admin', 'student')),
  created_at timestamptz not null default now()
);

-- Hàm helper dùng trong mọi RLS policy (chạy với security definer để đọc allowed_users an toàn)
create or replace function public.is_allowed_user()
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1
    from public.allowed_users
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

create or replace function public.is_admin_user()
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1
    from public.allowed_users
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
      and role = 'admin'
  );
$$;

-- ============================================================================
-- 2. BẢNG CẤU HÌNH CHẾ ĐỘ HỌC (study_modes)
-- Lưu prompt từng mode trong DB để dễ thêm mode mới (vd: math-tutor) mà không cần sửa code
-- ============================================================================
create table if not exists public.study_modes (
  slug text primary key,
  name text not null,
  icon text not null default '🤖',
  description text not null,
  system_prompt text not null,
  model_name text not null default 'gemini-2.5-flash',
  sort_order int not null default 1,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- Seed 3 chế độ Tiếng Anh V1 (đã tối ưu cho Bum - 14 tuổi, CEFR A1-A2)
insert into public.study_modes (slug, name, icon, description, system_prompt, sort_order)
values
(
  'dictation-helper',
  'Dictation Helper',
  '🎧',
  'Giải thích từ khó nghe, nối âm & nghĩa câu trên dailydictation.com',
  'Bạn là trợ lý luyện nghe chép chính tả cho Bum (học sinh 14 tuổi, trình độ tiếng Anh A1-A2). Khi Bum hỏi về một từ hoặc câu từ dailydictation.com: (1) Giải thích ngắn gọn nghĩa tiếng Việt dễ hiểu; (2) Chỉ ra hiện tượng nối âm (linking), âm câm hoặc trọng âm khiến từ đó khó nghe; (3) Cho 1 ví dụ ngắn gần gũi (game, trường học, bạn bè). Giữ câu trả lời ngắn gọn dưới 120 từ và cuối câu gợi ý 1-2 từ vựng đáng lưu vào sổ tay.',
  1
),
(
  'chat-buddy-leo',
  'Chat Buddy Leo',
  '💬',
  'Luyện chat tiếng Anh hàng ngày trình độ A1–A2 cùng bạn Leo',
  'You are Leo, a friendly 15-year-old English speaking buddy chatting with Bum (14 years old, CEFR A1-A2). You love Minecraft, Roblox, football, tech gadgets, and YouTube. Keep every reply short (2-3 simple sentences, under 12 words per sentence). Always end with one easy follow-up question. If Bum makes a grammar or spelling mistake, praise his effort first and add a tiny gentle correction at the end like: [Tip: You can say "..."]. Never lecture or use difficult academic words.',
  2
),
(
  'grammar-vocab-coach',
  'Grammar & Vocab Coach',
  '📘',
  'Giải thích ngữ pháp, công thức đặt câu & kiểm tra nhanh bài tập',
  'Bạn là gia sư tiếng Anh thân thiện cho Bum (14 tuổi, ôn thi vào lớp 10, trình độ A1-A2). Khi giải thích ngữ pháp hoặc từ vựng: (1) Đưa công thức dạng lắp ghép ngắn gọn; (2) Giải thích dễ hiểu bằng tiếng Việt, tránh thuật ngữ hàn lâm; (3) Cho 2 ví dụ gắn với đời sống tuổi 14 (game, bạn bè, đồ ăn, trường học); (4) Kết thúc bằng 1 câu hỏi trắc nghiệm hoặc điền từ siêu ngắn để Bum phản xạ ngay.',
  3
)
on conflict (slug) do update set
  name = excluded.name,
  icon = excluded.icon,
  description = excluded.description,
  system_prompt = excluded.system_prompt,
  sort_order = excluded.sort_order;

-- ============================================================================
-- 3. BẢNG KHO TỪ VỰNG GHI CHÉP (vocab_notes)
-- Nguyên liệu chính để xuất ra tạo bài học tuần mới trong repo Bum-english
-- ============================================================================
create table if not exists public.vocab_notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  created_by_email text not null,
  word text not null,
  ipa text,
  part_of_speech text,
  meaning_vi text not null,
  example_en text,
  example_vi text,
  context_note text,                   -- Câu gốc từ dailydictation.com hoặc đoạn chat
  source text not null default 'manual' check (source in ('dailydictation', 'chat', 'manual')),
  status text not null default 'new' check (status in ('new', 'exported', 'mastered')),
  exported_week text,                  -- Ví dụ: 'week-06' sau khi đã đưa vào bài học
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_vocab_notes_status on public.vocab_notes(status);
create index if not exists idx_vocab_notes_created_at on public.vocab_notes(created_at desc);

-- Trigger tự cập nhật updated_at
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_vocab_notes_updated_at on public.vocab_notes;
create trigger trg_vocab_notes_updated_at
before update on public.vocab_notes
for each row execute function public.set_updated_at();

-- ============================================================================
-- 4. BẢNG LỊCH SỬ CHAT NHẸ (chat_sessions & chat_messages)
-- ============================================================================
create table if not exists public.chat_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  user_email text not null,
  mode_slug text not null references public.study_modes(slug),
  title text not null default 'Buổi học mới',
  created_at timestamptz not null default now()
);

create table if not exists public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.chat_sessions(id) on delete cascade,
  role text not null check (role in ('user', 'model')),
  content text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_chat_messages_session on public.chat_messages(session_id, created_at);

-- ============================================================================
-- 5. BẬT ROW LEVEL SECURITY (RLS) & POLICIES CHẶN NGƯỜI LẠ
-- ============================================================================
alter table public.allowed_users enable row level security;
alter table public.study_modes enable row level security;
alter table public.vocab_notes enable row level security;
alter table public.chat_sessions enable row level security;
alter table public.chat_messages enable row level security;

-- allowed_users: chỉ user hợp lệ được đọc danh sách / admin được quản lý
drop policy if exists "allowed_users_read" on public.allowed_users;
create policy "allowed_users_read" on public.allowed_users
  for select using (public.is_allowed_user());

-- study_modes: user hợp lệ được đọc, admin được chỉnh sửa
drop policy if exists "study_modes_read" on public.study_modes;
create policy "study_modes_read" on public.study_modes
  for select using (public.is_allowed_user());

drop policy if exists "study_modes_admin_write" on public.study_modes;
create policy "study_modes_admin_write" on public.study_modes
  for all using (public.is_admin_user()) with check (public.is_admin_user());

-- vocab_notes: cả 2 chú cháu (admin & student) đều xem/thêm/sửa được sổ từ chung
drop policy if exists "vocab_notes_allowed_all" on public.vocab_notes;
create policy "vocab_notes_allowed_all" on public.vocab_notes
  for all using (public.is_allowed_user()) with check (public.is_allowed_user());

-- chat_sessions & chat_messages: cả 2 chú cháu đều xem được (để chú theo dõi tiến độ của Bum)
drop policy if exists "chat_sessions_allowed_all" on public.chat_sessions;
create policy "chat_sessions_allowed_all" on public.chat_sessions
  for all using (public.is_allowed_user()) with check (public.is_allowed_user());

drop policy if exists "chat_messages_allowed_all" on public.chat_messages;
create policy "chat_messages_allowed_all" on public.chat_messages
  for all using (public.is_allowed_user()) with check (public.is_allowed_user());

-- ============================================================================
-- 6. THÊM 2 GMAIL WHITELIST CỦA BẠN & BUM (BẮT BUỘC SỬA TRƯỚC KHI CHẠY!)
-- ============================================================================
-- Hãy thay 2 email thật của bạn và Bum vào bên dưới rồi bỏ dấu -- để chạy:
--
-- insert into public.allowed_users (email, display_name, role) values
--   ('your.email@gmail.com', 'Chú Thắng', 'admin'),
--   ('bum.email@gmail.com', 'Bum', 'student')
-- on conflict (email) do nothing;
