import { $, all, esc, fold, icon, notify } from './common.js';
import { audioButton, saveWord, wordBank, wordInfo, wordOrigin } from './words.js';
import { analyzePart, glossary, selectedPhrase, transcriptParts } from './language.js';

const route = '#english/transcript';
const sample = `Bum: My controller is running out of power, so I can't finish the match.
Leo: If you charge it now, we'll have time for one more game.
Bum: Great! I'll turn off the screen to save energy.`;

export function openTranscript(ctx, input, source) {
  const text = input.trim().replace(/\r\n?/g, '\n');
  const { store, daily } = ctx;
  const origin = daily.find(d => d.id === source)?.id ?? '';
  if (!text) {
    location.hash = origin ? `${route}?daily=${origin}` : route;
    return;
  }
  if (text.length > 8000) return notify('Chia lời thoại thành các bài dưới 8.000 ký tự nhé.');
  if (/^https?:\/\/\S+$/i.test(text) || !/[a-z]/i.test(text) || !transcriptParts(text).length) {
    return notify('Hãy dán lời thoại tiếng Anh thay vì đường dẫn hoặc mốc thời gian.');
  }
  const record = store.entries('transcript').find(r => r.value.text === text && (!origin || origin === r.value.source));
  const id = record?.key.split(':')[1] ?? crypto.randomUUID();
  if (!record) store.set(`transcript:${id}`, { text, source: origin, part: 0 });
  const link = `${route}?id=${id}`;
  if (location.hash === link) ctx.refresh();
  else location.hash = link;
}

function historyList(ctx, id) {
  const filter = $('#lesson-filter'), list = $('#lesson-saved');
  function render() {
    const items = ctx.store.entries('transcript').filter(r => fold(r.value.text).includes(fold(filter.value.trim())))
      .sort((a,b) => b.updated - a.updated);
    list.innerHTML = items.map(({ key, value, updated }, i) => {
      const item = key.split(':')[1];
      return `<div class="history-row"><a href="${route}?id=${item}"${item === id ? ' aria-current="page"' : ''}>
        <strong>${esc(value.text.slice(0, 85))}${value.text.length > 85 ? '…' : ''}</strong>
        <small>${new Date(updated).toLocaleDateString('vi-VN')} · Phần ${value.part + 1}</small></a>
        <button class="round" data-delete="${i}" aria-label="Xóa bản phân tích">${icon('trash-2')}</button></div>`;
    }).join('') || `<p>${filter.value ? 'Không tìm thấy lời thoại.' : 'Bài đã phân tích sẽ hiện ở đây.'}</p>`;
    all('[data-delete]', list).forEach(b => b.onclick = () => {
      if (!confirm('Xóa bản phân tích này? Các thẻ đã lưu vẫn có trong kho từ vựng.')) return;
      const { key } = items[b.dataset.delete];
      ctx.store.set(key, null);
      if (key === `transcript:${id}`) location.hash = route;
      else render();
    });
  }
  filter.oninput = render;
  render();
  return render;
}

function highlight({ original, hits }) {
  let text = '', cursor = 0;
  for (const { index, quote, number } of hits) {
    text += `${esc(original.slice(cursor, index))}<button class="phrase" data-term="${number}">${esc(quote)}</button>`;
    cursor = index + quote.length;
  }
  return text + esc(original.slice(cursor));
}

