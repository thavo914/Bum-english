# 🚀 Bum Study Hub (Tiếng Anh & Toán Lớp 9 Ôn Thi Vào 10)

Chào mừng đến với **Bum Study Hub**!  
Kho học liệu thông minh được xây dựng riêng cho **Bum (14 tuổi)** nhằm trang bị kiến thức vững chắc và kỹ năng làm bài tự tin trước kỳ thi **Tuyển sinh vào lớp 10 THPT** với hai bộ môn trọng tâm: **Tiếng Anh** và **Toán Học**.

---

## 📂 Cấu Trúc Thư Mục Repository (Multi-Subject Architecture)

```
nephew-study/
├── english/                         # 🇬🇧 MÔN TIẾNG ANH (CEFR A1–A2)
│   ├── lessons/                     # Bài học hàng ngày (Hệ thống 2-file: Knowledge + Exercises)
│   │   ├── week-01-myself-tech-gaming/
│   │   ├── week-02-school-life-friends/
│   │   └── week-03-past-adventures-stories/
│   ├── exams/                       # Bộ đề thi vào 10 môn Tiếng Anh (PDF + Markdown + Ngân hàng câu hỏi)
│   ├── assessments/                 # Bài kiểm tra đánh giá & Sổ tay lỗi sai (MISTAKE_LOG.md)
│   └── flashcards/                  # Bộ flashcards từ vựng
│
├── math/                            # 📐 MÔN TOÁN HỌC (LỚP 9 & ÔN THI VÀO 10)
│   ├── topics/                      # Chuyên đề kiến thức trọng tâm (Căn thức, Đồ thị, Hệ PT, Vi-ét, Hình 9...)
│   ├── lessons/                     # Lộ trình luyện tập Tuần/Ngày (2-File Daily Practice)
│   │   └── week-01-can-thuc-dai-so/
│   ├── exams/                       # Bộ đề thi vào 10 môn Toán (Hà Nội, TP.HCM, Cần Thơ,...)
│   ├── assessments/                 # Sổ tay bẫy tử thần (MISTAKE_LOG.md) & Bài test định kỳ
│   └── cheatsheets/                 # Sổ tay công thức 1 trang (Đại số 9 & Hình học 9)
│
├── public/                          # Giao diện tiếng Việt, minh họa và trình đọc
├── src/content/                     # Quét, lọc, xử lý Markdown và đóng gói học liệu
├── src/domain/                      # API tiến độ, điều hướng và xác thực Access
├── config/                          # Ngoại lệ học liệu và câu hỏi luyện nói
├── migrations/                      # SQL dùng chung cho SQLite và D1
├── scripts/                         # Bộ công cụ số hóa OCR PDF, phân loại câu hỏi & tra cứu đề thi
├── server.js                        # Express và SQLite trên máy cá nhân
├── worker.js, cloudflare.config.ts   # Worker studyhub, Static Assets, D1 và Access
├── Dockerfile & docker-compose.yml  # Đóng gói và chạy môi trường tự động
└── AGENTS.md                        # Quy chuẩn sư phạm & hướng dẫn dành cho AI Pair Programmer
```

---

## Học trên web

