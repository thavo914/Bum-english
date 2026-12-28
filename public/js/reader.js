import { $, all, esc, fold, icon, modal, notify, subjects, labels, dayKey, addDays, weekLabel, docLink,
  stepKey, readingPosition, isDone } from './common.js';
import { saveWord, audioButton } from './words.js';
import { mountQuiz } from './quiz.js';
import { mountGradePanel } from './grade-panel.js';

let mathReady;
function loadMath() {
  if (!mathReady) mathReady = new Promise((resolve, reject) => {
    const style = document.createElement('link');
    style.rel = 'stylesheet';
    style.href = '/katex/katex.min.css';
    document.head.append(style);
    const script = document.createElement('script');
    script.onload = resolve;
    script.onerror = () => { mathReady = null; reject(Error('Chưa tải được bộ công thức.')); };
    script.src = '/katex/katex.min.js';
    document.head.append(script);
  });
  return mathReady;
}

function typeset(root, signal) {
  const elements = all('.tex', root);
  if (!elements.length) return;
  function draw(el) {
    if (el.childElementCount) return;
    window.katex.render(el.textContent, el, { displayMode: el.classList.contains('display'), strict: 'ignore',
      throwOnError: false, trust: false, maxSize: 12, maxExpand: 500, errorColor: '#945425' });
  }
  loadMath().then(() => {
    if (signal.aborted) return;
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) {
        draw(entry.target);
        observer.unobserve(entry.target);
      }
    }, { rootMargin: '600px' });
    for (const el of elements) {
      if (elements.length < 200 && !el.closest('details')) draw(el);
      else observer.observe(el);
    }
    root.addEventListener('toggle', e => {
      if (e.target.open) all('.tex', e.target).forEach(draw);
    }, { capture: true, signal });
    signal.addEventListener('abort', () => observer.disconnect());
  }).catch(e => notify(e.message));
}

function timer(store, key, signal, minutes = 25) {
  const el = $('#countdown'), button = $('#run');
  const duration = minutes * 60;
  let state = store.get(key) ?? { remaining: duration, until: null };
  const seconds = () => state.until ? Math.max(0, Math.ceil((state.until - Date.now()) / 1000)) : state.remaining;
  function tick() {
    const s = seconds();
    el.textContent = [Math.floor(s / 60), s % 60].map(n => String(n).padStart(2, '0')).join(':');
    if (!s && state.until) {
      save({ remaining: 0, until: null });
      notify('Hết giờ rồi! Nghỉ một chút hoặc tiếp tục nhé.');
    }
  }
  function save(value) {
    state = value;
    store.set(key, value);
    update();
  }
  function update() {
    const action = state.until ? 'Tạm dừng' : 'Bắt đầu tính giờ';
    button.title = action;
    button.setAttribute('aria-label', action);
    button.innerHTML = icon(state.until ? 'pause' : 'play');
    tick();
  }
  button.onclick = () => {
    const remaining = state.until ? seconds() : seconds() || duration;
    save({ remaining, until: state.until ? null : Date.now() + remaining * 1000 });
  };
  $('#reset').onclick = () => save({ remaining: duration, until: null });
  update();
  const interval = setInterval(tick, 500);
  signal.addEventListener('abort', () => clearInterval(interval));
}

function wordTools(body, words = [], doc, store, signal) {
  const button = $('#save-word');
  let selected;
  const lookup = term => words.find(w => fold(w.term) === fold(term));
  for (const cell of all('tbody td:first-child', body)) {
    const target = $('strong', cell);
    const word = target && lookup(target.textContent.trim());
    if (!word) continue;
    const term = document.createElement('button');
    term.className = 'term';
    term.textContent = word.term;
    term.title = 'Lưu để ôn';
    term.onclick = () => saveWord(store, doc, word);
    target.replaceWith(term);
    term.insertAdjacentHTML('afterend', audioButton(word.term, `Nghe từ ${word.term}`));
    cell.parentElement.lastElementChild.insertAdjacentHTML('beforeend', audioButton(word.example, `Nghe ví dụ của ${word.term}`));
  }
  document.addEventListener('selectionchange', () => {
    if ($('#modal').open) return;
    const selection = getSelection();
    const term = selection.toString().trim();
    if (!term || term.length > 160 || !body.contains(selection.anchorNode) || !body.contains(selection.focusNode)) return;
    const example = selection.anchorNode.parentElement.closest('p,td,li')?.textContent || '';
    selected = lookup(term) || { term, example: example.slice(0, 1200) };
    button.title = `Lưu “${term}”`;
    button.classList.add('ready');
  }, { signal });
  button.onmousedown = e => e.preventDefault();
  button.onclick = () => saveWord(store, doc, selected ?? { term: '' });
}

