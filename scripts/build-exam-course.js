// Reproducible authoring pipeline. --write replaces ONLY the approved English
// course/weekly tests after checking the immutable local pre-reset backup.
import fs from 'node:fs';
import path from 'node:path';
import { stringify } from 'yaml';
import { createHash } from 'node:crypto';
import { examSources, compact } from './exam-course-source.js';
import { weeks, written } from './exam-course-plan.js';
import { cardsByDay } from './exam-course-cards.js';

const courseId = 'english-exam-2026-12';
const backup = '.data/backups/pre-exam-course-2026-12-28';
const stage = '.data/authoring/english/course';
const source = examSources();
const output = new Map(), sourceMap = [], fullCards = [];
const allDays = weeks.flatMap(w => w.days.map((_, i) => `${w.week}.${i + 1}`));
const hash = value => createHash('sha256').update(value).digest('hex');
const date = (week, day) => new Date(Date.UTC(2026, 11, 28 + (week - 7) * 7 + day - 1)).toISOString().slice(0, 10);
const folder = week => `english/lessons/week-${String(week.week).padStart(2,'0')}-${week.slug}`;
const fm = (meta, text) => `---\n${stringify(meta).trim()}\n---\n${text.trim()}\n`;
const details = (title, content) => `<details>\n<summary>${title}</summary>\n\n${content}\n\n</details>`;
const out = (file, text) => output.set(file, text);
const relative = (from, to) => path.posix.relative(path.posix.dirname(from), to);
const relocate = (text, q, file) => text.replace(/(!?\[[^\]]*\]\()([^)]+)(\))/g, (_, a, href, b) =>
  a + (/^https?:/.test(href) ? href : relative(file, path.posix.normalize(path.posix.join(path.posix.dirname(q.sourceFile), href)))) + b);
