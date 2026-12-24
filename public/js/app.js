import { $, all, dayKey, esc, icon, modal, subjects } from './common.js';
import { openStore } from './store.js';
import { home, library, progress, review, searchBox, chooseWeeks } from './pages.js';
import { reader } from './reader.js';
import { speaker } from './words.js';
import { trackStudy } from './study-time.js';
import { admin } from './admin.js';

const main = $('#main');
const routes = [
  ['today','house','Hôm nay'], ['english','book-open','Tiếng Anh'], ['math','calculator','Toán'],
  ['review','history','Ôn lại'], ['progress','chart-no-axes-column','Tiến độ']
];
history.scrollRestoration = 'manual';
$('.skip').onclick = e => { e.preventDefault(); main.focus(); };

function failure(message) {
  main.innerHTML = `<section class="panel empty"><h2>Chưa mở được trang</h2><p>${esc(message)}</p>
    <button id="reload" class="primary">Thử lại</button> <a href="#today">Về hôm nay</a></section>`;
  $('#reload').onclick = () => location.reload();
}

async function start() {
  const { docs, version, daily, newCardLimit, role } = await (await fetch('/api/catalog')).json();
  if (role === 'admin') routes.push(['admin', 'shield-check', 'Quản trị']);
  $('#navigation').innerHTML = routes.map(([key, name, label]) =>
    `<a href="#${key}">${icon(name)}${label}</a>`).join('');
  const store = await openStore(version, () => show(window.scrollY));
  const study = trackStudy(store);
  let controller, today, speech, firstLoad = true;
  const context = () => ({ docs, daily, newCardLimit, store, main, today, speech,
    studyShortcut: study.shortcut, refresh: () => show(window.scrollY), signal: controller.signal });
  async function show(position = 0) {
    study.pause();
    controller?.abort();
    controller = new AbortController();
    const { signal } = controller;
    speech = speaker(main, signal, study.audioStarted);
    today = dayKey();
    const [path, query] = location.hash.slice(1).split('?');
    const params = new URLSearchParams(query);
    const shortcut = { dictation: 'listening', vocab: 'vocabulary', transcript: 'transcript' };
    const [page = 'today', id] = Object.hasOwn(shortcut, path) ? ['english', shortcut[path]] : path.split('/');
    const section = page === 'read' ? docs.find(d => d.id === id)?.subject : page || 'today';
    const title = routes.find(r => r[0] === section)?.[2] ?? 'Hôm nay';
    document.title = `${title} · Bum Study Hub`;
    all('#navigation a').forEach(a => {
      if (a.hash === `#${section}`) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    $('#modal').close();
    main.className = 'wrap';
    try {
      let anchored = false;
      if (page === 'read') anchored = await reader(context(), id, params);
      else if (Object.hasOwn(subjects, page)) await library(context(), page, id, params);
      else if (page === 'review') review(context(), id);
      else if (page === 'progress') progress(context());
      else if (page === 'admin') await admin(context(), role);
      else home(context());
      if (signal.aborted) return;
      if (!firstLoad) main.focus({ preventScroll: true });
      firstLoad = false;
      if (position || !anchored) window.scrollTo(0, position);
      const current = $('.filters .current,.steps .current');
      if (current) {
        const menu = current.parentElement;
        menu.scrollLeft = current.offsetLeft - menu.offsetLeft - 12;
        if (menu.closest('.outline')) $('.outline').scrollTop = Math.max(0, current.offsetTop - 170);
      }
    } catch (error) {
      if (!signal.aborted) failure(error.message);
    }
  }
  $('#search').onclick = () => searchBox(context());
  $('#profile').onclick = () => {
    const dialog = modal('Bum Study Hub', `<p>Tiếng Anh A1–A2 · Toán 9 ôn vào 10</p><div class="stack">
      <button class="secondary" id="choose">${icon('sliders-horizontal')}Chọn tuần học</button>
      <button class="secondary" id="sync">${icon('refresh-cw')}Đồng bộ tiến độ</button>
      <button class="secondary" id="backup">${icon('download')}Xuất dữ liệu JSON</button></div>`);
    $('#choose').onclick = () => chooseWeeks(context());
    $('#sync').onclick = () => { dialog.close(); store.sync(); };
    $('#backup').onclick = () => { dialog.close(); store.download(); };
  };
  document.addEventListener('keydown', e => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'k') { e.preventDefault(); searchBox(context()); }
  });
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (a && !e.defaultPrevented && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
      history.replaceState({ y: window.scrollY }, '');
    }
  });
  window.addEventListener('hashchange', () => { store.flush(); show(history.state?.y || 0); });
  const newDay = () => {
    if (today !== dayKey() && ['', '#today', '#progress', '#admin'].includes(location.hash)) show();
  };
  window.addEventListener('focus', newDay);
  // A back/forward cache restore must re-check access before showing a report.
  window.addEventListener('pagehide', () => {
    if ($('#admin-report')) {
      controller.abort();
      main.replaceChildren();
    }
  });
  window.addEventListener('pageshow', event => { if (event.persisted && !main.childElementCount) show(); });
  setInterval(newDay, 60000);
  await show(history.state?.y || 0);
}
start().catch(() => {
  $('#save').textContent = 'Cần thử lại';
  $('#save').onclick = () => location.reload();
  failure('Chưa tải được dữ liệu học. Kiểm tra kết nối hoặc đăng nhập lại.');
});
