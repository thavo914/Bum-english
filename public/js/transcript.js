import { $, all, esc, fold, icon, notify } from './common.js';
import { audioButton, saveWord, wordBank, wordInfo, wordOrigin } from './words.js';
import { glossary, selectedPhrase, transcriptParts, transcriptPartSentences } from './language.js';
import { selectionPopup } from './selection-popup.js';
import { cachedLesson } from './analysis-model.js';
import { transcriptAnalysis } from './transcript-analysis.js';
import { plainQuote } from './card-validation.js';
import { audioItems, audioPlayer, transcriptMeta } from './audio-library.js';
import { recorder, recordingControls } from './recording.js';
import { bindGeminiModel, geminiModelSelect } from './gemini-controls.js';

const route = '#english/transcript';
const sample = `Alex: My controller is running out of power, so I can't finish the match.
Leo: If you charge it now, we'll have time for one more game.
Alex: Great! I'll turn off the screen to save energy.`;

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

function historyList(ctx, id, onSaved, onChange) {
  const filter = $('#lesson-filter'), list = $('#lesson-saved');
  const tools = ctx.store.analysis?.eligible ? transcriptAnalysis(ctx, () => render(), onSaved) : null;
  function render() {
    const category = $('#lesson-category-filter')?.value;
    const items = ctx.store.entries('transcript').filter(r => {
      const meta = transcriptMeta(ctx.store, r.key.split(':')[1]);
      return fold([r.value.text, meta.title, meta.lesson].join(' ')).includes(fold(filter.value.trim())) &&
        (!category || meta.category === category);
    })
      .sort((a,b) => b.updated - a.updated);
    list.innerHTML = items.map(({ key, value, updated }, i) => {
      const item = key.split(':')[1];
      // A saved cursor can exceed the new part count after increasing limits.
      // Match the displayed part without rewriting the original saved record.
      const part = Math.min(value.part, Math.max(0, transcriptParts(value.text).length - 1));
      return `<div class="history-row"><a href="${route}?id=${item}"${item === id ? ' aria-current="page"' : ''}>
        <strong>${esc(transcriptMeta(ctx.store, item).title || value.text.slice(0, 85))}${!transcriptMeta(ctx.store, item).title && value.text.length > 85 ? '…' : ''}</strong>
          <small>${new Date(updated).toLocaleDateString('vi-VN')} · Phần ${part + 1}</small></a>
          ${tools ? `<button class="secondary small" data-reanalyze="${i}"${tools.busy() || !ctx.store.analysis.configured ? ' disabled' : ''}>${tools.label(item)}</button>` : ''}
          <button class="round" data-delete="${i}" aria-label="Xóa bản phân tích">${icon('trash-2')}</button></div>`;
    }).join('') || `<p>${filter.value ? 'Không tìm thấy lời thoại.' : 'Bài đã phân tích sẽ hiện ở đây.'}</p>`;
    all('[data-delete]', list).forEach(b => b.onclick = () => {
      if (!confirm('Xóa bản phân tích này? Các thẻ đã lưu vẫn có trong kho từ vựng.')) return;
      const { key } = items[b.dataset.delete];
      ctx.store.set(key, null);
      if (key === `transcript:${id}`) location.hash = route;
      else render();
    });
    all('[data-reanalyze]', list).forEach(b => b.onclick = () => tools.run(items[b.dataset.reanalyze].key.split(':')[1]));
    onChange();
  }
  filter.oninput = render;
  if ($('#lesson-category-filter')) $('#lesson-category-filter').onchange = render;
  render();
  return { render, run: (...args) => tools?.run(...args), restore: item => tools?.restore(item), busy: () => tools?.busy() ?? false };
}

function highlight({ original, hits }) {
  let text = '', cursor = 0;
  for (const { index, quote, number } of hits) {
    text += `${esc(original.slice(cursor, index))}<button class="phrase" data-term="${number}">${esc(quote)}</button>`;
    cursor = index + quote.length;
  }
  return text + esc(original.slice(cursor));
}

