import { $, addDays, esc, icon, labels, subjects, weekLabel } from './common.js';
import { duration, timeReport } from './time-report.js';
import { adminEvents } from './admin-events.js';
import { qualifiesStudyDay } from './streak.js';

const date = new Intl.DateTimeFormat('vi-VN', {
  timeZone: 'Asia/Ho_Chi_Minh', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit'
});
const sum = (rows, value) => rows.reduce((total, row) => total + value(row), 0);

function overview(report, days) {
  const weeks = report.subjects.flatMap(s => s.weeks);
  const completed = sum(weeks, w => w.completed), tasks = sum(weeks, w => w.tasks.length);
  const graded = report.quizzes.filter(q => q.correct !== null);
  const total = sum(graded, q => q.total), correct = sum(graded, q => q.correct);
  const recent = Array.from({ length: 7 }, (_, i) => days.get(addDays(report.today, -i))?.total ?? 0);
  const active = recent.filter(qualifiesStudyDay).length;
  const stats = [
    ['clock-3', 'Tương tác hôm nay', duration(recent[0]), 'Mục tiêu 60 phút'],
    ['calendar-days', '7 ngày qua', `${active}/7 ngày đủ 10 phút`, `Tổng ${duration(sum(recent, n => n))}`],
    ['book-open-check', 'Bài đã hoàn thành', `${completed}/${tasks} bài`, `${sum(weeks, w => w.stars)} sao đạt được`],
    ['list-checks', 'Trắc nghiệm đã nộp', total ? `${Math.round(100 * correct / total)}% đúng` : 'Chưa nộp',
      total ? `${correct}/${total} câu đúng` : 'Chưa có điểm']
  ];
  return `<div class="admin-overview">${stats.map(([symbol, name, amount, detail]) =>
    `<section class="panel"><span class="tile">${icon(symbol)}</span><small>${name}</small>
      <strong>${amount}</strong><small>${detail}</small></section>`).join('')}</div>`;
}

function weeks({ subject, weeks, current }, docs) {
  return `<section class="panel block admin-weeks ${subject}">
    <h2><span class="tile">${icon(subject === 'english' ? 'book-open' : 'calculator')}</span>${subjects[subject]}</h2>
    ${weeks.map(w => `<details${w.week === current ? ' open' : ''}>
      <summary><span>Tuần ${w.week}${w.week === current ? '<small>Đang học</small>' : ''}</span>
        <progress value="${w.completed}" max="${w.tasks.length || 1}" aria-label="Hoàn thành tuần ${w.week}"></progress>
        <span>${w.completed}/${w.tasks.length} bài</span>
        <span class="admin-stars">${icon('star')} ${w.stars}</span>${icon('chevron-down')}</summary>
      ${w.tasks.map(task => {
        const doc = docs.get(task.id);
        const done = task.completed === task.total;
        const when = doc.day ? `Ngày ${doc.day}` : doc.weekday ? `Thứ ${doc.weekday + 1}` : '';
        const label = [when, labels[doc.kind]].filter(Boolean).join(' · ');
        return `<div class="admin-row"><div><small>${esc(label)}</small><strong>${esc(doc.title)}</strong></div>
          <span class="${done ? 'done' : ''}">${done ? `${icon('circle-check')} Xong` :
            task.completed ? `${task.completed}/${task.total} phần` : 'Chưa xong'}
            ${task.stars ? `<small class="admin-stars">${icon('star')} ${task.stars} sao</small>` : ''}</span></div>`;
      }).join('')}
    </details>`).join('')}</section>`;
}

function results(quizzes, docs) {
  return `<section class="panel block admin-quizzes"><h2>Kết quả trắc nghiệm</h2>
    <p>Lần làm đang lưu của từng đề hoặc phần bài tập, mới nhất ở trên.</p>
    <div>${quizzes.map(q => {
      const doc = docs.get(q.id);
      const step = q.step !== 'main' && doc.steps.find(s => s.id === q.step)?.label;
      const name = [weekLabel(doc), doc.title, step].filter(Boolean).join(' · ');
      return `<div class="admin-row"><div><small>${date.format(q.updated)}</small><strong>${esc(name)}</strong></div>
        <span>${q.correct === null ? `Đã làm ${q.answered}/${q.total}<small>Chưa nộp</small>` :
          `<b>${q.correct}/${q.total} đúng</b><small>${q.answered - q.correct} sai · ${q.total - q.answered} trống</small>`}</span></div>`;
    }).join('') || '<p>Chưa có bài trắc nghiệm.</p>'}</div></section>`;
}

