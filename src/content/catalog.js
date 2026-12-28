import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { analyze, plain, render, reviewExamples } from './markdown.js';
import { sections } from './sections.js';
import curriculum from '../../config/curriculum.json' with { type: 'json' };
import missions from '../../config/leo.json' with { type: 'json' };
import dictations from '../../config/dailydictation.json' with { type: 'json' };
import examCourse from '../../config/english-exam-course.json' with { type: 'json' };
import retiredEnglish from '../../config/retired-english-cards.json' with { type: 'json' };

const hash = value => createHash('sha256').update(value).digest('hex').slice(0, 20);
const collator = new Intl.Collator('vi', { numeric: true });
const normalize = file => file.split(path.sep).join('/').normalize('NFC');

function* walk(root, dir, skip) {
  const location = path.join(root, dir);
  if (fs.lstatSync(location).isSymbolicLink()) return skip(dir, 'Liên kết tượng trưng');
  for (const entry of fs.readdirSync(location, { withFileTypes: true }).sort((a,b) => collator.compare(a.name, b.name))) {
    const file = `${dir}/${entry.name}`;
    if (entry.name.startsWith('.') || entry.isSymbolicLink() || entry.name === 'node_modules') skip(file, 'Ẩn hoặc liên kết');
    else if (entry.isDirectory()) yield* walk(root, file, skip);
    else if (entry.isFile()) yield file;
  }
}

function classify(file, ext) {
  const [subject, folder, sub, ...rest] = file.split('/');
  const base = path.posix.basename(file);
  if (base === 'AGENTS.md' || !/^\.(md|pdf|png|jpe?g)$/.test(ext)) return;
  if (folder === 'assessments') {
    if (file === 'math/assessments/MISTAKE_LOG.md') return 'traps';
    if (/^(placement-test-a1-a2|test-week-\d+|test-demo-level-2)\.md$/.test(sub) && !rest.length) return 'assessment';
    return;
  }
  if (!sub || !['lessons', 'exams', 'topics', 'cheatsheets', 'documents'].includes(folder)) return;
  // Older IDE workflows kept teaching notes and attachments beside the lessons.
  if (folder === 'lessons' && rest.includes('notes')) return;
  if (ext !== '.md') return 'media';
  if (folder === 'topics' && rest.length === 1 && base === 'README.md') return 'topic';
  if (base === 'README.md') return;
  if (folder === 'exams') return sub === 'md' ? 'exam' : undefined;
  if (folder === 'cheatsheets') return 'formula';
  if (folder !== 'lessons') return 'reference';
  if (!/^week-\d+/.test(sub)) return 'other';
  if (rest[0] === 'homework') return 'homework';
  if (base === 'week-overview.md') return 'overview';
  if (/^01-(knowledge|kien-thuc)/.test(base)) return 'knowledge';
  if (/^02-(exercises|bai-tap)/.test(base)) return 'exercises';
  if (/^\d+-/.test(base)) return 'lesson';
  return 'other';
}

function examName(file) {
  const city = file.includes('ha-noi') ? 'Hà Nội' : file.includes('ho-chi-minh') ? 'TP.HCM'
    : file.includes('can-tho') ? 'Cần Thơ' : file.includes('thua-thien-hue') ? 'Thừa Thiên Huế' : '';
  const year = file.match(/20[12]\d(?=-)/)?.[0];
  if (!city || !year) return;
  const number = file.match(/-de-(?:so-)?(\d{1,2})-/)?.[1];
  return `${city} ${year} · ${file.includes('tham-khao') ? `Đề tham khảo ${number || 1}` : 'Đề thi vào 10'}`;
}

