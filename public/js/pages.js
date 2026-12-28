import { $, all, esc, fold, icon, modal, notify, dayKey, isoDay, addDays, displayDate, subjects, labels, docLink,
  docRow, weekLabel, schedule, teachingWeek, weekly, isDone } from './common.js';
import { dailyCount, listening, notebook } from './listening.js';
import { vocabulary, wordLibrary } from './vocabulary.js';
import { transcript } from './transcript.js';
import { studyDays } from './study-time.js';
import { timeGoal, timeReport } from './time-report.js';
import { practice } from './practice.js';
import { pronunciation } from './pronunciation.js';
import { audioLibrary } from './audio-library.js';
import { qualifiesStudyDay } from './streak.js';

const subjectsList = Object.keys(subjects);
const findDoc = (docs, row) => docs.find(d => d.id === row.key.split(':')[1]);
const group = doc => doc.week ? 'lessons' : ['assessment', 'exam'].includes(doc.kind) ? 'exams' : 'resources';
const searchText = doc => fold([subjects[doc.subject], weekLabel(doc), labels[doc.kind], doc.title, doc.path, ...doc.steps.map(s => s.label)].join(' '));
const search = (docs, term) => {
  const words = fold(term.trim()).split(/\s+/);
  return docs.filter(doc => words.every(word => searchText(doc).includes(word)));
};

export function searchBox({ docs, store }) {
  const dialog = modal('Tìm bài học', `<label class="search">${icon('search')}<input type="search" placeholder="Tên bài, môn, tuần, thứ…" aria-label="Từ khóa" autofocus></label>
    <div class="results"></div>`);
  const input = $('input', dialog);
  input.oninput = () => {
    const matches = search(docs, input.value);
    $('.results', dialog).innerHTML = matches.map(doc => {
      const step = doc.steps.find(s => fold(input.value).includes(fold(s.label)));
      return docRow(doc, store, null, docLink(doc, step?.id));
    }).join('') || '<p>Chưa tìm thấy bài phù hợp.</p>';
  };
  input.oninput();
  input.focus();
}

function changeWeek({ docs, store }, subject, week) {
  if (week === teachingWeek(docs, subject, store) || !weekly(docs, subject).includes(week)) return false;
  store.set(`week:${subject}`, week);
  return true;
}

export function chooseWeeks(ctx) {
  const { docs, store, signal } = ctx;
  const dialog = modal('Chọn tuần học', `<p>Tự động lưu lựa chọn cho từng môn.</p>
    <form method="dialog" class="week-picker">${subjectsList.map(subject => {
      const current = teachingWeek(docs, subject, store);
      if (!current) return '';
      return `<label class="${subject}"><span>${icon(subject === 'english' ? 'languages' : 'calculator')}${subjects[subject]}</span>
        <select name="${subject}">${weekly(docs, subject).map(week => {
          const overview = docs.find(d => d.subject === subject && d.kind === 'overview' && d.week === week);
          return `<option value="${week}"${week === current ? ' selected' : ''}>Tuần ${week}${overview ? ` · ${esc(overview.title)}` : ''}</option>`;
        }).join('')}</select></label>`;
    }).join('')}<button class="primary">Xong ${icon('check')}</button></form>`);
  const selects = all('select', dialog);
  for (const select of selects) {
    select.onchange = () => changeWeek(ctx, select.name, Number(select.value));
  }
  dialog.addEventListener('close', () => {
    const changed = new Set(selects.filter(s => !s.selectedOptions[0].defaultSelected).map(s => s.name));
    if (!changed.size) return;
    const [page, id] = location.hash.slice(1).split('?')[0].split('/');
    if (page === 'read') {
      const doc = docs.find(d => d.id === id);
      if (doc?.week && changed.has(doc.subject)) location.hash = `#${doc.subject}/lessons`;
    } else if (changed.has(page) && (!id || id === 'lessons')) {
      history.replaceState(null, '', `#${page}/lessons`);
      ctx.refresh();
    } else if (!page || page === 'today') ctx.refresh();
  }, { once: true, signal });
}

