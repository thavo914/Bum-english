import { $, all, esc, icon, teachingWeek } from './common.js';
import { audioButton, originLink, removeWord, saveWord, wordInfo } from './words.js';
import { archivedCard } from './card-model.js';
import { gapFeedback, modes, question, reviewMaterial, reviewQueue, reviewStage } from './review.js';

const grades = [
  ['Again', 'Chưa nhớ'], ['Hard', 'Phải nghĩ lâu'],
  ['Good', 'Nhớ ngay, hiểu nghĩa'], ['Easy', 'Dùng tự nhiên khi nói']
];
const letters = 'ABCD';

function interval(ms) {
  const minutes = Math.round(ms / 60000);
  if (!minutes) return 'Dưới 1 phút';
  if (minutes < 60) return `${minutes} phút`;
  return minutes < 1440 ? `${Math.round(minutes / 60)} giờ` : `${Math.round(minutes / 1440)} ngày`;
}

function ratingButtons(scheduler, state) {
  const now = new Date(), preview = scheduler.repeat(state, now);
  return `<div class="heading grade-title"><strong>Em nhớ đến đâu?</strong><small>Phím 1–4</small></div>
    <div class="ratings">${grades.map(([name, hint], i) => `<button class="secondary" data-rate="${i+1}" aria-keyshortcuts="${i+1}">
      <b>${i+1} · ${name}</b><span>${hint}</span><small>${interval(preview[i+1].card.due - now)}</small></button>`).join('')}</div>`;
}

function prompt(card, { type, text, task, choices }, free) {
  const { word, origin, state } = card;
  const showTerm = type !== 'gap' && type !== 'recall';
  const label = free ? 'Ôn tự do' : state.reps ? 'Đến hạn' : 'Thẻ mới';
  return `<div class="recall-prompt" data-exercise="${type}">
    <div class="heading"><span class="tag">${label}${origin.week ? ` · Tuần ${origin.week}` : ''}</span>
      <strong>${modes[type]}${type === 'recall' ? ' · Việt → Anh' : ''}</strong></div>
    <p>${task}</p>
    <h3 lang="${type === 'recall' ? 'vi' : 'en'}">${type === 'choice' ? `What does “${esc(text)}” mean?` : esc(text)}
      ${showTerm ? audioButton(word.term, 'Nghe phát âm') : ''}</h3>
    ${showTerm ? wordInfo(word) : ''}
    ${type === 'gap' && card.clue ? `<details><summary>Gợi ý nghĩa</summary>${esc(card.clue)}</details>` : ''}
    ${choices ? `<div class="recall-choices">${choices.map(({ text }, i) =>
      `<button class="secondary" data-choice="${i}"><b>${letters[i]}</b><span>${esc(text)}</span></button>`).join('')}</div>` : ''}
    ${type === 'flashcard' || choices ? '' : `<input id="recall-response" aria-label="Câu trả lời" lang="en" spellcheck="false"
      autocomplete="off" placeholder="${type === 'gap' ? 'Điền từ hoặc cụm từ…' : 'Nói thành tiếng hoặc gõ thử…'}" maxlength="1200">`}
  </div>
  <button class="primary" id="reveal-card" aria-keyshortcuts="Space">${icon('eye')}Hiện đáp án <kbd>Space</kbd></button>`;
}

function answer(card) {
  const { word, origin, sentence, spoken, pattern, plain, exampleVi } = card;
  return `<div class="recall-explanation">
    <h3 lang="en">${esc(word.term)}${audioButton(word.term, 'Nghe phát âm')}</h3>
    ${wordInfo(word)}
    <p class="word-meaning">Nghĩa: ${esc(word.meaningVi)}</p>
    ${plain ? `<p><b>Plain English:</b> <span lang="en">${esc(plain)}</span></p>` : ''}
    ${sentence ? `<div class="recall-example"><b>Ví dụ:</b> <span lang="en">${esc(sentence)}</span>${audioButton(spoken, 'Nghe câu ví dụ')}
      ${exampleVi ? `<small>${esc(exampleVi)}</small>` : ''}</div>` : ''}
    ${pattern ? `<p><b>Cấu trúc:</b> <span lang="en">${esc(pattern)}</span></p>` : ''}
    ${word.wordFamily ? `<small>Họ từ và cụm liên quan: ${esc(word.wordFamily)}</small>` : ''}
    ${originLink(origin)}
  </div>`;
}