function metadata(file, kind, parsed, opts) {
  const [subject, folder, sub, dayDir] = file.split('/');
  const week = opts.week ?? (Number(sub.match(/^week-(\d+)/)?.[1]) || undefined);
  if (week !== undefined && (!Number.isInteger(week) || week < 1)) throw Error(`${file}: tuần không hợp lệ`);
  const day = Number(dayDir?.match(/^day-(\d+)$/)?.[1]) || undefined;
  const weekday = kind === 'homework' ? Number(file.match(/\/thu-([2-7])\.md$/)?.[1]) - 1 || undefined : undefined;
  const basePath = opts.originalPath ?? file;
  const id = opts.id || `${subject}-${hash(basePath)}`;
  if (typeof id !== 'string' || !/^[\w-]{1,64}$/.test(id)) throw Error(`${file}: ID không hợp lệ`);
  const paired = ['knowledge', 'exercises'].includes(kind);
  const sessionId = paired ? `s-${hash(path.posix.dirname(basePath))}` : id;
  const title = opts.title || (kind === 'exam' && examName(file)) || parsed.title
    .replace(/^(?:Kế Hoạch )?(?:Day|Week|Tuần) \d+(?: – Phần \d+)?:\s*/i, '')
    .replace(/^Homework .+?\((.+)\)$/, '$1').replace(/^Bài \d+ & Bài \d+: /, '');
  return { id, sessionId, subject, path: file, kind, title: plain(title), week, day,
    ...(opts.originalWeek && { originalWeek: opts.originalWeek }),
    ...(opts.assessmentWeek && { assessmentWeek: opts.assessmentWeek }),
    ...(opts.date && { date: opts.date }),
    weekday: opts.weekday ?? (opts.date && day ? new Date(`${opts.date}T00:00:00Z`).getUTCDay() || 7 : weekday),
    topic: folder === 'topics' ? sub : undefined, steps: [{ id: 'main', label: 'Toàn bài' }] };
}

