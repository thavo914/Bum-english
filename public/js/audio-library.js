import { $, all, esc, fold } from './common.js';

export const emptyTranscriptMeta = () => ({ title: '', category: 'other', lesson: '', steps: [false, false, false, false], retell: '', audio: '' });
export const transcriptMeta = (store, id) => ({ ...emptyTranscriptMeta(), ...(store.get(`transcript-meta:${id}`) ?? {}) });

export async function audioItems(signal) {
  const items = [];
  let next;
  do {
    const response = await fetch('/api/audio' + (next ? `?after=${encodeURIComponent(next)}` : ''), { signal });
    if (!response.ok) throw Error((await response.json()).error || 'Chưa mở được kho audio.');
    const page = await response.json();
    items.push(...page.items);
    next = page.next;
  } while (next);
  return items;
}

export async function uploadAudio(file, title, signal, id = crypto.randomUUID()) {
  if (!file?.size || file.size > 15 * 1024 * 1024) throw Error('Audio cần lớn hơn 0 và tối đa 15 MB.');
  const types = { mp3: 'audio/mpeg', m4a: 'audio/mp4', wav: 'audio/wav', webm: 'audio/webm', ogg: 'audio/ogg' };
  const response = await fetch(`/api/audio/${id}`, { method: 'PUT', signal, headers: {
    'Content-Type': types[file.name.split('.').at(-1).toLowerCase()] || file.type,
    'X-Audio-Title': encodeURIComponent(title.trim().slice(0, 160)) }, body: file });
  const result = await response.json();
  if (!response.ok) throw Error(result.error || 'Chưa lưu được audio.');
  return result.id;
}