function renderAnalysis(ctx, record, id, parts, words, capture, refreshHistory) {
  const root = $('#lesson-results');
  let current = Math.min(record.part, parts.length - 1);
  function draw() {
    const { lines, glossary, ideas, tip, question } = analyzePart(parts[current], words);
    root.innerHTML = `<section class="panel block lesson-part">
      <div class="heading"><h2>Phần ${current+1}/${parts.length}</h2>
        <div class="tools"><button class="round" id="part-back" aria-label="Phần trước" ${current ? '' : 'disabled'}>${icon('chevron-left')}</button>
        <button class="round" id="part-next" aria-label="Phần tiếp" ${current + 1 < parts.length ? '' : 'disabled'}>${icon('chevron-right')}</button></div>
      </div>
      <p>Chọn cụm tô màu để xem nghĩa gợi ý, hoặc bôi đen cụm khác để lưu thành thẻ.</p>
      ${lines.map(line => `<div class="lesson-line">
        <div class="line-original" lang="en">${line.label ? `<b>${esc(line.label)}</b>` : ''}<span data-line>${highlight(line)}</span>${audioButton(line.original, 'Nghe câu')}</div>
        ${line.simple !== line.original ? `<div class="line-simple"><small>Plain English</small><span lang="en" data-line>${esc(line.simple)}</span></div>` : ''}
      </div>`).join('')}
      <button class="text-link" id="copy-plain">${icon('files')}Sao chép bản đơn giản</button>
      <div class="line-tip"><strong>Linearthinking</strong><p>${esc(tip)}</p>
        ${ideas.map(([role, text]) => `<p><b>${esc(role)}:</b> <span lang="en" data-line>${esc(text)}</span></p>`).join('')}
        <b lang="en">${esc(question)}</b>${audioButton(question, 'Nghe câu hỏi')}</div>
      <details class="shadowing"><summary>Đọc theo cụm · Sound blocks</summary>
        <p>Nghỉ nhẹ ở dấu /, sau đó nghe lại và nói theo.</p>
        ${lines.map(line => `<p lang="en">${esc(line.label)}<span data-line>${esc(line.chunked)}</span>${audioButton(line.original, 'Nghe lại câu')}</p>`).join('')}
      </details>
      <h3>Từ và cụm từ · ${glossary.length}</h3>
      ${glossary.map(({ quote, word: w, number, original }, i) => `<details class="lesson-term" data-entry="${number}">
        <summary><b lang="en">${esc(quote)}</b> · ${esc(w.meaningVi)}</summary>
        ${wordInfo(w)}
        ${w.plain ? `<p>Nói đơn giản: <b lang="en">${esc(w.plain)}</b></p>` : ''}
        <p lang="en">${esc(w.example || original)}${audioButton(w.example || original, 'Nghe ví dụ')}</p>
        <button class="secondary small" data-keep="${i}">${icon('bookmark')}Lưu vào kho thẻ</button>
      </details>`).join('') || '<p>Chưa có cụm khớp với kho từ. Em có thể bôi đen một cụm trong câu và tự điền nghĩa.</p>'}
    </section>`;
    const move = offset => {
      ctx.speech.stop();
      current += offset;
      ctx.store.set(`transcript:${id}`, { ...record, part: current });
      refreshHistory();
      draw();
      root.scrollIntoView({ block: 'start' });
    };
    $('#part-back').onclick = () => move(-1);
    $('#part-next').onclick = () => move(1);
    all('[data-term]', root).forEach(btn => btn.onclick = () => {
      if (!getSelection().isCollapsed) return;
      const card = $(`[data-entry="${btn.dataset.term}"]`, root);
      card.open = true;
      $('summary', card).focus({ preventScroll: true });
      card.scrollIntoView({ block: 'center' });
    });
    all('[data-keep]', root).forEach(btn => btn.onclick = () => {
      const { original, quote, index, word } = glossary[btn.dataset.keep];
      capture(selectedPhrase(original, index, index + quote.length), word);
    });
    $('#copy-plain').onclick = async () => {
      const text = lines.map(l => l.label + l.simple).join('\n');
      try {
        await navigator.clipboard.writeText(text);
        notify('Đã sao chép phần này.');
      } catch { window.prompt('Sao chép bản đơn giản:', text); }
    };
  }
  draw();
}

