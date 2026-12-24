import { addDays, dayKey, weekly } from '../../public/js/common.js';
import { sumStudyTime } from '../../public/js/study-time.js';

async function roleRow(query, sql, ...args) {
  try {
    const [row] = await query(sql, ...args);
    return row;
  } catch (error) {
    // During rollout a missing roles table means no grants, not a locked classroom.
    if (!/no such table: study_roles\b/i.test(error.message)) throw error;
  }
}

// Access authenticates site visitors. Only the operator-provisioned email AND
// its pinned Access subject grant oversight. Other members keep their own data.
export async function studyRole(query, owner, email) {
  if (!owner || !email) return 'student';
  const account = await roleRow(query, 'SELECT role, subject FROM study_roles WHERE email=?', email);
  if (account?.role === 'bum' && account.subject === null) {
    await query(`UPDATE OR IGNORE study_roles SET subject=? WHERE role='bum' AND email=? AND subject IS NULL`, owner, email);
  }
  return account?.role === 'admin' && account.subject === owner ? 'admin' : 'student';
}

// Active intervals may span hundreds of batches. Use the learner's overlap
// rules and keep only one day's raw data in memory at a time.
async function timeByDay(query, learner, today) {
  let cursor = `active:${addDays(today, -29)}:`, day;
  const end = `active:${addDays(today, 1)}:`;
  const days = {}, spans = [];
  function finishDay() {
    if (!spans.length) return;
    days[day] = sumStudyTime(spans);
    spans.length = 0;
  }
  for (;;) {
    const rows = await query(`SELECT item, content FROM learning_progress
      WHERE owner=? AND item>? AND item<? ORDER BY item LIMIT 100`, learner, cursor, end);
    for (const { item, content } of rows) {
      const date = item.split(':')[1];
      if (day !== date) finishDay();
      day = date;
      spans.push(...JSON.parse(content));
      cursor = item;
    }
    if (rows.length < 100) break;
  }
  finishDay();
  return days;
}

function coursework(rows, { docs, daily, quizKeys }) {
  const done = new Set(), stars = new Map(), current = {}, quizzes = [];
  for (const { item, content, updated } of rows) {
    const [kind, id, step] = item.split(':');
    const value = JSON.parse(content);
    if (!value) continue;
    if (kind === 'week') current[id] = value;
    if (kind === 'done' || kind === 'daily') done.add(item);
    if (kind === 'star') stars.set(id, (stars.get(id) ?? 0) + 1);
    if (kind !== 'quiz') continue;
    const key = quizKeys[`${id}:${step}`];
    if (!key || key.length !== value.choices.length) continue;
    const answered = value.choices.replaceAll('-', '').length;
    const correct = value.submitted ? [...key].filter((letter, i) => letter === value.choices[i]).length : null;
    quizzes.push({ id, step, updated, answered, correct, total: key.length });
  }
  const subjects = ['english', 'math'].map(subject => {
    const weeks = weekly(docs, subject).map(week => {
      const tasks = docs.filter(d => d.subject === subject && d.week === week && d.kind !== 'overview')
        .map(d => ({ id: d.id, stars: stars.get(d.id) ?? 0, total: d.steps.length,
          completed: d.steps.filter(s => done.has(`done:${d.id}:${s.id}`)).length }));
      return { week, tasks, completed: tasks.filter(t => t.completed === t.total).length,
        stars: tasks.reduce((sum, task) => sum + task.stars, 0) };
    });
    const chosen = weeks.find(w => w.week === current[subject]);
    return { subject, weeks, current: (chosen ?? weeks.at(-1))?.week };
  });
  return { subjects, quizzes: quizzes.sort((a, b) => b.updated - a.updated),
    dailyDone: daily.filter(d => done.has(`daily:${d.id}:done`)).length };
}

export async function adminProgress(query, owner, email, manifest) {
  // Recheck the grant on every read, including after revocation in an open tab.
  // Never take a target ID, scope or role from the browser.
  const grant = await roleRow(query, `SELECT learner.role, learner.subject FROM study_roles AS viewer
    LEFT JOIN study_roles AS learner ON learner.role='bum'
    WHERE viewer.role='admin' AND viewer.subject=? AND viewer.email=?`, owner, email);
  if (!grant || grant.subject === owner) return Response.json({ error: 'Không có quyền xem.' }, { status: 403 });
  if (!grant.subject) return Response.json({ status: grant.role ? 'waiting' : 'unconfigured' });
  const learner = grant.subject, today = dayKey();
  const start = Date.parse(`${today}T00:00:00+07:00`), end = start + 86400000;
  const [counts] = await query(`SELECT MAX(updated) AS updated,
    COUNT(*) FILTER (WHERE item GLOB 'word:*' AND content<>'null') AS saved,
    COUNT(*) FILTER (WHERE item GLOB 'mistake:*' AND json_extract(content,'$.done')=0) AS mistakes,
    COUNT(*) FILTER (WHERE item GLOB 'dictation:*' AND json_extract(content,'$.corrected')=0) AS dictation,
    COUNT(*) FILTER (WHERE item GLOB 'review:*') AS reviewed,
    COUNT(*) FILTER (WHERE item GLOB 'review:*' AND json_extract(content,'$[0][0]') BETWEEN ? AND ?) AS fresh
    FROM learning_progress WHERE owner=?`, start, end - 1, learner);
  const [reviews] = await query(`SELECT COUNT(*) AS ratings,
    COUNT(*) FILTER (WHERE json_extract(event.value,'$[1]')=1) AS again
    FROM learning_progress AS p, json_each(p.content) AS event
    WHERE p.owner=? AND p.item GLOB 'review:*' AND json_extract(p.content,'$[#-1][0]')>=?
      AND json_extract(event.value,'$[0]') BETWEEN ? AND ?`, learner, start, start, end - 1);
  // Only fixed-format course state enters the report. No free text, draft,
  // transcript, personal card, answer string or account ID leaves the server.
  const rows = await query(`SELECT item, content, updated FROM learning_progress WHERE owner=? AND content<>'null'
    AND (item GLOB 'week:*' OR item GLOB 'done:*' OR item GLOB 'star:*'
      OR item GLOB 'daily:*:done' OR item GLOB 'quiz:*')`, learner);
  const days = await timeByDay(query, learner, today);
  return Response.json({ status: 'linked', today, days, ...counts, ...reviews, ...coursework(rows, manifest) });
}
