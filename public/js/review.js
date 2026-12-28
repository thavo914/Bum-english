import { dayKey } from './common.js';
import { tokens } from './dictation.js';
import { phrasePattern } from './language.js';
import { cardKind } from './card-model.js';

export const modes = {
  smart: 'Smart Review', flashcard: 'Flashcard', choice: 'Multiple Choice',
  gap: 'Điền từ', recall: 'Active Recall', speak: 'Tự đặt câu'
};
const stages = ['flashcard', 'choice', 'gap', 'recall', 'speak'];

// The exercise gets harder independently of the interval computed by FSRS.
// Replay ratings so the stage also works for existing cards and offline reviews.
export function reviewStage(log) {
  let stage = 0;
  for (const [, rating] of log) {
    if (rating === 1) stage = 0;
    else if (rating >= 3) stage = Math.min(stage + 1, stages.length - 1);
  }
  return stage;
}

export function reviewQueue(cards, logs, week, limit, now, mode) {
  const midnight = Date.parse(`${dayKey(now)}T00:00:00+07:00`);
  const tomorrow = midnight + 86400000;
  const today = ([at]) => at >= midnight && at < tomorrow;
  const fresh = logs.filter(log => today(log[0])).length;
  const ratings = logs.reduce((n, log) => n + log.filter(today).length, 0);
  const due = cards.filter(c => c.state.reps && c.state.due <= now).sort((a,b) => a.state.due - b.state.due);
  const course = cards.some(c => c.provenance?.courseId);
  const day = dayKey(now), weekday = new Date(`${day}T00:00:00Z`).getUTCDay();
  const courseFresh = cards.filter(c => c.provenance?.courseId && c.introducedAt >= midnight && c.introducedAt < tomorrow).length;
  const unseen = cards.filter(c => !c.state.reps && (!course || (
    weekday >= 1 && weekday <= 4 && !c.retired &&
    (!c.provenance?.courseId || (c.provenance.date <= day && courseFresh < 6)))));
  const available = Math.max(0, Math.min(limit - fresh, unseen.length));
  // Prefer the selected exercise, but never pass over a due card to introduce a new one.
  const pool = due.length ? due : available ? unseen : [];
  const gaps = mode === 'gap' ? pool.filter(c => c.gap) : [];
  const options = gaps.length ? gaps : pool;
  const card = (!due.length && options.find(c => c.key || c.origin.week === week)) || options[0];
  const next = cards.reduce((at, c) => c.state.reps ? Math.min(at, c.state.due) : at, unseen.length ? tomorrow : Infinity);
  return { card, fresh, ratings, due: due.length, remaining: due.length + available, next, midnight };
}

const norm = s => tokens(s).join(' ');

export function reviewMaterial({ word, practice }) {
  const match = phrasePattern(word.term);
  const sentence = word.exampleVi ? word.example : practice?.sentence ?? word.example;
  const spoken = (sentence ?? '').replace(/\s+\/\s+/g, ' ').trim();
  const blank = spoken.replace(match, '______');
  // A few older glosses repeat the answer, e.g. "người phát trực tiếp / streamer".
  const clue = word.meaningVi?.replace(match, '').replace(/\(\s*\)/g, '').replace(/[\s,;/]+$/g, '').trim();
  return {
    sentence, spoken, clue,
    plain: word.plain || practice?.plain, pattern: word.pattern || practice?.pattern,
    exampleVi: word.exampleVi || practice?.exampleVi,
    gap: blank !== spoken && tokens(blank).length ? blank : null
  };
}

function shuffle(items) {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

function multipleChoice(card, cards) {
  // Keep one language throughout the four choices. A repeated lesson or a
  // bookmark of the same term must not introduce a second correct answer.
  const field = card.plain ? 'plain' : 'clue';
  const target = card[field], containsTerm = phrasePattern(card.word.term);
  if (!target || target.search(containsTerm) >= 0) return;
  const seen = new Set([norm(card.word.term), norm(card.clue ?? ''), norm(target)]);
  const choices = [{ text: target, term: card.word.term, correct: true }];
  for (const other of shuffle([...cards])) {
    const text = other[field];
    if (!text || text.length > 130 || text.search(containsTerm) >= 0) continue;
    const keys = [other.word.term, other.clue ?? '', text].map(norm);
    if (keys.some(k => !k || seen.has(k))) continue;
    keys.forEach(k => seen.add(k));
    choices.push({ text, term: other.word.term, correct: false });
    if (choices.length === 4) return shuffle(choices);
  }
}

export function question(card, cards, mode) {
  const { word, gap, exampleVi, clue, stage } = card;
  const desired = mode === 'smart' ? stages[stage] : mode;
  if (desired === 'choice') {
    const choices = multipleChoice(card, cards);
    if (choices) return { type: 'choice', text: word.term, task: 'Chọn nghĩa đúng nhất.', choices };
  }
  if (desired === 'gap' && gap) {
    return { type: 'gap', text: gap, task: 'Nói rồi điền từ hoặc cụm còn thiếu.' };
  }
  if ((desired === 'recall' || desired === 'gap') && (exampleVi || clue)) {
    return { type: 'recall', text: exampleVi || clue, task: exampleVi ?
      'Nói câu sau bằng tiếng Anh trước khi xem đáp án.' : 'Nói từ tương ứng bằng tiếng Anh, rồi dùng từ đó trong một câu.' };
  }
  if (desired === 'speak') return { type: 'speak', text: word.term, task: cardKind(word) === 'vocab' ?
    'Dùng từ này để nói một câu về chính em.' : 'Đặt câu của riêng em theo cách dùng này.' };
  return { type: 'flashcard', text: word.term, task: cardKind(word) === 'vocab' ?
    'Em nhớ nghĩa của từ này không?' : 'Em nhớ quy tắc hoặc cách dùng của mẫu này không?' };
}

export function gapFeedback(typed, term) {
  if (!typed.trim()) return '';
  return norm(typed) === norm(term) ? 'Đúng cụm gốc!' : `Cụm trong câu mẫu là “${term}”.`;
}
