import { $, all, esc, fold, icon } from './common.js';
import { transcriptMeta } from './audio-library.js';
import { transcriptParts } from './language.js';

export const playlistKey = 'settings:transcript-playlist';
export const transcriptSteps = ['Chép lần 1', 'Chép lần 2', 'Nghe lại lần 1', 'Nghe lại lần 2'];
export function transcriptEntries(store, audios) {
  const audio = new Map(audios.map(item => [item.id, item]));
  return store.entries('transcript').map(row => {
    const id = row.key.split(':')[1], meta = transcriptMeta(store, id);
    return { id, row, meta, title: meta.title || row.value.text.slice(0, 85), audio: audio.get(meta.audio) };
  });
}
export function filterTranscripts(entries, { query = '', category = '', audioOnly = false, order = 'newest' } = {}) {
  const term = fold(query.trim());
  return entries.filter(item => (!category || item.meta.category === category) && (!audioOnly || item.audio) &&
    fold([item.title, item.meta.lesson, item.row.value.text].join(' ')).includes(term))
    .sort((a, b) => (order === 'oldest' ? 1 : -1) * (a.row.updated - b.row.updated) || a.id.localeCompare(b.id));
}
export function transcriptQueue(entries, { mode = 'custom', ids = [] } = {}) {
  if (mode === 'review') return filterTranscripts(entries).filter(item => item.audio &&
    item.meta.category === 'exam' && (!item.meta.steps[2] || !item.meta.steps[3])).slice(0, 4);
  const byId = new Map(entries.map(item => [item.id, item]));
  return ids.map(id => byId.get(id)).filter(item => item?.audio);
}
export function transcriptLibrary(ctx, { id, tools, audios, play, changed }) {
  const { store, signal } = ctx, root = $('#lesson-saved');
  let audioOnly = false, playing = null;
  const preference = () => store.get(playlistKey) ?? { mode: 'custom', ids: [] };
  const entries = () => transcriptEntries(store, audios());
  const filtered = () => filterTranscripts(entries(), { query: $('#lesson-filter').value,
    category: $('#lesson-category-filter').value, order: $('#lesson-sort').value, audioOnly });
  const remember = value => { store.set(playlistKey, value); render(); };
  function render() {
    const rows = filtered(), selected = new Set(preference().ids);
    for (const button of all('[data-library-category]')) {
      const category = button.dataset.libraryCategory;
      button.setAttribute('aria-pressed', String($('#lesson-category-filter').value === category));
      $('span', button).textContent = entries().filter(item => !category || item.meta.category === category).length;
    }
    $('#lesson-playlist-mode').value = preference().mode;
    const queue = transcriptQueue(entries(), preference());
    $('#lesson-playlist-info').textContent = preference().mode === 'review'
      ? `${queue.length} bài học có audio cần nghe lại (N1/N2 chưa đủ); không tự thay đổi lịch học.`
      : `${selected.size} bài đã chọn · ${queue.length} audio còn phát được. Lọc danh sách không đổi hàng đợi đang nghe.`;
    root.innerHTML = rows.map((item, index) => {
      const { meta, row } = item;
      const part = Math.min(row.value.part, Math.max(0, transcriptParts(row.value.text).length - 1));
      return `<div class="history-row${playing === item.id ? ' playing' : ''}">
        <input type="checkbox" data-queue="${index}" aria-label="Chọn audio: ${esc(item.title)}"
          ${selected.has(item.id) ? 'checked' : ''} ${item.audio ? '' : 'disabled'}>
        <button class="round library-play" data-library-play="${index}" aria-label="Nghe ${esc(item.title)}" ${item.audio ? '' : 'disabled'}>${icon('play')}</button>
        <a href="#english/transcript?id=${item.id}"${item.id === id ? ' aria-current="page"' : ''}>
          <strong>${esc(item.title)}</strong><small>${esc(meta.lesson)}${meta.lesson ? ' · ' : ''}${new Date(row.updated).toLocaleDateString('vi-VN')} · Phần ${part + 1}</small></a>
        <span class="transcript-category">${meta.category === 'exam' ? 'Bài học' : 'Nguồn khác'}</span>
        <div class="library-steps">${transcriptSteps.map((label, step) => `<button class="step-chip" data-library-step="${index}:${step}"
          aria-label="${label}: ${esc(item.title)}" aria-pressed="${meta.steps[step]}" title="${label}">${['C1', 'C2', 'N1', 'N2'][step]}</button>`).join('')}</div>
        ${tools ? `<button class="secondary small" data-reanalyze="${index}"${tools.busy() || !store.analysis.configured ? ' disabled' : ''}>${tools.label(item.id)}</button>` : ''}
        <button class="round" data-delete="${index}" aria-label="Xóa bản phân tích">${icon('trash-2')}</button></div>`;
    }).join('') || '<p class="library-empty">Chưa có bài phù hợp. Chọn “Thêm bài mới” để dán transcript và phân tích bằng Gemini.</p>';
    all('[data-queue]', root).forEach(control => control.onchange = () => {
      const selected = new Set(preference().ids), item = rows[control.dataset.queue];
      if (control.checked) { if (selected.size >= 200) { control.checked = false; return; } selected.add(item.id); }
      else selected.delete(item.id);
      remember({ mode: 'custom', ids: [...selected] });
    });
    all('[data-library-play]', root).forEach(button => button.onclick = () => play([rows[button.dataset.libraryPlay]], false));
    all('[data-library-step]', root).forEach(button => button.onclick = () => {
      const [index, step] = button.dataset.libraryStep.split(':').map(Number), item = rows[index];
      const meta = transcriptMeta(store, item.id), steps = [...meta.steps];
      steps[step] = !steps[step]; store.set(`transcript-meta:${item.id}`, { ...meta, steps });
    });
    all('[data-reanalyze]', root).forEach(button => button.onclick = () => tools.run(rows[button.dataset.reanalyze].id));
    all('[data-delete]', root).forEach(button => button.onclick = () => {
      if (!confirm('Xóa transcript này khỏi thư viện? Audio, thẻ đã lưu và lịch ôn vẫn được giữ.')) return;
      const item = rows[button.dataset.delete]; store.set(item.row.key, null);
      if (item.id === id) location.hash = '#english/transcript';
    });
    changed();
  }
  $('#lesson-filter').oninput = render;
  $('#lesson-category-filter').onchange = render;
  $('#lesson-sort').onchange = render;
  $('#lesson-audio-only').onclick = e => {
    audioOnly = !audioOnly; e.currentTarget.setAttribute('aria-pressed', String(audioOnly)); render();
  };
  for (const button of all('[data-library-category]')) button.onclick = () => {
    $('#lesson-category-filter').value = button.dataset.libraryCategory; render();
  };
  $('#lesson-playlist-mode').onchange = e => remember({ ...preference(), mode: e.target.value });
  $('#lesson-playlist-select').onclick = () => remember({ mode: 'custom', ids: filtered().filter(item => item.audio).slice(0, 200).map(item => item.id) });
  $('#lesson-playlist-clear').onclick = () => remember({ mode: 'custom', ids: [] });
  $('#lesson-playlist-start').onclick = () => play(transcriptQueue(entries(), preference()), true);
  const unsubscribe = store.subscribe(key => {
    if (key.startsWith('transcript:') || key.startsWith('transcript-meta:') || key === playlistKey) render();
  });
  signal.addEventListener('abort', unsubscribe, { once: true });
  render();
  return { render, playing(itemId) { playing = itemId; render(); } };
}