Mở [studyhub.thangvo.workers.dev](https://studyhub.thangvo.workers.dev). Trên màn hình **Log in to Study Hub**, Bum nhập địa chỉ Gmail đã được cấp quyền vào ô **Email**, bấm **Send login code**, mở Gmail lấy mã rồi nhập mã và bấm **Sign in**. Thành viên tài khoản Cloudflare chọn **Cloudflare**. Mỗi danh tính có tiến độ riêng; dùng cùng tài khoản trên điện thoại và máy tính để học tiếp. Bấm biểu tượng đám mây để tải thay đổi từ máy kia.

1. Mở **Hôm nay → Chọn tuần** để chọn riêng tuần Anh và Toán. Lần đầu trang đề xuất tuần mới nhất. Ngày học tính theo giờ Việt Nam.
2. Chọn môn → **Bài học**, **Tài liệu** hoặc **Luyện đề**. Có thể tìm không dấu bằng `Ctrl+K`. Bài tập về nhà nằm dưới phần trên lớp.
3. Làm trên giấy hoặc nhập nháp. Mở đáp án để tự kiểm tra, đánh dấu tiêu chí sao và nhấn **Hoàn thành**. Tích sao, hoàn thành và xem đáp án là ba thao tác độc lập.
4. Trong bài Anh, bấm vào từ trong bảng hoặc chọn cụm rồi **Lưu để ôn**. Luyện nói với Leo bằng câu hỏi biên soạn, nói trực tiếp hoặc gõ câu trả lời. Không cần mic hoặc API AI.
5. **Ghi lỗi** để hẹn ngày thử lại trong **Ôn lại**. **Tiến độ → Xuất JSON** tải bản sao cá nhân sau khi lưu xong. Khi hiện **Cần thử lại**, bấm để gửi lại hoặc chọn bản ghi khi hai thiết bị cùng sửa. Tệp JSON hiện là bản sao, chưa có chức năng nhập lại.

### Luyện nghe theo từ vựng

1. Mở **Tiếng Anh → Luyện nghe** (`#english/listening`), chọn tuần và bài hoặc **Từ đã lưu**. Trong bài Anh, bấm biểu tượng loa để nghe từng từ và câu ví dụ, hoặc **Luyện nghe** để mở đúng bộ từ của bài.
2. Chọn **Nghe từ** hoặc **Nghe câu**, bấm loa hoặc **Nghe chậm**, gõ tiếng Anh rồi nhấn **Kiểm tra**. Trang chỉ ra từ thiếu, thừa và cần sửa; bỏ qua viết hoa và dấu câu thông thường. Điểm tính theo lần gõ đầu tiên. Giọng đọc tiếng Anh do trình duyệt và thiết bị cung cấp, ưu tiên giọng cài trên máy. Không cần micro hay khóa API.
3. **Hôm nay → Luyện nghe từ vựng** mở tiếp lượt đang làm. Vị trí và điểm lưu riêng theo bộ từ và chế độ. Nếu gõ sai hoặc xem đáp án trước, vào **Ôn lại → Sổ nghe sai** để nghe lại từng mục hoặc luyện cả nhóm. **Tiến độ → Xuất JSON** bao gồm các mục này.
4. Với **DailyDictation hoặc nguồn khác**, mở nguồn nghe ở tab riêng. Gõ câu nghe được, dán câu gốc vào Study Hub rồi bấm **Lưu câu**. Bôi đen một cụm trong ô nhập và chọn **Lưu cụm đã chọn** để thêm vào sổ từ.

## Chạy local

Dùng Node.js 24 LTS và npm từ thư mục gốc. Không cần `.env`, Python, dịch vụ cloud hoặc repo khác.

```bash
npm ci
npm run dev
```

Mở [http://127.0.0.1:3000](http://127.0.0.1:3000). Một hồ sơ local trong `.data/study.sqlite`. Có thể đặt biến môi trường `PORT` và `STUDY_DB` trước khi chạy. Dữ liệu này độc lập với D1 online.

### Docker
```bash
docker compose up -d --build
```

Mở [http://127.0.0.1:3001](http://127.0.0.1:3001). Dữ liệu SQLite trong volume `study-data` được giữ khi tạo lại container. `docker compose down -v` sẽ xóa volume.

## Thêm bài và kiểm tra

- Giữ workflow trong `.antigravity/workflows/`. Thêm Markdown vào `english/lessons/week-NN-…` hoặc `math/lessons/week-NN-…`. Hỗ trợ cặp tệp ngay dưới tuần, `day-NN/`, các phần đánh số, `week-overview.md` và `homework/thu-4.md` đến `thu-7.md`. Khởi động lại server hoặc `docker compose restart app` sau khi cập nhật học liệu. Bản online cập nhật qua GitHub `main`.
- Đường dẫn tương đối tính từ tệp Markdown. Chỉ những tài liệu được phân loại trong `src/content/catalog.js` mới vào gói web. Đề kiểm tra mới trong `assessments/` cần được duyệt trước khi thêm vào danh sách. Học liệu gốc vẫn là nguồn chuẩn.
- Có thể đặt `id` ổn định trong YAML đầu tệp. Nếu đổi tên, khai báo `aliases` từ đường dẫn cũ sang mới và đặt `overrides[đường_dẫn_mới].originalPath` bằng đường dẫn đầu tiên trong `config/curriculum.json` để giữ khóa tiến độ sinh tự động. `overrides` cũng hỗ trợ `title`, `weekday` (1 = thứ hai), `rubric` gồm ba tiêu chí và `hints` theo mã bài. `config/leo.json` dùng khóa `tuần.ngày` hoặc `tuần`.
- Bộ nghe lấy từ bảng có cột IPA trong `day-NN/01-knowledge.md` (100 dòng ở tuần 1–4). Với bài theo tuần, khai báo `words` ở `overrides` của `01-knowledge.md` như tuần 5–6 (mỗi tuần 5 mục). Mỗi mục có `term`, `ipa`, `meaningVi`, `example` bằng tiếng Anh và có thể thêm `wordFamily`. Giữ nguyên dạng từ trong câu, ví dụ từ gốc `health` nhưng trong câu là `unhealthy`.
- Tuần 7 Toán ghi 6 bài trên lớp ở tổng quan nhưng có 14 bài trong tệp chính. Website giữ đủ, phân biệt với 8 bài về nhà. Với tài liệu OCR lỗi, dùng **Mở PDF gốc**.

```bash
npm run content:check
npm run build:ci
npm run test:browser
```

`content:check` báo tệp loại, cảnh báo đường dẫn/công thức/lịch và thống kê. `build:ci` chạy `npm test`, `npm run build` rồi `npm run test:worker` trên gói vừa tạo với Miniflare, Access mô phỏng và D1 tạm. `test:browser` chạy riêng trên máy có Chrome (hoặc `CHROME_CHANNEL=msedge`), SQLite tạm và hai kích thước màn hình.

## Triển khai qua GitHub → Cloudflare Workers Builds

**Workers Builds theo dõi nhánh [`main`](https://github.com/thavo914/Bum-english/tree/main) trên GitHub.** Chạy các kiểm tra trên trước khi đưa mã lên GitHub. Không deploy trực tiếp từ máy cá nhân.

Trong Cloudflare → `studyhub` → **Settings → Build**, cấu hình cho nhánh `main`:

| Thiết lập | Giá trị |
| --- | --- |
| Thư mục gốc | `/` |
| Build command | `npm run build:ci` |
| Deploy command (chỉ chạy trên Cloudflare) | `npx cf deploy --prebuilt --message GitHub:main@$WORKERS_CI_COMMIT_SHA` |
| Preview cho nhánh khác | Tắt |

Workers Builds chỉ triển khai khi các bước kiểm thử và build thành công. Kiểm tra SHA trong **Builds** và thông điệp phiên bản trong **Deployments** trùng với commit trên GitHub. Mở trang bằng cửa sổ ẩn danh để kiểm tra chuyển hướng đăng nhập. Nếu build lỗi, xem log, sửa rồi đưa thay đổi lên GitHub hoặc thử lại chính build đó khi lỗi do hạ tầng.

### Khi đã push nhưng không thấy build

Kiểm tra quyền của [Cloudflare Workers and Pages](https://github.com/settings/installations) với `Bum-english` và nhánh `main` trong **Settings → Build**. Xem commit mới nhất và lịch sử build bằng PowerShell. Cột `Trigger` cho biết nguồn kích hoạt: `manual` là chạy thủ công, kể cả khi SHA trùng với `main`.

```powershell
$sha = (git ls-remote origin refs/heads/main).Split("`t")[0]
$tag = (cf workers get studyhub | ConvertFrom-Json).id
$sha
(cf builds list --worker $tag | ConvertFrom-Json) |
  Select-Object status, build_outcome, @{N='Trigger'; E={$_.build_trigger_metadata.build_trigger_source}},
    @{N='SHA'; E={$_.build_trigger_metadata.commit_hash}}
```

Chỉ khi `$sha` đúng là commit cần phát hành và chưa có build cho SHA đó, dùng `cf builds create $tag --branch main --commit-hash $sha`. Lệnh này yêu cầu Cloudflare tải mã từ GitHub và chạy quy trình trên. Sau đó đối chiếu lại SHA ở **Deployments**.

### Cấu hình Worker và D1

Worker `studyhub` sử dụng D1 `studyhub-progress`. Mọi request đi qua Worker trước Static Assets; Worker xác minh JWT, hostname và tài khoản. Preview URL bị tắt. `ACCESS_AUD` trong `cloudflare.config.ts` phải khớp với ứng dụng Cloudflare Access **Study Hub** trên đúng hostname `studyhub.thangvo.workers.dev`. Khi chuyển ứng dụng Access, phối hợp đổi hostname với lần phát hành Worker tương ứng; khác audience sẽ trả về 403.

**Study Hub** dùng hai chính sách Allow: **Cloudflare account members** và **Study Hub - Bum** (đúng địa chỉ email, yêu cầu One-time PIN). Chỉ gắn chính sách của Bum vào **Study Hub**. Quản lý địa chỉ trong Access, không lưu email trong mã nguồn. Để thu hồi quyền, gỡ chính sách của Bum khỏi ứng dụng và thu hồi phiên đăng nhập của người học.

Sau khi `npm ci`, dùng CLI `cf` (có thể thay `cf` bằng `npx cf`). Khi có migration mới, thử `cf d1 migrations apply <id-D1-trong-cloudflare.config.ts> --local` trước, rồi mới áp dụng cùng lệnh bỏ `--local` cho D1 thật. Không cần migration khi chỉ thêm bài.

---

## 📝 Công Cụ Tra Cứu Đề Thi Tuyển Sinh Vào 10
Tra cứu 390+ câu hỏi đề thi vào 10 chính thức đã được phân loại:
```bash
# Thống kê phân bố câu hỏi
py scripts/query_registry.py --stats

# Lọc câu hỏi ngữ pháp trình độ A2
py scripts/query_registry.py --category grammar --level A2 --limit 5

# Tạo bài tập trắc nghiệm ngẫu nhiên cho Bum
py scripts/query_registry.py --category grammar --level A2 --random --limit 10 --export-quiz "english/assessments/bum-quiz.md"
```