function activity({ docs, store, today, inProgressPopover }, times = studyDays(store)) {
  const monday = addDays(today, 1 - isoDay(today));
  const weekRows = type => store.entries(type).filter(r => r.value && dayKey(r.updated) >= monday && dayKey(r.updated) <= today);
  const done = weekRows('done'), stars = weekRows('star').length;
  const finished = docs.filter(d => d.week && d.kind !== 'overview' && isDone(d, store)
    && done.some(r => r.key.split(':')[1] === d.id)).length;
  const dates = new Set([...times].filter(([, values]) => qualifiesStudyDay(values.total)).map(([date]) => date));
  const days = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((name, i) => {
    const date = addDays(monday, i);
    return `<div class="${date === today ? 'now' : ''} ${dates.has(date) ? 'studied' : ''}" title="${esc(displayDate(date))}${dates.has(date) ? ' · Đủ 10 phút học' : ' · Chưa đủ 10 phút học'}">
      ${name}<b>${dates.has(date) ? icon('check') : Number(date.slice(-2))}</b></div>`;
  }).join('');
  return `<section class="panel activity"><div class="heading"><h2>Tuần này</h2>${inProgressPopover ? '' :
    `<button class="round" data-progress-open aria-label="Xem tiến độ tuần này">${icon('arrow-right')}</button>`}</div>
    <div class="days">${days}</div>
    ${timeGoal(times, today)}
    <div class="stats">
      <div><span class="stat-icon">${icon('book-open-check')}</span><span><strong>${finished}</strong><small>Bài đã học</small></span></div>
      <div><img src="/art/star.svg" alt=""><span><strong>${stars}</strong><small>Sao đạt được</small></span></div>
    </div></section>`;
}

function lessonCard(task, store) {
  const { doc, active, finished, href, step, total, done } = task;
  const part = doc.steps.find(s => s.id === step);
  const stepCount = doc.steps.filter(s => store.get(`done:${doc.id}:${s.id}`)).length;
  const label = doc.kind === 'homework' ? `${labels.homework} · Thứ ${doc.weekday + 1}` :
    doc.day ? `Ngày ${doc.day} · ${labels[doc.kind]}` : labels[doc.kind];
  const amount = total > 1 ? `${done}/${total} phần` : `${stepCount}/${doc.steps.length} mục`;
  const description = finished ? 'Đã xong tuần này' : active && part?.id !== 'main' ? `Học tiếp ${part.label}` :
    doc.kind === 'homework' ? doc.steps.map(s => s.label).join(' & ') : amount;
  return `<a class="panel lesson ${doc.subject}" href="${href}">
    <div class="cover"><img alt="" src="/art/${doc.subject}.svg"></div>
    <div class="lesson-text">
      <div class="meta"><span class="tag">${subjects[doc.subject]}</span><span>Tuần ${doc.week}</span></div>
      <h3>${esc(doc.title)}</h3>
      <div class="description">${icon('book-open')} ${esc(label)}<i></i>${esc(description)}</div>
    </div>
    <span class="go">${icon('arrow-right')}</span></a>`;
}

function lastListening({ docs, store }) {
  const row = store.entries('listening').sort((a, b) => b.updated - a.updated)[0];
  if (!row) return;
  const [, source, mode] = row.key.split(':');
  const doc = findDoc(docs, row);
  if (!doc && source !== 'saved') return;
  const { answered, correct, total } = row.value;
  const query = doc ? `lesson=${doc.id}` : 'source=saved';
  const sentence = mode === 'example';
  return {
    href: `#english/listening?${query}${sentence ? '&mode=sentence' : ''}`,
    title: `${doc ? weekLabel(doc) : 'Từ đã lưu'} · ${sentence ? 'Nghe câu' : 'Nghe từ'}`,
    answered, correct, total, unfinished: answered < total
  };
}

