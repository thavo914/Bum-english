import { plain, vocabulary } from './markdown.js';
import { quizSection } from './quiz.js';
import { isWordType } from '../../public/js/word-types.js';
import { cardKinds, cefrLevels } from '../../public/js/card-model.js';

const tidy = text => text.trim().replace(/\n---\s*$/, '');
const answers = (title, content) => `<details>\n<summary>Đối chiếu đáp án · ${title}</summary>\n\n${content}\n\n</details>`;

function mathSections(body, doc, options) {
  const key = body.match(/^## .*Đáp Án.*\n+<details>\s*<summary>.*<\/summary>([\s\S]*?)<\/details>/im);
  if (!key) return;
  const problems = body.slice(0, key.index);
  const pattern = doc.kind === 'homework' ? /^## [^\n]*?Bài (\d+)\b(.*)$/gm : /^- \*\*Bài (\d+) (.*)$/gm;
  const starts = [...problems.matchAll(pattern)];
  const solutions = [...key[1].matchAll(/^- \*\*Bài (\d+)(?: .*?)?\*\*:/gm)];
  if (!starts.length || starts.length !== solutions.length || starts.some((m, i) => m[1] !== solutions[i][1])) return;
  const parts = starts.map((match, i) => {
    const id = `b${match[1]}`, label = `Bài ${match[1]}`;
    const question = tidy(problems.slice(match.index, starts[i + 1]?.index).replace(/\n### .+$/m, ''));
    const answer = key[1].slice(solutions[i].index, solutions[i + 1]?.index).trim();
    return { id, label, text: question, answer: answers(label, `${answer}\n\n${options.check?.[id] ?? ''}`),
      hints: options.hints?.[id] };
  });
  if (options.numberedClass) parts.unshift({ id: 'intro', label: 'Phương pháp', text: problems.slice(0, starts[0].index) });
  return parts;
}

function englishSections(body) {
  const opening = body.indexOf('<details>');
  const problems = opening < 0 ? body : body.slice(0, opening);
  const key = body.match(/<details>[\s\S]*?<\/details>/i)?.[0];
  const starts = [...problems.matchAll(/^## [^:\n]*?part\s+(\d+)\b(.*)$/gim)];
  if (!starts.length) return;
  return starts.map((match, i) => ({
    id: `p${match[1]}`, label: `Part ${match[1]}`, answer: key,
    text: tidy(problems.slice(match.index, starts[i + 1]?.index))
  }));
}

export function sections(doc, source, options, render, report) {
  let body = source;
  const extra = {};
  if (Number.isInteger(options.minutes) && options.minutes > 0 && options.minutes <= 120) extra.minutes = options.minutes;
  if (Array.isArray(options.rubric) && options.rubric.length === 3) extra.rubric = options.rubric;
  if (Number.isInteger(options.quiz) && ['assessment', 'exam'].includes(doc.kind)) {
    const at = body.search(/^## .*ĐÁP ÁN/im);
    if (at < 0) throw Error(`${doc.path}: thiếu phần đáp án`);
    const paper = quizSection(doc, 'main', body.slice(0, at), body.slice(at), options.quiz, render);
    if (Number.isInteger(options.written) && options.written > 0) doc.written = options.written;
    if (Number.isInteger(options.minutes) && options.minutes > 0 && options.minutes <= 120) paper.minutes = options.minutes;
    return paper;
  }
  if (doc.subject === 'english' && (doc.kind === 'exercises' || (doc.kind === 'assessment' && typeof options.quiz === 'object'))) {
    // The published speaking task is self-practice; keep the original files in Git.
    body = body.replace(/^Open ChatGPT.*$/gm, 'Practice the mission below with Leo:')
      .replace(/^.*hãy mở ChatGPT.*$/gim, 'Đọc nhiệm vụ và luyện nói cùng Leo bên dưới.')
      .replace(/ \(Đọc hoặc dán vào ChatGPT Voice \/ Gemini Live\)/g, '');
    const score = body.match(/^## .*(?:scorecard|Champion Badge).*$/im);
    if (score) {
      const rubric = [...body.slice(score.index).matchAll(/^- \[ \] (.+)/gm)]
        .map(m => plain(m[1]).replace(/\s*\((?:1 Star\s*)?\)$/, '').trim());
      if (rubric.length === 3) extra.rubric = rubric;
      body = tidy(body.slice(0, score.index));
    }
    if (options.quiz) {
      // New daily lessons give each part its own answers and submission.
      const [intro, ...parts] = body.split(/(?=^## Part \d+\b)/m);
      const fragments = {};
      doc.steps = parts.map(part => {
        const n = part.match(/^## Part (\d+)/)[1], id = `p${n}`;
        const at = part.indexOf('<details>');
        if (fragments[id] || at < 0) throw Error(`${doc.path}: trùng hoặc thiếu đáp án Part ${n}`);
        const text = part.slice(0, at), answer = part.slice(at);
        fragments[id] = options.quiz[id] ? quizSection(doc, id, text, answer, options.quiz[id], render)
          : { html: render(text), answer: render(answer) };
        return { id, label: `Part ${n}` };
      });
      if (!parts.length || Object.keys(options.quiz).some(id => !fragments[id]?.quiz)) throw Error(`${doc.path}: sai mã Part`);
      const html = render(intro) + Object.entries(fragments).map(([id, part]) =>
        `<div data-part="${id}">${part.html}${part.answer ?? ''}</div>`).join('');
      return { html, fragments, ...extra };
    }
    // The legacy format stops at the first shared answer key.
    if (/<details>[\s\S]*^## Part \d+\b/m.test(body)) {
      report('<details>', 'Bài có đáp án riêng từng Part cần khai báo quiz trong YAML để tách đủ các phần');
    }
  }
  if (doc.subject === 'english' && doc.kind === 'knowledge') {
    const rows = doc.day ? vocabulary(body, report) : options.words ?? [];
    if (options.cardMetadata) {
      if (!Array.isArray(options.cardMetadata) || options.cardMetadata.length !== rows.length) throw Error(`${doc.path}: thiếu dấu vết nguồn thẻ`);
      rows.forEach((word, i) => { word.exampleVi = options.cardMetadata[i].exampleVi; });
    }
    if (!Array.isArray(rows)) throw Error(`${doc.path}: words phải là danh sách từ vựng`);
    const limits = { term: 160, meaningVi: 600, example: 1200, ipa: 1200, wordFamily: 1200,
      plain: 300, level: 2, kind: 16, pattern: 300, exampleVi: 1200 };
    extra.words = rows.filter((word, i) => {
      if (word?.level !== undefined && !cefrLevels.includes(word.level)) throw Error(`${doc.path}: Level CEFR không hợp lệ của “${word.term}”`);
      if (word?.kind !== undefined && !Object.hasOwn(cardKinds, word.kind)) throw Error(`${doc.path}: nhóm thẻ không hợp lệ của “${word.term}”`);
      const valid = typeof word?.term === 'string' && /[\p{L}\p{N}]/u.test(word.term)
        && Object.entries(word).every(([k, v]) => k === 'pos' || (typeof v === 'string' && v.length <= limits[k]));
      if (!valid) report('', `Bỏ mục luyện nghe ${i + 1}: kiểm tra từ, tên trường và độ dài`);
      else {
        if (!isWordType(word.pos)) throw Error(`${doc.path}: thiếu hoặc sai từ loại của “${word.term}”`);
      }
      return valid;
    });
  }
  if (doc.subject === 'math' && ['knowledge', 'exercises'].includes(doc.kind)) {
    const score = body.split(/^## .*3-star scorecard.*$/im)[1];
    if (score && score.includes('⭐ ⭐ ⭐')) {
      extra.rubric = ['Hoàn thành cấp 1 và 2', 'Giải được các bài cấp 3',
        score.includes('Trap Buster') ? 'Hoàn thành cấp 4 và phần tìm bẫy' : 'Hoàn thành cấp 4'];
    }
  }
  if (Array.isArray(options.rubric) && options.rubric.length === 3) extra.rubric = options.rubric;
  const parts = doc.subject === 'english' && doc.kind === 'exercises' ? englishSections(body)
    : doc.kind === 'homework' || options.numberedClass ? mathSections(body, doc, options) : null;
  if (!parts && doc.kind === 'homework') report('', 'Không tách được từng bài; giữ nguyên bản');
  if (!parts) return { html: render(body), ...extra };
  doc.steps = parts.map(({ id, label }) => ({ id, label }));
  if (new Set(doc.steps.map(s => s.id)).size !== parts.length) throw Error(`${doc.path}: trùng ID câu`);
  // Keep the unsplit text available too, including instructions, references and headings.
  const fragments = Object.fromEntries(parts.map(({ id, text, answer, hints }) =>
    [id, { html: render(text), answer: answer && render(answer), hints }]));
  return { html: render(body), fragments, ...extra };
}
