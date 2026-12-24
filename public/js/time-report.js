import { $, all, addDays, isoDay, icon } from './common.js';

const goal = 60 * 60;
const subjects = { english: 'Tiếng Anh', listening: 'Luyện nghe', math: 'Toán' };
const kinds = Object.keys(subjects);
const total = (days, date) => days.get(date)?.total ?? 0;

export function duration(seconds = 0) {
  if (!seconds) return '0 phút';
  if (seconds < 60) return `${seconds} giây`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} phút${seconds % 60 ? ` ${seconds % 60} giây` : ''}`;
  return `${Math.floor(minutes / 60)} giờ${minutes % 60 ? ` ${minutes % 60} phút` : ''}`;
}

export function timeGoal(days, today) {
  const seconds = total(days, today);
  let week = 0, streak = 0;
  for (let i = 0; i < isoDay(today); i++) week += total(days, addDays(today, -i));
  const last = seconds >= 60 ? today : addDays(today, -1);
  while (total(days, addDays(last, -streak)) >= 60) streak++;
  return `<a href="#progress" class="time-goal">
    <div class="heading"><strong>Hôm nay</strong><span>${duration(seconds)} / 60 phút</span></div>
    <progress aria-label="Mục tiêu học 60 phút" value="${Math.min(seconds, goal)}" max="${goal}"></progress>
    <div class="heading"><small>Tuần này: ${duration(week)}</small>
      <small class="streak">${icon('flame')}${streak} ngày liên tiếp</small></div>
  </a>`;
}

function bySubject(values) {
  return kinds.map(kind => `<span class="time-${kind}">${subjects[kind]}<b>${duration(values?.[kind])}</b></span>`).join('');
}

export function timeReport(root, days, today, { showMathGaps = false } = {}) {
  const gap = date => days.get(date)?.mathGap ?? 0;
  root.innerHTML = `<div class="heading"><h2>${showMathGaps ? 'Thời gian tương tác' : 'Thời gian học'}</h2><span class="tag">Hôm nay · ${duration(total(days, today))}</span></div>
    <div class="time-subjects">${bySubject(days.get(today))}</div>
    <div class="heading time-range">
      <strong id="period-total" aria-live="polite"></strong>
      <div role="group" aria-label="Khoảng thời gian"><button data-days="7">7 ngày</button><button data-days="30">30 ngày</button></div>
    </div>
    ${showMathGaps ? `<aside class="math-estimate">
      <div class="heading"><strong>${icon('pencil')} Toán · Có thể làm trên giấy</strong><small>Ước tính</small></div>
      <div id="math-gap-total" aria-live="polite"></div>
      <p>Khoảng trống hơn 90 giây đến 30 phút giữa hai lượt học Toán có thể gồm cả giờ nghỉ. Phần này không cộng vào mục tiêu 60 phút.</p>
    </aside>` : ''}
    <div class="time-history"></div>
    <details class="time-info"><summary>Cách tính thời gian</summary>
      <p>Chỉ tính khoảng giữa hai thao tác học cách nhau tối đa 90 giây, khi em đang ở trên trang. Chuyển tab hoặc bỏ máy lâu hơn sẽ ngắt lượt. Mở web hay bật đồng hồ 25 phút không tự cộng giờ.</p>
      <p>Mục tiêu là 60 phút mỗi ngày. Học từ 1 phút được tính vào chuỗi ngày liên tiếp, theo giờ Việt Nam. DailyDictation có thống kê riêng.</p>
    </details>`;
  const buttons = all('[data-days]', root);
  function draw(count) {
    for (const button of buttons) button.setAttribute('aria-pressed', Number(button.dataset.days) === count);
    const dates = Array.from({ length: count }, (_, i) => addDays(today, -i));
    const sum = dates.reduce((s, day) => s + total(days, day), 0);
    const scale = Math.max(goal, ...dates.map(day => total(days, day)));
    $('#period-total', root).textContent = `${count} ngày qua · ${duration(sum)}`;
    if (showMathGaps) {
      const estimate = dates.reduce((s, day) => s + gap(day), 0);
      $('#math-gap-total', root).innerHTML = estimate
        ? `<span>Hôm nay <b>${gap(today) ? duration(gap(today)) : '—'}</b></span><span>${count} ngày qua <b>${duration(estimate)}</b></span>`
        : `Chưa đủ mốc để ước tính trong ${count} ngày qua.`;
    }
    const history = $('.time-history', root);
    history.innerHTML = dates.map(day => {
      const values = days.get(day);
      const label = `${day.slice(8)}/${day.slice(5, 7)}`;
      const bar = kinds.map(k => `<i class="time-${k}" style="width:${100 * (values?.[k] ?? 0) / scale}%"></i>`).join('');
      return `<details><summary><time datetime="${day}">${label}</time><span class="time-bar" aria-hidden="true">${bar}</span>
        <span>${duration(values?.total)}${showMathGaps && gap(day) ?
          `<small class="math-gap">Trên giấy ≈ ${duration(gap(day))}</small>` : ''}</span></summary>
        <div class="time-subjects">${bySubject(values)}</div></details>`;
    }).join('');
    history.scrollTop = 0;
  }
  for (const button of buttons) button.onclick = () => draw(Number(button.dataset.days));
  draw(7);
}
