import { $, all } from './common.js';

export function listenPlan(ctx, root) {
  const key = 'listen-plan:current';
  let state = ctx.store.get(key) ?? { index: 0, checked: [] };
  function draw() {
    const n = state.index;
    const groups = [['Chép mới', [n, n + 1]], ['Chép lại', [n - 2, n - 1]], ['Nghe không nhìn chữ', [n - 4, n - 3]]];
    root.innerHTML = `<section class="panel block"><h2>Lịch nghe Short Stories</h2>
      <p>Số bài do em tự theo dõi, không phải điểm hay dữ liệu lấy từ DailyDictation. Chọn đúng bài trong kho nguồn trước khi nghe.</p>
      <label class="field">Bắt đầu từ số bài<select id="listen-plan-start">${Array.from({ length: 200 }, (_, i) =>
        `<option value="${i}"${i === n ? ' selected' : ''}>Story ${i + 1}</option>`).join('')}</select></label>
      <div class="listen-plan-grid">${groups.map(([label, indices]) => `<div><h3>${label}</h3>${indices.filter(i => i >= 0 && i < 200)
        .map(i => `<label><input type="checkbox" data-plan="${i}"${state.checked.includes(i) ? ' checked' : ''}>Story ${i + 1}</label>`).join('') || '<p>Sẽ có khi em học các bài tiếp theo.</p>'}</div>`).join('')}</div>
      <p>${state.checked.length}/${groups.flatMap(([, indices]) => indices.filter(i => i >= 0 && i < 200)).length} mục đã tự đánh dấu</p>
      <div class="actions"><button class="secondary" id="plan-prev"${n ? '' : ' disabled'}>Lùi 2 bài</button>
        <button class="primary" id="plan-next"${n >= 199 ? ' disabled' : ''}>Lịch tiếp · +2 bài</button></div>
      <p><a class="text-link" href="https://dailydictation.com/exercises/short-stories" target="_blank" rel="noopener noreferrer">Mở kho Short Stories ↗</a></p>
      <a class="text-link" href="#english/audio">Nghe audio đã tải lên trong Study Hub</a>
    </section>`;
    const move = index => { state = { index, checked: [] }; ctx.store.set(key, state); draw(); };
    $('#listen-plan-start').onchange = e => move(Number(e.target.value));
    $('#plan-next').onclick = () => move(Math.min(199, n + 2));
    $('#plan-prev').onclick = () => move(Math.max(0, n - 2));
    all('[data-plan]', root).forEach(box => box.onchange = () => {
      const index = Number(box.dataset.plan);
      state = { ...state, checked: box.checked ? [...state.checked, index] : state.checked.filter(i => i !== index) };
      ctx.store.set(key, state); draw();
    });
  }
  draw();
}
