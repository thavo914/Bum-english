import { $, addDays, esc, icon, subjects, weekLabel } from './common.js';
import { eventGroups, eventLabels, eventRetention } from './event-types.js';

const stamp = new Intl.DateTimeFormat('vi-VN', {
  timeZone: 'Asia/Ho_Chi_Minh', hour: '2-digit', minute: '2-digit', second: '2-digit', day: '2-digit', month: '2-digit'
});
const options = labels => Object.entries(labels).map(([key, text]) => `<option value="${key}">${text}</option>`).join('');

function eventRow(event, docs, daily) {
  const { recorded, subject, action, resource, step, amount, total } = event;
  const doc = docs.get(resource);
  const title = doc ? [weekLabel(doc), doc.title, step !== 'main' && doc.steps.find(s => s.id === step)?.label]
    .filter(Boolean).join(' · ') : daily.find(d => d.id === resource)?.title;
  const group = eventGroups[action.split('.')[0]];
  let detail = '';
  if (total != null) detail = `${amount}/${total} đúng`;
  if (action === 'practice.done') detail = `${amount}/${total} chặng`;
  if (action === 'practice.pronunciation') detail = amount === null ? 'Chưa đủ dữ liệu điểm' : `${amount}/100 · tham khảo`;
  if (action === 'lesson.week') detail = `Tuần ${amount}`;
  if (action === 'lesson.star' || action === 'lesson.unstar') detail = `Tiêu chí ${amount}`;
  if (action === 'words.rate') detail = ['', 'Again', 'Hard', 'Good', 'Easy'][amount];
  return `<li class="event-row ${subject}">
    <time datetime="${new Date(recorded).toISOString()}">${stamp.format(recorded)}</time>
    <span class="event-group">${subjects[subject]} · ${esc(group)}</span>
    <div><strong>${esc(eventLabels[action])}</strong>${title ? `<small>${esc(title)}</small>` : ''}</div>
    ${detail ? `<b>${esc(detail)}</b>` : ''}</li>`;
}

export function adminEvents(root, { signal, daily, refresh }, docs, today, denied) {
  // A rolling 168-hour window can touch eight Vietnam calendar dates.
  const dates = Array.from({ length: 8 }, (_, i) => {
    const day = addDays(today, -i);
    const name = `${day.slice(8)}/${day.slice(5, 7)}`;
    return `<option value="${day}">${i === 0 ? 'Hôm nay' : i === 1 ? 'Hôm qua' : name}</option>`;
  });
  root.innerHTML = `<div class="heading"><h2>${icon('history')} Nhật ký học tập</h2><span class="tag">Tự xóa sau 7 ngày</span></div>
    <p>Mới nhất ở trên · Giờ đồng bộ tại Việt Nam. Khi học ngoại tuyến, mốc đồng bộ có thể muộn hơn lúc làm bài.</p>
    <form class="event-filters">
      <label>Ngày<select name="day"><option value="">7 ngày gần nhất</option>${dates.join('')}</select></label>
      <label>Môn<select name="subject"><option value="">Tất cả môn</option>${options(subjects)}</select></label>
      <label>Hoạt động<select name="group"><option value="">Tất cả hoạt động</option>${options(eventGroups)}</select></label>
    </form>
    <ol class="event-list" aria-label="Các mốc học đã đồng bộ"></ol>
    <div class="heading"><small role="status"></small><button class="secondary small" hidden></button></div>`;
  const form = $('form', root), list = $('ol', root), status = $('[role=status]', root), more = $('button', root);
  let current, expiry;
  signal.addEventListener('abort', () => {
    clearTimeout(expiry);
    current?.abort();
  }, { once: true });
  async function load(before) {
    current?.abort();
    const request = current = new AbortController();
    const filters = new URLSearchParams();
    for (const [key, value] of new FormData(form)) if (value) filters.set(key, value);
    if (before) filters.set('before', before);
    else {
      clearTimeout(expiry);
      list.replaceChildren();
      list.scrollTop = 0;
    }
    more.hidden = true;
    status.textContent = 'Đang tải nhật ký…';
    try {
      const res = await fetch(`/api/admin/events?${filters}`, { signal: request.signal, cache: 'no-store', redirect: 'error' });
      if (request.signal.aborted) return;
      if (res.status === 403) {
        clearTimeout(expiry);
        return denied();
      }
      if (!res.ok) throw Error();
      const { events, next, now } = await res.json();
      if (request.signal.aborted) return;
      if (!events) return refresh();
      list.insertAdjacentHTML('beforeend', events.map(event => eventRow(event, docs, daily)).join(''));
      status.textContent = list.childElementCount ? `Đã hiển thị ${list.childElementCount} hoạt động` : 'Chưa có hoạt động phù hợp.';
      more.textContent = 'Xem thêm';
      more.hidden = !next;
      more.onclick = () => load(next);
      if (events.length) {
        clearTimeout(expiry);
        expiry = setTimeout(() => load(), Math.max(1, events.at(-1).recorded + eventRetention - now));
      }
    } catch {
      if (request.signal.aborted) return;
      status.textContent = 'Chưa tải được nhật ký.';
      more.hidden = false;
      more.textContent = 'Thử lại';
      more.onclick = () => load(before);
    }
  }
  form.onchange = () => load();
  load();
}