const playerCleanup = new WeakMap();
export function audioPlayer(ctx, root, items, { selected, onBlind, onTrack, autoplay = false, continuous = false } = {}) {
  playerCleanup.get(root)?.();
  const previous = $('audio', root);
  if (previous) { previous.pause(); previous.removeAttribute('src'); previous.load(); }
  if (!items.length) { root.innerHTML = '<p>Chưa có audio đính kèm.</p>'; return; }
  root.dataset.study = 'listening';
  root.innerHTML = `<div class="private-player">
    <label class="field">Audio đang nghe<select data-track>${items.map(item =>
      `<option value="${item.transcriptId || item.id}">${esc(item.title)}</option>`).join('')}</select></label>
    <audio controls preload="metadata"></audio>
    <div class="player-controls">
      <button class="secondary small" data-back type="button">−5 giây</button>
      <button class="secondary small" data-forward type="button">+5 giây</button>
      <label>Tốc độ<select data-speed>${[.5, .75, 1, 1.25, 1.5].map(n => `<option value="${n}"${n === 1 ? ' selected' : ''}>${n}×</option>`).join('')}</select></label>
      <label>Âm lượng<input data-volume type="range" min="0" max="1" step=".1" value="1"></label>
      <label>Lặp<select data-repeat><option value="1">1 lượt</option><option value="2">2 lượt</option><option value="3">3 lượt</option><option value="0">Liên tục</option></select></label>
    </div><div class="actions">
      <button class="secondary small" data-ab aria-pressed="false">Đặt mốc A</button>
      <button class="secondary small" data-playlist aria-pressed="false">Phát nối tiếp</button>
      ${onBlind ? '<button class="secondary small" data-blind aria-pressed="false">Ẩn chữ để nghe</button>' : ''}
    </div><p data-player-status role="status">Audio riêng tư, không lấy nội dung từ nguồn bên ngoài.</p>
  </div>`;
  const player = $('audio', root), select = $('[data-track]', root), status = $('[data-player-status]', root);
  let a = null, b = null, count = 1, playlist = continuous, blind = false;
  const key = item => item.transcriptId || item.id;
  select.value = items.some(i => key(i) === selected) ? selected : key(items[0]);
  function load(play = false) {
    a = b = null; count = 1;
    $('[data-ab]', root).textContent = 'Đặt mốc A';
    $('[data-ab]', root).setAttribute('aria-pressed', 'false');
    const item = items.find(item => key(item) === select.value);
    player.src = `/api/audio/${item.id}`;
    player.playbackRate = Number($('[data-speed]', root).value);
    onTrack?.(item);
    if (play) player.play().catch(() => { status.textContent = 'Bấm nút phát để bắt đầu nghe.'; });
  }
  select.onchange = () => load(true);
  $('[data-speed]', root).onchange = e => { player.playbackRate = Number(e.target.value); };
  $('[data-volume]', root).oninput = e => { player.volume = Number(e.target.value); };
  $('[data-back]', root).onclick = () => { player.currentTime = Math.max(0, player.currentTime - 5); };
  $('[data-forward]', root).onclick = () => { if (Number.isFinite(player.duration)) player.currentTime = Math.min(player.duration, player.currentTime + 5); };
  $('[data-repeat]', root).onchange = () => { count = 1; };
  $('[data-ab]', root).onclick = e => {
    if (!Number.isFinite(player.duration)) { status.textContent = 'Chờ audio tải xong rồi chọn mốc nhé.'; return; }
    if (a === null) { a = player.currentTime; e.target.textContent = `A: ${a.toFixed(1)}s · Đặt B`; }
    else if (b === null) {
      if (player.currentTime <= a + .2) { status.textContent = 'Mốc B cần nằm sau mốc A.'; return; }
      b = player.currentTime; e.target.textContent = `Lặp ${a.toFixed(1)}–${b.toFixed(1)}s · Bỏ lặp`; e.target.setAttribute('aria-pressed', 'true');
      player.currentTime = a;
    } else { a = b = null; e.target.textContent = 'Đặt mốc A'; e.target.setAttribute('aria-pressed', 'false'); }
  };
  player.ontimeupdate = () => { if (b !== null && player.currentTime >= b) player.currentTime = a; };
  $('[data-playlist]', root).onclick = e => {
    playlist = !playlist;
    e.target.setAttribute('aria-pressed', String(playlist));
    status.textContent = playlist ? 'Hết số lượt lặp sẽ phát bài kế tiếp trong danh sách.' : 'Đã tắt phát nối tiếp.';
  };
  player.onended = () => {
    const target = Number($('[data-repeat]', root).value);
    if (b !== null || target === 0 || count < target) {
      count++; player.currentTime = a ?? 0; player.play().catch(() => {});
      status.textContent = `Lượt nghe ${count}${target ? `/${target}` : ''}`;
    } else if (playlist) {
      const index = items.findIndex(i => key(i) === select.value);
      if (index + 1 < items.length) { select.value = key(items[index + 1]); load(true); }
      else status.textContent = 'Đã nghe hết danh sách.';
    }
  };
  player.onerror = () => {
    status.textContent = 'Audio đã hết hạn, bị xóa hoặc trình duyệt không đọc được định dạng này.';
    if (playlist) {
      const index = items.findIndex(item => key(item) === select.value);
      if (index + 1 < items.length) { select.value = key(items[index + 1]); load(true); }
      else status.textContent += ' Đã hết danh sách phát.';
    }
  };
  if (onBlind) $('[data-blind]', root).onclick = e => {
    blind = !blind; onBlind(blind); e.target.setAttribute('aria-pressed', String(blind));
    e.target.textContent = blind ? 'Hiện transcript' : 'Ẩn chữ để nghe';
  };
  function cleanup() {
    ctx.signal.removeEventListener('abort', cleanup);
    player.onerror = player.onended = player.ontimeupdate = null;
    player.pause(); player.removeAttribute('src'); player.load();
    if (playerCleanup.get(root) === cleanup) playerCleanup.delete(root);
  }
  playerCleanup.set(root, cleanup);
  ctx.signal.addEventListener('abort', cleanup, { once: true });
  $('[data-playlist]', root).setAttribute('aria-pressed', String(playlist));
  load(autoplay);
}