const label = q => `${q.sourceLabel} · ${q.section === 'written' ? 'Tự luận ' : 'Câu '}${q.number}`;
const cite = (q, file) => `[${label(q)}](${relative(file, q.sourceFile)})`;
const clean = text => text.replace(/<\/?p>/g,' ').replace(/<[^>]+>/g,'').replaceAll('&amp;', '&').replaceAll('**','').replace(/\s+/g,' ').trim();
function question(ref, n, file) {
  const q = source.get(ref);
  const stem = relocate(q.stem, q, file);
  const instruction = !stem ? (/hue23:(22|23)$|hn26:(1|2)$/.test(ref) ? 'Choose the word with a different stress pattern.' :
    /hue26:(43|44)$|hue23:(24|25|26|27)$|hn25:(1|2)$/.test(ref) ? 'Choose the word whose underlined part is pronounced differently.' :
    `Chọn đáp án cho chỗ trống (${q.number}) trong văn bản gốc ở trên.`) : stem;
  return `Nguồn: ${cite(q,file)} · \`${ref}\`\n\n**Question ${n}.** ${instruction}\n\n` +
    ('TF'.includes(q.correct) ? '' : q.options.map((option,i) => `${'ABCD'[i]}. ${option}`).join('\n')) + '\n';
}
function quiz(refs, file, anchor) {
  const passage = anchor ? `### Văn bản gốc dùng chung\n\n${relocate(source.context(anchor), source.get(anchor), file)}\n\n` : '';
  // Keep the complete original text. Supply untested blanks explicitly rather
  // than silently rewriting a passage or leaving it unsolvable.
  let supplied = '';
  if (anchor) {
    const text = source.context(anchor);
    const gaps = [...text.matchAll(/\((\d+)\)\s*_+/g)].map(m => Number(m[1]));
    const other = [...new Set(gaps)].filter(n => !refs.includes(`${source.get(anchor).exam}:${n}`));
    if (other.length) supplied = `Chỗ không chấm trong lượt này (được cho sẵn): ${other.map(n => {
      const q = source.get(`${source.get(anchor).exam}:${n}`);
      return `(${n}) **${clean(q.options['ABCD'.indexOf(q.correct)])}**`;
    }).join('; ')}.\n\n`;
  }
  return {
    body: passage + supplied + refs.map((ref,i) => question(ref,i+1,file)).join('\n'),
    answer: details('Đáp án & giải thích · chỉ mở sau khi làm', refs.map((ref,i) => {
      const q = source.get(ref);
      return `- **Câu ${i+1}: ${q.correct}** ${clean(q.explanation)}`;
    }).join('\n'))
  };
}
function dictionary(refs, file) {
  const dictionaryRef = refs.find(r => /hcm(?:25|26):w3[56]/.test(r));
  if (!dictionaryRef) return '';
  const q = source.get(dictionaryRef), exam = source.exams.get(q.exam);
  const begin = exam.body.indexOf(q.exam === 'hcm26' ? 'VI. Look at the entry' : 'VI. Look at the entry');
  const first = [...source.questions.values()].find(item => item.ref === `${q.exam}:w35`);
  const end = exam.body.indexOf(first.block);
  if (begin < 0 || end <= begin) throw Error(`Missing dictionary entry ${dictionaryRef}`);
  return relocate(exam.body.slice(begin,end),q,file) + '\n\n';
}
function writtenPart(refs, file) {
  return {
    body: dictionary(refs,file) + refs.map((ref,i) => {
      const q = source.get(ref);
      if (!written[ref]) throw Error(`Missing authored written answer ${ref}`);
      return `**Bài ${i+1}.** ${relocate(q.stem,q,file)}\n\nNguồn: ${cite(q,file)} · \`${ref}\``;
    }).join('\n\n'),
    answer: details('Đáp án tham khảo từng bước · chấp nhận cách diễn đạt tương đương', refs.map((ref,i) =>
      `**Bài ${i+1}:** ${written[ref][0]}\n\n1. Nhận diện dấu hiệu/vị trí trong câu.\n2. ${written[ref][1]}\n3. Đọc lại cả câu để so nghĩa và kiểm tra chính tả.`).join('\n\n'))
  };
}
const listening = [
  ['dd-1400','Cafeteria Menu','english-conversations/96-cafeteria-menu.1400',1,6],
  ['dd-1400','Cafeteria Menu','english-conversations/96-cafeteria-menu.1400',7,13],
  ['dd-422','What Did You Do Yesterday?','english-conversations/24-what-did-you-do-yesterday.422',1,6],
  ['dd-422','What Did You Do Yesterday?','english-conversations/24-what-did-you-do-yesterday.422',7,13],
  ['dd-35','School','short-stories/26-school.35',1,8],
  ['dd-35','School','short-stories/26-school.35',9,16],
  ['dd-35','School','short-stories/26-school.35',17,24],
  ['dd-35','School','short-stories/26-school.35',25,32]
];
const listenLabel = n => {
  const [, title, slug, a,b] = listening[n % listening.length];
  return `[${title} · phần ${a}–${b}](https://dailydictation.com/exercises/${slug}/listen-and-type)`;
};
function input(index, friday) {
  return `## Session 1 · INPUT — 20 phút độc lập

| Phút | Việc làm |
| --- | --- |
| 1–7 | Nghe chép A2: ${listenLabel(index)}. Chọn 5–8 câu trong cụm phần này; tối đa 3 lần nghe/câu. Dừng đúng giờ, không cần xong cả bài. |
| 8–10 | ${index > 1 ? `Nghe không nhìn chữ bài của **hai buổi học trước**: ${listenLabel(index-2)}.` : 'Chưa có bài của hai buổi trước: nghe lại 2 câu vừa chép, không nhìn chữ.'} Đọc đuổi theo cụm \`/\`. |
| 11–16 | Smart Review (FSRS 90%): ưu tiên thẻ đến hạn của cả vocab, grammar, structure. Nếu chưa hết, dừng lúc phút 20 và hôm sau không thêm thẻ cho đến khi giảm tải. |
| 17–20 | ${friday ? '**0 thẻ mới**. Ôn sổ tay 4 grammar + 4 structure của tuần ở dưới.' : 'Đọc 6 thẻ trong bảng, che cột nghĩa rồi tự nhớ lại: **4 vocab + 1 grammar + 1 structure**.'} |

${friday ? 'Hôm nay không nhặt thêm thẻ mới từ chép chính tả.' : 'Chỉ lưu tối đa 2 cụm khó nghe cá nhân (A2): tổng ≤ 8 thẻ mới/ngày. Nếu còn nhiều thẻ đến hạn, bỏ phần thêm mới.'}
Các khối nghe A2 được tái dùng có chủ đích sau 8 buổi; không coi một khối đã nghe là “bài mới”. Nếu đã thuộc, dùng một audio A2 do gia đình tải lên Audio Hub và tự chọn 5–8 câu. Không có audio mới được tạo hay tải về bởi giáo trình.
`;
}
const rubric = ['Hoàn thành hai phiên đúng giới hạn thời gian', 'Đối chiếu đáp án và ghi ít nhất một điều cần sửa', 'Tự viết và đọc to, không chép nguyên câu mẫu'];
const scorecard = `### 3-Star Scorecard\n\n- ⭐ ${rubric[0]}.\n- ⭐ ${rubric[1]}.\n- ⭐ ${rubric[2]}.\n\nChỉ tự tick sau khi thực sự hoàn thành; giáo trình không tự chấm, tạo streak hay đổi trạng thái lỗi.`;
const missions = {};
for (const week of weeks) {
  // Authoring keys and paths retain their original 7–10 identities. Visible
  // numbering starts at 1 without changing document/session/card IDs.
  const displayWeek = week.week - 6;
  const numbering = { week: displayWeek, originalWeek: week.week };
  const weekCards = [];
  for (let index = 0; index < week.days.length; index++) {
    const [rawTitle,p1,writtenRefs,p3,anchor1,anchor3,rematch] = week.days[index], day = index+1;
    const session = `${week.week}.${day}`, globalIndex = allDays.indexOf(session), friday = day === 5;
    const displaySession = `${displayWeek}.${day}`, title = friday ? `Mini-Test ${displayWeek}` : rawTitle;
    const base = `${folder(week)}/day-${String(day).padStart(2,'0')}`;
    const file = `${base}/02-exercises.md`, knowledgeFile = `${base}/01-knowledge.md`;
    const cards = cardsByDay[session] ?? [];
    if (cards.length !== (friday ? 0 : 6) || (!friday && cards.map(c=>c.kind).join() !== 'vocab,vocab,vocab,vocab,grammar,structure')) throw Error(`Invalid card allocation ${session}`);
    const selected = [...p1,...writtenRefs,...(p3 ?? [])];
    for (const card of cards) if (!selected.includes(card.ref)) throw Error(`Card not in day's exam selection ${session}: ${card.ref}`);
    const q1 = quiz(p1,file,anchor1), wp = writtenPart(writtenRefs,file);
    const q3 = p3 && quiz(p3,file,anchor3);
    const cardMetadata = cards.map(({ref,exampleVi}) => {
      const q = source.get(ref);
      return { ref, exampleVi, courseId, day: displaySession, date: date(week.week,day), exam: q.sourceLabel,
        path: q.sourceFile, question: q.number, section: q.section,
        answerStatus: q.exam === 'hcm26' ? 'Study Hub reference answer; PDF has questions only' : 'Source key checked; written models editorial' };
    });
    const table = ['| Word | Type | IPA | Meaning | Example | Plain English | Level | Card kind | Pattern |',
      '| --- | --- | --- | --- | --- | --- | --- | --- | --- |',
      ...cards.map(c => `| ${[`**${c.term}**`,c.pos,c.ipa,c.meaningVi,c.example,c.plain,c.level,c.kind,c.pattern].map(s=>s.replaceAll('|','/')).join(' | ')} |`)].join('\n');
    const dailyRule = cards.find(c=>c.kind==='grammar'), pattern = cards.find(c=>c.kind==='structure');
    const summary = friday ? `## Sổ tay 1 trang — chỉ ôn, không tạo ID mới\n\n${weekCards.filter(c=>c.kind !== 'vocab').map(c=>
      `- **${c.kind}: ${c.term}** — ${c.meaningVi} Khung: \`${c.pattern}\`.`).join('\n')}` :
      `## Sáu thẻ rút từ chính câu hỏi hôm nay\n\n${table}

