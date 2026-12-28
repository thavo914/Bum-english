# Repository Agent Guidelines: Study Hub (English & Math)

> [!IMPORTANT]
> **Core Directive**: Study Hub supports foundational English and math learning. Keep presentation focused on learning, without age labels or audience badges. Preserve existing Access enrollment and Gemini provider eligibility requirements; removing UI labels does not change either. Existing materials and personal histories are retained, not deleted or reset. The two subjects remain:
> 1. **English (CEFR A1–A2)**: Foundational vocabulary, grammar, and speaking confidence.
> 2. **Math (Toán Lớp 9 & Ôn Thi Vào 10)**: Core algebra & geometry mastery, anti-trap problem solving, and practice drills.

---

## 1. Target Persona & Pedagogical Principles
- **Target Persona**: Vietnamese learners rebuilding foundational English/math. Use simple, concrete examples from everyday life, games, technology, sports and study. Names in retained source exercises are not authenticated profiles.
- **Strictly Avoid**:
  - Kindergarten/toddler baby talk (*"the cute little teddy bear"*).
  - Adult corporate clichés (*"synergy"*, *"bring to the table"*, *"exceed expectations"*).
  - Overly dry, academic lecture-style exposition without concrete step-by-step examples.
- **Pedagogical Anchors**:
  - Step-by-step thinking (không nhảy cóc bước giải).
  - Highlighting traps & common mistakes (Bẫy đề thi, lỗi ẩu, quên ĐKXĐ).
  - Immediate feedback (Collapsible `<details><summary>` answer keys).
  - Daily motivation with 3-Star Scorecards (⭐ ⭐ ⭐).

---

## 2. Directory Architecture & Guidelines

### 🇬🇧 English Engine (`english/`)
- **Daily Lessons (`english/lessons/week-<N>/day-<M>/`)** - Strict 2-File System:
  1. **`01-knowledge.md`**: 5 target words (IPA + Vietnamese meaning + example), 1 grammar bite with slot formula, lively 4-line mini dialogue.
  2. **`02-exercises.md`**: Quick Check (MCQ), Sentence Builder, Mini-Translation, AI Voice Mission with Leo, collapsible Answer Key, 3-Star Scorecard.
- **Official Entrance Exams (`english/exams/`)**: PDF originals, Markdown digitizations, and `question-registry.json` database.
- **Mistake Log & Assessments (`english/assessments/`)**: Mistake tracking & placement tests.

### 📐 Math Hub (`math/`) - Dual Structure
- **Knowledge Topics (`math/topics/<topic-slug>/`)**:
  - 8 core topics for Grade 10 entrance exams (Căn thức, Hàm số $y=ax+b$, Hệ PT, PT bậc hai & Vi-ét, Toán thực tế, Hình học phẳng, Hình không gian, Bất đẳng thức).
  - Theory, standard formulas, step-by-step solving algorithms, and typical exam problem types.
- **Daily Practice Drills (`math/lessons/week-<N>/day-<M>/`)** - 2-File Daily System:
  1. **`01-knowledge.md`**: Core rule bite, step-by-step algorithm, visual/gaming analogies, and "Watch Out!" trap alerts.
  2. **`02-exercises.md`**: Part 1 Quick Check, Part 2 Step-by-step drill, Part 3 Real exam challenge, Part 4 Trap buster, collapsible Answer Key, 3-Star Scorecard.
- **Cheatsheets (`math/cheatsheets/`)**: One-page high-density summary sheets (`cong-thuc-dai-so-9.md`, `cong-thuc-hinh-hoc-9.md`).
- **Mistake Log (`math/assessments/MISTAKE_LOG.md`)**: Top 7 fatal exam traps (TRAP-01 to TRAP-07) and personal mistake journal.
- **Entrance Exams (`math/exams/`)**: Official Grade 10 Math exam papers from Hanoi, HCMC, Can Tho, etc.

---

## 3. Git & Version Control Rules
- **Do Not Auto-Commit or Auto-Push**: Keep all files in the local working tree. Never commit or push without explicit instructions from the user.
- **GitHub first for production**: Run `npm run build:ci` locally and `npm run test:browser` for UI changes. With explicit approval, commit and push to GitHub (`thavo914/Bum-english`, `main`). Cloudflare Workers Builds watches `main` for `studyhub`.
- **Only Workers Builds may deploy production**: Never run a live deploy from a local checkout. If an approved release does not trigger a build, follow the README to start Workers Builds from the same verified GitHub SHA. If CI fails, fix the cause and retry through Workers Builds or push an approved fix.
- **Verify the release**: Match GitHub `main` to the successful build and active Worker version. Check the Cloudflare Access login redirect. Report whether the push triggered the build or it was started manually.