function onboardingGuide(openByDefault) {
  const steps = [
    ['1', 'book-open', 'Chọn tuần & mở bài hôm nay',
      'Bấm <strong>Chọn tuần</strong> để chọn đúng tuần Tiếng Anh và Toán đang học, rồi mở bài ở mục <strong>Bài học hôm nay</strong>. Cuối mỗi phần, bấm <strong>Đánh dấu xong</strong> để nhận ⭐.'],
    ['2', 'wallet-cards', 'Tra & lưu từ vựng khi đọc',
      'Khi đọc Tiếng Anh, bấm vào từ in đậm hoặc <strong>bôi đen cụm bất kỳ</strong> để lưu vào <a href="#english/vocabulary">Từ vựng</a>. Hệ thống tự nhắc ôn theo lịch FSRS.'],
    ['3', 'headphones', 'Nghe, phát âm & Transcript',
      'Vào <a href="#english/listening">Luyện nghe</a> (DailyDictation + sổ lỗi), <a href="#english/pronunciation">Phát âm</a> (nghe mẫu & ghi âm) hoặc <a href="#english/transcript">Transcript &amp; Audio</a> để tách câu dễ hiểu và nghe lặp A–B.'],
    ['4', 'flame', 'Giữ chuỗi 🔥 & đồng bộ',
      'Học tương tác đủ <strong>10 phút/ngày</strong> sẽ thắp sáng chuỗi <strong>🔥</strong>. Bấm <strong>🍅 Pomodoro</strong> ở thanh trên để giữ nhịp 25 phút; khi thấy biểu tượng <strong>Đã lưu</strong> là tiến độ đã đồng bộ.']
  ];
  return `<details id="today-guide" class="panel guide-card"${openByDefault ? ' open' : ''}>
    <summary class="guide-head">
      <span class="guide-title">${icon('circle-help')}<span><strong>Hướng dẫn dùng nhanh Study Hub</strong><small>4 bước làm quen để tự học mỗi ngày</small></span></span>
      <span class="guide-chevron" aria-hidden="true">${icon('chevron-down')}</span>
    </summary>
    <div class="guide-body">
      <div class="guide-steps">${steps.map(([num, symbol, title, desc]) => `
        <div class="guide-step">
          <div class="guide-step-head"><span class="guide-num">${num}</span>${icon(symbol)}<strong>${title}</strong></div>
          <p>${desc}</p>
        </div>`).join('')}</div>
      <div class="guide-tips">
        <span>${icon('lightbulb')}<strong>Mẹo nhanh:</strong></span>
        <span>Nhấn <kbd>Ctrl + K</kbd> để tìm bài Anh/Toán</span>
        <span>Tự làm xong rồi mới mở đáp án ẩn</span>
        <span>Xem <a href="#review/mistakes">Sổ lỗi sai</a> trước khi làm bài mới</span>
      </div>
      <div class="guide-foot">
        <button type="button" id="today-guide-hide" class="secondary small">${icon('check')}Đã hiểu, thu gọn</button>
      </div>
    </div>
  </details>`;
}