IPA áp dụng cho từ/cụm; dấu “—” ở thẻ quy tắc/khung câu là không áp dụng. CEFR là ước lượng biên soạn, không phải nhãn chính thức của đề. Ví dụ là trích câu/đoạn nguồn, hoặc câu đã điền/viết lại theo đáp án tham khảo.

### Dấu vết nguồn và bản dịch

${cards.map((c,i)=> `- **${c.term}**: ${cite(source.get(c.ref),knowledgeFile)} · \`${c.ref}\`. Việt: ${c.exampleVi}`).join('\n')}

## Grammar bite — làm chậm để tránh bẫy

**${dailyRule.term}**: ${dailyRule.meaningVi}

1. Khoanh dấu hiệu và xác định chỗ trống là từ loại nào hoặc nối ý gì.
2. Tách câu thành các cụm chủ ngữ / động từ / phần bổ sung, rồi chọn khung: \`${dailyRule.pattern}\`.
3. Điền thử và đọc lại: đúng thì, đúng người, đúng ý gốc chưa?

**Watch out!** Đừng chỉ dịch từ khóa rồi đoán đáp án. ${dailyRule.meaningVi}

### Khung thay slot

\`${pattern.pattern}\`

Câu nguồn: **${pattern.example}** Thay một chi tiết thành chuyện game, bóng đá hoặc trường của em; đừng đổi mọi slot cùng lúc.

### Mini dialogue — luyện tập tự biên soạn, không phải câu đề thi

**Leo:** What pattern can you use today?

**Learner:** ${pattern.example}

**Leo:** Can you change one detail to talk about your school or your game?

**Learner:** Let me try. I will say my own sentence.

Leo ở đây là vai luyện đọc/nói và các câu hỏi có sẵn; không cần AI để học bài. Phân tích Gemini là công cụ tùy chọn trong ứng dụng dành cho người từ 18 tuổi, chỉ gửi nội dung khi người dùng chủ động xác nhận.`;
    weekCards.push(...cards);
    out(knowledgeFile, fm({ ...numbering, date: date(week.week,day), minutes:20, courseId, cardMetadata },
      `# Tuần ${displayWeek} · Ngày ${day}: ${title}\n\n**Ngày học: ${date(week.week,day)} · ${friday ? '0' : '6'} thẻ mới.** Hai phiên độc lập; Input không cần chờ Output.\n\n${input(globalIndex,friday)}\n${summary}\n\n[Chuyển sang Output](02-exercises.md)`));
    const personal = friday ?
      `Viết đoạn **50–60 từ** về việc đi học, thói quen game hoặc kế hoạch cuối tuần; dùng **ít nhất 2 structure** trong sổ tay tuần. Dành 3 phút viết, 1 phút đọc to, 1 phút kiểm tra từ và tự chấm sao. Đây là bài sản sinh tự biên soạn, không phải câu thi gốc.` :
      `Viết **2 câu cá nhân hóa** về game, bóng đá hoặc trường học theo \`${pattern.pattern}\`.
Đánh dấu cụm đọc bằng \`/\`, đọc to 3 lượt. Hai câu phải do em viết, không chép ví dụ.

1. Câu 1: thay chủ ngữ hoặc hoạt động trong khung.
2. Câu 2: thêm bối cảnh thật của em nhưng giữ đúng quy tắc **${dailyRule.term}**.
3. Hỏi Leo theo 3 gợi ý có sẵn hoặc nhờ người nhà nghe; không cần AI tạo sinh.`;
    const content = `# Tuần ${displayWeek} · Ngày ${day}: ${title}

**${date(week.week,day)} · SESSION 2: OUTPUT — đúng 20 phút.** [Mở phiên Input](01-knowledge.md).
${friday ? 'Mini-Test 12 câu nguồn thật: 8 trắc nghiệm + 4 tự luận. 15 phút làm và đối chiếu; 5 phút sản sinh cuối.' : '14 phút câu thi thật + 6 phút nói/viết. Đọc toàn bộ văn bản/hình được cung cấp, không đoán theo tên dạng bài.'}
Đề TP.HCM 2026 chỉ có câu hỏi trong PDF; đáp án gắn nhãn **tham khảo Study Hub**, không nhận là đáp án chính thức.
${rematch ? `Rematch theo sổ lỗi: **${rematch}**. Ngày thường chú ý dấu hiệu thời gian/giới từ ở câu cuối Part 1; ngày đọc hiểu nối Rematch sang câu tự luận cùng buổi. ERR-07 được luyện trực tiếp ở Tuần 4 qua “look them up” và đại từ trong bài đọc. Sổ lỗi vẫn giữ nguyên; chỉ cập nhật sau bài làm thật.` : 'Tự chấm mỗi câu tự luận đúng đủ ý = 1 điểm. Tổng /12 = điểm trắc nghiệm /8 + tự chấm /4; không coi /8 là /12.'}

## Part 1 · ${friday ? '8 câu trắc nghiệm · 9 phút' : 'Quick Check · 5 câu · 5 phút'}

${q1.body}

${q1.answer}

## Part 2 · ${friday ? '4 câu tự luận · 6 phút, gồm đối chiếu nhanh' : '3 câu tự luận · 5 phút'}

${wp.body}

${wp.answer}

${q3 ? `## Part 3 · Mini-task từ đề thật · 4 phút

