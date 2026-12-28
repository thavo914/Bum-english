import { isWordType } from '../../public/js/word-types.js';
import { validExtended } from './extended-progress.js';
import { cardId, cardKinds, cefrLevels } from '../../public/js/card-model.js';
import { cardErrors } from '../../public/js/card-validation.js';
import { validStoredGrade } from '../../public/js/grade-model.js';

const text = (s, max = 12000) => typeof s === 'string' && s.length <= max;
const positive = n => Number.isSafeInteger(n) && n >= 0;
const uid = s => typeof s === 'string' && /^[\da-f-]{36}$/i.test(s);
const fields = (obj, keys) => obj && typeof obj === 'object' && !Array.isArray(obj) && Object.keys(obj).every(k => keys.includes(k));
const validStep = (doc, step) => doc?.steps.some(s => s.id === step);
export const newCardLimit = 8;

function validWord(value) {
  return fields(value, ['term', 'pos', 'kind', 'level', 'cardId', 'meaningVi', 'example', 'ipa', 'wordFamily', 'plain', 'pattern', 'exampleVi'])
    && (value.kind === undefined || Object.hasOwn(cardKinds, value.kind))
    && (value.level === undefined || cefrLevels.includes(value.level))
    && (value.cardId === undefined || cardId(value.cardId))
    && (value.pos === undefined || isWordType(value.pos))
    && text(value.term, 160) && !!value.term.trim() && text(value.meaningVi, 600) && !!value.meaningVi.trim()
    && text(value.plain ?? '', 300) && text(value.pattern ?? '', 300)
    && Object.values(value).every(v => text(v, 1200)) && (!value.exampleVi || !!value.example?.trim());
}

function validActivity(day, batch, spans) {
  if (!uid(batch) || !/^\d{4}-\d{2}-\d{2}$/.test(day) || !Array.isArray(spans) || !spans.length || spans.length > 256) return false;
  const date = new Date(`${day}T00:00:00Z`);
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== day) return false;
  let until = 0;
  for (const span of spans) {
    if (!Array.isArray(span) || span.length !== 3) return false;
    const [start, end, kind] = span;
    if (!positive(start) || !positive(end) || start < until || end > 86400 || end <= start || end - start > 90
      || !['english', 'math', 'listening'].includes(kind)) return false;
    until = end;
  }
  return true;
}

