import fs from 'node:fs';
import path from 'node:path';
import { catalog } from '../src/content/catalog.js';
import { analyze } from '../src/content/markdown.js';

const names = { ct24: 'can-tho-2024-', ct25: 'can-tho-2025-', ct26: 'can-tho-2026-',
  hn25: 'ha-noi-2025-', hn26: 'ha-noi-2026-', hcm25: 'ho-chi-minh-2025-', hcm26: 'ho-chi-minh-2026-',
  hue23: 'thua-thien-hue-2023-', hue26: 'thua-thien-hue-2026-' };
const labels = { ct24: 'Cần Thơ · tệp 2024, đầu đề ghi 2023–2024', ct25: 'Cần Thơ 2025',
  ct26: 'Cần Thơ · tệp 2026, đầu đề ghi 2025–2026', hn25: 'Hà Nội 2025', hn26: 'Hà Nội 2026',
  hcm25: 'TP.HCM 2025', hcm26: 'TP.HCM 2026', hue23: 'Thừa Thiên Huế 2023', hue26: 'Huế 2026' };
const heading = /^(?:(?:\*\*)?Question\s+|(?:\*\*)?)(\d+)[.:](?:\*\*)?/gm;
const choices = /^(?:- )?A\. (.+)\n+(?:- )?B\. (.+)\n+(?:- )?C\. (.+)\n+(?:- )?D\. (.+)$/m;
export const compact = s => s.replace(/<\/?[^>]+>|\*|_/g, ' ').replace(/\s+/g, ' ').trim();
export function examSources() {
  const compiled = new Map();
  const { manifest } = catalog({ output: (file, value) => {
    if (file.startsWith('docs/')) compiled.set(file, JSON.parse(value));
  } });
  const exams = new Map(), questions = new Map();
  for (const [key, name] of Object.entries(names)) {
    const doc = manifest.docs.find(d => d.kind === 'exam' && d.subject === 'english' && d.path.includes(name));
    if (!doc) throw Error(`Missing original exam ${key}`);
    const raw = fs.readFileSync(doc.path, 'utf8'), parsed = analyze(raw, doc.path);
    const end = parsed.body.search(/^## .*ĐÁP ÁN/im), body = parsed.body.slice(0, end);
    const starts = [...body.matchAll(heading)], bank = compiled.get(`docs/${doc.id}.json`).quiz.questions;
    const exam = { key, doc, label: labels[key], body, raw, bank, starts };
    exams.set(key, exam);
    starts.forEach((match, i) => {
      const written = i >= bank.length, number = Number(match[1]);
      const ref = `${key}:${written ? 'w' : ''}${number}`;
      if (questions.has(ref)) throw Error(`Duplicate source ${ref}`);
      const block = body.slice(match.index, starts[i + 1]?.index).trim(), options = block.match(choices);
      const stem = block.slice(match[0].length, options?.index ?? block.length).trim();
      // Written blocks may end with the next section's instructions. Keep
      // the original question but exclude the following section header.
      const cleanStem = written ? stem.split(/\n(?:### |[IVX]+\. |THE END|B\. PHẦN)/)[0].trim() : stem;
      const question = { ref, exam: key, number, section: written ? 'written' : 'mcq', stem: cleanStem,
        options: written ? null : options?.slice(1) ?? bank[i]?.options, correct: written ? null : bank[i]?.correct,
        explanation: written ? null : bank[i]?.explanation, tail: options ? block.slice(options.index + options[0].length).trim() : '',
        block, sourceFile: doc.path, sourceLabel: labels[key] };
      if (!written && !question.correct) throw Error(`Missing verified key ${ref}`);
      questions.set(ref, question);
    });
  }
  const get = ref => {
    const question = questions.get(ref);
    if (!question) throw Error(`Unknown source question ${ref}`);
    if (['ct26:14', 'ct26:15'].includes(ref)) throw Error(`Do not label replacement signs as official: ${ref}`);
    return question;
  };
  const context = ref => {
    const q = get(ref), exam = exams.get(q.exam);
    const all = [...questions.values()].filter(item => item.exam === q.exam && item.section === 'mcq');
    const anchor = { 'hcm25:27': 23, 'hcm26:27': 23 }[ref];
    const index = all.findIndex(item => item.number === (anchor ?? q.number));
    const text = index ? all[index - 1].tail : exam.body.slice(0, exam.starts[0].index).split('</details>').at(-1).trim();
    if (!text || text.length < 80) throw Error(`Missing shared passage for ${ref}; never reconstruct it.`);
    return text;
  };
  return { manifest, exams, questions, get, context };
}
if (import.meta.main) {
  const source = examSources();
  fs.mkdirSync('.data/authoring/english', { recursive: true });
  fs.writeFileSync('.data/authoring/english/exam-inventory.json', JSON.stringify([...source.questions.values()], null, 2));
  console.log(JSON.stringify([...source.exams.values()].map(e => ({ key: e.key, label: e.label,
    mcq: e.bank.length, written: [...source.questions.values()].filter(q => q.exam === e.key && q.section === 'written').length })), null, 2));
}
