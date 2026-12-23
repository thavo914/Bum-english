import { $, all, esc, icon, notify, docLink, teachingWeek, weekly } from './common.js';
import { audioButton, saveWord } from './words.js';
import { compareDictation, recordAttempt, tokens } from './dictation.js';

const route = '#english/listening';
const sourceOf = row => row.key.split(':')[1];
const newest = (a, b) => b.updated - a.updated;
const option = (value, label, selected) =>
  `<option value="${esc(value)}"${selected ? ' selected' : ''}>${esc(label)}</option>`;

function feedback({ correct, missing, extra, wrong }) {
  const tags = (label, values, tag) => values.length
    ? `<p>${label}: ${values.map(v => `<${tag}>${esc(v)}</${tag}>`).join(' · ')}</p>` : '';
  return correct ? `<strong class="matched">${icon('circle-check')} Đúng từng từ!</strong>` :
    `${tags('Thiếu', missing, 'ins')}${tags('Thừa', extra, 'del')}
    ${wrong.length ? `<p>Cần sửa: ${wrong.map(([from,to]) => `<del>${esc(from)}</del> → <ins>${esc(to)}</ins>`).join(' · ')}</p>` : ''}`;
}

export function notebook(ctx, root) {
  const { store, docs } = ctx;
  const rows = store.entries('dictation').sort((a,b) => Number(a.value.corrected) - Number(b.value.corrected) || newest(a,b));
  const pending = rows.filter(r => !r.value.corrected).length;
  root.innerHTML = `<section class="panel block hearing-log">
    <div class="heading"><h2>Sổ nghe sai</h2><span class="tag">${pending} cần ôn</span></div>
    ${rows.length ? `<div class="attempts">${rows.map(({ key, value }, i) => {
      const [, source, id] = key.split(':');
      const doc = docs.find(d => d.id === source);
      return `<details><summary>${esc(value.attempt || 'Đã xem đáp án')} ${value.corrected ? '<small>· Đã sửa</small>' : ''}</summary>
        <p lang="en">${esc(value.answer)}${audioButton(value.answer, 'Nghe đáp án')}</p>
        <div class="diff"></div>
        ${doc ? `<a class="text-link" href="${docLink(doc)}">${icon('book-open')}${esc(doc.title)}</a>` : ''}
        <div class="heading"><a class="secondary small" href="${route}?retry=${id}">${icon('refresh-cw')}Làm lại</a>
          <button class="round" data-remove="${i}" aria-label="Xóa câu">${icon('trash-2')}</button></div>
      </details>`;
    }).join('')}</div>` : '<p>Khi em gõ sai, từ hoặc câu đó sẽ được lưu ở đây để em nghe lại.</p>'}
    ${pending ? `<a class="secondary small" href="${route}?source=errors">${icon('headphones')}Luyện lại ${pending} mục</a>` : ''}
    <a class="text-link" href="${route}?source=custom">${icon('plus')}So câu từ DailyDictation hoặc nguồn khác</a>
    ${root.id === 'reviews' ? `<a class="text-link" href="${route}">${icon('headphones')}Luyện nghe theo bài</a>` : ''}
  </section>`;
  all('.attempts details', root).forEach((entry, i) => {
    entry.ontoggle = () => {
      if (!entry.open) return;
      const { attempt, answer } = rows[i].value;
      if (attempt) $('.diff', entry).innerHTML = feedback(compareDictation(attempt, answer));
      entry.ontoggle = null;
    };
  });
  all('[data-remove]', root).forEach(button => button.onclick = () => {
    if (!confirm('Xóa mục này khỏi sổ nghe sai?')) return;
    store.set(rows[button.dataset.remove].key, null);
    notebook(ctx, root);
  });
}