function mistake(store, key, subject) {
  const old = store.get(key);
  const types = subject === 'math'
    ? ['TRAP-01 · Quên điều kiện', 'TRAP-02 · Trị tuyệt đối', 'TRAP-03 · Đổi dấu', 'TRAP-04 · Quy đồng',
      'TRAP-05 · Điều kiện Vi-ét', 'TRAP-06 · Thiếu kết luận', 'TRAP-07 · Vẽ hình']
    : ['Từ vựng', 'Ngữ pháp', 'Đọc hiểu', 'Nghe nói'];
  const dialog = modal('Ghi lỗi để thử lại', `<form>
    <label>Dạng lỗi<select name="code">${['Lỗi khác', ...types].map(t => `<option${old?.code === t ? ' selected' : ''}>${t}</option>`).join('')}</select></label>
    <label>Mình sai ở bước nào?<textarea name="reason" maxlength="1000" required>${esc(old?.reason)}</textarea></label>
    <label>Lần sau mình sẽ…<textarea name="fix" maxlength="1000">${esc(old?.fix)}</textarea></label>
    <label>Ngày thử lại<input name="due" type="date" required value="${esc(old && !old.done ? old.due : addDays(dayKey(), 1))}"></label>
    <button class="primary">Lưu vào sổ lỗi ${icon('check')}</button></form>`);
  $('form', dialog).onsubmit = e => {
    e.preventDefault();
    store.set(key, { ...Object.fromEntries(new FormData(e.target)), done: false });
    dialog.close();
    notify('Đã lưu vào sổ lỗi sai.');
  };
}

function speaking(questions, key, store) {
  const box = $('#leo');
  function show(i) {
    const name = `leo:${key}:${i + 1}`;
    box.innerHTML = `<small>Luyện nói cùng Leo · ${i + 1}/3</small><h3>${esc(questions[i][0])}</h3>
      <details><summary>Gợi ý</summary>${esc(questions[i][1])}</details>
      <textarea maxlength="1000" aria-label="Trả lời Leo" placeholder="Nói thành tiếng hoặc gõ câu trả lời…">${esc(store.get(name))}</textarea>
      <div class="actions"><button class="secondary small" id="prev-q" ${i === 0 ? 'disabled' : ''}>Câu trước</button>
      <button class="secondary small" id="next-q">${i === 2 ? 'Tập lại' : 'Câu tiếp theo'}</button></div>`;
    $('textarea', box).oninput = e => store.set(name, e.target.value);
    $('#prev-q').onclick = () => show(i - 1);
    $('#next-q').onclick = () => show((i + 1) % 3);
  }
  show(0);
}

function rubric(doc, content, key, store) {
  const english = doc.subject === 'english';
  const prefix = `star:${english ? stepKey(doc, doc.steps[0].id) : key}`;
  const criteria = content.rubric ?? (english ? ['Hiểu từ và mẫu câu', 'Hoàn thành bài viết', 'Luyện nói cùng Leo'] :
    ['Đặt ẩn và điều kiện đúng', 'Lập và giải đúng', 'Thử lại, kết luận đủ đơn vị']);
  const section = $('#rubric');
  function show() {
    const count = criteria.filter((_, i) => store.get(`${prefix}:${i+1}`)).length;
    section.innerHTML = `<div class="heading"><h3>Tự đánh giá${english ? ' cuối buổi' : ''}</h3><strong>${count}/3 ${icon('star')}</strong></div>
      ${criteria.map((criterion, i) => `<label><input type="checkbox" ${store.get(`${prefix}:${i+1}`) ? 'checked' : ''}>
      ${icon('star')}<span>${esc(criterion)}</span></label>`).join('')}`;
    all('input', section).forEach((el, i) => el.onchange = () => {
      store.set(`${prefix}:${i+1}`, el.checked);
      show();
      all('input', section)[i].focus({ preventScroll: true });
    });
  }
  show();
}