export async function audioLibrary(ctx, header) {
  const { main, signal } = ctx;
  main.innerHTML = `${header}<div class="study-grid audio-library">
    <div class="stack"><section class="panel block"><h2>Audio của mình</h2>
      <p>Kho local lưu riêng theo tài khoản, tối đa 15 MB/tệp và giữ 90 ngày. Chỉ tải bản ghi hoặc tài liệu em có quyền sử dụng.</p>
      <form id="audio-upload"><label class="field">Tên audio<input name="title" maxlength="160" required></label>
        <label class="field">Tệp âm thanh<input name="file" type="file" accept="audio/mpeg,audio/mp4,audio/wav,audio/webm,audio/ogg,audio/x-m4a" required></label>
        <label><input type="checkbox" required> Mình muốn lưu tệp đã chọn vào kho riêng.</label>
        <button class="primary">Tải vào kho audio</button></form><p id="audio-status" role="status"></p>
      </section><section class="panel block" id="audio-player"></section></div>
    <aside class="panel block"><h2>Thư viện audio</h2>
      <label class="field">Tìm theo tên<input id="audio-search" type="search"></label>
      <div id="audio-list"></div>
      <a class="text-link" href="#english/transcript">Gắn audio vào transcript</a>
    </aside></div>`;
  const status = $('#audio-status'), root = $('#audio-list');
  let items = [];
  function show() {
    const query = fold($('#audio-search').value.trim());
    const filtered = items.filter(i => fold(i.title).includes(query));
    root.innerHTML = filtered.map((i, n) => `<div class="audio-item"><button class="text-link" data-play="${n}">${esc(i.title)}</button>
      <small>${(i.size / (1024 * 1024)).toFixed(2)} MB · hết hạn ${new Date(i.expires).toLocaleDateString('vi-VN')}</small>
      <button class="text-link" data-delete-audio="${n}">Xóa audio</button></div>`).join('') || '<p>Chưa có audio phù hợp.</p>';
    all('[data-play]', root).forEach(b => b.onclick = () => audioPlayer(ctx, $('#audio-player'), filtered, { selected: filtered[b.dataset.play].id }));
    all('[data-delete-audio]', root).forEach(b => b.onclick = async () => {
      const item = filtered[b.dataset.deleteAudio];
      if (!confirm(`Xóa audio “${item.title}”? Transcript và thẻ từ vẫn được giữ.`)) return;
      try {
        const response = await fetch(`/api/audio/${item.id}`, { method: 'DELETE', signal });
        if (!response.ok) throw Error('Chưa xóa được audio.');
        if (signal.aborted) return;
        items = items.filter(i => i.id !== item.id);
        $('#audio-player audio')?.pause();
        $('#audio-player').innerHTML = '<p>Chọn một audio để nghe.</p>';
        show();
      } catch (e) { if (!signal.aborted) status.textContent = e.message; }
    });
  }
  $('#audio-search').oninput = show;
  $('#audio-upload').onsubmit = async e => {
    e.preventDefault();
    const form = e.target, button = $('button', form), file = form.elements.file.files[0];
    if (!file || !file.size || file.size > 15 * 1024 * 1024) { status.textContent = 'Audio cần lớn hơn 0 và tối đa 15 MB.'; return; }
    button.disabled = true; status.textContent = 'Đang lưu audio…';
    try {
      const id = crypto.randomUUID(), title = form.elements.title.value.trim();
      const types = { mp3: 'audio/mpeg', m4a: 'audio/mp4', wav: 'audio/wav', webm: 'audio/webm', ogg: 'audio/ogg' };
      const response = await fetch(`/api/audio/${id}`, { method: 'PUT', signal, headers: {
        'Content-Type': types[file.name.split('.').at(-1).toLowerCase()] || file.type,
        'X-Audio-Title': encodeURIComponent(title) }, body: file });
      const result = await response.json();
      if (!response.ok) throw Error(result.error);
      items = await audioItems(signal);
      if (signal.aborted) return;
      show();
      audioPlayer(ctx, $('#audio-player'), items, { selected: id });
      status.textContent = 'Đã lưu trong kho riêng. Bản sao JSON không chứa tệp âm thanh.';
      form.reset();
    } catch (e) { if (!signal.aborted) status.textContent = e.message; }
    finally { if (!signal.aborted) button.disabled = false; }
  };
  try {
    items = await audioItems(signal);
    if (signal.aborted) return;
    show();
    audioPlayer(ctx, $('#audio-player'), items);
  } catch (e) { if (!signal.aborted) status.textContent = e.message; }
}