function feedback(box, { type, choices }, card, picked) {
  if (choices) {
    const correct = choices.findIndex(c => c.correct);
    all('[data-choice]', box).forEach((button, i) => {
      button.disabled = true;
      if (i === correct) button.classList.add('correct');
      else if (picked === i) button.classList.add('incorrect');
    });
    const prefix = picked === correct ? 'Đúng rồi!' : picked == null ? 'Đã xem đáp án.' :
      `Chưa đúng. ${letters[picked]} là nghĩa của “${choices[picked].term}”.`;
    return `${prefix} Đáp án ${letters[correct]}: ${choices[correct].text}`;
  }
  const input = $('#recall-response', box);
  if (input) input.readOnly = true;
  if (type === 'gap') return gapFeedback(input.value, card.word.term);
  if (type === 'recall' || type === 'speak') return 'Đối chiếu với câu mẫu. Em có thể diễn đạt khác nếu đúng nghĩa.';
  return '';
}

function shortcuts(box, ctx) {
  document.addEventListener('keydown', e => {
    if (e.defaultPrevented || e.repeat || e.isComposing || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey ||
        $('dialog[open]') || e.target.closest('input, textarea, select, [contenteditable]')) return;
    const flip = e.key === ' ' && !e.target.closest('a, button, summary');
    const action = flip ? $('#reveal-card', box) : /^[1-4]$/.test(e.key) ? $(`[data-rate="${e.key}"]`, box) : null;
    if (!action) return;
    e.preventDefault();
    ctx.studyShortcut(e, 'english');
    action.click();
  }, { signal: ctx.signal });
}

