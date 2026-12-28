import { $, all, esc, fold, icon, notify } from './common.js';
import { audioButton, saveWord, wordBank, wordInfo, wordOrigin } from './words.js';
import { glossary, selectedPhrase, transcriptParts, transcriptPartSentences } from './language.js';
import { selectionPopup } from './selection-popup.js';
import { cachedLesson } from './analysis-model.js';
import { transcriptAnalysis } from './transcript-analysis.js';
import { plainQuote } from './card-validation.js';
import { audioItems, audioPlayer, transcriptMeta, uploadAudio } from './audio-library.js';
import { transcriptLibrary, transcriptSteps } from './transcript-library.js';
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

function highlight({ original, hits }) {
  let text = '', cursor = 0;
  for (const { index, quote, number } of hits) {
    const word = hits.find(hit => hit.number === number)?.word;
    const label = word?.kind === 'vocab' ? word.level : word?.kind;
    text += `${esc(original.slice(cursor, index))}<button class="phrase term-${esc(label || 'vocab')}" data-term="${number}" title="${esc([word?.level, word?.meaningVi].filter(Boolean).join(' · '))}">${esc(quote)}</button>`;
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
        'Bản gốc đã được giữ nguyên. Bấm “Phân tích transcript” để tạo bản Plain English và từ vựng bằng Gemini.'}</p>
      <div class="transcript-compare">
        <section class="transcript-column original-column" aria-labelledby="original-heading"><h3 id="original-heading">Bản gốc</h3>
          ${lines.map(line => `<div class="lesson-line line-original" lang="en">${line.label ? `<b>${esc(line.label)}</b>` : ''}<span data-line>${highlight(line)}</span>${audioButton(line.original, 'Nghe câu')}</div>`).join('')}
          ${cached ? `<div class="column-vocabulary"><h4>Từ vựng & cách diễn đạt · ${glossary.length}</h4>
            <p class="fine-print">Bấm cụm tô màu để xem nghĩa. Nhãn CEFR là ước lượng theo ngữ cảnh.</p>
            ${glossary.map(({ quote, word: w, number, original }, i) => `<details class="lesson-term" data-entry="${number}">
              <summary><b lang="en">${esc(quote)}</b> · ${esc(w.meaningVi)}</summary>
              ${wordInfo(w)}
              ${w.plain ? `<p>Nói đơn giản: <b lang="en">${esc(w.plain)}</b></p>` : ''}
              <p lang="en">${esc(w.example || original)}${audioButton(w.example || original, 'Nghe ví dụ')}</p>
              <button class="secondary small" data-keep="${i}">${icon('bookmark')}Lưu vào kho thẻ</button>
            </details>`).join('') || '<p>Gemini không chọn cụm từ cho phần này. Bạn có thể bôi đen một cụm để lưu thẻ.</p>'}</div>` : ''}
        </section>
        <section class="transcript-column plain-column" aria-labelledby="plain-heading"><h3 id="plain-heading">Plain English · A2–B1</h3>
          ${cached ? `${lines.map(line => `<div class="lesson-line line-simple" lang="en">${line.label ? `<b>${esc(line.label)}</b>` : ''}<span data-line>${esc(line.simple)}</span>${audioButton(line.simple, 'Nghe bản đơn giản')}</div>`).join('')}
            <button class="text-link" id="copy-plain">${icon('files')}Sao chép bản đơn giản</button>
            ${glossary.length ? `<div class="column-vocabulary"><h4>Hiểu từ/cụm bằng tiếng Anh đơn giản</h4>
              <dl class="plain-word-list">${glossary.map(({ quote, word }) => `<div><dt lang="en">${esc(quote)}</dt><dd lang="en">${esc(word.plain)}</dd></div>`).join('')}</dl></div>` : ''}` :
            `<div class="plain-empty"><p>Chưa có bản viết lại từ Gemini cho phần này.</p>
              <p>Mục tiêu: dùng từ quen thuộc và câu ngắn A2–B1, giữ nguyên người nói, thông tin và điều kiện của bản gốc.</p>
              <button class="primary small" data-analyze-part ${!ctx.store.analysis?.eligible || !ctx.store.analysis.configured ? 'disabled' : ''}>${icon('sparkles')}Phân tích transcript</button>
              ${ctx.store.analysis?.configured ? '' : '<p>Gemini chưa cấu hình trên máy chủ. Không tự tạo bản viết lại.</p>'}</div>`}
        </section>
      </div>
      ${cached ? `<div class="line-tip"><strong>Câu hỏi từ Gemini</strong>
        <b lang="en">${esc(cached.lesson.question)}</b>${audioButton(cached.lesson.question, 'Nghe câu hỏi')}</div>
      <details class="shadowing"><summary>🧱 Chunked Transcript · Luyện nói theo cụm</summary>
        <p>Nghỉ nhẹ ở dấu /, sau đó nghe lại và nói theo.</p>
        ${lines.map(line => `<p lang="en">${esc(line.label)}<span data-line>${esc(line.chunked)}</span>${audioButton(line.original, 'Nghe lại câu')}</p>`).join('')}
      </details>` : ''}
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
    const analyze = $('[data-analyze-part]', root);
    if (analyze) { analyze.disabled = $('#transcript-gemini').disabled; analyze.onclick = () => $('#transcript-gemini').click(); }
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
  main.innerHTML = `${header}<div class="transcript-workspace transcript stack" data-study="english">
      <section class="panel block transcript-sticky-player" id="transcript-audio" hidden></section>
      <div class="heading transcript-desk-head"><div><a class="text-link" href="#english/listening${back}">${icon('arrow-left')}Luyện nghe</a>
        <p>Kho transcript & audio của bạn. Nghe ngay, mở phân tích hoặc luyện nói từ bài đã lưu.</p></div>
        <a class="primary small" id="lesson-new" href="${route}">${icon('plus')}Thêm bài mới</a></div>
      <section class="panel block transcript-library" aria-label="Kho Transcript và Audio">
        <div class="library-toolbar"><div class="library-tabs">
          <button class="secondary small" data-library-category="exam" aria-pressed="false">🎯 TOEIC / Bài học <span>0</span></button>
          <button class="secondary small" data-library-category="other" aria-pressed="false">🎙️ Nguồn khác <span>0</span></button>
          <button class="secondary small" data-library-category="" aria-pressed="true">Tất cả <span>0</span></button></div>
          <label class="field">Nhóm<select id="lesson-category-filter"><option value="">Tất cả</option><option value="exam">TOEIC / Bài học</option><option value="other">Nguồn khác</option></select></label>
          <input type="search" id="lesson-filter" aria-label="Tìm transcript" placeholder="Tìm tiêu đề, mã bài, lời thoại…">
          <select id="lesson-sort" aria-label="Sắp xếp transcript"><option value="newest">Mới cập nhật → Cũ hơn</option><option value="oldest">Cũ hơn → Mới cập nhật</option></select>
          <button class="secondary small" id="lesson-audio-only" aria-pressed="false">♫ Có audio</button></div>
        <div class="library-playlist-controls">
          <select id="lesson-playlist-mode" aria-label="Nguồn playlist"><option value="custom">Tự chọn nhiều audio</option><option value="review">Bài học cần nghe lại · tối đa 4</option></select>
          <button class="secondary small" id="lesson-playlist-select">Chọn audio đang lọc</button>
          <button class="secondary small" id="lesson-playlist-clear">Bỏ chọn</button>
          <button class="primary small" id="lesson-playlist-start">${icon('play')}Phát nối tiếp</button></div>
        <p id="lesson-playlist-info" class="fine-print" role="status"></p>
        <div id="lesson-saved"></div>
      </section>
      <section class="panel block transcript-composer" id="lesson-composer">
        <div class="heading"><h2>${record ? '✍️ Hội thoại gốc · Chỉnh sửa bài' : '✍️ Thêm / Phân tích bài'}</h2>
          <button class="text-link" id="lesson-composer-close" aria-controls="lesson-composer-body" aria-expanded="${!record}">${record ? 'Mở chỉnh sửa' : 'Thu gọn'}</button></div>
        <div id="lesson-composer-body"${record ? ' hidden' : ''}>
        <div id="transcript-settings">
          <label class="field">Tiêu đề<input id="transcript-title" maxlength="160" placeholder="Ví dụ: Short Talk 64 · City Council"></label>
          <label class="field">Nhóm<select id="transcript-category"><option value="exam">TOEIC / Bài học</option><option value="other">Nguồn khác · YouTube / Podcast</option></select></label>
          <label class="field">Mã bài (tùy chọn)<input id="transcript-code" maxlength="60" placeholder="Short Talk 64, Story 1…"></label>
        </div>
      <section class="lesson-input">
        <h2>Hội thoại gốc <small id="lesson-count"></small></h2>
        <p>Dán lời thoại tiếng Anh, chọn model rồi bấm <b>Phân tích transcript</b>. Gemini giải thích câu, gợi ý ngắt nhịp và từ vựng. Mỗi phần tối đa ${transcriptPartSentences} câu hoặc 3.000 ký tự.</p>
        <textarea id="lesson-input" rows="7" lang="en" aria-label="Lời thoại tiếng Anh" spellcheck="false"
          placeholder="Alex: Can we play one more game?&#10;Leo: Sure, but I need to charge my controller."></textarea>
        <div class="actions"><button class="text-link" id="lesson-sample">Dùng ví dụ</button>
          <button class="text-link" id="input-save" disabled>${icon('bookmark')}Lưu cụm đã chọn</button>
          <button class="text-link" id="lesson-clear">Xóa nội dung</button></div>
        <div class="transcript-attachments">
          <label class="field">Audio đã lưu<select id="transcript-attachment"><option value="">Không có audio</option></select></label>
          <label class="field">Đính kèm MP3 / audio · tối đa 15 MB, giữ 90 ngày<input type="file" id="transcript-upload" accept="audio/mpeg,audio/mp4,audio/wav,audio/webm,audio/ogg,audio/x-m4a"></label>
          <button class="secondary small" id="transcript-upload-save" disabled>Lưu và gắn audio</button>
          <p id="transcript-audio-status" role="status"></p>
          <a class="text-link" href="#english/audio">Mở kho audio riêng</a>
        </div>
      </section>
      </div>
        <div class="gemini-tools">
          ${geminiModelSelect(store, 'transcript-model')}
          <button class="primary" id="transcript-gemini" type="button" disabled>${icon('sparkles')}Phân tích transcript</button>
          <p id="transcript-gemini-status" role="status">${!store.analysis?.eligible ? 'Đăng nhập để dùng Gemini.' :
            !store.analysis.configured ? 'Gemini chưa cấu hình trên máy chủ. Lời thoại và kết quả Gemini đã lưu vẫn đọc được.' :
              'Bấm Phân tích để gửi văn bản sang Gemini; có thể tính phí API. Lời thoại được lưu tự động trước khi phân tích.'}</p>
        </div>
      </section>
      <div id="transcript-analysis-job" aria-live="polite"></div>
      <div id="lesson-results"></div>
      <button class="primary" id="phrase-save" type="button" aria-haspopup="dialog" aria-controls="modal" hidden>${icon('bookmark')}Lưu từ/cụm từ</button>
      ${record ? `<details class="panel block" id="transcript-retell" open><summary>🎬 Kể lại câu chuyện · 3–4 câu (Storytelling)</summary>
        <p>Ai / Ở đâu → Vấn đề / Nhu cầu → Cách xử lý → Cảm nhận của bạn. Dùng câu ngắn và chi tiết thật trong bài.</p>
        <div class="story-scenes"><span>1. Who & Where</span><span>2. Problem</span><span>3. Next step</span><span>4. My take</span></div>
        <textarea id="retell-draft" aria-label="Nháp kể lại" maxlength="3000" lang="en"></textarea>
        ${recordingControls()}<button class="text-link" id="retell-pron">Đưa bài nói sang luyện phát âm</button></details>` : ''}
      ${record ? '<section class="panel block"><h2>Tự đánh dấu buổi học</h2><div id="transcript-checks"></div></section>' : ''}
      <a class="secondary" href="#english/vocabulary?deck=transcript">${icon('wallet-cards')}Thẻ từ transcript</a>
  </div>`;
  if ($('#transcript-model')) bindGeminiModel(store, $('#transcript-model'));
  const input = $('#lesson-input'), save = $('#input-save'), run = $('#transcript-gemini'), pick = $('#phrase-save');
  input.value = record?.text ?? '';
  const title = $('#transcript-title'), category = $('#transcript-category'), code = $('#transcript-code');
  const attachment = $('#transcript-attachment'), fileInput = $('#transcript-upload'), uploadButton = $('#transcript-upload-save');
  const meta = () => transcriptMeta(store, id);
  title.value = record ? meta().title : ''; category.value = record ? meta().category : 'exam'; code.value = record ? meta().lesson : '';
  let audios = [], pendingFile = null, pendingAudioId = null, uploadedId = null, uploading = false, library;
  const formMeta = () => ({ title: title.value.trim(),
    category: category.value, lesson: code.value.trim(), audio: uploadedId || attachment.value });
  function saveMeta(change) {
    if (record) store.set(`transcript-meta:${id}`, { ...meta(), ...change });
  }
  function blind(hidden) {
    for (const root of [$('#lesson-results'), $('#lesson-composer'), $('#transcript-retell'), $('.lesson-input')]) {
      if (root) root.hidden = hidden;
    }
  }
  function play(entries, continuous, autoplay = true) {
    if (!entries.length) return notify('Chưa có audio phát được trong lựa chọn này. Hãy gắn audio vào bài trước.');
    blind(false);
    const root = $('#transcript-audio'); root.hidden = false;
    audioPlayer(ctx, root, entries.map(item => ({ ...item.audio, title: item.title, transcriptId: item.id })),
      { continuous, autoplay, onBlind: blind, onTrack: item => library?.playing(item.transcriptId) });
  }
  function mountAttached() {
    blind(false);
    const audio = audios.find(audio => audio.id === attachment.value);
    if (audio) play([{ id, title: title.value || audio.title, audio }], false, false);
    else {
      const root = $('#transcript-audio');
      audioPlayer(ctx, root, []); root.replaceChildren(); root.hidden = true;
    }
  }
  fileInput.onchange = () => {
    pendingFile = fileInput.files[0] ?? null; uploadedId = null;
    pendingAudioId = pendingFile ? crypto.randomUUID() : null;
    if (pendingFile && (!pendingFile.size || pendingFile.size > 15 * 1024 * 1024)) {
      $('#transcript-audio-status').textContent = 'Chọn audio lớn hơn 0 và tối đa 15 MB.';
      pendingFile = null; fileInput.value = '';
    } else $('#transcript-audio-status').textContent = pendingFile ? `${pendingFile.name} · Chưa tải lên. Audio không gửi sang Gemini.` : '';
    update();
  };
  async function uploadPending() {
    if (!pendingFile) return;
    uploading = true; update();
    try {
      uploadedId = await uploadAudio(pendingFile, title.value || pendingFile.name, signal, pendingAudioId);
      pendingFile = null; fileInput.value = '';
      audios = await audioItems(signal);
      attachment.innerHTML = '<option value="">Không có audio</option>' + audios.map(a => `<option value="${a.id}">${esc(a.title)}</option>`).join('');
      attachment.value = uploadedId;
      $('#transcript-audio-status').textContent = 'Đã lưu audio trong kho riêng · tự hết hạn sau 90 ngày.';
    } finally { uploading = false; if (!signal.aborted) update(); }
  }
  uploadButton.onclick = async () => {
    if (!record || !pendingFile || uploading || !confirm('Lưu tệp audio đã chọn trong kho riêng và gắn vào transcript này? Tối đa 15 MB, giữ 90 ngày; không gửi audio sang Gemini.')) return;
    try {
      await uploadPending(); if (signal.aborted) return;
      saveMeta({ audio: uploadedId }); mountAttached(); library.render();
    } catch (error) { if (!signal.aborted) $('#transcript-audio-status').textContent = error.message; }
  };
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
    const text = input.value.trim(), tooLong = text.length > 8000, busy = !!historyTools?.busy() || uploading;
    const count = text.match(/\S+/g)?.length ?? 0;
    $('#lesson-count').textContent = tooLong ? 'Tối đa 8.000 ký tự' : count ? `${count} từ · ${transcriptParts(text).length} phần` : '';
    run.disabled = !store.analysis?.eligible || !store.analysis.configured || !text || tooLong || busy ||
      /^https?:\/\/\S+$/i.test(text) || !/[a-z]/i.test(text) || !transcriptParts(text).length;
    run.textContent = busy ? 'Gemini đang phân tích…' : 'Phân tích transcript';
    for (const button of all('[data-analyze-part]')) button.disabled = run.disabled;
    input.disabled = busy;
    $('#transcript-model').disabled = busy;
    $('#lesson-sample').disabled = !!text || busy;
    $('#lesson-clear').disabled = !input.value || busy;
    for (const control of [title, category, code, attachment, fileInput]) control.disabled = busy;
    uploadButton.disabled = !record || !pendingFile || busy;
    for (const control of all('[data-transcript-step]')) control.checked = !!meta().steps[control.dataset.transcriptStep];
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
    const started = await historyTools.run(target, {
      prepare: async () => {
      if (!existing) store.set(key, { text, source: origin, part: 0 });
      await uploadPending();
      if (!existing || target !== id || uploadedId) {
        store.set(`transcript-meta:${target}`, { ...transcriptMeta(store, target), ...formMeta() });
      }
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
  const tools = store.analysis?.eligible ? transcriptAnalysis(ctx, () => library?.render(), savedId => { if (savedId === id) redraw?.(); }) : null;
  historyTools = { run: (...args) => tools?.run(...args), restore: item => tools?.restore(item), busy: () => tools?.busy() ?? false };
  library = transcriptLibrary(ctx, { id, tools, audios: () => audios, play, changed: update });
  if (id) historyTools.restore(id);
  update();
  const refreshHistory = library.render;
  function expandComposer(expanded) {
    $('#lesson-composer-body').hidden = !expanded;
    $('#lesson-composer-close').textContent = expanded ? 'Thu gọn' : 'Mở chỉnh sửa';
    $('#lesson-composer-close').setAttribute('aria-expanded', String(expanded));
  }
  $('#lesson-composer-close').onclick = () => expandComposer($('#lesson-composer-body').hidden);
  $('#lesson-new').onclick = e => {
    if (!id) { e.preventDefault(); expandComposer(true); input.focus(); }
  };
  const bank = await wordBank(signal);
  if (signal.aborted) return;
  words = [...bank.map(({ word, practice }) => ({ ...word, plain: practice?.plain, pattern: practice?.pattern })), ...words];
  if (record) {
    const parts = transcriptParts(record.text);
    if (parts.length) redraw = renderAnalysis(ctx, record, id, parts, capture, refreshHistory);
    const retell = $('#retell-draft');
    retell.value = meta().retell;
    title.oninput = () => saveMeta({ title: title.value });
    category.onchange = () => saveMeta({ category: category.value });
    code.oninput = () => saveMeta({ lesson: code.value });
    retell.oninput = () => saveMeta({ retell: retell.value });
    $('#transcript-checks').innerHTML = transcriptSteps.map((label, i) =>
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
  }
  try {
    audios = await audioItems(signal);
    if (signal.aborted) return;
    attachment.innerHTML = '<option value="">Không có audio</option>' + audios.map(a => `<option value="${a.id}">${esc(a.title)}</option>`).join('');
    attachment.value = record ? meta().audio : '';
    if (record && meta().audio && !audios.some(a => a.id === meta().audio)) $('#transcript-audio-status').textContent = 'Audio đính kèm đã hết hạn hoặc bị xóa.';
    attachment.onchange = () => {
      saveMeta({ audio: attachment.value });
      uploadedId = null; mountAttached();
    };
    if (record) mountAttached();
    library.render();
  } catch (e) { if (!signal.aborted) $('#transcript-audio-status').textContent = e.message; }
}
