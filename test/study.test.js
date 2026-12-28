import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { legacyCatalog as catalog } from './helpers/legacy-catalog.js';
import { render } from '../src/content/markdown.js';
import { quizSection } from '../src/content/quiz.js';
import { progress } from '../src/domain/progress.js';
import { route } from '../src/domain/routes.js';
import { dayKey, schedule, fold } from '../public/js/common.js';
import { compareDictation } from '../public/js/dictation.js';
import { analyzePart, glossary as transcriptWords, phrasePattern, selectedPhrase, transcriptParts } from '../public/js/language.js';
import { isWordType } from '../public/js/word-types.js';
import { gapFeedback, question, reviewMaterial, reviewQueue, reviewStage } from '../public/js/review.js';

const built = new Map();
const { manifest, warnings } = catalog({ output(file, data) {
  if (file.endsWith('.json')) built.set(path.basename(file, '.json'), JSON.parse(data));
} });
const { docs, media } = manifest;
const homework = docs.find(d => d.week === 7 && d.weekday === 3);
const inClass = docs.find(d => d.week === 7 && d.kind === 'knowledge');

test('Reads day pairs, weekly exceptions and real homework; no answer duplicates', () => {
  const english = docs.filter(d => d.subject === 'english' && d.kind === 'knowledge');
  const daily = english.filter(d => d.day && d.week <= 4);
  assert.equal(daily.length, 20);
  for (const d of english) {
    const exercises = docs.find(a => a.sessionId === d.sessionId && a.kind === 'exercises');
    assert.ok(exercises, d.path);
    const { leo, rubric } = built.get(exercises.id);
    assert.equal(leo?.length, 3, exercises.path);
    assert.equal(rubric?.length, 3, exercises.path);
    if (d.day) assert.equal(d.wordCount, 5, d.path);
  }
  const w4 = english.find(d => d.week === 4 && d.day === 1);
  const health = built.get(w4.id).words.find(w => w.term === 'health');
  assert.match(health.wordFamily, /unhealthy/);
  assert.match(health.example, /unhealthy/);
  const math = docs.filter(d => d.subject === 'math' && d.week <= 7);
  assert.equal(math.filter(d => d.week === 3 && d.kind === 'lesson').length, 4);
  const assignments = math.filter(d => d.kind === 'homework');
  assert.equal(assignments.length, 12);
  assert.ok(assignments.every(d => d.steps.length === 2 && d.weekday >= 3 && d.weekday <= 6));
  assert.equal(inClass.steps.filter(s => s.id.startsWith('b')).length, 14);
  assert.ok(warnings.some(w => /6 bài.+14/.test(w)));
  assert.match(built.get(inClass.id).fragments.b7.html, /Hai ô tô/);
  const b7 = built.get(homework.id).fragments.b7;
  assert.match(b7.html, /tủ lạnh/);
  assert.doesNotMatch(b7.html + b7.answer, /Bài 8|xe máy/);
  assert.equal(b7.hints.length, 3);
  assert.match(b7.answer, /\\begin\{cases\}.*\\\\ 0\{,\}18x/);
  assert.ok(new Set(docs.map(d => d.topic).filter(Boolean)).size >= 12);
});