function validChange({ key, value, mutationId, baseRevision }, docs, daily, vocabulary) {
  if (!text(key, 180) || !uid(mutationId) || !positive(baseRevision)) return false;
  if (validExtended(key, value)) return true;
  const [type, id, step, index, ...rest] = key.split(':');
  if (rest.length || !id) return false;
  if (type === 'active') return index === undefined && validActivity(id, step, value);
  // Durable per-account tombstone, including build-time cards. Never deletes review logs.
  if (type === 'archive') return step === undefined && cardId(id) && (value === null ||
    (fields(value, ['word', 'source']) && validWord(value.word) && text(value.source, 160) && !!value.source.trim()));
  if (type === 'week') return step === undefined && docs.some(d => d.subject === id && d.week === value && positive(value));
  if (type === 'resume') {
    // Accept legacy resume:<subject> and bind new bookmarks to the document's week.
    return index === undefined && fields(value, ['docId', 'step', 'at']) && text(value.at, 300)
      && docs.some(d => d.subject === id && d.id === value.docId && d.week
        && (step === undefined || step === String(d.week) ||
          (Number.isInteger(d.originalWeek) && step === String(d.originalWeek))) && validStep(d, value.step));
  }
  const doc = docs.find(d => d.id === id);
  const isDaily = source => daily.some(d => d.id === source);
  if (type === 'transcript') {
    return step === undefined && uid(id) && (value === null ||
      (fields(value, ['text', 'source', 'part']) && text(value.text, 8000) && !!value.text.trim()
        && (value.source === '' || isDaily(value.source)) && positive(value.part) && value.part < value.text.length));
  }
  if (type === 'review') {
    // Store ratings, not a client-supplied due date. FSRS replays the same log on every device.
    return step === undefined && (uid(id) || vocabulary.some(card => card.id === id))
      && Array.isArray(value) && value.length > 0 && value.length <= 2000
      && value.every((event, i) => Array.isArray(event) && event.length === 2
        && positive(event[0]) && event[0] > (value[i-1]?.[0] ?? 0) && event[0] < 8640000000000000
        && [1, 2, 3, 4].includes(event[1]));
  }
  if (type === 'daily') {
    if (id === 'current') return step === undefined && isDaily(value);
    if (index !== undefined || !isDaily(id)) return false;
    if (step === 'done') return typeof value === 'boolean';
    return step === 'draft' && (value === null || (fields(value, ['attempt', 'answer'])
      && text(value.attempt, 1200) && text(value.answer, 1200)));
  }
  if (type === 'listening') {
    if (index !== undefined || !['term', 'example'].includes(step)) return false;
    if (id !== 'saved' && (doc?.subject !== 'english' || !doc.wordCount)) return false;
    if (value === null) return true;
    if (!fields(value, ['answered', 'correct', 'total', 'next'])) return false;
    const { answered, correct, total, next } = value;
    return positive(total) && (id === 'saved' || total <= doc.wordCount)
      && positive(answered) && answered > 0 && answered <= total && positive(correct) && correct <= answered
      && (answered === total ? next === null : text(next, 160) && !!next.trim());
  }
  if (type === 'word' || type === 'dictation') {
    const personal = id === 'personal' || id === 'grammar' || id === 'transcript' || (id.startsWith('tr-') && uid(id.slice(3)));
    if (index !== undefined || !uid(step) || (!personal && id !== 'dictation' && doc?.subject !== 'english' && !isDaily(id))) return false;
    if (value === null) return true;
    if (type === 'dictation') {
      return fields(value, ['attempt', 'answer', 'corrected']) && text(value.attempt, 1200)
        && text(value.answer, 1200) && !!value.answer.trim() && typeof value.corrected === 'boolean';
    }
    return validWord(value);
  }
  if (!doc || !step || !validStep(doc, step)) return false;
  if (type === 'star') return /^[123]$/.test(index) && typeof value === 'boolean';
  if (type === 'check') return /^\w{1,18}$/.test(index) && typeof value === 'boolean';
  if (type === 'leo') return /^[123]$/.test(index) && text(value, 1000);
  if (index !== undefined) return false;
  if (type === 'quiz') {
    const shape = doc.quizzes?.[step];
    if (!shape) return false;
    if (value === null) return true;
    return fields(value, ['choices', 'submitted']) && typeof value.submitted === 'boolean'
      && text(value.choices, shape.length) && value.choices.length === shape.length
      && [...value.choices].every((c, i) => (shape[i] === '2' ? 'TF-' : 'ABCD-').includes(c))
      && /[A-DFT]/.test(value.choices);
  }
  if (type === 'done') return typeof value === 'boolean';
  if (['draft', 'notes'].includes(type)) return text(value);
  if (type === 'grade') return value === null || validStoredGrade(value);
  if (type === 'timer') return fields(value, ['until', 'remaining']) && (value.until === null || positive(value.until))
    && positive(value.remaining) && value.remaining <= 7200;
  if (type === 'mistake') return value === null || (fields(value, ['reason', 'fix', 'code', 'due', 'done'])
    && text(value.reason, 1000) && text(value.fix, 1000) && text(value.code, 32)
    && text(value.due, 10) && /^\d{4}-\d\d-\d\d$/.test(value.due) && typeof value.done === 'boolean');
  return false;
}

const row = ({ item, content, revision, updated }) => ({ key: item, value: JSON.parse(content), revision, updated });
const invalid = () => Response.json({ error: 'Dữ liệu không hợp lệ.' }, { status: 400 });

