export const $ = (selector, root = document) => root.querySelector(selector);
export const all = (selector, root = document) => [...root.querySelectorAll(selector)];
export const esc = value => String(value ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');
export const icon = name => `<svg class="icon" aria-hidden="true"><use href="/icons.svg#${name}"/></svg>`;
export const fold = text => text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replaceAll('đ', 'd');
export const subjects = { english: 'Tiếng Anh', math: 'Toán' };
export const labels = { overview: 'Tổng quan', knowledge: 'Kiến thức', exercises: 'Bài tập', lesson: 'Trên lớp',
  homework: 'Bài về nhà', topic: 'Chuyên đề', formula: 'Công thức', traps: 'Bẫy thường gặp',
  reference: 'Tài liệu', assessment: 'Kiểm tra', exam: 'Đề thi', other: 'Khác' };
export const weekLabel = d => d.week ? `Tuần ${d.week}${d.day ? ` · Ngày ${d.day}` : ''}${d.weekday ? ` · Thứ ${d.weekday + 1}` : ''}` : '';
export const docLink = (d, step) => `#read/${d.id}${step ? `?step=${step}` : ''}`;
export const stepKey = (doc, step) => `${doc.id}:${step}`;
export const isDone = (doc, store) => doc.steps.every(s => store.get(`done:${stepKey(doc, s.id)}`));
export const dayKey = (date = new Date()) => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh' }).format(date);
export const isoDay = day => new Date(`${day}T00:00:00Z`).getUTCDay() || 7;
export const addDays = (day, n) => new Date(Date.parse(day) + n * 86400000).toISOString().slice(0, 10);
export const displayDate = day => new Intl.DateTimeFormat('vi-VN', {
  weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Ho_Chi_Minh'
}).format(new Date(day));
export const weekly = (docs, subject) => [...new Set(docs.filter(d => d.subject === subject && d.week).map(d => d.week))].sort((a,b) => a-b);
export const resolveWeek = (weeks, chosen) => weeks.includes(chosen) ? chosen : weeks[0];
export function teachingWeek(docs, subject, store) {
  return resolveWeek(weekly(docs, subject), store.get(`week:${subject}`));
}
export function readingPosition(store, subject, week, docs) {
  // Older accounts have a single bookmark per subject. Keep it as a fallback.
  if (week) {
    const exact = store.row(`resume:${subject}:${week}`);
    if (!docs || docs.some(d => d.id === exact?.value.docId && d.subject === subject && d.week === week)) {
      return exact ?? store.row(`resume:${subject}`);
    }
    // A visible week renumbering must not throw away the cursor saved under
    // its original week. Match the stable document ID, never unrelated old work.
    const prior = (store.entries?.('resume') ?? []).filter(row => docs.some(d =>
      d.id === row.value.docId && d.subject === subject && d.week === week))
      .sort((a,b) => b.updated-a.updated)[0];
    return prior ?? exact ?? store.row(`resume:${subject}`);
  }
  // From a reference sheet, return to the lesson that was just open.
  return store.entries('resume').filter(r => r.key.split(':')[1] === subject)
    .sort((a, b) => b.updated - a.updated)[0];
}
export function schedule(docs, subject, store, day) {
  const week = teachingWeek(docs, subject, store);
  if (!week) return;
  const list = docs.filter(d => d.subject === subject && d.week === week);
  const tasks = list.filter(d => d.kind !== 'overview');
  const remaining = tasks.filter(d => !isDone(d, store));
  const position = readingPosition(store, subject, week, docs);
  const resume = position?.value;
  const active = remaining.find(d => d.id === resume?.docId);
  const due = remaining.find(d => d.weekday === isoDay(day));
  const doc = active ?? due ?? remaining.find(d => !d.weekday)
    ?? remaining.find(d => d.weekday < isoDay(day)) ?? list.find(d => d.kind === 'overview') ?? remaining[0] ?? tasks[0];
  if (!doc) return;
  const progress = store.get(`done:${doc.id}:${resume?.step}`);
  const step = active && !progress && doc.steps.some(s => s.id === resume.step) ? resume.step
    : doc.steps.find(s => !store.get(`done:${doc.id}:${s.id}`))?.id;
  const session = tasks.filter(d => d.sessionId === doc.sessionId);
  const done = session.filter(d => isDone(d, store)).length;
  const href = docLink(doc, step) + (active && step === resume.step && resume.at ? `&at=${encodeURIComponent(resume.at)}` : '');
  return { doc, href, step, done, total: session.length, active: !!active, due: !!due && doc === due,
    finished: !remaining.length, updated: position?.updated || 0 };
}

let hide;
export function notify(message) {
  clearTimeout(hide);
  $('#toast').textContent = message;
  $('#toast').classList.add('show');
  hide = setTimeout(() => $('#toast').classList.remove('show'), 3200);
}

export function modal(title, body) {
  const dialog = $('#modal');
  dialog.innerHTML = `<div class="heading"><h2 id="modal-title">${esc(title)}</h2>
    <button class="round" data-close aria-label="Đóng">${icon('x')}</button></div>${body}`;
  dialog.onclick = e => { if (e.target.closest('[data-close],a')) dialog.close(); };
  if (!dialog.open) dialog.showModal();
  return dialog;
}

export function docRow(doc, store, subtitle, href = docLink(doc)) {
  const done = isDone(doc, store);
  const count = doc.quizzes?.main?.length;
  const attempt = count && store.get(`quiz:${doc.id}:main`);
  const format = `${count} câu trắc nghiệm${doc.written ? ` + ${doc.written} tự luận` : ''}`;
  const badge = count ? ` · ${attempt?.submitted ? 'Đã nộp' : attempt ? `Đã chọn ${attempt.choices.replaceAll('-', '').length}/${count}` : format}` : '';
  return `<a class="doc-row ${doc.subject}" href="${href}">
    <span class="tile ${done ? 'complete' : ''}">${icon(done ? 'circle-check' : doc.kind === 'exam' ? 'files' : 'book-open')}</span>
    <span><small>${done ? 'Đã học · ' : ''}${esc(subtitle || [subjects[doc.subject], weekLabel(doc), labels[doc.kind]].filter(Boolean).join(' · '))}${badge}</small>
      <strong>${esc(doc.title)}</strong></span>${icon('chevron-right')}</a>`;
}
