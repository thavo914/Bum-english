const text = (s, max = 12000) => typeof s === 'string' && s.length <= max;
const positive = n => Number.isSafeInteger(n) && n >= 0;
const uid = s => typeof s === 'string' && /^[\da-f-]{36}$/i.test(s);
const fields = (obj, keys) => obj && typeof obj === 'object' && !Array.isArray(obj) && Object.keys(obj).every(k => keys.includes(k));
const validStep = (doc, step) => doc?.steps.some(s => s.id === step);

function validChange({ key, value, mutationId, baseRevision }, docs) {
  if (!text(key, 180) || !uid(mutationId) || !positive(baseRevision)) return false;
  const [type, id, step, index, ...rest] = key.split(':');
  if (rest.length || !id) return false;
  if (type === 'week') return step === undefined && docs.some(d => d.subject === id && d.week === value && positive(value));
  if (type === 'resume') {
    return step === undefined && fields(value, ['docId', 'step', 'at']) && text(value.at, 300)
      && docs.some(d => d.subject === id && d.id === value.docId && d.week && validStep(d, value.step));
  }
  const doc = docs.find(d => d.id === id);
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
    if (index !== undefined || !uid(step) || (id !== 'dictation' && doc?.subject !== 'english')) return false;
    if (value === null) return true;
    if (type === 'dictation') {
      return fields(value, ['attempt', 'answer', 'corrected']) && text(value.attempt, 1200)
        && text(value.answer, 1200) && !!value.answer.trim() && typeof value.corrected === 'boolean';
    }
    return fields(value, ['term', 'meaningVi', 'example', 'ipa', 'wordFamily'])
      && text(value.term, 160) && !!value.term.trim() && text(value.meaningVi, 600)
      && Object.values(value).every(v => text(v, 1200));
  }
  if (!doc || !step || !validStep(doc, step)) return false;
  if (type === 'star') return /^[123]$/.test(index) && typeof value === 'boolean';
  if (type === 'check') return /^\w{1,18}$/.test(index) && typeof value === 'boolean';
  if (type === 'leo') return /^[123]$/.test(index) && text(value, 1000);
  if (index !== undefined) return false;
  if (type === 'done') return typeof value === 'boolean';
  if (['draft', 'notes'].includes(type)) return text(value);
  if (type === 'timer') return fields(value, ['until', 'remaining']) && (value.until === null || positive(value.until))
    && positive(value.remaining) && value.remaining <= 7200;
  if (type === 'mistake') return value === null || (fields(value, ['reason', 'fix', 'code', 'due', 'done'])
    && text(value.reason, 1000) && text(value.fix, 1000) && text(value.code, 32)
    && text(value.due, 10) && /^\d{4}-\d\d-\d\d$/.test(value.due) && typeof value.done === 'boolean');
  return false;
}

const row = ({ item, content, revision, updated }) => ({ key: item, value: JSON.parse(content), revision, updated });
const invalid = () => Response.json({ error: 'Dữ liệu không hợp lệ.' }, { status: 400 });

export async function progress(action, data, { owner, query, docs }) {
  if (!data || !owner) return invalid();
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`studyhub:${owner}`));
  const scope = Array.from(new Uint8Array(digest), n => n.toString(16).padStart(2, '0')).join('');
  if (action === 'progress') {
    const after = data.after ?? '';
    if (!text(after, 180)) return invalid();
    const list = await query(`SELECT item, content, revision, updated FROM learning_progress
      WHERE owner=? AND item>? ORDER BY item LIMIT 101`, owner, after);
    const rows = list.slice(0, 100).map(row);
    return Response.json({ scope, rows, next: list.length > 100 ? rows.at(-1).key : null });
  }
  if (data.scope !== scope) return Response.json({ error: 'Tài khoản đã thay đổi.' }, { status: 403 });
  if (!validChange(data, docs)) return invalid();
  const { key, value, mutationId, baseRevision } = data;
  const params = [JSON.stringify(value), mutationId, Date.now(), owner, key];
  // Compare-and-swap: one atomic statement on both SQLite and D1, including first writes.
  const [updated] = baseRevision === 0
    ? await query(`INSERT INTO learning_progress(content,mutation,updated,owner,item,revision)
        VALUES (?,?,?,?,?,1) ON CONFLICT DO NOTHING RETURNING *`, ...params)
    : await query(`UPDATE learning_progress SET content=?,mutation=?,updated=?,revision=revision+1
        WHERE owner=? AND item=? AND revision=? RETURNING *`, ...params, baseRevision);
  if (updated) return Response.json(row(updated));
  const [current] = await query('SELECT * FROM learning_progress WHERE owner=? AND item=?', owner, key);
  if (!current) return invalid();
  return Response.json(row(current), { status: current.mutation === mutationId ? 200 : 409 });
}