export async function accountScope(owner) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`studyhub:${owner}`));
  return Array.from(new Uint8Array(digest), n => n.toString(16).padStart(2, '0')).join('');
}
export async function progress(action, data, { owner, query, docs, daily = [], vocabulary = [], onSave, strictCards = false }) {
  if (!data || !owner) return invalid();
  const scope = await accountScope(owner);
  if (action === 'progress') {
    const after = data.after ?? '';
    if (!text(after, 180)) return invalid();
    const list = await query(`SELECT item, content, revision, updated FROM learning_progress
      WHERE owner=? AND item>? ORDER BY item LIMIT 101`, owner, after);
    const rows = list.slice(0, 100).map(row);
    return Response.json({ scope, rows, next: list.length > 100 ? rows.at(-1).key : null });
  }
  if (data.scope !== scope) return Response.json({ error: 'Tài khoản đã thay đổi.' }, { status: 403 });
  if (strictCards && typeof data.key === 'string' && data.key.startsWith('word:') && data.value !== null) {
    const fields = cardErrors(data.value, data.key.split(':')[1]);
    if (Object.keys(fields).length) return Response.json({ error: 'Thẻ chưa đủ metadata.', key: data.key,
      term: typeof data.value?.term === 'string' ? data.value.term.slice(0, 160) : '', fields }, { status: 400 });
  }
  if (!validChange(data, docs, daily, vocabulary)) return invalid();
  const { key, value, mutationId, baseRevision } = data;
  if (key.startsWith('word:') && value && baseRevision > 0) {
    const [existing] = await query('SELECT content FROM learning_progress WHERE owner=? AND item=?', owner, key);
    const old = existing && JSON.parse(existing.content);
    if (old?.cardId && old.cardId !== value.cardId) return Response.json({ error: 'Không được đổi ID ôn tập.',
      key, term: value.term, fields: { cardId: 'Giữ nguyên ID của thẻ và lịch sử ôn.' } }, { status: 400 });
  }
  if (key.startsWith('review:')) {
    const [archived] = await query('SELECT content FROM learning_progress WHERE owner=? AND item=?', owner, `archive:${key.slice(7)}`);
    if (archived && JSON.parse(archived.content)) return Response.json({ key, error: 'archived' }, { status: 409 });
  }
  const params = [JSON.stringify(value), mutationId, Date.now(), owner, key];
  const review = key.startsWith('review:');
  // Count first ratings in the same insert, even if two devices use the last
  // slot at once. Offline work belongs to the Vietnam day of the first rating.
  const fresh = review && baseRevision === 0;
  const day = 86400000, offset = 7 * 3600000;
  const start = fresh && Math.floor((value[0][0] + offset) / day) * day - offset;
  // Compare-and-swap: one atomic statement on both SQLite and D1, including first writes.
  let updated;
  if (baseRevision === 0) {
    const slots = fresh ? `WHERE (SELECT count(*) FROM learning_progress
      WHERE owner=? AND item GLOB 'review:*' AND json_extract(content,'$[0][0]') BETWEEN ? AND ?) < ?` : '';
    const limits = fresh ? [owner, start, start + day - 1, newCardLimit] : [];
    [updated] = await query(`INSERT OR IGNORE INTO learning_progress(content,mutation,updated,owner,item,revision)
      SELECT ?,?,?,?,?,1 ${slots} RETURNING *`, ...params, ...limits);
  } else {
    // A review can append one or more offline ratings, never replace an earlier rating.
    const append = review ? `AND substr(?, 1, length(content)) = substr(content, 1, length(content)-1) || ','` : '';
    [updated] = await query(`UPDATE learning_progress SET content=?,mutation=?,updated=?,revision=revision+1
      WHERE owner=? AND item=? AND revision=? ${append} RETURNING *`, ...params, baseRevision, ...(review ? [params[0]] : []));
  }
  if (updated) {
    const saved = row(updated);
    // Only the winning write creates a milestone, never a retry or a conflict.
    if (onSave) await onSave(saved);
    return Response.json(saved);
  }
  const [current] = await query('SELECT * FROM learning_progress WHERE owner=? AND item=?', owner, key);
  if (!current && fresh) return Response.json({ key, error: 'daily-limit' }, { status: 409 });
  if (!current) return invalid();
  return Response.json(row(current), { status: current.mutation === mutationId ? 200 : 409 });
}