${q3.body}

${q3.answer}

## Part 4 · Sản sinh Nói/Viết & Check-out · 6 phút` : '## Part 3 · Sản sinh Nói/Viết & Check-out · 5 phút'}

${personal}

${details('Tự đối chiếu phần sản sinh (không có một đáp án duy nhất)', `- ${friday ? 'Đủ 50–60 từ và ít nhất 2 khung câu của tuần.' : 'Hai câu khác ví dụ, có đủ chủ ngữ và động từ, đúng khung.'}\n- Đọc thành tiếng, không chỉ nhìn câu trong đầu.\n- Ghi 1 câu sai → cách sửa → lý do vào sổ lỗi cá nhân. Không đánh dấu Mastered chỉ vì đã đọc đáp án.`)}

${scorecard}
`;
    const quizMeta = { p1: p1.length, ...(p3 && {p3: p3.length}) };
    out(file, fm({ ...numbering, date: date(week.week,day), minutes:20, courseId, quiz: quizMeta,
      dictation: listening[globalIndex % listening.length][0], rubric },content));
    if (friday) {
      // Same source slice, separate optional assessment route; no extra cards.
      const assessmentFile = `english/assessments/test-week-${String(week.week).padStart(2,'0')}.md`;
      out(assessmentFile, fm({ assessmentWeek:displayWeek, quiz: {p1:8}, minutes:20, rubric },
        content.replaceAll('](01-knowledge.md)', `](${relative(assessmentFile,knowledgeFile)})`)
          .replace(/\]\(([^):]+\.md)\)/g, (match, href) => href.startsWith('../lessons/') ? match :
            `](${relative(assessmentFile,path.posix.normalize(path.posix.join(path.posix.dirname(file),href)))})`)
          .replace(/!\[([^\]]*)\]\(([^)]+)\)/g, (_,alt,href) => `![${alt}](${relative(assessmentFile,path.posix.normalize(path.posix.join(path.posix.dirname(file),href)))})`)));
    }
    missions[displaySession] = [
      ['What did you learn today?', friday ? 'I reviewed four patterns and checked my mistakes.' : pattern.example],
      ['Can you use a pattern to talk about school or football?', 'I will change one detail and say my own sentence.'],
      ['Which mistake do you want to fix?', 'I will check the verb and the meaning before I choose.']
    ];
    const provenance = { session:displaySession, originalSession:session, date: date(week.week,day), knowledgeFile, exerciseFile: file,
      cards: cards.map((c,i)=>({ term:c.term, ref:c.ref, kind:c.kind, source:cardMetadata[i] })),
      p1, written:writtenRefs, p3: p3??[], anchor1, anchor3, rematch:rematch??null };
    sourceMap.push(provenance);
    fullCards.push(...cards.map((c,i)=>({ ...c, provenance:cardMetadata[i] })));
  }
  const overview = `${folder(week)}/week-overview.md`;
  out(overview, fm(numbering, `# Tuần ${displayWeek}: ${week.title}

