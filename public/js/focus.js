import { $, all, esc, modal } from './common.js';

export function setupFocus(store) {
  const button = $('#focus-open');
  const durations = { focus: 25 * 60, short: 5 * 60, long: 15 * 60 };
  let state = store.get('focus:clock') ?? { mode: 'focus', minutes: 25, subject: 'english', until: null, remaining: 1500 };
  const left = () => state.until ? Math.max(0, Math.ceil((state.until - Date.now()) / 1000)) : state.remaining;
  const clock = sec => `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
  const save = () => store.set('focus:clock', state);
  function render() {
    state = store.get('focus:clock') ?? state;
    button.dataset.mode = state.mode;
    button.classList.toggle('running', !!state.until);
    $('span', button).textContent = state.mode === 'focus' ? '🍅' : '☕';
    $('strong', button).textContent = clock(left());
    const label = `Pomodoro · ${state.mode === 'focus' ? 'Tập trung' : 'Nghỉ'} · ${clock(left())}`;
    button.title = `${label} · Bấm để chỉnh giờ`;
    button.setAttribute('aria-label', label);
    const display = $('#focus-time');
    if (display) display.textContent = clock(left());
    if (state.until && left() === 0) {
      state = { ...state, until: null, remaining: 0 }; save();
      button.classList.remove('running');
      button.title = 'Pomodoro · Hết giờ, nghỉ một chút nhé';
      button.setAttribute('aria-label', button.title);
      if ($('#focus-run')) $('#focus-run').textContent = 'Bắt đầu';
    }
  }
  function open() {
    // Refresh from the account store after manual synchronization.
    state = store.get('focus:clock') ?? state;
    const dialog = modal('Pomodoro · Đồng hồ tập trung', `<p>Hẹn giờ học hoặc nghỉ. Đồng hồ không tự cộng thời gian học, điểm hay chuỗi ngày.</p>
      <form method="dialog"><label>Chế độ<select id="focus-mode">
        ${[['focus', 'Tập trung'], ['short', 'Nghỉ ngắn · 5 phút'], ['long', 'Nghỉ dài · 15 phút']].map(([id, name]) =>
          `<option value="${id}"${state.mode === id ? ' selected' : ''}>${name}</option>`).join('')}</select></label>
      <label>Thời lượng tập trung<select id="focus-length">${[15, 25, 40].map(n => `<option value="${n}"${n === state.minutes ? ' selected' : ''}>${n} phút</option>`).join('')}</select></label>
      <label>Môn<select id="focus-subject"><option value="english">Tiếng Anh</option><option value="math">Toán</option></select></label>
      <strong id="focus-time" class="focus-time">${esc(clock(left()))}</strong>
      <div class="actions"><button type="button" class="secondary" id="focus-reset">Đặt lại</button>
        <button type="button" class="primary" id="focus-run">${state.until ? 'Tạm dừng' : 'Bắt đầu'}</button></div>
      <button class="text-link">Đóng, giữ đồng hồ</button></form>`);
    $('#focus-subject', dialog).value = state.subject;
    all('select', dialog).forEach(el => el.onchange = () => {
      state = { ...state, mode: $('#focus-mode').value, minutes: Number($('#focus-length').value),
        subject: $('#focus-subject').value, until: null };
      state.remaining = state.mode === 'focus' ? state.minutes * 60 : durations[state.mode];
      save(); render(); $('#focus-run').textContent = 'Bắt đầu';
    });
    $('#focus-run').onclick = () => {
      state = state.until ? { ...state, remaining: left(), until: null } :
        { ...state, until: Date.now() + (left() || (state.mode === 'focus' ? state.minutes * 60 : durations[state.mode])) * 1000 };
      save(); render(); $('#focus-run').textContent = state.until ? 'Tạm dừng' : 'Bắt đầu';
    };
    $('#focus-reset').onclick = () => {
      state = { ...state, until: null, remaining: state.mode === 'focus' ? state.minutes * 60 : durations[state.mode] };
      save(); render(); $('#focus-run').textContent = 'Bắt đầu';
    };
  }
  button.onclick = open;
  render();
  let timer = setInterval(render, 1000);
  window.addEventListener('pagehide', () => { clearInterval(timer); timer = null; });
  window.addEventListener('pageshow', () => { timer ??= setInterval(render, 1000); });
}