export async function study(ctx, root, cards, free) {
  const { fsrs, createEmptyCard } = await import('./fsrs.js');
  const { docs, store, signal, newCardLimit } = ctx;
  if (signal.aborted) return;
  const scheduler = fsrs({ request_retention: .9, enable_fuzz: false });
  const week = teachingWeek(docs, 'english', store);
  for (const card of cards) {
    const log = store.get(`review:${card.id}`) ?? [];
    card.introducedAt = log[0]?.[0];
    Object.assign(card, reviewMaterial(card));
    card.stage = reviewStage(log);
    card.state = log.reduce((state, [at, rating]) => scheduler.next(state, new Date(at), rating).card,
      createEmptyCard(new Date(log[0]?.[0] ?? Date.now())));
  }
  root.innerHTML = `<div class="study-grid">
    <section class="panel block recall">
      <div class="heading recall-head"><h2>${free ? 'Ôn tự do' : 'Ôn hôm nay'}</h2>
        <select id="recall-mode" aria-label="Kiểu ôn">${Object.entries(modes).map(([mode, name]) =>
          `<option value="${mode}">${name}</option>`).join('')}</select></div>
      <div class="session-progress"><small id="recall-count"></small><progress id="recall-progress" aria-labelledby="recall-count"></progress></div>
      <div id="recall-card" tabindex="-1"></div>
    </section>
    <aside class="stack">
      <section class="panel block"><h2>Thống kê hôm nay</h2><div id="word-stats"></div>
        ${free ? `<p>Ôn tự do không đổi lịch FSRS và không tính vào hạn mức thẻ mới.</p>
          <a class="text-link" href="${esc(free.back)}">${icon('arrow-left')}Về kho thẻ</a>` :
          `<p>FSRS · Mục tiêu ghi nhớ 90%. Ôn thẻ đến hạn trước, sau đó học tối đa ${newCardLimit} thẻ mới mỗi ngày.</p>
          <a class="text-link" href="#english/vocabulary?deck=all">${icon('library')}Ôn tự do trong kho thẻ</a>`}
      </section>
      <section class="panel block review-guide">
        <h2>${icon('sparkles')} Smart Review</h2>
        <p>Lật thẻ → Chọn nghĩa → Điền từ → Việt sang Anh → Tự đặt câu.</p>
        <p>Chọn <b>Again</b> để quay lại lật thẻ, <b>Hard</b> để giữ mức, <b>Good</b> hoặc <b>Easy</b> để tiến một bước.</p>
        <a class="text-link" href="#english/vocabulary?deck=saved">${icon('bookmark')}Từ đã lưu · ${store.entries('word').length}</a>
        <a class="text-link" href="#english/listening?source=words">${icon('headphones')}Nghe từ và câu</a>
        <a class="text-link" href="#english/transcript">${icon('file-text')}Phân tích transcript</a>
      </section>
    </aside>
  </div>`;
  const mode = $('#recall-mode'), box = $('#recall-card'), progress = $('#recall-progress');
  let completed = 0, day, timer;
  shortcuts(box, ctx);
  signal.addEventListener('abort', () => clearTimeout(timer));

  function next() {
    clearTimeout(timer);
    ctx.speech.stop();
    const now = new Date();
    const active = cards.filter(card => !archivedCard(store, card.id));
    const queue = reviewQueue(active, store.entries('review').map(r => r.value), week, newCardLimit, now, mode.value);
    if (day !== queue.midnight) completed = 0;
    day = queue.midnight;
    if (free) {
      const old = free.group[free.index];
      free.group = free.group.filter(card => !archivedCard(store, card.id));
      const index = free.group.indexOf(old);
      free.index = index >= 0 ? index : Math.min(free.index, Math.max(0, free.group.length - 1));
    }
    const card = free ? free.group[free.index] : queue.card;
    const total = free ? free.group.length : completed + queue.remaining;
    const count = free ? free.index + 1 : completed;
    progress.max = total || 1;
    progress.value = count;
    progress.hidden = !total;
    $('#recall-count').textContent = `${free ? 'Thẻ' : 'Buổi ôn'} · ${count}/${total}`;
    $('#word-stats').innerHTML = `<div><strong>${queue.due}</strong>đến hạn</div><div><strong>${queue.fresh}/${newCardLimit}</strong>thẻ mới</div>
      <div><strong>${queue.ratings}</strong>lượt ôn</div>`;
    if (!card) {
      const wait = queue.next - now;
      box.innerHTML = `<div class="empty"><h2>Đã xong lượt này!</h2>
        <p>${queue.fresh >= newCardLimit ? `Đã đủ ${newCardLimit} thẻ mới hôm nay. ` : ''}
          ${Number.isFinite(wait) ? `Lượt tiếp theo sau khoảng ${interval(wait)}.` : 'Mở kho thẻ để luyện tự do.'}</p>
        <button class="secondary" id="refresh-cards">${icon('refresh-cw')}Kiểm tra thẻ đến hạn</button></div>`;
      $('#refresh-cards').onclick = next;
      if (!free) timer = setTimeout(next, Math.min(wait, day + 86400000 - now) + 250);
      return;
    }
    const exercise = question(card, active, mode.value);
    const fallback = mode.value !== 'smart' && exercise.type !== mode.value;
    box.innerHTML = `${fallback ? '<p>Thẻ này thiếu dữ liệu cho kiểu em chọn. Thử dạng sau nhé.</p>' : ''}
      <div class="actions card-management">
        <button class="secondary small" id="edit-review-card">${icon('pencil')}Sửa thẻ</button>
        <button class="secondary small" id="delete-review-card">${icon('trash-2')}Xóa thẻ</button>
      </div>${prompt(card, exercise, free)}<div id="recall-answer" tabindex="-1"></div>`;
    $('#delete-review-card').onclick = () => {
      ctx.speech.stop();
      removeWord(store, card, advance);
    };
    $('#edit-review-card').onclick = () => saveWord(store, card.origin,
      { ...card.word, plain: card.plain, pattern: card.pattern, cardId: card.id },
      { key: card.key, onSave: () => ctx.refresh() });
    const reveal = $('#reveal-card'), input = $('#recall-response'), solution = $('#recall-answer');
    function flip(picked) {
      if (!reveal.isConnected) return;
      reveal.remove();
      const message = feedback(box, exercise, card, picked);
      if (exercise.type === 'flashcard') $('.recall-prompt', box).remove();
      solution.innerHTML = `${message ? `<p class="review-result" role="status">${esc(message)}</p>` : ''}${answer(card)}
        ${free ? `<button class="primary" id="next-free">Thẻ tiếp theo ${icon('arrow-right')}</button>` :
          ratingButtons(scheduler, card.state)}`;
      solution.focus({ preventScroll: true });
      solution.scrollIntoView({ block: 'nearest' });
      if (free) {
        $('#next-free').onclick = () => { free.index = (free.index + 1) % free.group.length; advance(); };
        return;
      }
      all('[data-rate]', solution).forEach(btn => btn.onclick = () => {
        if (!btn.isConnected) return;
        const key = `review:${card.id}`, rating = Number(btn.dataset.rate), time = new Date();
        const log = [...(store.get(key) ?? []), [time.getTime(), rating]];
        card.state = scheduler.next(card.state, time, rating).card;
        card.stage = reviewStage(log);
        store.set(key, log);
        completed++;
        advance();
      });
    }
    reveal.onclick = () => flip();
    if (exercise.type === 'flashcard') $('.recall-prompt', box).onclick = e => {
      if (!e.target.closest('button') && getSelection().isCollapsed) flip();
    };
    all('[data-choice]', box).forEach((btn, i) => btn.onclick = () => flip(i));
    if (input) input.onkeydown = e => { if (e.key === 'Enter' && !e.isComposing) flip(); };
  }
  function advance() {
    next();
    box.focus({ preventScroll: true });
    root.scrollIntoView({ block: 'start' });
  }
  mode.onchange = advance;
  next();
}