**${date(week.week,1)} → ${date(week.week,5)} · 5 ngày × 40 phút = 200 phút · 24 thẻ mới.**
Mỗi ngày tách **20 phút INPUT** và **20 phút OUTPUT**; có thể học cách nhau nhiều giờ. Thứ Sáu 0 thẻ mới.

| Ngày | Lịch | Input | Output |
| --- | --- | --- | --- |
${week.days.map(([title],i)=>`| ${date(week.week,i+1)} | ${title} | [20 phút](day-0${i+1}/01-knowledge.md) | [20 phút](day-0${i+1}/02-exercises.md) |`).join('\n')}

## Checkpoint cuối tuần

- Tự cộng 8 trắc nghiệm + 4 tự luận = /12; ≥ 9/12 là tín hiệu xem lại lỗi, không phải tự động đổi toàn bộ lỗi sang Mastered.
- Chỉ người học/người nhà xác nhận lỗi đã được giải đúng. Lỗi sai thật mới đưa vào hàng chờ Rematch tuần sau.
- Mỗi buổi chỉ có 6 thẻ chuẩn trong thư viện chung; tối đa 2 thẻ nghe cá nhân. Không bơm 96 thẻ vào bộ thẻ cá nhân.
- Nguồn năm thi theo đầu đề PDF. Cần Thơ tệp 2024 thực tế ghi 2023–2024; tệp 2026 ghi 2025–2026.
`));
}
out('config/english-exam-course.json', JSON.stringify({ id:courseId, starts:'2026-12-28', ends:'2027-01-22',
  numbering:'from-one-v1', defaultWeek:1,
  weeks: weeks.map(w=>({week:w.week-6,originalWeek:w.week,title:w.title})), days:sourceMap },null,2)+'\n');
out('english/flashcards/smart-review.md', '# Smart Review · giáo trình đề thi Tuần 1–4\n\n96 thẻ học liệu chung được biên soạn trong bảng 9 cột của 16 ngày Thứ Hai–Thứ Năm. Metadata, bản dịch và nguồn nằm ngay trong bài ngày. Thứ Sáu chỉ ôn các ID sẵn có, không sinh thẻ mới. Đường dẫn tệp 7–10 được giữ để bảo toàn ID/lịch sử; nhãn tuần hiển thị là 1–4.\n');
const old = JSON.parse(fs.readFileSync('test/fixtures/legacy-course.json','utf8'));
out('config/retired-english-cards.json',JSON.stringify({
  note:'Retired seed identities only. Never offer unreviewed retired cards as a new course.',
  docs:old.docs, vocabulary:old.vocabulary
})+'\n');
for (const [file,text] of output) {
  fs.mkdirSync(path.dirname(`${stage}/${file}`),{recursive:true});
  fs.writeFileSync(`${stage}/${file}`,text);
}
fs.writeFileSync('.data/authoring/english/cards.json',JSON.stringify(fullCards,null,2)+'\n');
if (process.argv.includes('--write')) {
  if (!fs.existsSync(`${backup}/catalog.json`)) throw Error('Missing pre-reset backup');
  const approved = old.docs.map(d=>d.path);
  for (const file of approved) {
    if (!fs.existsSync(file)) continue; // safe reruns after replacement
    if (fs.readFileSync(file,'utf8') !== fs.readFileSync(`${backup}/${file}`,'utf8')) throw Error(`User changed ${file}; refusing to delete`);
  }
  for (const file of approved) if (fs.existsSync(file)) fs.unlinkSync(file);
  const oldDirectories = [...new Set(approved.filter(file=>file.startsWith('english/lessons/'))
    .flatMap(file=>[path.posix.dirname(file),file.split('/').slice(0,3).join('/')]))].sort((a,b)=>b.length-a.length);
  // Remove only now-empty approved day/week directories. Never recurse over
  // unknown files, teaching notes or other work.
  for (const directory of oldDirectories) if (fs.existsSync(directory) && !fs.readdirSync(directory).length) fs.rmdirSync(directory);
  for (const [file,text] of output) {
    fs.mkdirSync(path.dirname(file),{recursive:true});
    fs.writeFileSync(file,text);
  }
  const curriculum = JSON.parse(fs.readFileSync('config/curriculum.json','utf8'));
  for (const key of Object.keys(curriculum.overrides)) if (key.startsWith('english/lessons/')) delete curriculum.overrides[key];
  fs.writeFileSync('config/curriculum.json',JSON.stringify(curriculum,null,2)+'\n');
  fs.writeFileSync('config/leo.json',JSON.stringify(missions,null,2)+'\n');
}
console.log(`Prepared ${sourceMap.length} days, ${fullCards.length} cards and ${output.size} outputs; write=${process.argv.includes('--write')}. SHA256 cards=${hash(JSON.stringify(fullCards))}`);