function manual(ctx, root) {
  const field = (id, title, placeholder) => `<label class="field">${title}
    <textarea id="${id}" lang="en" spellcheck="false" maxlength="1200" placeholder="${placeholder}"></textarea></label>
    <button class="text-link" data-from="${id}" disabled>${icon('bookmark')}Lưu cụm đã chọn</button>`;
  root.innerHTML = `<section class="panel block compare">
    <a class="text-link" href="${route}">${icon('arrow-left')}Nghe theo bài học</a>
    <h2>So câu nghe từ nguồn khác</h2>
    <p>Nghe một câu, gõ lại rồi dán câu gốc để so từng từ. Bôi đen cụm hay để lưu vào sổ từ.</p>
    <a class="text-link" href="https://dailydictation.com/exercises/english-conversations" target="_blank" rel="noopener noreferrer">Mở DailyDictation ở tab riêng ${icon('external-link')}</a>
    ${field('heard', 'Câu em nghe được', 'Gõ câu tiếng Anh…')}
    ${field('original', 'Đáp án gốc', 'Dán câu gốc…')}
    <div class="diff" aria-live="polite"></div>
    <div class="actions"><button class="secondary small" id="listen-original">${icon('volume-2')}Nghe câu gốc</button>
      <button class="secondary small" id="clear">Câu mới</button><button class="primary" id="save-line">Lưu câu</button></div>
    </section>`;
  const attempt = $('#heard'), answer = $('#original');
  function compare() {
    const ready = tokens(attempt.value).length && tokens(answer.value).length;
    $('#save-line').disabled = !ready;
    $('#listen-original').disabled = !tokens(answer.value).length;
    $('.compare .diff').innerHTML = ready ? feedback(compareDictation(attempt.value, answer.value)) : '';
  }
  all('[data-from]', root).forEach(button => {
    const input = $(`#${button.dataset.from}`);
    const selected = () => input.value.slice(input.selectionStart, input.selectionEnd).trim();
    const update = () => { button.disabled = !selected() || selected().length > 160; };
    input.oninput = () => { update(); compare(); };
    input.onselect = input.onselectionchange = update;
    button.onmousedown = event => event.preventDefault();
    button.onclick = () => saveWord(ctx.store, null, { term: selected(), example: answer.value || input.value });
  });
  $('#listen-original').onclick = e => ctx.speech.play(answer.value, e.currentTarget);
  $('#clear').onclick = () => {
    ctx.speech.stop();
    attempt.value = answer.value = '';
    attempt.oninput();
    answer.oninput();
    attempt.focus();
  };
  $('#save-line').onclick = () => {
    const { correct } = compareDictation(attempt.value, answer.value);
    recordAttempt(ctx.store, 'dictation', attempt.value.trim(), answer.value.trim(), correct, true);
    notebook(ctx, $('#book'));
    notify('Đã lưu câu vào sổ nghe sai.');
  };
  compare();
}

function cards(ctx, words, saved) {
  const box = $('#cards');
  box.innerHTML = `<details class="panel block word-deck">
    <summary>Thẻ từ vựng · ${words.length}</summary>
    ${words.map(({ word: w }, i) => `<div class="word-card">
      <div class="heading"><span><strong lang="en">${esc(w.term)}</strong>${audioButton(w.term, `Nghe từ ${w.term}`)}
        <small>${esc(w.ipa)}</small></span>
        ${saved ? '' : `<button class="round" data-keep="${i}" aria-label="Lưu ${esc(w.term)}">${icon('bookmark')}</button>`}</div>
      <details><summary>Xem nghĩa và ví dụ</summary>
        <p>${esc(w.meaningVi)}</p>
        ${w.example ? `<p lang="en">${esc(w.example)}${audioButton(w.example, 'Nghe câu ví dụ')}</p>` : ''}
        ${w.wordFamily ? `<small>${esc(w.wordFamily)}</small>` : ''}
      </details></div>`).join('')}</details>`;
  all('[data-keep]', box).forEach(btn => btn.onclick = () => {
    const { word, doc } = words[btn.dataset.keep];
    saveWord(ctx.store, doc, word);
  });
}

const bars = `<span class="wave" aria-hidden="true">${[8,16,10,23,36,18,30,48,24,14,32,54,40,20,10]
  .map(height => `<i style="height:${height}px"></i>`).join('')}</span>`;