export async function transcript(ctx, params, header) {
  const { main, store, signal } = ctx;
  const id = params.get('id'), record = id && store.get(`transcript:${id}`);
  const source = record?.source ?? ctx.daily.find(d => d.id === params.get('daily'))?.id;
  const back = source ? `?daily=${source}` : '';
  main.innerHTML = `${header}<div class="study-grid transcript">
    <div class="stack" data-study="english">
      <div class="heading"><a class="text-link" href="#english/listening${back}">${icon('arrow-left')}Luyện nghe</a>
        ${record ? `<a class="secondary small" href="${route}">${icon('plus')}Bài mới</a>` : ''}
      </div>
      <details class="panel block lesson-input" ${record ? '' : 'open'}>
        <summary>Hội thoại gốc <small id="lesson-count"></small></summary>
        <p>Dán lời thoại tiếng Anh từ <b>Full Audio &amp; Plain Transcript</b> hoặc phụ đề. Study Hub chia câu, gợi ý ngắt nhịp và tra cụm từ trong kho đã học.</p>
        <textarea id="lesson-input" rows="7" lang="en" aria-label="Lời thoại tiếng Anh" spellcheck="false"
          placeholder="Bum: Can we play one more game?&#10;Leo: Sure, but I need to charge my controller."></textarea>
        <div class="actions"><button class="text-link" id="lesson-sample">Dùng ví dụ</button>
          <button class="text-link" id="input-save" disabled>${icon('bookmark')}Lưu cụm đã chọn</button>
          <button class="text-link" id="lesson-clear">Xóa nội dung</button></div>
        <button class="primary" id="lesson-run">${icon('sparkles')}Phân tích transcript</button>
      </details>
      <div id="lesson-results"></div>
      <button class="primary" id="phrase-save" hidden>${icon('bookmark')}Lưu cụm từ</button>
    </div>
    <aside class="stack">
      <section class="panel block"><h2>Lịch sử phân tích</h2>
        <input type="search" id="lesson-filter" aria-label="Tìm transcript" placeholder="Tìm theo lời thoại…">
        <div id="lesson-saved"></div>
      </section>
      <a class="secondary" href="#english/vocabulary?deck=transcript">${icon('wallet-cards')}Thẻ từ transcript</a>
    </aside>
  </div>`;
  const input = $('#lesson-input'), save = $('#input-save'), run = $('#lesson-run'), pick = $('#phrase-save');
  input.value = record?.text ?? '';
  let words = store.entries('word').map(r => r.value);
  function capture(phrase, match) {
    if (!phrase) return;
    const lookup = w => fold(w.term) === fold(phrase.term);
    const existing = store.entries('word').find(r => lookup(r.value));
    const seed = match ?? words.find(lookup) ?? glossary.find(lookup);
    const origin = record && record.text === input.value ? `tr-${id}` : 'transcript';
    const word = { ...phrase, pos: seed?.pos, meaningVi: seed?.meaningVi ?? '', ipa: seed?.ipa ?? '',
      plain: seed?.plain ?? '', pattern: seed?.pattern ?? '' };
    if (seed?.wordFamily) word.wordFamily = seed.wordFamily;
    if (existing) {
      saveWord(store, wordOrigin(ctx, existing.key.split(':')[1]), { pos: seed?.pos, ...existing.value },
        { key: existing.key, example: phrase.example });
    } else saveWord(store, wordOrigin(ctx, origin), word);
  }
  function update() {
    const text = input.value.trim(), tooLong = text.length > 8000;
    const count = text.match(/\S+/g)?.length ?? 0;
    $('#lesson-count').textContent = tooLong ? 'Tối đa 8.000 ký tự' : count ? `${count} từ · ${transcriptParts(text).length} phần` : '';
    run.disabled = !text || tooLong;
    $('#lesson-sample').disabled = !!text;
    $('#lesson-clear').disabled = !input.value;
    save.disabled = true;
  }
  input.oninput = update;
  $('#lesson-sample').onclick = () => { input.value = sample; update(); input.focus(); };
  $('#lesson-clear').onclick = () => { input.value = ''; update(); input.focus(); };
  run.onclick = () => openTranscript(ctx, input.value, source);
  const selected = () => selectedPhrase(input.value, input.selectionStart, input.selectionEnd);
  input.onselect = input.onselectionchange = () => { save.disabled = !selected(); };
  save.onmousedown = pick.onmousedown = e => e.preventDefault();
  save.onclick = () => capture(selected());
  let picked;
  document.addEventListener('selectionchange', () => {
    if ($('#modal').open) return;
    const selection = getSelection();
    const line = selection.anchorNode?.parentElement?.closest('[data-line]');
    pick.hidden = true;
    if (!line || selection.isCollapsed || !line.contains(selection.focusNode)) return;
    const range = selection.getRangeAt(0).cloneRange();
    range.setStart(line, 0);
    const end = range.toString().length;
    picked = selectedPhrase(line.textContent, end - selection.toString().length, end);
    pick.hidden = !picked;
  }, { signal });
  pick.onclick = () => { pick.hidden = true; capture(picked); };
  update();
  const refreshHistory = historyList(ctx, id);
  const bank = await wordBank(signal);
  if (signal.aborted) return;
  words = [...bank.map(({ word, practice }) => ({ ...word, plain: practice?.plain, pattern: practice?.pattern })), ...words];
  if (record) {
    const parts = transcriptParts(record.text);
    if (parts.length) renderAnalysis(ctx, record, id, parts, words, capture, refreshHistory);
    else $('.lesson-input').open = true;
  }
}