export function home(ctx) {
  const { main, docs, store, today } = ctx;
  const tasks = subjectsList.map(s => schedule(docs, s, store, today)).filter(Boolean);
  const next = [...tasks].filter(t => !t.finished).sort((a,b) => Number(b.active) - Number(a.active)
    || (a.active ? b.updated - a.updated : Number(b.due) - Number(a.due)))[0];
  const due = store.entries('mistake').filter(m => !m.value.done && m.value.due <= today);
  const intro = next?.active ? `Học tiếp ${subjects[next.doc.subject]} · ${weekLabel(next.doc)}${next.step !== 'main' ? ` · ${next.doc.steps.find(s => s.id === next.step)?.label}` : ''}`
    : next ? 'Sẵn sàng chinh phục bài học hôm nay chưa?' : 'Đã hoàn thành bài học tuần này. Cùng ôn lại nhé!';
  const shortcuts = [
    ['#english/listening', 'headphones', 'Nghe DailyDictation', dailyCount(ctx)],
    ['#review/mistakes', 'notebook-pen', 'Sổ lỗi sai', due.length ? `${due.length} cần ôn` : ''],
    ['#english/vocabulary', 'wallet-cards', 'Ôn từ vựng', ''],
    ['#math/resources?filter=formula', 'sigma', 'Công thức Toán', '']
  ];
  let guideOpen = true;
  try { guideOpen = localStorage.getItem('studyhub:guide-seen') !== '1'; } catch { /* ignore */ }
  main.innerHTML = `<section class="hero">
    <div class="hero-copy">
      <div class="date">${icon('calendar-days')}${esc(displayDate(today))}</div>
      <h1>Chào bạn! <span>👋</span></h1>
      <p>${esc(intro)}</p>
      <div class="hero-actions">
        <a class="primary" href="${next?.href || '#review'}">${icon('play')}${next?.active ? 'Học tiếp' : next ? 'Bắt đầu học' : 'Ôn lại'}</a>
        <button type="button" id="today-guide-open" class="secondary">${icon('circle-help')}Hướng dẫn dùng</button>
      </div>
    </div></section>
    <div class="dashboard"><section>
      <div class="heading lesson-heading"><h2>Bài học hôm nay</h2>
        <button id="weeks" class="secondary small">${icon('sliders-horizontal')}Chọn tuần</button>
      </div>
      <div class="stack">${tasks.map(task => lessonCard(task, store)).join('')}</div>
      <div class="tool-cards">${[
        ['practice', 'zap', 'Luyện 25 phút', 'Phản xạ · Biến đổi câu · O-R-E-O'],
        ['pronunciation', 'audio-lines', 'Luyện phát âm', 'Nghe mẫu · Ghi âm · Azure tùy chọn'],
        ['audio', 'headphones', 'Audio của mình', 'Nghe lặp A–B · Playlist riêng']
      ].map(([tab, symbol, title, description]) => `<a class="panel" href="#english/${tab}">${icon(symbol)}<strong>${title}</strong><small>${description}</small></a>`).join('')}</div>
      ${due.slice(0, 2).map(row => `<a class="retry" href="#review/mistakes">${icon('refresh-cw')}Thử lại: ${esc(row.value.reason)}${icon('chevron-right')}</a>`).join('')}
      ${onboardingGuide(guideOpen)}
    </section><aside class="stack">${activity(ctx)}
      <section class="panel quick"><h2>Truy cập nhanh</h2>
        ${shortcuts.map(([href, name, label, badge]) => `<a href="${href}"><span class="tile">${icon(name)}</span>${label}
          ${badge ? `<small>${badge}</small>` : ''}${icon('chevron-right')}</a>`).join('')}
      </section></aside></div>`;
  $('#weeks').onclick = () => chooseWeeks(ctx);
  const guide = $('#today-guide');
  const rememberGuide = closed => {
    try { localStorage.setItem('studyhub:guide-seen', closed ? '1' : '0'); } catch { /* ignore */ }
  };
  guide?.addEventListener('toggle', () => rememberGuide(!guide.open));
  $('#today-guide-hide')?.addEventListener('click', () => {
    if (guide) guide.open = false;
    rememberGuide(true);
  });
  $('#today-guide-open')?.addEventListener('click', () => {
    if (!guide) return;
    guide.open = true;
    rememberGuide(false);
    guide.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });
}