function tocAndResume(ctx, doc, step, at) {
  const { main, store, signal } = ctx;
  const headings = all('.markdown :is(h1,h2,h3)[id]', main).filter(h => !h.closest('details'));
  const list = $('#contents');
  list.innerHTML = headings.length > 1 ? `<summary>Mục lục</summary>${headings.slice(0, 100).map((el,i) =>
    `<button data-jump="${i}">${esc(el.textContent)}</button>`).join('')}` : '';
  list.hidden = !list.innerHTML;
  if (!list.hidden && innerWidth > 850) list.open = true;
  all('[data-jump]', list).forEach(btn => btn.onclick = () => headings[btn.dataset.jump].scrollIntoView());
  const target = at && document.getElementById('s-' + at);
  if (target) {
    if (target.closest('details')) target.closest('details').open = true;
    target.scrollIntoView();
  }
  if (!doc.week) return !!target;
  const key = `resume:${doc.subject}:${doc.week}`;
  const remember = (anchor, options) => store.set(key, { docId: doc.id, step, at: anchor.slice(0, 300) }, options);
  // Returning to the same line in another week still makes it the most recent lesson.
  remember(target ? at : '', { touch: readingPosition(store, doc.subject)?.key !== key });
  const track = () => {
    const current = headings.findLast(h => h.getBoundingClientRect().top <= 155);
    remember(current?.id.slice(2) || '');
  };
  window.addEventListener('scrollend', track, { signal });
  return !!target;
}