function practice(report, { daily, newCardLimit }) {
  return `<section class="panel block admin-practice"><h2>Ôn từ vựng hôm nay</h2>
    <div class="admin-pair"><span>Lượt tự chấm</span><strong>${report.ratings}</strong></div>
    <div class="admin-pair"><span>Chọn Again · chưa nhớ</span><strong>${report.again}</strong></div>
    <div class="admin-pair"><span>Thẻ mới</span><strong>${report.fresh}/${newCardLimit}</strong></div>
    <p>Từ trước đến nay: ${report.reviewed} thẻ từng ôn, ${report.saved} thẻ đang lưu.</p>
    <h2>Luyện nghe và sổ lỗi</h2>
    <div class="admin-pair"><span>DailyDictation</span><strong>${report.dailyDone}/${daily.length} bài</strong></div>
    <div class="admin-pair"><span>Lỗi nghe cần ôn</span><strong>${report.dictation}</strong></div>
    <div class="admin-pair"><span>Lỗi bài tập cần ôn</span><strong>${report.mistakes}</strong></div>
    <p>DailyDictation chỉ đếm bài người học tự đánh dấu. Thời gian trên trang đó được tính riêng.</p></section>`;
}

export async function admin(ctx, role) {
  const { main, signal, refresh } = ctx;
  const denied = () => {
    $('#navigation a[href="#admin"]')?.remove();
    main.innerHTML = `<section class="panel empty"><h1>Không có quyền xem</h1>
      <p>Trang này chỉ dành cho tài khoản quản trị được cấp quyền.</p>
      <a class="primary" href="#progress">Xem tiến độ của mình</a></section>`;
  };
  if (role !== 'admin') return denied();
  main.innerHTML = `<div class="page-head admin-head"><div><span>${icon('shield-check')} Quản trị · Chỉ xem</span>
    <h1>Tiến độ người học</h1></div><button class="secondary" id="admin-refresh" disabled>${icon('refresh-cw')}Làm mới</button></div>
    <div id="admin-report"><p role="status">Đang tải tiến độ…</p></div>`;
  const root = $('#admin-report', main);
  // Do not mix another account's summary into the local study store or exports.
  const res = await fetch('/api/admin/progress', { signal, cache: 'no-store', redirect: 'error' });
  if (signal.aborted) return;
  if (res.status === 403) return denied();
  if (!res.ok) throw Error('Không tải được tiến độ người học. Hãy thử lại.');
  const report = await res.json();
  if (signal.aborted) return;
  const button = $('#admin-refresh', main);
  button.disabled = false;
  button.onclick = refresh;
  if (report.status !== 'linked') {
    root.innerHTML = `<section class="panel empty">${report.status === 'waiting'
      ? '<h2>Chờ người học đăng nhập</h2><p>Khi người học dùng tài khoản đã được liên kết để vào Study Hub, bấm Làm mới để xem tiến độ.</p>'
      : '<h2>Chưa liên kết tài khoản người học</h2><p>Cần cấu hình tài khoản người học trước khi xem báo cáo.</p>'}</section>`;
    return;
  }
  const days = new Map(Object.entries(report.days)), docs = new Map(ctx.docs.map(d => [d.id, d]));
  root.innerHTML = `<p class="admin-updated" role="status">${report.updated
    ? `Đồng bộ gần nhất: ${date.format(report.updated)} · Giờ Việt Nam` : 'Người học đã đăng nhập và chưa có hoạt động được đồng bộ.'}</p>
    ${overview(report, days)}
    <div class="dashboard"><section class="panel block" id="time-report"></section>${practice(report, ctx)}</div>
    <section class="panel block" id="study-events"></section>
    <h2 class="section-name">Tiến độ theo tuần</h2>
    <div class="admin-subjects">${report.subjects.map(s => weeks(s, docs)).join('')}</div>
    ${results(report.quizzes, docs)}`;
  timeReport($('#time-report', root), days, report.today, { showMathGaps: true });
  adminEvents($('#study-events', root), ctx, docs, report.today, denied);
}