export function library(ctx, subject, tab = 'lessons', params) {
  const { main, docs, store } = ctx;
  const selected = teachingWeek(docs, subject, store);
  const weeks = weekly(docs, subject);
  const requested = Number(params.get('week'));
  const week = weeks.includes(requested) ? requested : selected;
  const filter = params.get('filter');
  const list = docs.filter(d => d.subject === subject && group(d) === tab);
  const lessons = tab === 'lessons';
  const english = subject === 'english';
  const tabs = { lessons: 'Bài học', ...(english && { listening: 'Luyện nghe', vocabulary: 'Từ vựng', transcript: 'Transcript',
    practice: 'Luyện 25 phút', pronunciation: 'Phát âm', audio: 'Audio' }),
    resources: 'Tài liệu', exams: 'Luyện đề' };
  const tool = english && ['listening', 'vocabulary', 'transcript', 'practice', 'pronunciation', 'audio'].includes(tab);
  const title = tool ? (tab === 'transcript' ? 'Transcript & Audio' : tabs[tab]) : subjects[subject];
  const symbol = tool ? { listening: 'headphones', vocabulary: 'wallet-cards', transcript: 'file-text',
    practice: 'zap', pronunciation: 'audio-lines', audio: 'headphones' }[tab] :
    english ? 'languages' : 'calculator';
  const header = `<div class="page-head ${subject}"><span class="tile">${icon(symbol)}</span>
    <h1>${title}</h1>${tool ? '' : `<button class="secondary" id="weeks">${icon('sliders-horizontal')}Chọn tuần</button>`}</div>
    <div class="tabs${english ? ' english-tabs' : ''}">${Object.entries(tabs).map(([key,label]) =>
      `<a${tab === key ? ' class="current" aria-current="page"' : ''} href="#${subject}/${key}">${label}</a>`).join('')}</div>`;
  if (tool) {
    document.title = `${title} · Study Hub`;
    if (tab === 'transcript') return transcript(ctx, params, header);
    if (tab === 'vocabulary') return vocabulary(ctx, params, header);
    if (tab === 'practice') return practice(ctx, params, header);
    if (tab === 'pronunciation') return pronunciation(ctx, header);
    if (tab === 'audio') return audioLibrary(ctx, header);
    return listening(ctx, params, header, lastListening(ctx));
  }
  const groups = lessons ? weeks.map(n => [n, `Tuần ${n}`])
    : [...new Set(list.map(d => d.kind))].map(kind => [kind, labels[kind]]);
  const select = (id, name) => `<a href="#${subject}/${tab}${id ? `?${lessons ? 'week' : 'filter'}=${id}` : ''}"
    ${lessons ? `data-week="${id}"` : ''} ${id === (lessons ? week : filter) ? 'class="current" aria-current="page"' : ''}>
    ${name}${lessons && id === selected ? '<small>Đang học</small>' : ''}</a>`;
  main.innerHTML = `${header}
    <div class="columns"><aside class="panel filters${lessons ? ' week-list' : ''}">${lessons ? '' : select(null,'Tất cả')}${groups.map(([n,name]) => select(n,name)).join('')}</aside>
    <section>${lessons && week !== selected ? `<div class="week-preview">
        <span>Đang học Tuần ${selected}</span><button class="secondary small" data-week="${week}">Chuyển sang Tuần ${week}${icon('arrow-right')}</button>
      </div>` : ''}
      <label class="search">${icon('search')}<input id="filter" type="search" aria-label="Tìm trong môn" placeholder="Tìm trong ${tabs[tab].toLowerCase()} ${subjects[subject]}…" value="${esc(params.get('q'))}"></label>
      <div id="list"></div></section></div>`;
  $('#weeks').onclick = () => chooseWeeks(ctx);
  // Only an intentional choice changes the schedule. Links from progress and browser history can preview a week.
  for (const item of all('[data-week]', main)) {
    item.onclick = e => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      const next = Number(item.dataset.week);
      if (!changeWeek(ctx, subject, next)) return;
      notify(`${subjects[subject]} · Đã chuyển sang Tuần ${next}`);
      if (!item.hash || item.hash === location.hash) {
        e.preventDefault();
        ctx.refresh();
      }
    };
  }
  const input = $('#filter');
  function showList() {
    const matches = input.value.trim() ? search(list, input.value) : list.filter(d => lessons ? d.week === week : !filter || d.kind === filter);
    const days = lessons && !input.value.trim() ? [...new Set(matches.filter(d => d.day).map(d => `Buổi ${d.day}`))] : [];
    const order = lessons ? ['Tổng quan', ...days, 'Trên lớp', 'Bài về nhà', 'Kiểm tra cuối tuần'] : Object.values(labels);
    if (days.length) {
      const test = docs.find(d => d.subject === subject && d.kind === 'assessment' &&
        (d.assessmentWeek === week || (!d.assessmentWeek && d.path === `${subject}/assessments/test-week-${String(week).padStart(2, '0')}.md`)));
      if (test) matches.push(test);
    }
    const section = d => {
      if (!lessons || ['homework', 'overview'].includes(d.kind)) return labels[d.kind];
      if (d.kind === 'assessment') return 'Kiểm tra cuối tuần';
      return days.length && d.day ? `Buổi ${d.day}` : 'Trên lớp';
    };
    $('#list').innerHTML = order.map(name => {
      const items = matches.filter(d => section(d) === name);
      return items.length ? `<h3 class="section-name">${name}</h3><div class="panel list">
        ${items.map(d => docRow(d, store, [weekLabel(d), d.kind === 'lesson' ? `Phần ${Number(d.path.split('/').at(-1).slice(0, 2))}` : labels[d.kind],
          d.kind === 'homework' ? d.steps.map(s => s.label).join(' & ') : null].filter(Boolean).join(' · '))).join('')}</div>` : '';
    }).join('') || '<p>Chưa tìm thấy bài phù hợp.</p>';
  }
  input.oninput = () => {
    if (input.value) params.set('q', input.value);
    else params.delete('q');
    history.replaceState(history.state, '', `${location.hash.split('?')[0]}?${params}`);
    showList();
  };
  showList();
}