export async function reader(ctx, id, params) {
  const { main, docs, store, signal } = ctx;
  const doc = docs.find(d => d.id === id);
  if (!doc) throw Error('Không tìm thấy bài học.');
  const res = await fetch('/api/document?id=' + id, { signal });
  if (!res.ok) throw Error('Không tải được bài học.');
  const content = await res.json();
  if (signal.aborted) return;
  const previous = readingPosition(store, doc.subject, doc.week, docs)?.value;
  const preferred = params.get('step') || (previous?.docId === id ? previous.step : null);
  const step = doc.steps.find(s => s.id === preferred) || doc.steps[0];
  const key = stepKey(doc, step.id);
  const full = params.has('full') || (!!params.get('at') && !params.has('step'));
  const part = full ? content : content.fragments?.[step.id] || content;
  const english = doc.subject === 'english';
  const session = docs.filter(d => d.sessionId === doc.sessionId);
  const deck = session.find(d => d.wordCount);
  const more = docs.filter(d => doc.topic && d.topic === doc.topic && d.id !== doc.id);
  const next = doc.steps[doc.steps.indexOf(step) + 1];
  const following = session[session.indexOf(doc) + 1];
  const nextLink = next ? docLink(doc, next.id) : following ? docLink(following) : '#today';
  const home = doc.week ? `#${doc.subject}/lessons?week=${doc.week}` :
    `#${doc.subject}/${['exam','assessment'].includes(doc.kind) ? 'exams' : 'resources'}`;
  const canScore = doc.week && doc.kind !== 'overview' && (!english || doc.kind === 'exercises' || session.length === 1);
  const paired = session.length > 1;
  const leo = content.leo && step === doc.steps.at(-1) && !full;
  const dictation = ctx.daily.find(d => d.id === content.dictation);
  const backTo = !doc.week && previous && docs.find(d => d.id === previous.docId);
  const crumb = [subjects[doc.subject], weekLabel(doc), labels[doc.kind]].filter(Boolean).join(' · ');
  document.title = `${doc.title} · Study Hub`;
  main.innerHTML = `<div class="reader-head">
    <a href="${home}" class="text-link">${icon('arrow-left')}${esc(crumb)}</a>
    <div class="timer">${icon('timer')}<strong id="countdown"></strong>
      <button id="run"></button><button id="reset" aria-label="Đặt lại giờ" title="Đặt lại">${icon('rotate-ccw')}</button></div></div>
    ${backTo ? `<a class="return" href="${docLink(backTo, previous.step)}&at=${encodeURIComponent(previous.at)}">${icon('arrow-left')}Trở lại: ${esc(backTo.title)}</a>` : ''}
    <div class="columns reader ${doc.subject}" data-study="${doc.subject}"><aside class="panel outline">
      ${paired ? `<div class="switch">${session.map(d => `<a class="${d === doc ? 'current' : ''}" href="${docLink(d)}">${labels[d.kind]} ${isDone(d,store) ? icon('check') : ''}</a>`).join('')}</div>` : ''}
      ${deck ? `<a class="side-link" href="#english/listening?lesson=${deck.id}">${icon('headphones')}Luyện nghe · ${deck.wordCount} từ</a>` : ''}
      ${deck ? `<a class="side-link" href="#english/vocabulary?deck=${deck.id}">${icon('wallet-cards')}Thẻ từ vựng</a>` : ''}
      ${dictation ? `<a class="side-link" href="#english/listening?daily=${dictation.id}">${icon('headphones')}DailyDictation · ${esc(dictation.title)}</a>` : ''}
      ${doc.steps.length > 1 ? `<span class="choose-part">Chọn mục</span><nav class="steps" aria-label="Chọn mục">${doc.steps.map(s => `<a class="${step === s && !full ? 'current' : ''}" href="${docLink(doc, s.id)}">${esc(s.label)}<span data-completed="${s.id}"></span></a>`).join('')}
        <a class="${full ? 'current' : ''}" href="${docLink(doc, step.id)}&full">Toàn bài</a></nav>` : ''}
      <details id="contents"></details>
      ${more.map(d => `<a class="side-link" href="${docLink(d)}">${icon('file-text')}${esc(d.title)}</a>`).join('')}
      ${!english && doc.week ? `<a class="side-link" href="#math/resources?filter=formula">${icon('sigma')}Tra công thức</a>` : ''}
      ${doc.pdf ? `<a class="side-link" target="_blank" rel="noopener" href="/api/media?id=${doc.pdf}">${icon('external-link')}Mở PDF gốc</a>` : ''}
    </aside><div class="reading">
      <section class="panel paper">
        <div class="paper-tools">
          <div class="size"><button aria-label="Giảm cỡ chữ" id="smaller">A−</button><button aria-label="Tăng cỡ chữ" id="larger">A+</button></div>
          ${english ? `<button id="save-word" class="text-link">${icon('bookmark')}Lưu để ôn</button>` : ''}
          <button class="text-link" id="mistake">${icon('notebook-pen')}Ghi lỗi</button>
        </div>
        ${doc.kind === 'exam' && doc.quizzes ? `<div class="quiz-intro"><h1>${esc(doc.title)}</h1>
          <p>Chọn đáp án rồi bấm <b>Nộp bài</b> để chấm ${doc.quizzes.main.length} câu trắc nghiệm và xem lời giải.
          ${doc.written ? `Với ${doc.written} câu tự luận, viết vào ô nháp cuối đề rồi tự đối chiếu.` : ''}</p></div>` : ''}
        <article class="markdown">${part.html}</article>
        ${leo ? '<section id="leo"></section>' : ''}
        ${part.hints ? `<div class="hints"><button id="hint" class="secondary small">${icon('lightbulb')}Gợi ý 1</button></div>` : ''}
        <label class="field">Nháp của mình${doc.steps.length > 1 ? ` · ${step.label}` : doc.written ? ` · ${doc.written} câu tự luận` : ''}
          <textarea id="draft" maxlength="12000" placeholder="Viết cách làm hoặc đáp án ở đây, hoặc làm trên giấy…">${esc(store.get('draft:' + key))}</textarea></label>
        ${doc.kind !== 'overview' ? '<section id="grade-panel"></section>' : ''}
        ${part.answer ? `<div class="markdown answers">${part.answer}</div>` : ''}
        <label class="field">Ghi chú<textarea id="notes" maxlength="12000" placeholder="Điều cần nhớ cho lần sau…">${esc(store.get('notes:' + key))}</textarea></label>
        ${canScore ? '<section id="rubric"></section>' : ''}
        <div class="foot-controls"><button id="done" class="secondary"></button>
          <a href="${nextLink}" class="primary">${next?.label || labels[following?.kind] || 'Hôm nay'}${icon('arrow-right')}</a></div>
      </section>
    </div></div>`;
  const paper = $('.paper'), body = $('article');
  const size = delta => {
    const value = Math.min(24, Math.max(15, Number(localStorage.getItem('bum-font') || 17) + delta));
    paper.style.setProperty('--read', value + 'px');
    localStorage.setItem('bum-font', value);
  };
  size(0);
  $('#smaller').onclick = () => size(-1);
  $('#larger').onclick = () => size(1);
  $('#mistake').onclick = () => mistake(store, `mistake:${key}`, doc.subject);
  if (english) wordTools(body, content.words, doc, store, signal);
  if (leo) speaking(content.leo, key, store);
  if (part.hints) {
    let i = 0;
    $('#hint').onclick = e => {
      const btn = e.currentTarget;
      btn.insertAdjacentHTML('beforebegin', `<p><b>Gợi ý ${i + 1}.</b> ${esc(part.hints[i++])}</p>`);
      if (i === part.hints.length) btn.remove();
      else btn.innerHTML = `${icon('lightbulb')}Gợi ý ${i+1}`;
    };
  }
  for (const name of ['draft', 'notes']) $(`#${name}`).oninput = e => store.set(`${name}:${key}`, e.target.value);
  for (const box of all('article input[type="checkbox"]')) {
    const text = box.parentElement.textContent;
    const code = Array.from(text).reduce((n,ch) => (n * 31 + ch.codePointAt(0)) >>> 0, 0);
    const check = `check:${key}:${code}`;
    box.disabled = false;
    box.checked = !!store.get(check);
    box.setAttribute('aria-label', text.trim().slice(0,80));
    box.onchange = () => store.set(check, box.checked);
  }
  for (const id of Object.keys(doc.quizzes ?? {})) {
    if (full || id === step.id) {
      const quiz = (content.fragments?.[id] ?? content).quiz;
      const root = full && content.fragments ? $(`[data-part="${id}"]`, body) : body;
      mountQuiz(root, quiz, store, `quiz:${doc.id}:${id}`, id === 'main');
    }
  }
  for (const img of all('.markdown img')) {
    img.tabIndex = 0;
    img.setAttribute('role', 'button');
    img.onclick = () => modal('Hình minh họa', `<div class="zoom"><img src="${esc(img.src)}" alt="${esc(img.alt)}"></div>`);
    img.onkeydown = e => { if (e.key === 'Enter') img.click(); };
  }
  function completion() {
    const done = store.get('done:' + key);
    $('#done').innerHTML = icon(done ? 'circle-check' : 'check') + (done ? 'Đã hoàn thành' : `Hoàn thành${doc.steps.length > 1 ? ` ${step.label}` : ''}`);
    $('#done').setAttribute('aria-pressed', String(!!done));
    all('[data-completed]').forEach(span => {
      span.innerHTML = store.get(`done:${doc.id}:${span.dataset.completed}`) ? icon('check') : '';
    });
  }
  completion();
  $('#done').onclick = () => { store.set('done:' + key, !store.get('done:' + key)); completion(); };
  if (canScore) rubric(doc, content, key, store);
  if (doc.kind !== 'overview') mountGradePanel({ paper, doc, step, key, content, full, store, signal });
  timer(store, 'timer:' + key, signal, content.minutes);
  typeset(paper, signal);
  const resumeAt = previous?.docId === doc.id && previous.step === step.id ? previous.at : '';
  return tocAndResume(ctx, doc, step.id, params.get('at') ?? resumeAt);
}