function renderAnalysis(ctx, record, id, parts, capture, refreshHistory) {
  const root = $('#lesson-results');
  let current = Math.min(record.part, parts.length - 1);
  function draw() {
    const cached = cachedLesson(ctx.store, id, current, record, parts[current]);
    let lines = parts[current].map(line => ({ ...line, hits: [] })), glossary = [];
    if (cached) {
      glossary = cached.lesson.terms.map((term, number) => ({
        ...term, number, original: parts[current][term.line].original,
        index: parts[current][term.line].original.indexOf(term.quote)
      }));
      lines = lines.map((line, i) => ({ ...line, simple: cached.lesson.lines[i].simple, chunked: cached.lesson.lines[i].chunked,
        hits: glossary.filter(term => term.line === i).sort((a, b) => a.index - b.index) }));
    }
    root.innerHTML = `<section class="panel block lesson-part">
      <div class="heading"><h2>Phần ${current+1}/${parts.length}</h2>
        <div class="tools"><button class="round" id="part-back" aria-label="Phần trước" ${current ? '' : 'disabled'}>${icon('chevron-left')}</button>
        <button class="round" id="part-next" aria-label="Phần tiếp" ${current + 1 < parts.length ? '' : 'disabled'}>${icon('chevron-right')}</button></div>
      </div>
      <small>${cached ? `Gemini · bản ${cached.version} · đã lưu · ${esc(cached.model)}` : 'Lời thoại gốc · chưa có phân tích Gemini cho phần này'}</small>
      <p>${cached ? 'Chọn cụm tô màu để xem nghĩa, hoặc bôi đen cụm khác để lưu thành thẻ.' :
        'Bấm “Phân tích transcript” để dùng Gemini. Phần này chỉ hiển thị lời thoại đã lưu, không tự tạo giải thích hoặc đáp án.'}</p>
      ${lines.map(line => `<div class="lesson-line">
        <div class="line-original" lang="en">${line.label ? `<b>${esc(line.label)}</b>` : ''}<span data-line>${highlight(line)}</span>${audioButton(line.original, 'Nghe câu')}</div>
        ${cached && line.simple !== line.original ? `<div class="line-simple"><small>Plain English</small><span lang="en" data-line>${esc(line.simple)}</span></div>` : ''}
      </div>`).join('')}
      ${cached ? `<button class="text-link" id="copy-plain">${icon('files')}Sao chép bản đơn giản</button>
      <div class="line-tip"><strong>Câu hỏi từ Gemini</strong>
        <b lang="en">${esc(cached.lesson.question)}</b>${audioButton(cached.lesson.question, 'Nghe câu hỏi')}</div>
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
      </details>`).join('') || '<p>Gemini không chọn cụm từ cho phần này. Bạn có thể bôi đen một cụm để lưu thẻ.</p>'}` : ''}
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
    if ($('#copy-plain')) $('#copy-plain').onclick = async () => {
      const text = lines.map(l => l.label + l.simple).join('\n');
      try {
        await navigator.clipboard.writeText(text);
        notify('Đã sao chép phần này.');
      } catch { window.prompt('Sao chép bản đơn giản:', text); }
    };
  }
  draw();
  return draw;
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
      ${record ? '<section class="panel block" id="transcript-audio"></section>' : ''}
      <section class="panel block lesson-input">
        <h2>Hội thoại gốc <small id="lesson-count"></small></h2>
        <p>Dán lời thoại tiếng Anh, chọn model rồi bấm <b>Phân tích transcript</b>. Gemini giải thích câu, gợi ý ngắt nhịp và từ vựng. Mỗi phần tối đa ${transcriptPartSentences} câu hoặc 3.000 ký tự.</p>
        <textarea id="lesson-input" rows="7" lang="en" aria-label="Lời thoại tiếng Anh" spellcheck="false"
          placeholder="Alex: Can we play one more game?&#10;Leo: Sure, but I need to charge my controller."></textarea>
        <div class="actions"><button class="text-link" id="lesson-sample">Dùng ví dụ</button>
          <button class="text-link" id="input-save" disabled>${icon('bookmark')}Lưu cụm đã chọn</button>
          <button class="text-link" id="lesson-clear">Xóa nội dung</button></div>
        <div class="gemini-tools">
          ${geminiModelSelect(store, 'transcript-model')}
          <button class="primary" id="transcript-gemini" type="button" disabled>${icon('sparkles')}Phân tích transcript</button>
          <p id="transcript-gemini-status" role="status">${!store.analysis?.eligible ? 'Đăng nhập để dùng Gemini.' :
            !store.analysis.configured ? 'Gemini chưa cấu hình trên máy chủ. Lời thoại và kết quả Gemini đã lưu vẫn đọc được.' :
              'Dùng Gemini · Chỉ gửi sau khi bạn xác nhận; có thể tính phí API. Lời thoại được lưu tự động trước khi phân tích.'}</p>
        </div>
      </section>
      <div id="lesson-results"></div>
      <button class="primary" id="phrase-save" type="button" aria-haspopup="dialog" aria-controls="modal" hidden>${icon('bookmark')}Lưu từ/cụm từ</button>
      ${record ? `<section class="panel block" id="transcript-retell"><h2>Kể lại bằng lời của mình</h2>
        <p>Nêu ý chính, một chi tiết và kết quả. Có thể nói trực tiếp hoặc tự gõ, không gọi dịch vụ AI.</p>
        <textarea id="retell-draft" aria-label="Nháp kể lại" maxlength="3000" lang="en"></textarea>
        ${recordingControls()}<button class="text-link" id="retell-pron">Đưa bài nói sang luyện phát âm</button></section>` : ''}
    </div>
    <aside class="stack">
      ${record ? `<section class="panel block" id="transcript-settings"><h2>Bài của mình</h2>
        <label class="field">Tiêu đề<input id="transcript-title" maxlength="160"></label>
        <label class="field">Nhóm<select id="transcript-category"><option value="exam">Bài học / Luyện đề</option><option value="other">Nguồn khác</option></select></label>
        <label class="field">Mã bài (tùy chọn)<input id="transcript-code" maxlength="60"></label>
        <div id="transcript-checks"></div>
        <label class="field">Audio đính kèm<select id="transcript-attachment"><option value="">Không có audio</option></select></label>
        <p id="transcript-audio-status"></p><a class="text-link" href="#english/audio">Tải audio vào kho riêng</a>
      </section>` : ''}
      <section class="panel block"><h2>Lịch sử phân tích</h2>
        ${store.analysis?.eligible ? `<p>Gemini chỉ gọi khi bạn bấm Phân tích lại và xác nhận gửi nội dung; có thể tính phí API.</p>
          ${store.analysis.configured ? '' : '<p>Gemini chưa cấu hình. Lời thoại và kết quả Gemini đã lưu vẫn đọc được.</p>'}
          <div id="transcript-analysis-job" aria-live="polite"></div>` : ''}
        <label class="field">Nhóm<select id="lesson-category-filter"><option value="">Tất cả</option><option value="exam">Bài học / Luyện đề</option><option value="other">Nguồn khác</option></select></label>
        <input type="search" id="lesson-filter" aria-label="Tìm transcript" placeholder="Tìm theo lời thoại…">
        <div id="lesson-saved"></div>
      </section>
      <a class="secondary" href="#english/vocabulary?deck=transcript">${icon('wallet-cards')}Thẻ từ transcript</a>
    </aside>
  </div>`;
  if ($('#transcript-model')) bindGeminiModel(store, $('#transcript-model'));
  const input = $('#lesson-input'), save = $('#input-save'), run = $('#transcript-gemini'), pick = $('#phrase-save');
  input.value = record?.text ?? '';
  let words = store.entries('word').filter(r => !store.get(`archive:${r.value.cardId || r.key.split(':')[2]}`)).map(r => r.value);
  function capture(phrase, match) {
    if (!phrase) return;
    const lookup = w => fold(w.term) === fold(phrase.term);
    if (!match && record && store.analysis?.eligible) {
      const matches = transcriptParts(record.text).flatMap((part, index) =>
        cachedLesson(store, id, index, record, part)?.lesson.terms.map(term => {
          const line = part[term.line].original, start = line.indexOf(term.quote);
          return { word: term.word, phrase: selectedPhrase(line, start, start + term.quote.length) };
        }) ?? []).filter(item => lookup(item.word) && plainQuote(item.phrase?.example) === plainQuote(phrase.example));
      if (matches.length === 1) match = matches[0].word;
    }
    const seed = match ?? words.find(lookup) ?? glossary.find(lookup);
    const existing = store.entries('word').find(r => !store.get(`archive:${r.value.cardId || r.key.split(':')[2]}`) && lookup(r.value) &&
      plainQuote(r.value.example) === plainQuote(phrase.example) && (!match?.meaningVi || r.value.meaningVi === match.meaningVi));
    const origin = record && record.text === input.value ? `tr-${id}` : 'transcript';
    const word = { ...phrase, ...(store.analysis?.eligible && match?.example && { example: match.example }),
      ...(seed?.kind && { kind: seed.kind }), pos: seed?.pos, meaningVi: seed?.meaningVi ?? '', ipa: seed?.ipa ?? '',
      plain: seed?.plain ?? '', pattern: seed?.pattern ?? '', ...(seed?.level && { level: seed.level }) };
    if (seed?.wordFamily) word.wordFamily = seed.wordFamily;
    if (existing) {
      saveWord(store, wordOrigin(ctx, existing.key.split(':')[1]), { pos: seed?.pos, ...existing.value },
        { key: existing.key, example: phrase.example });
    } else saveWord(store, wordOrigin(ctx, origin), word, { context: phrase.example });
  }
  let historyTools;
  function update() {
    const text = input.value.trim(), tooLong = text.length > 8000, busy = !!historyTools?.busy();
    const count = text.match(/\S+/g)?.length ?? 0;
    $('#lesson-count').textContent = tooLong ? 'Tối đa 8.000 ký tự' : count ? `${count} từ · ${transcriptParts(text).length} phần` : '';
    run.disabled = !store.analysis?.eligible || !store.analysis.configured || !text || tooLong || busy ||
      /^https?:\/\/\S+$/i.test(text) || !/[a-z]/i.test(text) || !transcriptParts(text).length;
    run.textContent = busy ? 'Gemini đang phân tích…' : 'Phân tích transcript';
    input.disabled = busy;
    $('#transcript-model').disabled = busy;
    $('#lesson-sample').disabled = !!text || busy;
    $('#lesson-clear').disabled = !input.value || busy;
    save.disabled = true;
  }
  input.oninput = update;
  $('#lesson-sample').onclick = () => { input.value = sample; update(); input.focus(); };
  $('#lesson-clear').onclick = () => { input.value = ''; update(); input.focus(); };
  run.onclick = async () => {
    if (run.disabled) return;
    const text = input.value.trim().replace(/\r\n?/g, '\n');
    const origin = source ?? '';
    const existing = store.entries('transcript').find(row => row.value.text === text && (!origin || row.value.source === origin));
    const target = existing?.key.split(':')[1] ?? crypto.randomUUID(), key = `transcript:${target}`;
    const started = await historyTools.run(target, { prepare: () => {
      if (!existing) store.set(key, { text, source: origin, part: 0 });
    } });
    if (started && !signal.aborted && target !== id && store.get(key) && store.isSaved(key)) location.hash = `${route}?id=${target}`;
  };
  const selected = () => selectedPhrase(input.value, input.selectionStart, input.selectionEnd);
  input.onselect = input.onselectionchange = () => { save.disabled = !selected(); };
  save.onmousedown = e => e.preventDefault();
  save.onclick = () => capture(selected());
  selectionPopup(main, pick, { signal, onPick: capture });
  update();
  let redraw;
  historyTools = historyList(ctx, id, savedId => { if (savedId === id) redraw?.(); }, update);
  if (id) historyTools.restore(id);
  update();
  const refreshHistory = historyTools.render;
  const bank = await wordBank(signal);
  if (signal.aborted) return;
  words = [...bank.map(({ word, practice }) => ({ ...word, plain: practice?.plain, pattern: practice?.pattern })), ...words];
  if (record) {
    const parts = transcriptParts(record.text);
    if (parts.length) redraw = renderAnalysis(ctx, record, id, parts, capture, refreshHistory);
    const meta = () => transcriptMeta(store, id);
    const saveMeta = change => { store.set(`transcript-meta:${id}`, { ...meta(), ...change }); refreshHistory(); };
    const title = $('#transcript-title'), category = $('#transcript-category'), code = $('#transcript-code'), retell = $('#retell-draft');
    title.value = meta().title; category.value = meta().category; code.value = meta().lesson; retell.value = meta().retell;
    title.oninput = () => saveMeta({ title: title.value });
    category.onchange = () => saveMeta({ category: category.value });
    code.oninput = () => saveMeta({ lesson: code.value });
    retell.oninput = () => saveMeta({ retell: retell.value });
    $('#transcript-checks').innerHTML = ['Chép lần 1', 'Chép lần 2', 'Nghe lại lần 1', 'Nghe lại lần 2'].map((label, i) =>
      `<label><input type="checkbox" data-transcript-step="${i}"${meta().steps[i] ? ' checked' : ''}>${label}</label>`).join('');
    all('[data-transcript-step]').forEach(box => box.onchange = () => {
      const steps = [...meta().steps]; steps[box.dataset.transcriptStep] = box.checked; saveMeta({ steps });
    });
    recorder($('#transcript-retell .local-recording'), signal, { seconds: 75 });
    $('#retell-pron').onclick = () => {
      const text = retell.value.trim();
      if (!text) return notify('Gõ bài nói trước khi chuyển sang luyện phát âm nhé.');
      store.set('speech:reference', text.slice(0, 1500)); location.hash = '#english/pronunciation';
    };
    try {
      const audios = await audioItems(signal);
      if (signal.aborted) return;
      const attachment = $('#transcript-attachment');
      attachment.innerHTML = '<option value="">Không có audio</option>' + audios.map(a => `<option value="${a.id}">${esc(a.title)}</option>`).join('');
      attachment.value = meta().audio;
      if (meta().audio && !audios.some(a => a.id === meta().audio)) $('#transcript-audio-status').textContent = 'Audio đính kèm đã hết hạn hoặc bị xóa.';
      const mount = () => audioPlayer(ctx, $('#transcript-audio'), audios.filter(a => a.id === meta().audio), { onBlind: hidden => {
        $('#lesson-results').hidden = hidden; $('.lesson-input').hidden = hidden; $('#transcript-retell').hidden = hidden;
      } });
      attachment.onchange = () => {
        saveMeta({ audio: attachment.value });
        $('#lesson-results').hidden = $('.lesson-input').hidden = $('#transcript-retell').hidden = false;
        mount();
      };
      mount();
    } catch (e) { if (!signal.aborted) $('#transcript-audio-status').textContent = e.message; }
  }
}