export function review(ctx, tab = 'mistakes') {
  const { main, docs, store, refresh, today } = ctx;
  const words = tab === 'words';
  const tabs = { mistakes: 'Sổ lỗi sai', words: 'Từ vựng đã lưu', listening: 'Sổ nghe sai' };
  main.innerHTML = `<div class="page-head"><h1>Ôn lại</h1></div><div class="tabs">
    ${Object.entries(tabs).map(([key, label]) => `<a class="${tab === key ? 'current' : ''}" href="#review/${key}">${label}</a>`).join('')}</div>
    <div id="reviews" class="stack"${tab === 'listening' ? ' data-study="listening"' : ''}></div>`;
  if (tab === 'listening') return notebook(ctx, $('#reviews'));
  if (words) return wordLibrary(ctx, $('#reviews'), [], 'saved');
  const items = store.entries('mistake').sort((a,b) =>
    Number(a.value.done) - Number(b.value.done) || a.value.due.localeCompare(b.value.due));
  $('#reviews').innerHTML = items.map(({ key, value: v }, i) => {
      const doc = findDoc(docs, items[i]);
      const tag = v.done ? 'Đã thử lại' : v.due <= today ? 'Đến hạn' : `Ôn ngày ${v.due}`;
      return `<section class="panel block" data-study="${doc?.subject ?? ''}"><div class="heading">
        <h2>${esc(v.reason)}</h2><button class="round" data-delete="${i}" aria-label="Xóa">${icon('trash-2')}</button></div>
        <p>${esc([v.code, tag].filter(Boolean).join(' · '))}</p><p>${esc(v.fix)}</p>
        <div class="actions"><a class="text-link" href="${doc ? docLink(doc, key.split(':')[2]) : '#today'}">${icon('arrow-left')}${esc(doc?.title ?? 'Hôm nay')}</a>
        <button class="secondary small" data-retry="${i}">${v.done ? 'Ôn lại lần nữa' : 'Đã sửa được'}</button></div></section>`;
    }).join('') || `<section class="panel empty"><span class="tile">${icon('notebook-pen')}</span>
      <h2>Chưa có lỗi cần ôn</h2><p>Khi làm bài, nhấn “Ghi lỗi” để hẹn ngày thử lại.</p>
      <a class="primary" href="#today">Về bài học hôm nay ${icon('arrow-right')}</a></section>`;
  all('[data-delete]').forEach(btn => btn.onclick = () => {
    if (confirm('Xóa mục ôn này?')) { store.set(items[btn.dataset.delete].key, null); refresh(); }
  });
  all('[data-retry]').forEach(btn => btn.onclick = () => {
    const { key, value } = items[btn.dataset.retry];
    store.set(key, { ...value, done: !value.done, due: addDays(today, 1) });
    refresh();
  });
}

