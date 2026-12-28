import { eventGroups, eventRetention } from '../../public/js/event-types.js';

export const pruneEvents = 'DELETE FROM study_events WHERE recorded<=?';
export const eventCutoff = (now = Date.now()) => now - eventRetention;

export function quizScore(answers, choices) {
  return [...answers].filter((letter, i) => letter === choices[i]).length;
}

// Project successful, validated progress writes onto a fixed set of learning
// milestones. Never copy the submitted key, text, choices or card identifiers.
function milestone({ key, value }, { docs, daily, vocabulary, quizKeys }) {
  const [type, id, step, index] = key.split(':');
  const english = (action, resource, amount, total) => ({ subject: 'english', action, resource, amount, total });
  if (type === 'week') return { action: 'lesson.week', subject: id, amount: value };
  if (type === 'workout' && step === 'done') return english('practice.done', null, value.length, 5);
  if (type === 'pron') return english('practice.pronunciation', null, value.overall, 100);
  if (type === 'resume') return { action: 'lesson.open', subject: id, resource: value.docId, step: value.step };
  if (type === 'review') {
    const card = vocabulary.find(c => c.id === id);
    return english('words.rate', card?.docId, value.at(-1)[1]);
  }
  if (type === 'word') return english(value ? 'words.save' : 'words.remove');
  if (type === 'daily') {
    if (id === 'current') return english('listening.open', value);
    if (step === 'done') return english(value ? 'listening.done' : 'listening.undo', id);
  }
  if (type === 'listening' && value && value.answered === value.total) {
    return english('listening.complete', id === 'saved' ? null : id, value.correct, value.total);
  }
  if (type === 'dictation' && value) {
    return english(value.corrected ? 'listening.fixed' : 'listening.line', daily.find(d => d.id === id)?.id);
  }
  const doc = docs.find(d => d.id === id);
  if (!doc) return;
  const lesson = (action, amount, total) => ({ subject: doc.subject, action, resource: doc.id, step, amount, total });
  if (type === 'done') return lesson(value ? 'lesson.done' : 'lesson.undo');
  if (type === 'star') return lesson(value ? 'lesson.star' : 'lesson.unstar', Number(index));
  if (type === 'mistake') return lesson(!value ? 'mistakes.remove' : value.done ? 'mistakes.fixed' : 'mistakes.save');
  if (type === 'timer') return lesson(value.until ? 'lesson.start' : value.remaining ? 'lesson.pause' : 'lesson.end');
  if (type === 'quiz') {
    if (!value) return lesson('quiz.clear');
    if (!value.submitted) return;
    const answers = quizKeys[`${id}:${step}`];
    return lesson('quiz.submit', quizScore(answers, value.choices), answers.length);
  }
}

export async function recordEvent(query, owner, email, manifest, saved) {
  const event = milestone(saved, manifest);
  if (!event) return;
  const { action, subject, resource = null, step = null, amount = null, total = null } = event;
  // A heading scroll also saves the reading position. It is not a new lesson.
  const open = action === 'lesson.open';
  const distinct = open ? `AND NOT EXISTS (
    SELECT 1 FROM (SELECT resource, step, recorded FROM study_events
      WHERE owner=? AND action='lesson.open' ORDER BY recorded DESC, id DESC LIMIT 1)
    WHERE resource=? AND step=? AND recorded>?)` : '';
  await query(`INSERT INTO study_events(owner,recorded,subject,action,resource,step,amount,total)
    SELECT learner.subject,?,?,?,?,?,?,? FROM study_roles AS learner
    WHERE learner.role='bum' AND learner.subject=? AND learner.email=? ${distinct}`,
    saved.updated, subject, action, resource, step, amount, total, owner, email,
    ...(open ? [owner, resource, step, saved.updated - 30 * 60000] : []));
}

export async function eventHistory(query, learner, filters) {
  const invalid = () => Response.json({ error: 'Bộ lọc không hợp lệ.' }, { status: 400 });
  for (const key of filters.keys()) {
    if (!['subject', 'group', 'day', 'before'].includes(key) || filters.getAll(key).length !== 1) return invalid();
  }
  const { subject, group, day, before } = Object.fromEntries(filters);
  const now = Date.now(), limit = 20;
  const where = ['owner=?', 'recorded>?', 'recorded<=?'], args = [learner, eventCutoff(now), now];
  if (subject !== undefined) {
    if (!['english', 'math'].includes(subject)) return invalid();
    where.push('subject=?');
    args.push(subject);
  }
  if (group !== undefined) {
    if (!Object.hasOwn(eventGroups, group)) return invalid();
    where.push('action GLOB ?');
    args.push(`${group}.*`);
  }
  if (day !== undefined) {
    const start = Date.parse(`${day}T00:00:00+07:00`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || !Number.isFinite(start)
      || new Date(start + 7 * 3600000).toISOString().slice(0, 10) !== day) return invalid();
    where.push('recorded>=? AND recorded<?');
    args.push(start, start + 86400000);
  }
  if (before !== undefined) {
    if (!/^[1-9]\d*$/.test(before) || !Number.isSafeInteger(Number(before))) return invalid();
    // Concurrent syncs can commit out of timestamp order. Keep a stable tie
    // breaker when several records were saved in the same millisecond.
    where.push('(recorded,id)<(SELECT recorded,id FROM study_events WHERE owner=? AND id=?)');
    args.push(learner, Number(before));
  }
  const rows = await query(`SELECT id, recorded, subject, action, resource, step, amount, total
    FROM study_events WHERE ${where.join(' AND ')} ORDER BY recorded DESC, id DESC LIMIT ?`, ...args, limit + 1);
  return Response.json({ now, events: rows.slice(0, limit), next: rows.length > limit ? rows[limit - 1].id : null });
}