export function catalog({ root = '.', check = false, output } = {}) {
  const files = new Map(), sources = new Map(), ids = new Set();
  const redirects = { ...curriculum.aliases };
  const docs = [], media = [], warnings = new Set(), excluded = [];
  const daily = dictations.map(({ title, level, parts, path: slug }) => {
    const match = /^(english-conversations|short-stories)\/[a-z0-9-]+\.(\d+)$/.exec(slug);
    if (!match || ids.has(`dd-${match[2]}`)) throw Error(`Bài DailyDictation không hợp lệ hoặc trùng: ${slug}`);
    const id = `dd-${match[2]}`;
    ids.add(id);
    return { id, title, level, parts, format: match[1] === 'short-stories' ? 'Truyện ngắn' : 'Hội thoại',
      url: `https://dailydictation.com/exercises/${slug}/listen-and-type` };
  });
  const skip = (file, reason) => excluded.push(`${file}: ${reason}`);
  const version = createHash('sha256');
  let examples = new Map();
  for (const subject of ['english', 'math']) for (const raw of walk(root, subject, skip)) {
    const file = normalize(raw);
    if (file === 'english/flashcards/smart-review.md') {
      const body = fs.readFileSync(path.join(root, raw), 'utf8');
      examples = reviewExamples(body);
      version.update(file).update(body);
      continue;
    }
    const ext = path.extname(file).toLowerCase();
    const kind = classify(file, ext);
    if (!kind) {
      skip(file, file.includes('/assessments/') ? 'Hồ sơ riêng hoặc chưa được duyệt' : 'Mục lục, công cụ hoặc ngoài phạm vi học');
      continue;
    }
    const bytes = fs.readFileSync(path.join(root, raw));
    version.update(file).update(bytes);
    let entry;
    if (kind === 'media') {
      if (bytes.length > 25 * 1024 * 1024) throw Error(`${file}: quá 25 MiB`);
      entry = { id: hash(file), path: file, ext };
      media.push(entry);
      output?.(`media/${entry.id}${ext}`, bytes);
    } else {
      const parsed = analyze(bytes.toString('utf8'), file);
      const opts = { ...parsed.meta, ...curriculum.overrides[file] };
      if (kind === 'traps') {
        // Publish the trap taxonomy and general checklist only; never the journal.
        const [intro, ...sections] = parsed.body.split(/(?=^## )/m);
        parsed.body = [intro.split('\n')[0], ...sections.filter(s => /^## .*(Top 7|Checklist)/i.test(s))].join('\n\n');
      }
      if (kind === 'other') warnings.add(`${file}:1: Tài liệu chưa phân loại`);
      entry = metadata(file, kind, parsed, opts);
      if (opts.originalPath && opts.originalPath !== file) redirects[opts.originalPath] = file;
      sources.set(file, { ...parsed, opts });
      docs.push(entry);
    }
    if (ids.has(entry.id) || files.has(file)) throw Error(`${file}:1: Trùng ID hoặc đường dẫn`);
    ids.add(entry.id);
    files.set(file, entry);
  }
  for (const [from, to] of Object.entries(redirects)) {
    if (!files.has(to) || files.has(from)) throw Error(`${from}: alias không hợp lệ`);
    files.set(from, files.get(to));
  }
  const vocabulary = [], quizKeys = {};
  let words = 0;
  for (const doc of docs) {
    const { body, source, opts } = sources.get(doc.path);
    const report = (snippet, message) => {
      const line = source.slice(0, Math.max(0, source.indexOf(snippet))).split('\n').length;
      warnings.add(`${doc.path}:${line}: ${message}`);
    };
    const compile = md => render(md, doc.path, files, report, check);
    const content = sections(doc, body, opts, compile, report);
    // Keep grading keys out of the public catalog and out of admin responses.
    for (const step of Object.keys(doc.quizzes ?? {})) {
      const quiz = step === 'main' ? content.quiz : content.fragments[step].quiz;
      quizKeys[`${doc.id}:${step}`] = quiz.questions.map(q => q.correct).join('');
    }
    if (doc.subject === 'english' && doc.kind === 'exercises') {
      const session = doc.day ? `${doc.week}.${doc.day}` : doc.week;
      const prompts = missions[session];
      if (Array.isArray(prompts) && prompts.length === 3 && prompts.every(pair =>
        Array.isArray(pair) && pair.length === 2 && pair.every(text => typeof text === 'string' && text.trim()))) {
        content.leo = prompts;
      } else report('', `Kiểm tra config/leo.json: cần 3 cặp câu hỏi và gợi ý ở khóa ${session}`);
      if (!content.rubric) report('', 'Thiếu 3 tiêu chí tự đánh giá cuối buổi');
      if (opts.dictation) {
        if (!daily.some(d => d.id === opts.dictation)) throw Error(`${doc.path}: bài nghe không tồn tại`);
        content.dictation = opts.dictation;
      }
    }
    if (content.words?.length) {
      doc.wordCount = content.words.length;
      if (doc.day) words += doc.wordCount;
      for (const [index, word] of content.words.entries()) {
        // Reordering a Markdown table must not reset a card's review history.
        const term = word.term.trim().toLowerCase();
        const id = hash(`${doc.id}:${term}`);
        if (vocabulary.some(card => card.id === id)) throw Error(`${doc.path}: trùng thẻ ${word.term}`);
        const key = `${doc.week}${doc.day ? `.${doc.day}` : ''}:${term}`;
        const provenance = opts.cardMetadata?.[index];
        vocabulary.push({ id, docId: doc.id, word, practice: examples.get(key),
          ...(provenance && { provenance }) });
        examples.delete(key);
      }
    }
    const stem = path.posix.basename(doc.path, '.md');
    doc.pdf = media.find(m => m.ext === '.pdf' && path.posix.basename(m.path, '.pdf') === stem &&
      m.path.startsWith(doc.path.split('/').slice(0, 2).join('/') + '/'))?.id;
    if (doc.day && !docs.some(d => d.sessionId === doc.sessionId && d.kind !== doc.kind)) report('', 'Chưa đủ cặp ngày');
    if (opts.numberedClass) {
      const overview = sources.get(`${path.posix.dirname(doc.path)}/week-overview.md`)?.body;
      const count = overview?.match(/(\d+) bài luyện trên lớp/i)?.[1];
      if (count && Number(count) !== doc.steps.length - 1) report('## 2.', `Tổng quan ghi ${count} bài trên lớp, tệp có ${doc.steps.length - 1}. Tách riêng bài về nhà.`);
    }
    output?.(`docs/${doc.id}.json`, JSON.stringify(content));
  }
  for (const key of examples.keys()) warnings.add(`english/flashcards/smart-review.md: chưa tìm thấy thẻ ${key}`);
  const aliases = Object.fromEntries(Object.keys(redirects).map(key => [key, files.get(key).id]));
  const course = docs.some(d => d.path.includes('week-07-city-traffic-connectors')) ? examCourse : undefined;
  const manifest = { version: version.update(JSON.stringify([curriculum, missions, daily, course, retiredEnglish])).digest('hex').slice(0, 16), docs, media, aliases, daily, vocabulary, quizKeys,
    ...(course && { course, retiredVocabulary: retiredEnglish.vocabulary, retiredDocs: retiredEnglish.docs }) };
  return { manifest, warnings: [...warnings], excluded, words };
}