export function progress(ctx) {
  const { main, docs, store, today, daily } = ctx;
  const times = studyDays(store);
  const last = lastListening(ctx);
  const heard = store.entries('dictation');
  const pending = heard.filter(row => !row.value.corrected).length;
  const dailyLines = heard.filter(row => daily.some(d => d.id === row.key.split(':')[1])).length;
  const notes = store.entries('notes').filter(r => r.value.trim()).sort((a,b) => b.updated - a.updated);
  main.innerHTML = `<div class="page-head"><h2>Tiến độ</h2><button class="secondary" id="export">${icon('download')}Xuất JSON</button></div>
    <div class="dashboard"><div class="stack">
      <section class="panel block"><div id="time-report"></div>
        <p class="study-data-note">Study Hub lưu các mốc như mở bài, nộp bài và ôn thẻ trong 7 ngày để người quản trị xem tiến độ. Nhật ký không chứa nháp, ghi chú hay câu trả lời của em.</p>
      </section>
      ${subjectsList.map(s => `<section class="panel block ${s}"><h2>${subjects[s]}</h2>
        ${weekly(docs, s).map(n => {
          const list = docs.filter(d => d.week === n && d.subject === s && d.kind !== 'overview');
          const done = list.filter(d => isDone(d, store)).length;
          const stars = store.entries('star').filter(r => r.value && list.some(d => d.id === r.key.split(':')[1])).length;
          const current = n === teachingWeek(docs, s, store);
          return `<a class="week-progress" href="#${s}/lessons?week=${n}"${current ? ' aria-current="step"' : ''}>
            <strong>Tuần ${n}${current ? '<small>Đang học</small>' : ''}</strong>
            <progress value="${done}" max="${list.length}"></progress><span>${done}/${list.length} bài</span><span>${icon('star')} ${stars}</span></a>`;
        }).join('')}</section>`).join('')}</div>
      <aside class="stack">${activity(ctx, times)}
      <section class="panel block"><h2>Luyện nghe</h2>
        <a class="text-link daily-progress" href="#english/listening">${icon('headphones')}DailyDictation · ${dailyCount(ctx)} · ${dailyLines} câu đã lưu</a>
        ${last ? `<p>${esc(last.title)}</p><p>Đã làm ${last.answered}/${last.total} · ${last.correct} đúng ngay lần đầu</p>` : ''}
        <div class="actions"><a class="text-link" href="${last?.href ?? '#english/listening?source=words'}">${icon('book-open')}${last?.unfinished ? 'Nghe tiếp từ vựng' : 'Nghe từ vựng'}</a>
          <a class="text-link" href="#review/listening">Sổ nghe sai · ${pending} cần ôn</a></div>
      </section>
      <section class="panel block"><h2>Ghi chú của mình</h2>
      ${notes.map(row => {
        const doc = findDoc(docs, row);
        return `<a class="note" href="${doc ? docLink(doc, row.key.split(':')[2]) : '#today'}"><strong>${esc(doc?.title ?? 'Ghi chú bài cũ')}</strong><p>${esc(row.value)}</p></a>`;
      }).join('') || '<p>Ghi chú trong bài sẽ hiện ở đây.</p>'}</section></aside></div>`;
  timeReport($('#time-report', main), times, today);
  $('#export', main).onclick = store.download;
}