function practice(ctx, queue, mode, progressKey) {
  const { speech, store } = ctx;
  const root = $('#exercise');
  if (!queue.length) {
    root.innerHTML = `<div class="empty"><h2>${mode === 'retry' ? 'Không còn mục cần ôn' : 'Chưa có từ phù hợp'}</h2>
      <p>Em có thể chọn một tuần hoặc lưu từ và câu ví dụ trong bài học.</p><a class="primary" href="${route}">Nghe theo bài học</a></div>`;
    return;
  }
  // A saved-word deck can change order between visits. Only resume at the same item.
  const itemId = i => queue[i]?.key ?? queue[i]?.word?.term ?? null;
  const previous = progressKey && store.get(progressKey);
  const resume = previous?.total === queue.length && previous.answered < queue.length
    && previous.next === itemId(previous.answered);
  let answered = resume ? previous.answered : 0;
  let score = resume ? previous.correct : 0;
  let index = answered;
  function restart() {
    index = answered = score = 0;
    if (progressKey) store.set(progressKey, null);
    show();
    $('#play-clip').focus();
  }
  function finish() {
    speech.stop();
    root.innerHTML = `<div class="empty"><span class="tile">${icon('circle-check')}</span>
      <h2>Đúng ${score}/${queue.length} ngay lần đầu</h2>
      <p>${score === queue.length ? 'Tốt lắm! Em đã nghe đúng cả lượt.' : 'Mở sổ nghe sai để xem lại những chỗ đã sửa.'}</p>
      <button class="primary" id="again">${icon('refresh-cw')}Luyện lại</button>
      <a class="secondary" href="#review/listening">Sổ nghe sai</a></div>`;
    $('#again').onclick = restart;
    $('#again').focus({ preventScroll: true });
  }
  function show() {
    speech.stop();
    const { answer, doc, word, source, key } = queue[index];
    const isWord = mode === 'term';
    root.innerHTML = `<div class="heading tally"><strong>${isWord ? 'Từ' : 'Câu'} ${index+1}/${queue.length}</strong>
      <progress max="${queue.length}" value="${answered}" aria-label="Tiến độ lượt nghe"></progress><small>${score} đúng</small>
      ${index ? `<button class="text-link" id="restart">${icon('rotate-ccw')}Từ đầu</button>` : ''}</div>
      <div class="stage">
        <div class="sound">${bars}<button id="play-clip" aria-label="Phát âm thanh">${icon('volume-2')}</button>${bars}</div>
        <div class="play-options"><button id="repeat">${icon('play')}Nghe</button>
          <button id="slow">${icon('turtle')}Nghe chậm</button></div>
      </div>
      <form id="listen-form">
        <label class="field">Em nghe được gì?
          <${isWord ? 'input' : 'textarea'} id="listen-input" lang="en" spellcheck="false" autocomplete="off" autocorrect="off" autocapitalize="off"
            maxlength="1200" placeholder="${isWord ? 'Gõ từ hoặc cụm từ…' : 'Gõ cả câu tiếng Anh…'}">${isWord ? '' : '</textarea>'}
        </label>
        ${word?.meaningVi ? `<details class="clue"><summary>Gợi ý nghĩa</summary>${esc(word.meaningVi)}</details>` : ''}
        <div class="actions"><button type="button" id="reveal" class="text-link">${icon('eye')}Xem đáp án</button>
          <button class="primary" disabled>Kiểm tra ${icon('check')}</button></div>
      </form>
      <div id="response" aria-live="polite"></div>`;
    const play = $('#play-clip'), form = $('#listen-form'), input = $('#listen-input');
    if (index) $('#restart').onclick = restart;
    const listen = rate => {
      $('#repeat').innerHTML = `${icon('play')}Nghe lại`;
      speech.play(answer, play, rate);
    };
    play.onclick = $('#repeat').onclick = () => listen(1);
    $('#slow').onclick = () => listen(.7);
    if (!isWord) input.onkeydown = e => {
      if (e.key === 'Enter' && !e.isComposing && !e.shiftKey) { e.preventDefault(); form.requestSubmit(); }
    };
    input.oninput = () => { $('.primary', form).disabled = !tokens(input.value).length; };
    function check(reveal) {
      const attempt = input.value.trim();
      const result = compareDictation(attempt, answer);
      const correct = result.correct;
      if (answered === index) {
        answered++;
        if (correct) score++;
        if (progressKey) store.set(progressKey, { answered, correct: score, total: queue.length, next: itemId(answered) });
      }
      recordAttempt(store, source, attempt, answer, correct);
      notebook(ctx, $('#book'));
      $('.tally progress').value = answered;
      $('.tally small').textContent = `${score} đúng`;
      form.hidden = true;
      const canSave = word && !key;
      $('#response').innerHTML = `<div class="diff">
        ${attempt ? `<p>Em gõ: <span lang="en">${esc(attempt)}</span></p>` : ''}
        ${reveal && !attempt ? '<strong>Đã xem đáp án</strong>' : feedback(result)}
        <p class="answer" lang="en">${esc(answer)}${audioButton(answer, 'Nghe đáp án')}</p>
        ${word ? `<p>${isWord ? '' : `<b>${esc(word.term)}</b> `}${esc(word.ipa)} · ${esc(word.meaningVi)}</p>
          ${isWord && word.example ? `<p lang="en">${esc(word.example)}${audioButton(word.example, 'Nghe câu ví dụ')}</p>` : ''}
          ${word.wordFamily ? `<small>${esc(word.wordFamily)}</small>` : ''}` : ''}
        ${!correct ? '<small class="logged">Đã ghi vào sổ nghe sai.</small>' : ''}
      </div>
      <div class="actions">
        ${canSave ? `<button id="keep-word" class="text-link">${icon('bookmark')}Lưu từ</button>` : ''}
        ${correct ? '' : '<button id="retry" class="secondary small">Thử lại</button>'}
        <button class="primary" id="next">${index + 1 === queue.length ? 'Kết quả' : 'Tiếp theo'}${icon('arrow-right')}</button></div>`;
      if (canSave) $('#keep-word').onclick = () => saveWord(store, doc, word);
      if (!correct) $('#retry').onclick = show;
      $('#next').onclick = () => { if (++index < queue.length) show(); else finish(); };
      $('#next').focus({ preventScroll: true });
      $('#response').scrollIntoView({ block: 'nearest' });
    }
    form.onsubmit = e => { e.preventDefault(); if (tokens(input.value).length) check(false); };
    $('#reveal').onclick = () => check(true);
    if (answered) {
      play.focus({ preventScroll: true });
      root.scrollIntoView({ block: 'nearest' });
    }
  }
  show();
}