test('Week 1 preserves study keys, grades five questions per day and links directly to math stages', () => {
  const week = docs.filter(d => d.week === 1);
  const lessons = week.filter(d => d.subject === 'english' && d.kind === 'knowledge');
  assert.deepEqual(lessons.map(d => d.day), [1, 2, 3, 4, 5]);
  assert.equal(lessons[0].id, 'english-a369afc3ecbec2a59628');
  assert.equal(new Set(lessons.flatMap(d => built.get(d.id).words.map(w => w.term))).size, 25);
  for (const d of lessons) {
    const practice = week.find(p => p.sessionId === d.sessionId && p.kind === 'exercises');
    if (d.day === 1) assert.equal(practice.id, 'english-321e5ab9c64298431364');
    assert.deepEqual(practice.steps.map(s => s.id), ['p1', 'p2', 'p3', 'p4']);
    const { fragments, html } = built.get(practice.id);
    assert.doesNotMatch(html, /<strong>Câu 1: [A-D]|ChatGPT|Gemini/);
    assert.match(manifest.quizKeys[`${practice.id}:p1`], /^[A-D]{5}$/);
    for (const q of fragments.p1.quiz.questions) {
      assert.equal(new Set(q.options).size, 4);
      assert.match(q.explanation, /[À-ỹ]/u);
    }
    const keys = ['p2', 'p3', 'p4'].map(id => fragments[id].answer);
    assert.equal(new Set(keys).size, 3);
    for (const answer of keys) assert.match(answer, /<details>\s*<summary>.+<\/summary>[\s\S]+<\/details>/);
  }
  const math = week.filter(d => d.subject === 'math');
  const pair = math.filter(d => ['knowledge', 'exercises'].includes(d.kind));
  assert.deepEqual(pair.map(d => d.id), ['math-f6b92b744a98ca763fe1', 'math-f2c54433b589b795c191']);
  for (const d of pair) {
    assert.deepEqual(d.steps.map(s => s.id), ['main']);
    assert.equal(built.get(d.id).rubric.length, 3);
  }
  const overview = built.get(math.find(d => d.kind === 'overview').id);
  const links = [...overview.html.matchAll(/#read\/([^?"]+)\?at=([^"]+)/g)];
  assert.equal(links.filter(([, id]) => id === pair[1].id).length, 5);
  for (const [, id, anchor] of links) {
    assert.ok(built.get(id).html.includes(`id="s-${decodeURIComponent(anchor)}"`), anchor);
  }
});

test('Week 6 has five sessions, keeps the previous study keys and links to the real reading passage', () => {
  const lessons = docs.filter(d => d.subject === 'english' && d.week === 6 && d.kind === 'knowledge');
  assert.deepEqual(lessons.map(d => d.day), [1, 2, 3, 4, 5]);
  const vocab = lessons.map(d => built.get(d.id).words.map(w => w.term));
  const targets = new Set(vocab.slice(0, 4).flat());
  assert.equal(targets.size, 20);
  assert.ok(vocab[4].every(term => targets.has(term)));
  for (const lesson of lessons) {
    const exercises = docs.find(d => d.sessionId === lesson.sessionId && d.kind === 'exercises');
    const { fragments, dictation } = built.get(exercises.id);
    assert.deepEqual(exercises.steps.map(s => s.id), ['p1', 'p2', 'p3', 'p4', 'p5']);
    assert.equal(fragments.p1.quiz.questions.length, 5);
    assert.equal(fragments.p4.quiz.questions.length, 2);
    assert.match(fragments.p2.answer, /<details>/);
    assert.doesNotMatch(fragments.p2.answer, /Câu 1:/);
    assert.ok(manifest.daily.some(d => d.id === dictation));
  }
  const legacy = 'english/lessons/week-06-future-tech-linearthinking/';
  assert.equal(lessons[3].id, 'english-6cee983822f95ccf374b');
  assert.equal(manifest.aliases[legacy + '01-knowledge.md'], lessons[3].id);
  assert.equal(manifest.aliases[legacy + '02-exercises.md'], 'english-544464ee178f33b2cebf');
  const [, paper, section] = built.get(lessons[3].id).html.match(/#read\/([^?"]+)\?at=([^"]+)/);
  assert.ok(built.get(paper).html.includes(`id="s-${section}"`));
  const assessment = built.get(docs.find(d => d.path.endsWith('/test-week-06.md')).id);
  assert.equal(assessment.minutes, 45);
  assert.equal(assessment.quiz.questions.length, 20);
  assert.match(assessment.html, /<ol start="29">/);
  assert.match(assessment.quiz.solutions, /Bus E2 leaves at 7:45/);
});

test('Exam compilation keeps passages, signs, phonetics, shared choices and separate written sections', () => {
  const papers = docs.filter(d => d.subject === 'english' && ['exam', 'assessment'].includes(d.kind));
  for (const paper of papers) {
    const { quiz, html } = built.get(paper.id);
    assert.ok(quiz?.questions.length, paper.path);
    assert.doesNotMatch(html, /<h2[^>]*>[^<]*ĐÁP ÁN|Giải thích trắc nghiệm/);
    assert.equal([...html.matchAll(/data-question=/g)].length, quiz.questions.length);
    for (const q of quiz.questions) {
      assert.ok(q.options[('TF'.includes(q.correct) ? 'TF' : 'ABCD').indexOf(q.correct)]);
      assert.match(q.explanation, /[À-ỹ]/u, `${paper.path}: câu ${q.number}`);
    }
  }
  const read = name => built.get(papers.find(d => d.path.includes(name)).id);
  assert.doesNotMatch(JSON.stringify(read('placement-test').quiz.questions.map(q => q.options)), / chon\)| [+\-?]/);
  const hanoi = read('ha-noi-2025');
  assert.match(hanoi.quiz.questions[0].options[0], /<u>ed<\/u>/);
  assert.match(hanoi.html, /data-question="29"[^]*?<img[^]*?\/api\/media/);
  assert.match(hanoi.html, /Items are then delivered/);
  for (const q of hanoi.quiz.questions.slice(36)) assert.match(q.options[3], /hundreds of products/);
  const saigon = read('ho-chi-minh-2026');
  assert.deepEqual(saigon.quiz.questions[22].options, ['True', 'False']);
  assert.equal(saigon.quiz.questions[22].correct, 'F');
  assert.match(saigon.html, /Brenda wishes she/);
  assert.match(saigon.quiz.solutions, /had her own locker/);
  const cantho = read('can-tho-2026');
  assert.equal(cantho.quiz.questions.length, 28);
  assert.match(cantho.html, /B. PHẦN TỰ LUẬN/);
  assert.match(cantho.quiz.questions[12].explanation, /bảng cuối PDF/i);
});

test('Compilation fails instead of silently grading a missing option or mismatched key', () => {
  const compile = (source, solutions) => quizSection({ path: 'test.md' }, 'main', source, solutions, 1, s => s);
  const solution = '- **Câu 1: A** Vì đây là kế hoạch.';
  assert.throws(() => compile('#### Question 1\n- A. planned', solution), /phương án câu 1/);
  assert.throws(() => compile('#### Question 1', `${solution}\n| 1. C |`), /không khớp bảng/);
});

test('Listening uses lesson vocabulary and curated weekly examples, not arbitrary bold phrases', () => {
  const decks = docs.filter(d => d.wordCount && d.week <= 6);
  assert.equal(decks.length, 26);
  for (const d of decks) {
    assert.equal(d.subject, 'english');
    assert.equal(d.kind, 'knowledge');
    const { words } = built.get(d.id);
    assert.equal(words.length, d.wordCount);
    assert.ok(words.every(w => w.term && w.example && w.meaningVi && w.ipa), d.path);
  }
  const w6 = built.get(decks.find(d => d.week === 6 && d.day === 4).id).words;
  assert.equal(w6.length, 5);
  assert.match(w6.find(w => w.term === 'pick up').example, /pick up the phone/);
});

test('Target types follow the lesson sense and stay out of the term, review key and word family', () => {
  const bank = manifest.vocabulary;
  for (const w of [...bank.map(c => c.word), ...transcriptWords]) assert.ok(isWordType(w.pos), w.term);
  const first = term => bank.find(c => c.word.term === term);
  const predict = first('predict');
  assert.equal(predict.id, 'a562bb03a12445be8091');
  assert.equal(predict.word.pos, 'v');
  assert.equal(predict.word.wordFamily, 'prediction (n), predictable (adj)');
  assert.equal(reviewMaterial(predict).gap, 'I ______ that our team will win.');
  for (const [term, pos] of Object.entries({
    health: 'n', care: 'n/v', scored: 'v', empty: 'adj', usually: 'adv', 'set up': 'phrasal verb',
    'run out of': 'phrasal verb', 'in person': 'adv phrase', 'count me in': 'idiom', 'save energy': 'collocation'
  })) assert.equal(first(term).word.pos, pos, term);
  for (const [week, pos] of [[1, 'n'], [3, 'n/v']]) {
    const lesson = docs.find(d => d.week === week && d.day === 5 && d.wordCount);
    assert.equal(bank.find(c => c.docId === lesson.id && c.word.term === 'challenge').word.pos, pos);
  }
});

test('Each lesson card has one unambiguous choice and a bilingual prompt for the exact target', () => {
  const deck = manifest.vocabulary.map(c => ({ ...c, ...reviewMaterial(c) }));
  for (const card of deck) {
    const term = card.word.term;
    assert.ok(card.pattern && card.plain && card.exampleVi && card.sentence.includes(' / '), term);
    assert.ok(card.gap?.includes('______') && !phrasePattern(term).test(card.gap), term);
    assert.ok(!phrasePattern(term).test(card.exampleVi), term);
    const { choices } = question(card, deck, 'choice');
    assert.equal(choices.length, 4);
    assert.equal(new Set(choices.map(c => c.text)).size, 4);
    assert.equal(new Set(choices.map(c => c.term)).size, 4);
    assert.deepEqual(choices.filter(c => c.correct).map(c => c.text), [card.plain]);
  }
  const meanings = deck.filter(c => c.word.term === 'pick up').map(c => c.plain);
  assert.match(meanings[0], /lift/);
  assert.match(meanings[1], /someone/);
  assert.match(deck.find(c => c.word.term === 'health').gap, /your ______/);
  assert.match(gapFeedback('  RUN   OUT of!', 'run out of'), /Đúng/);
  assert.match(gapFeedback('pick', 'pick up'), /pick up/);
});

test('Smart Review advances on Good/Easy, holds on Hard and steps back after Again even on reload', () => {
  const cards = manifest.vocabulary.slice(-8).map(c => ({ ...c, ...reviewMaterial(c) }));
  const card = cards[0], log = [];
  const form = rating => {
    if (rating) log.push([Date.now() + log.length, rating]);
    return question({ ...card, stage: reviewStage(log) }, cards, 'smart');
  };
  assert.equal(form().type, 'flashcard');
  assert.equal(form(3).type, 'choice');
  assert.equal(form(2).type, 'choice');
  assert.equal(form(4).type, 'gap');
  assert.equal(form(3).text, card.exampleVi);
  assert.equal(form(3).type, 'speak');
  assert.equal(form(4).type, 'speak');
  assert.equal(form(1).type, 'flashcard');
  const own = { word: { term: 'turn off', meaningVi: 'tắt', example: 'Turn it off.' }, stage: 2 };
  Object.assign(own, reviewMaterial(own));
  assert.equal(question(own, cards, 'smart').text, 'tắt');
  assert.equal(question(own, [], 'choice').type, 'flashcard');
  assert.equal(question(own, cards, 'choice').choices.length, 4);
});

test('Due reviews outrank new cards even at the daily cap or with a missing gap; Vietnam midnight resets the cap', () => {
  const now = new Date('2026-12-23T16:59:59Z');
  const logs = Array.from({ length: 10 }, () => [[+now - 60000, 2]]);
  logs[0].push([+now, 3]);
  const due = { state: { reps: 1, due: new Date(+now - 1) } };
  const fresh = { state: { reps: 0 }, origin: { week: 6 }, gap: 'A _____' };
  const queue = reviewQueue([fresh, due], logs, 6, 10, now, 'gap');
  assert.equal(queue.card, due);
  assert.equal(queue.ratings, 11);
  assert.equal(queue.remaining, 1);
  assert.equal(reviewQueue([fresh], logs, 6, 10, now).card, undefined);
  const tomorrow = reviewQueue([fresh], logs, 6, 10, new Date(+now + 1000));
  assert.equal(tomorrow.card, fresh);
  assert.equal(tomorrow.fresh, 0);
});

test('Dictation keeps later matches aligned and distinguishes missing, extra and substituted words', () => {
  assert.ok(compareDictation("DON’T panic, it's in-game!", "Don't panic. It's in game.").correct);
  assert.equal(compareDictation('...', '?').correct, false);
  assert.deepEqual(compareDictation('I buy a cool keyboard now', 'I can buy a keyboard now'), {
    correct: false, missing: ['can'], extra: ['cool'], wrong: []
  });
  assert.deepEqual(compareDictation('I like the stream', 'I like the streamer').wrong, [['stream', 'streamer']]);
  assert.deepEqual(compareDictation('Turn the lights', 'Turn off the lights').missing, ['off']);
  assert.deepEqual(compareDictation('She had a snack', 'She had had a snack').missing, ['had']);
});

test('Transcript keeps speakers, conditions and original wording across captions and sound blocks', () => {
  const dialogue = `00:12 Leo: If you turn off
the screen, you’ll save energy.
Bum: I can't turn off the computer right now!
Leo: We might be late unless the bus comes soon.`;
  const [part] = transcriptParts(dialogue);
  const { lines, glossary, tip, ideas } = analyzePart(part, manifest.vocabulary.map(c => c.word));
  assert.equal(lines[0].label, '00:12 Leo: ');
  assert.equal(lines[0].simple, 'If you turn off the screen, you will save energy.');
  assert.match(lines[1].simple, /cannot turn off/);
  assert.match(lines[2].simple, /might be late unless/);
  assert.match(tip, /Unless/);
  assert.deepEqual(ideas, [['Điều kiện (unless)', 'the bus comes soon.'], ['Kết quả', 'We might be late']]);
  const indirect = analyzePart(transcriptParts("Don't you know if the bus is late?")[0], []);
  assert.equal(indirect.lines[0].simple, "Don't you know if the bus is late?");
  assert.match(indirect.tip, /liệu/);
  for (const line of lines) assert.equal(line.chunked.replaceAll(' / ', ' '), line.original);
  assert.equal(glossary.filter(g => g.quote === 'turn off').length, 1);
  assert.ok(glossary.some(g => g.quote === 'save energy'));
  assert.ok(!glossary.some(g => g.quote === 'energy'));
  assert.ok(!phrasePattern('health').test('unhealthy'));
  assert.ok(phrasePattern('C++').test('I like C++.'));
  const last = dialogue.lastIndexOf('turn off');
  assert.deepEqual(selectedPhrase(dialogue, last, last + 8),
    { term: 'turn off', example: "I can't turn off the computer right now!" });
});

test('The provided short TOEIC dialogue stays in one part without losing or changing sentences', () => {
  const text = fs.readFileSync(new URL('./fixtures/toeic-dialogue.txt', import.meta.url), 'utf8').trim();
  const parts = transcriptParts(text);
  assert.equal(parts.length, 1);
  assert.equal(parts[0].map(line => line.original).join(' '), text.replace(/\s+/g, ' '));
  assert.equal(parts[0][0].original, "Hi, I'm Demi Geard.");
  assert.equal(parts[0].at(-1).original, "Sure, I'll do that.");
});

test('Transcript parts allow 30 sentences or 3000 characters, with longer material kept intact', () => {
  const sentence = 'We play football.';
  assert.equal(transcriptParts(Array(30).fill(sentence).join('\n')).length, 1);
  const extraSentence = Array(31).fill(sentence).join('\n');
  const sentenceParts = transcriptParts(extraSentence);
  assert.deepEqual(sentenceParts.map(part => part.length), [30, 1]);
  assert.equal(sentenceParts.flat().map(line => line.original).join(' '), extraSentence.replace(/\s+/g, ' '));
  const thousand = 'a '.repeat(499) + 'a.';
  assert.equal(thousand.length, 1000);
  const threeThousand = Array(3).fill(thousand).join('\n');
  assert.equal(transcriptParts(threeThousand).length, 1);
  const extraCharacters = threeThousand + '\nWe play.';
  const characterParts = transcriptParts(extraCharacters);
  assert.equal(characterParts.length, 2);
  assert.ok(characterParts.every(part => part.reduce((n, line) => n + line.original.length, 0) <= 3000));
  assert.equal(characterParts.flat().map(line => line.original).join(' '), extraCharacters.replace(/\s+/g, ' '));
});

test('Long transcripts split without dropping text and a selected phrase keeps its local context', () => {
  const text = ('We practise after school. '.repeat(90) + 'I want to play with my friends on the football team today.').trim();
  const parts = transcriptParts(text);
  assert.ok(parts.length > 1);
  assert.equal(parts.flat().map(l => l.original).join(' '), text);
  const pos = text.lastIndexOf('my friends');
  assert.equal(selectedPhrase(text, pos, pos + 10).example, 'I want to play with my friends on the football team today.');
  assert.equal(selectedPhrase('A / long / run.', 0, 14).term, 'A long run');
});

test('Every generated internal link resolves, private files and direct asset paths do not', async () => {
  const read = url => route({ url: new URL(url, 'http://localhost'), method: 'GET',
    asset: p => p, manifest: { ...manifest, assets: [] } });
  const bank = await (await read('/api/vocabulary')).json();
  assert.equal(bank.length, docs.reduce((sum, d) => sum + (d.wordCount ?? 0), 0));
  assert.equal(new Set(bank.map(c => c.id)).size, bank.length);
  for (const card of bank) assert.ok(built.get(card.docId).words.some(w => w.term === card.word.term));
  for (const d of docs) {
    assert.equal(await read('/api/document?id=' + d.id), `/_library/docs/${d.id}.json`);
    const { html } = built.get(d.id);
    for (const [,href] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
      if (href.startsWith('#read/')) assert.ok(built.has(href.slice(6).split('?')[0]), href);
      else if (href.startsWith('/api/media?id=')) assert.equal(typeof await read(href), 'string');
      else assert.match(href, /^https?:\/\//);
    }
    if (d.kind === 'exam') assert.ok(media.some(m => m.id === d.pdf && m.ext === '.pdf'));
  }
  assert.ok(!docs.some(d => /test bum|english\/assessments\/MISTAKE_LOG/.test(d.path)));
  const traps = built.get(docs.find(d => d.kind === 'traps').id).html;
  assert.doesNotMatch(traps, /Nhật Ký Sai/);
  const trap = traps.match(/<tr>\s*<td[^>]*><strong>TRAP-02.*?<\/tr>/s)[0];
  assert.equal(trap.match(/<td\b/g).length, 5);
  assert.match(trap, /\|A\|/);
  const target = docs.find(d => d.subject === 'english' && d.day === 1 && d.kind === 'knowledge');
  const tail = target.path.slice('english/lessons/'.length);
  for (const prefix of ['/lessons/', '/lessons/english/', '/view/english/lessons/']) {
    assert.equal((await read(prefix + tail)).headers.get('location'), `/#read/${target.id}`);
  }
  for (const url of ['/.env', '/_library/docs/' + target.id + '.json', '/api/document?id=../package.json',
    '/view/english/assessments/test%20bum.md', '/api/media?id=undefined', '/view/math/.config', '/view/english/%2e%2e%2fserver.js']) {
    assert.equal((await read(url)).status, 404);
  }
});

test('New unicode lesson, headings, relative media and safe nested answers without HTML edits', t => {
  fs.mkdirSync('.generated', { recursive: true });
  const root = fs.mkdtempSync('.generated/content-');
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const folder = 'math/lessons/week-10-new/day-03';
  fs.mkdirSync(`${root}/${folder}`, { recursive: true });
  fs.mkdirSync(`${root}/english`);
  fs.writeFileSync(`${root}/${folder}/Bài mới.md`, '---\nid: new-example\n---\n# Bài mới\n\n## Đáp án\n\n[Đến bài](Bài mới.md#Đáp-án)\n\n![Ảnh](hình 1.png)');
  fs.writeFileSync(`${root}/${folder}/hình 1.png`, 'test');
  fs.writeFileSync(`${root}/${folder}/.private.md`, 'private');
  const notes = `${root}/english/lessons/week-11-new/notes`;
  fs.mkdirSync(notes, { recursive: true });
  fs.writeFileSync(`${notes}/draft.md`, 'private');
  fs.writeFileSync(`${notes}/work.png`, 'private');
  fs.symlinkSync(path.resolve('english'), `${root}/${folder}/redirect`, 'junction');
  let html;
  const result = catalog({ root, output(file, value) { if (file.endsWith('.json')) html = JSON.parse(value).html; } });
  assert.equal(result.manifest.docs.length, 1);
  assert.deepEqual(result.manifest.media.map(m => m.path), [`${folder}/hình 1.png`]);
  assert.equal(result.manifest.docs[0].week, 10);
  assert.equal(result.manifest.docs[0].weekday, undefined);
  assert.match(html, /#read\/new-example\?at=/);
  assert.match(html, /src="\/api\/media\?id=/);
  const safe = render(`<details open><summary onclick="bad()">Thử</summary>
**Lời giải** \\(x_2\\) và \\[x=1\\]
</details>

<script>bad()</script><img src="https://invalid" onerror="bad()"><a href="javascript:bad()">X</a>`, 'math/a.md', new Map());
  assert.match(safe, /<details><summary>Thử<\/summary>[\s\S]+<strong>Lời giải<\/strong>/);
  assert.match(safe, /class="tex display"/);
  assert.doesNotMatch(safe, /script|onclick|onerror|<img|bad\(\)/);
});

test('Vietnam midnight, homework priority and independent week bookmarks with a legacy fallback', () => {
  const choices = new Map();
  const store = { get: key => choices.get(key), row: key => choices.has(key) ? { value: choices.get(key) } : undefined };
  const wed = dayKey(new Date('2026-12-22T17:00:00Z'));
  assert.equal(wed, '2026-12-23');
  assert.equal(dayKey(new Date('2026-12-22T16:59:59Z')), '2026-12-22');
  for (const subject of ['english', 'math']) {
    const { doc } = schedule(docs, subject, store, wed);
    assert.equal(doc.week, 1);
    assert.equal(doc.kind, 'knowledge');
  }
  choices.set('week:math', 7);
  assert.equal(schedule(docs, 'math', store, wed).doc.id, homework.id);
  assert.equal(schedule(docs, 'math', store, '2026-12-27').doc.id, inClass.id);
  choices.set('resume:math', { docId: inClass.id, step: 'b7' });
  assert.ok(schedule(docs, 'math', store, wed).href.endsWith(`${inClass.id}?step=b7`));
  const practice = docs.find(d => d.subject === 'math' && d.week === 1 && d.kind === 'exercises');
  choices.set('resume:math:1', { docId: practice.id, step: 'main', at: 'chặng-3' });
  assert.equal(schedule(docs, 'math', store, wed).doc.id, inClass.id);
  assert.equal(schedule(docs, 'english', store, wed).doc.day, 1);
  choices.set('week:english', 6);
  choices.set('week:math', 1);
  assert.equal(schedule(docs, 'english', store, wed).doc.week, 6);
  assert.equal(decodeURIComponent(schedule(docs, 'math', store, wed).href), `#read/${practice.id}?step=main&at=chặng-3`);
  choices.set('week:math', 999);
  assert.equal(schedule(docs, 'math', store, wed).doc.id, practice.id);
  assert.equal(fold('Điện Máy'), 'dien may');
});

test('Admin summarizes only the linked learner, merging overlaps and grading submitted work without free text', async t => {
  const db = new DatabaseSync(':memory:');
  t.after(() => db.close());
  for (const file of ['0001_progress', '0002_study_roles']) db.exec(fs.readFileSync(`migrations/${file}.sql`, 'utf8'));
  const query = (sql, ...args) => db.prepare(sql).all(...args);
  query(`INSERT INTO study_roles VALUES ('admin','admin@example.test','parent'),('bum','student@example.test','student')`);
  const report = () => route({ url: new URL('https://example.test/api/admin/progress'), method: 'GET',
    owner: 'parent', email: 'admin@example.test', query, manifest });
  const today = dayKey(), midnight = Date.parse(`${today}T00:00:00+07:00`);
  const save = (item, value, owner = 'student') => query(`INSERT INTO learning_progress
    VALUES (?,?,?,1,'mutation',?)`, owner, item, JSON.stringify(value), midnight);
  for (let i = 0; i < 101; i++) save(`active:${today}:${crypto.randomUUID()}`, [[0, 60, 'math']]);
  save(`active:${today}:${crypto.randomUUID()}`, [[30, 100, 'english']]);
  save(`active:${today}:${crypto.randomUUID()}`, [[300, 390, 'listening']], 'parent');
  save(`active:${dayKey(midnight - 30 * 86400000)}:${crypto.randomUUID()}`, [[20, 50, 'english']]);
  save(`review:${crypto.randomUUID()}`, [[midnight - 1, 1], [midnight, 3]]);
  save(`review:${crypto.randomUUID()}`, [[midnight + 1, 1]]);
  save(`review:${crypto.randomUUID()}`, [[midnight + 2, 4]], 'other');
  save(`notes:${inClass.id}:b7`, 'PRIVATE notes');
  save(`draft:${homework.id}:b7`, 'PRIVATE draft');
  save(`word:personal:${crypto.randomUUID()}`, { term: 'PRIVATE term' });
  save(`word:personal:${crypto.randomUUID()}`, null);
  save(`mistake:${inClass.id}:b7`, { reason: 'PRIVATE reason', done: false });
  save(`dictation:dictation:${crypto.randomUUID()}`, { answer: 'PRIVATE answer', corrected: false });
  save('daily:dd-451:done', true);
  save(`done:${homework.id}:b7`, true);
  save(`star:${homework.id}:b7:1`, true);
  const quiz = docs.find(d => d.week === 6 && d.day === 1 && d.kind === 'exercises');
  const { fragments } = built.get(quiz.id);
  const right = fragments.p1.quiz.questions[0].correct;
  save(`quiz:${quiz.id}:p1`, { submitted: true, choices: `${right}${right === 'A' ? 'B' : 'A'}---` });
  save(`quiz:${quiz.id}:p4`, { submitted: false, choices: 'AB' });
  const data = await (await report()).json();
  assert.deepEqual(data.subjects.map(s => s.current), [1, 1]);
  save('week:math', 7);
  assert.deepEqual((await (await report()).json()).subjects.map(s => s.current), [1, 7]);
  assert.deepEqual(data.days, { [today]: { total: 100, math: 60, english: 40, listening: 0 } });
  assert.deepEqual([data.reviewed, data.fresh, data.ratings, data.again], [2, 1, 2, 1]);
  assert.deepEqual([data.saved, data.mistakes, data.dictation, data.dailyDone], [1, 1, 1, 1]);
  const week = data.subjects.find(s => s.subject === 'math').weeks.find(w => w.week === 7);
  assert.equal(week.completed, 0);
  assert.equal(week.tasks.find(t => t.id === homework.id).completed, 1);
  assert.equal(week.stars, 1);
  assert.equal(data.quizzes.find(q => q.step === 'p1').correct, 1);
  assert.equal(data.quizzes.find(q => q.step === 'p4').correct, null);
  assert.doesNotMatch(JSON.stringify(data), /PRIVATE|mutation|choices|@example|scope/);

  // A 15-minute pause between two stretches of math is not 15 minutes of
  // active work. The same pause reported twice still has just one duration.
  const batch = spans => save(`active:${today}:${crypto.randomUUID()}`, spans);
  for (let i = 0; i < 2; i++) batch([[120, 150, 'math'], [1050, 1060, 'math']]);
  batch([[1100, 1110, 'math'], [1200, 1210, 'math'], [3011, 3021, 'math']]); // 90s and >30min
  batch([[3100, 3110, 'math'], [4010, 4020, 'math']]);
  batch([[3400, 3420, 'english']]); // intervening work on another device
  batch([[4200, 4220, 'math'], [4500, 4510, 'listening']]);
  batch([[4600, 4610, 'math']]);
  batch([[5410, 5420, 'math']]); // different batch
  const day = (await (await report()).json()).days[today];
  assert.equal(day.mathGap, 900);
  assert.equal(day.total, 260);
});

test('Milestone filters and pagination respect Vietnam time, role scope and rolling expiry', async t => {
  const db = new DatabaseSync(':memory:');
  t.after(() => db.close());
  for (const file of ['0001_progress', '0002_study_roles', '0003_study_events']) {
    db.exec(fs.readFileSync(`migrations/${file}.sql`, 'utf8'));
  }
  const query = (sql, ...args) => db.prepare(sql).all(...args);
  query(`INSERT INTO study_roles VALUES ('admin','admin@example.test','parent'),('bum','student@example.test','student')`);
  const call = (path, owner = 'parent', data) => route({
    url: new URL(path, 'https://example.test'), method: data ? 'POST' : 'GET', json: async () => data,
    owner, email: owner === 'parent' ? 'admin@example.test' : 'student@example.test', query, manifest
  });
  const { scope } = await (await call('/api/study/progress', 'student', {})).json();
  const save = async (key, value, baseRevision = 0) => {
    const change = { key, value, baseRevision, scope, mutationId: crypto.randomUUID() };
    assert.equal((await call('/api/study/sync', 'student', change)).status, 200);
  };
  await save('resume:math', { docId: homework.id, step: 'b7', at: '' });
  await save('resume:math:7', { docId: homework.id, step: 'b7', at: 'PRIVATE position' });
  await save(`draft:${homework.id}:b7`, 'PRIVATE working');
  await save(`notes:${homework.id}:b7`, 'PRIVATE note');
  await save(`word:personal:${crypto.randomUUID()}`, { term: 'PRIVATE word', meaningVi: 'PRIVATE meaning' });
  await save(`done:${homework.id}:b7`, true);
  const url = '/api/admin/events';
  const history = async filters => (await call(url + filters)).json();
  const first = await history('');
  assert.deepEqual(first.events.map(e => e.action), ['lesson.done', 'words.save', 'lesson.open']);
  assert.doesNotMatch(JSON.stringify(query('SELECT * FROM study_events')), /PRIVATE|@example|personal:|(?:draft|notes):/);
  assert.equal((await call(url, 'student')).status, 403);
  for (const filters of ['?day=2026-02-30', '?subject=math&subject=english', '?before=-1', '?group=*', '?owner=other']) {
    assert.equal((await call(url + filters)).status, 400);
  }
  const now = Date.now(), midnight = Date.parse(`${dayKey(now - 86400000)}T00:00:00+07:00`);
  const insert = (at, owner = 'student') => query(`INSERT INTO study_events(owner,recorded,subject,action)
    VALUES (?,?,'english','listening.done')`, owner, at);
  insert(now - 7 * 86400000);
  insert(midnight - 1);
  insert(midnight, 'other');
  for (let i = 0; i < 23; i++) insert(midnight);
  insert(now - 7 * 86400000 + 60000); // A late insert must not jump ahead of newer timestamps.
  const filter = `?group=listening&subject=english&day=${dayKey(midnight)}`;
  const page = await history(filter), next = await history(filter + '&before=' + page.next);
  assert.equal(page.events.length, 20);
  assert.equal(next.events.length, 3);
  assert.equal(next.next, null);
  assert.equal(new Set([...page.events, ...next.events].map(e => e.id)).size, 23);
  const last = await history('?group=listening&before=' + page.next);
  assert.equal(last.events.length, 5);
  assert.equal(last.events.at(-1).recorded, now - 7 * 86400000 + 60000);
});

test('SQLite persists by key across restarts, retries are idempotent and stale edits conflict', async t => {
  fs.mkdirSync('.generated', { recursive: true });
  const root = fs.mkdtempSync('.generated/sqlite-');
  const open = () => new DatabaseSync(`${root}/db.sqlite`);
  let db = open();
  t.after(() => { db.close(); fs.rmSync(root, { recursive: true, force: true }); });
  db.exec(fs.readFileSync('migrations/0001_progress.sql', 'utf8'));
  const run = (act, data, owner = 'learner') => progress(act, data, { docs, daily: manifest.daily, vocabulary: manifest.vocabulary,
    owner, query: (sql, ...args) => db.prepare(sql).all(...args) });
  const { scope } = await (await run('progress', {})).json();
  const write = (key, value, baseRevision = 0) => ({ scope, key, value, baseRevision, mutationId: crypto.randomUUID() });
  const key = `draft:${homework.id}:b7`;
  const first = write(key, 'x + y = 45');
  assert.equal((await run('sync', first)).status, 200);
  assert.equal((await (await run('sync', first)).json()).revision, 1);
  assert.equal((await run('sync', write(key, 'bản cũ'))).status, 409);
  assert.equal((await run('sync', write(key, 'khác'), 'other')).status, 403);
  assert.equal((await run('sync', write('week:math', 3333))).status, 400);
  const position = { docId: homework.id, step: 'b7', at: '' };
  assert.equal((await run('sync', write('resume:math:1', position))).status, 400);
  assert.equal((await run('sync', write('resume:math:7:other', position))).status, 400);
  assert.equal((await run('sync', write('draft:no:b7', 'x'))).status, 400);
  assert.equal((await run('sync', write(`draft:${inClass.id}:b7`, '270 km'))).status, 200);
  assert.equal((await run('sync', write(`star:${inClass.id}:b7:4`, true))).status, 400);
  assert.equal((await run('sync', write(`star:${homework.id}:b7:1`, true))).status, 200);
  const paper = docs.find(d => d.path.includes('ho-chi-minh-2026') && d.subject === 'english');
  const quiz = `quiz:${paper.id}:main`;
  const attempt = { choices: 'A'.repeat(22) + 'FT--BC', submitted: true };
  for (const bad of [{ ...attempt, choices: 'A'.repeat(28) }, { ...attempt, choices: 'F'.repeat(28) },
    { ...attempt, choices: 'A' }, { ...attempt, submitted: 'true' }, { ...attempt, score: 100 }]) {
    assert.equal((await run('sync', write(quiz, bad))).status, 400);
  }
  assert.equal((await run('sync', write(`quiz:${inClass.id}:b7`, attempt))).status, 400);
  assert.equal((await run('sync', write(quiz, attempt))).status, 200);
  const entry = { answer: 'pick up', attempt: 'pick', corrected: false };
  const id = crypto.randomUUID();
  const personal = `word:personal:${id}`, word = { term: 'kick off', meaningVi: 'bắt đầu trận đấu' };
  assert.equal((await run('sync', write(personal, word))).status, 200);
  for (const pos of ['unknown', 'constructor', ['n'], 'phr v']) {
    assert.equal((await run('sync', write(personal, { ...word, pos }, 1))).status, 400);
  }
  const typed = { ...word, pos: 'phrasal verb' };
  assert.equal((await run('sync', write(personal, typed, 1))).status, 200);
  const dict = `dictation:dictation:${id}`;
  const active = `active:2026-12-23:${id}`;
  assert.equal((await run('sync', write(active, [[0, 91, 'math']]))).status, 400);
  assert.equal((await run('sync', write(active, [[0, 50, 'math'], [40, 60, 'english']]))).status, 400);
  assert.equal((await run('sync', write(active, [[0, 30, 'daily']]))).status, 400);
  assert.equal((await run('sync', write(`active:2026-02-30:${id}`, [[0, 10, 'math']]))).status, 400);
  assert.equal((await run('sync', write('daily:current', 'https://other.invalid/'))).status, 400);
  assert.equal((await run('sync', write('daily:dd-451:done', 'yes'))).status, 400);
  assert.equal((await run('sync', write('daily:dd-451:draft', { attempt: 'Hi', answer: 'a'.repeat(1201) }))).status, 400);
  assert.equal((await run('sync', write(`dictation:dd-999999:${id}`, entry))).status, 400);
  const transcript = `transcript:${id}`, source = { text: 'Can I have the menu?', source: 'dd-1400', part: 0 };
  for (const payload of [{ ...source, text: 'x'.repeat(8001) }, { ...source, source: 'dd-1234' },
    { ...source, part: -1 }, { ...source, html: 'no' }]) {
    assert.equal((await run('sync', write(transcript, payload))).status, 400);
  }
  assert.equal((await run('sync', write(transcript, source))).status, 200);
  const review = `review:${manifest.vocabulary[0].id}`, log = [[Date.now(), 2]];
  for (const bad of [[], [[100, 5]], [[100, 1], [99, 2]], { due: 42 }]) {
    assert.equal((await run('sync', write(review, bad))).status, 400);
  }
  assert.equal((await run('sync', write('review:unknown', log))).status, 400);
  assert.equal((await run('sync', write(review, log))).status, 200);
  const deck = docs.find(d => d.wordCount && d.week === 1 && d.day === 1);
  const listening = `listening:${deck.id}:term`;
  const partial = { answered: 1, correct: 0, total: 5, next: 'profile' };
  assert.equal((await run('sync', write(`listening:${homework.id}:term`, partial))).status, 400);
  assert.equal((await run('sync', write(listening, { ...partial, correct: 2 }))).status, 400);
  assert.equal((await run('sync', write(listening, { ...partial, total: 6 }))).status, 400);
  assert.equal((await run('sync', write(listening, partial))).status, 200);
  assert.equal((await run('sync', write(`dictation:${homework.id}:${id}`, entry))).status, 400);
  assert.equal((await run('sync', write(dict, { ...entry, answer: 'a'.repeat(1201) }))).status, 400);
  assert.equal((await run('sync', write(dict, { ...entry, corrected: 'false' }))).status, 400);
  assert.equal((await run('sync', write(dict, entry))).status, 200);
  assert.equal((await run('sync', write(dict, { ...entry, corrected: true }))).status, 409);
  db.close();
  db = open();
  assert.equal((await (await run('progress', {}, 'other')).json()).rows.length, 0);
  const { rows } = await (await run('progress', {})).json();
  assert.equal(rows.length, 9);
  assert.deepEqual(rows.find(r => r.key === personal).value, typed);
  assert.deepEqual(rows.find(r => r.key === transcript).value, source);
  assert.deepEqual(rows.find(r => r.key === review).value, log);
  assert.equal((await run('sync', write(transcript, null, 1))).status, 200);
  assert.deepEqual(rows.find(r => r.key === quiz).value, attempt);
  assert.equal((await run('sync', write(quiz, null, 1))).status, 200);
  assert.equal(rows.find(r => r.key === key).value, 'x + y = 45');
  assert.deepEqual(rows.find(r => r.key === listening).value, partial);
  assert.deepEqual(rows.find(r => r.key === dict).value, entry);
  assert.equal((await run('sync', write(dict, null, 1))).status, 200);
});
