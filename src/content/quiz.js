// Read keys by question number, not by position: some papers print the key
// down columns and start numbering the written section again at 1.
function answerKey(source, file) {
  const key = new Map();
  function add(n, correct, explanation) {
    n = Number(n);
    if (key.has(n) || !explanation.trim()) throw Error(`${file}: trùng hoặc thiếu lời giải câu ${n}`);
    key.set(n, { correct, explanation: explanation.trim() });
  }
  for (const [, n, letter, text] of source.matchAll(/^- \*\*Câu (\d+): ([A-DFT])\b.*?\*\*(.*(?:\n[ \t]+.+)*)/gm)) {
    add(n, letter, text);
  }
  // Earlier assessments use a four-column table; two older exam papers
  // have multi-paragraph solutions ending with the selected letter.
  for (const [, n, letter, text] of source.matchAll(/^\| \*\*(\d+)\*\* \| \*\*([A-D])\*\* \| [^|\n]+ \| ([^|\n]+) \|$/gm)) {
    add(n, letter, text);
  }
  for (const [, n, text, letter] of source.matchAll(/^(?:#### Giải Question |\*\*)(\d+)(?:\.\*\*)? \([A-Z]+\).*\n([\s\S]*?)^- \*\*(?:Choose|Đáp án) ([A-D])\.\*\*/gm)) {
    add(n, letter, text);
  }
  for (const [, n, letter] of source.matchAll(/\|\s*(\d+)\.\s*(True|False|[A-D])\s*(?=\|)/g)) {
    if (key.get(Number(n))?.correct !== letter[0]) throw Error(`${file}: đáp án câu ${n} không khớp bảng`);
  }
  return key;
}

const choices = /^(?:- )?A\. (.+)\n+(?:- )?B\. (.+)\n+(?:- )?C\. (.+)\n+(?:- )?D\. (.+)$/m;
const heading = /^(?:#### Question |(?:\*\*)?(?:Question )?)(\d+)(?:[.:](?:\*\*)?|(?= |$))/gm;

export function quizSection(doc, step, source, solutions, count, render) {
  const key = answerKey(solutions, doc.path);
  // OCR inserts blank lines mid-sentence at the edge of the printed page.
  // Join prose only, after isolating the choices and the numbered questions.
  const prose = text => render(doc.kind !== 'exam' ? text : text
    .replace(/^(\*(?:Mark|Read|Choose|Look)[^*\n]+)\*\n\n([a-z].*\.)$/gm, '$1 $2*')
    .replace(/^(.{54,}[a-z0-9,%])\n\n(?=[a-z](?![.)] ))/gm, '$1 '));
  const starts = [...source.matchAll(heading)];
  if (!Number.isInteger(count) || count < 1 || count > 100 || starts.length < count || key.size !== count) {
    throw Error(`${doc.path} (${step}): cần ${count} câu, tìm thấy ${starts.length} câu và ${key.size} lời giải`);
  }
  let cursor = 0, html = '', shared;
  const questions = [];
  for (let i = 0; i < count; i++) {
    const match = starts[i], number = Number(match[1]);
    const solution = key.get(number);
    if (!solution || number !== Number(starts[0][1]) + i) throw Error(`${doc.path}: kiểm tra số câu ${number}`);
    const block = source.slice(match.index, starts[i + 1]?.index);
    const pair = 'TF'.includes(solution.correct);
    const own = block.match(choices);
    const gap = block.match(/^\*\*Question \d+\.\*\* _+$/m);
    const intro = source.slice(cursor, match.index);
    // In the final Hà Nội cloze, four numbered blanks share one option bank.
    if (gap && !shared) shared = intro.match(choices);
    const options = pair ? ['True', 'False'] : (own ?? (gap && shared))?.slice(1);
    if (!options || (pair && own)) throw Error(`${doc.path}: kiểm tra phương án câu ${number}`);
    const end = own ? own.index : block.indexOf('\n') < 0 ? block.length : block.indexOf('\n');
    html += prose(gap ? intro.replace(choices, '') : intro);
    html += `<section class="quiz-item" data-question="${number}">${prose(block.slice(0, end).trim())}</section>`;
    cursor = match.index + end + (own?.[0].length ?? 0);
    questions.push({
      number, correct: solution.correct, explanation: render(solution.explanation),
      options: options.map(raw => {
        // The original placement worksheet contains handwritten grading marks.
        const text = doc.path.endsWith('/placement-test-a1-a2.md')
          ? raw.trim().replace(/\s+(?:[+?-](?: schedule)?|\((?:bum|cau) chon\))$/, '') : raw;
        const option = render(text.trim()).trim().replace(/^<p>(.*)<\/p>$/, '$1');
        if (!option) throw Error(`${doc.path}: phương án trống câu ${number}`);
        return option;
      })
    });
  }
  html += prose(source.slice(cursor));
  doc.quizzes ??= {};
  doc.quizzes[step] = questions.map(q => q.options.length).join('');
  return { html, quiz: { questions, solutions: render(solutions) } };
}