export async function listening(ctx, params, header) {
  const { main, docs, store, signal } = ctx;
  document.title = 'Luyện nghe · Bum Study Hub';
  const source = params.get('source'), retry = params.get('retry');
  main.innerHTML = `${header}<div class="listen-layout"><div class="stack">
    <div id="speech-error" role="status"></div><div id="studio"></div>
    </div><aside class="stack"><div id="cards"></div><div id="book"></div></aside></div>`;
  notebook(ctx, $('#book'));
  const root = $('#studio');
  if (source === 'custom') return manual(ctx, root);
  if (retry || source === 'errors') {
    const rows = store.entries('dictation').filter(row => retry ? row.key.split(':')[2] === retry : !row.value.corrected);
    root.innerHTML = `<section class="panel block trainer"><a class="text-link" href="${route}">${icon('arrow-left')}Nghe theo bài học</a>
      <h2>Luyện lại từ sổ nghe sai</h2><div id="exercise"></div></section>`;
    return practice(ctx, rows.map(row => ({ answer: row.value.answer, source: sourceOf(row) })), 'retry');
  }
  const decks = docs.filter(d => d.subject === 'english' && d.wordCount);
  const resume = docs.find(d => d.id === store.get('resume:english')?.docId);
  const week = Number(params.get('week')) || teachingWeek(docs, 'english', store);
  const doc = decks.find(d => d.id === params.get('lesson'))
    ?? decks.find(d => d.week === week && d.sessionId === resume?.sessionId)
    ?? decks.find(d => d.week === week) ?? decks[0];
  const saved = source === 'saved' || !doc;
  const own = store.entries('word').sort(newest);
  let words;
  if (saved) {
    words = own.map(row => ({ word: row.value, key: row.key, source: sourceOf(row) }));
  } else {
    root.innerHTML = '<p>Đang mở bộ từ…</p>';
    const response = await fetch(`/api/document?id=${doc.id}`, { signal });
    if (!response.ok) throw Error('Không tải được bộ từ vựng.');
    const content = await response.json();
    if (signal.aborted) return;
    words = content.words.map(word => ({ word, doc, source: doc.id }));
  }
  const examples = words.filter(item => tokens(item.word.example ?? '').length);
  const sentence = params.get('mode') === 'sentence' && examples.length;
  const base = `${route}?${saved ? 'source=saved' : `lesson=${doc.id}`}`;
  const suffix = sentence ? '&mode=sentence' : '';
  root.innerHTML = `<section class="panel block trainer">
    <div class="deck-picker"><select id="listen-week" aria-label="Bộ từ">
      ${weekly(decks, 'english').map(n => option(n, `Tuần ${n}`, !saved && n === doc.week)).join('')}
      ${option('saved', `Từ đã lưu (${own.length})`, saved)}</select>
      ${saved ? '<a href="#review/words" class="text-link">Mở sổ từ vựng</a>' : `<select id="listen-day" aria-label="Bài nghe">
        ${decks.filter(d => d.week === doc.week).map(d => option(d.id, (d.day ? `Ngày ${d.day} · ` : '') + d.title, d === doc)).join('')}</select>`}
    </div>
    <div class="modes"><a class="${sentence ? '' : 'current'}" href="${base}">Nghe từ</a>
      ${examples.length ? `<a class="${sentence ? 'current' : ''}" href="${base}&mode=sentence">Nghe câu</a>` : ''}</div>
    <div id="exercise"></div>
    ${saved ? '' : `<a class="text-link original" href="${docLink(doc)}">${icon('book-open')}Mở bài học gốc</a>`}
  </section>`;
  $('#listen-week').onchange = e => {
    const value = e.target.value;
    location.hash = `${route}?${value === 'saved' ? 'source=saved' : `week=${value}`}${suffix}`;
  };
  if (!saved) $('#listen-day').onchange = e => { location.hash = `${route}?lesson=${e.target.value}${suffix}`; };
  if (words.length) cards(ctx, words, saved);
  const mode = sentence ? 'example' : 'term';
  const queue = (sentence ? examples : words.filter(item => tokens(item.word.term).length))
    .map(item => ({ ...item, answer: item.word[mode].trim() }));
  practice(ctx, queue, mode, `listening:${saved ? 'saved' : doc.id}:${mode}`);
}
