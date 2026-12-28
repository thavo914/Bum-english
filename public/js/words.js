import { $, docLink, esc, fold, icon, modal, notify, weekLabel } from './common.js';
import { isWordType, wordTypes } from './word-types.js';
import { archivedCard, archiveStudyCard, cardKind, cardKinds, cefrLevels } from './card-model.js';
import { cardErrors, cardFieldLabels } from './card-validation.js';
import { bindGeminiModel, geminiModelSelect } from './gemini-controls.js';
import { selectedGeminiModel } from './gemini-models.js';

export async function wordBank(signal) {
  const response = await fetch('/api/vocabulary', { signal });
  if (!response.ok) throw Error('Không tải được kho từ vựng.');
  return response.json();
}

export function originLink({ href, title }) {
  return href ? `<a class="text-link" href="${esc(href)}">${icon('arrow-left')}${esc(title)}</a>` : `<small>${esc(title)}</small>`;
}

export function wordInfo(word) {
  const { pos, ipa, level } = word;
  const tag = isWordType(pos) ? `<span class="word-type"><b lang="en">${esc(pos)}</b> · ${wordTypes[pos]}</span>` : '';
  return `<small class="word-info"><span class="card-kind">${cardKinds[cardKind(word)]}</span>${tag}
    <span class="word-level">${level ? `${esc(level)} · CEFR ước lượng` : 'Level chưa đánh giá'}</span>
    ${ipa ? `<span>${esc(ipa)}</span>` : ''}</small>`;
}

export function typeOptions(selected, include = () => true) {
  return Object.entries(wordTypes).filter(([pos]) => include(pos)).map(([pos, label]) =>
    `<option value="${pos}"${selected === pos ? ' selected' : ''}>${pos} · ${label}</option>`).join('');
}

export function wordOrigin({ docs, daily, store }, id) {
  if (id === 'retired') return { id, title: 'Thẻ đã học · giáo trình cũ (giữ nguyên lịch FSRS)' };
  const doc = docs.find(d => d.id === id);
  if (doc) return { id, title: [weekLabel(doc), doc.title].filter(Boolean).join(' · '), href: docLink(doc), week: doc.week };
  if (id.startsWith('english-')) return { id, title: 'Thẻ đã học · giáo trình cũ (giữ nguyên lịch FSRS)' };
  const lesson = daily.find(d => d.id === id);
  if (lesson) return { id, title: `DailyDictation · ${lesson.title}`, href: `#english/listening?daily=${id}` };
  if (id === 'transcript' || id.startsWith('tr-')) {
    const saved = id.startsWith('tr-') && store.get(`transcript:${id.slice(3)}`);
    return { id, title: 'Transcript', href: saved ? `#english/transcript?id=${id.slice(3)}` : '#english/transcript' };
  }
  if (id === 'grammar') return { id, title: 'Ngữ pháp đã biên soạn', href: '#english/vocabulary?deck=grammar' };
  return id === 'personal' ? { id, title: 'Tự thêm' } :
    { id, title: 'Câu tự nhập', href: '#english/listening?source=custom' };
}

export function saveWord(store, doc, word, { key, onSave, example, context } = {}) {
  const strict = !!store.analysis?.strictCards, canAnalyze = !!store.analysis?.eligible;
  const targetKey = key ?? `word:${doc?.id ?? 'dictation'}:${crypto.randomUUID()}`;
  const duplicate = !key && store.entries('word').find(row => !archivedCard(store, row.value.cardId || row.key.split(':')[2]) &&
    fold(row.value.term) === fold(word.term));
  const manual = !key && doc?.id === 'personal';
  const dialog = modal(key ? 'Sửa thẻ' : word.term ? 'Lưu để ôn' : 'Thêm thẻ', `${duplicate ? '<p>Từ này đã có trong sổ. Em có thể lưu thêm nghĩa hoặc ví dụ mới.</p>' : ''}
    <form${strict ? ' novalidate' : ''}><div id="word-errors" role="alert" tabindex="-1"></div>
    <label>Từ hoặc cụm từ<input name="term" lang="en" required maxlength="160" value="${esc(word.term)}"></label>
    <label>Nhóm thẻ<select name="kind">${Object.entries(cardKinds).map(([kind, label]) =>
      `<option value="${kind}"${cardKind(word) === kind ? ' selected' : ''}>${label}</option>`).join('')}</select></label>
    <small>Phân loại theo mục tiêu học, không theo tên tài liệu. Cụm từ có chỗ trống vẫn có thể là Từ vựng.</small>
    ${word.ipa ? `<p>${esc(word.ipa)}</p>` : ''}
    <label>${strict ? 'Loại chi tiết' : 'Từ loại'}<select name="pos"><option value="">Chưa phân loại</option>${typeOptions(word.pos)}</select></label>
    <label>Nghĩa tiếng Việt<input name="meaningVi" required maxlength="600" value="${esc(word.meaningVi)}"></label>
    <label>Plain English<input name="plain" lang="en" maxlength="300" value="${esc(word.plain)}"></label>
    <label>Level · CEFR ước lượng<select name="level"><option value="">Chưa đánh giá</option>${cefrLevels.map(level =>
      `<option${word.level === level ? ' selected' : ''}>${level}</option>`).join('')}</select></label>
    <label>Câu ví dụ<textarea name="example" lang="en" maxlength="1200">${esc(word.example?.slice(0,1200))}</textarea></label>
    ${example && example !== word.example ? '<button id="use-example" class="text-link" type="button">Dùng câu vừa chọn trong transcript</button>' : ''}
    <details class="word-more"><summary>${strict ? 'Khung / quy tắc và bản dịch ví dụ' : 'Thêm gợi ý ôn tập (tùy chọn)'}</summary>
      <label>Cấu trúc<input name="pattern" lang="en" maxlength="300" value="${esc(word.pattern)}"></label>
      <label>Bản dịch câu ví dụ · Việt → Anh<textarea name="exampleVi" maxlength="1200">${esc(word.exampleVi)}</textarea></label>
    </details>
    ${manual ? '<button id="word-sample" type="button" class="text-link">Dùng ví dụ: after school</button>' : ''}
    <small>Nguồn: ${esc(doc?.title ?? 'Luyện nghe')}</small>
    ${canAnalyze ? `${strict ? `<p>Từ/cụm, nhóm, nghĩa Việt, Plain English, CEFR, loại chi tiết, ví dụ và nguồn là bắt buộc.
      Ngữ pháp dùng loại “grammar”, Cấu trúc câu dùng “sentence pattern”; cả hai cần khung/quy tắc.</p>` : ''}
      <label>Ngữ cảnh cho Gemini (không tự gửi)<textarea id="word-context" maxlength="1200" lang="en" placeholder="Dán một câu có chứa từ/cụm cần phân tích">${esc(context ?? word.example)}</textarea></label>
      ${geminiModelSelect(store, 'word-model')}
      <button type="button" class="secondary" id="word-analyze"${store.analysis.configured ? '' : ' disabled'}>Phân tích từ vựng bằng Gemini</button>
      <p id="word-analysis-status" role="status">${store.analysis.configured ? 'Chỉ gửi khi bấm và xác nhận; có thể tính phí API.' : 'Gemini chưa cấu hình. Bạn vẫn có thể tự điền đủ các trường.'}</p>` : ''}
    <button class="primary">${icon('bookmark')}${key ? 'Lưu thay đổi' : 'Lưu từ'}</button></form>`);
  const form = $('form', dialog), errorBox = $('#word-errors', dialog);
  function report(fields, message = '') {
    for (const element of form.querySelectorAll('[aria-invalid]')) {
      element.removeAttribute('aria-invalid'); element.removeAttribute('aria-describedby');
    }
    for (const element of form.querySelectorAll('[data-card-error]')) element.remove();
    errorBox.textContent = message || (Object.keys(fields).length ?
      `${form.elements.term.value || 'Thẻ'}: ${Object.keys(fields).map(k => cardFieldLabels[k] || k).join(', ')} — ${Object.values(fields).join(' ')}` : '');
    let first;
    for (const [field, text] of Object.entries(fields)) {
      const control = form.elements[field];
      if (!control) continue;
      control.setAttribute('aria-invalid', 'true');
      const detail = control.closest('details');
      if (detail) detail.open = true;
      const error = document.createElement('small');
      error.id = `card-error-${field}`; error.dataset.cardError = ''; error.textContent = text;
      control.after(error); control.setAttribute('aria-describedby', error.id);
      first ??= control;
    }
    if (Object.keys(fields).length || message) (first ?? errorBox).focus();
  }
  if (canAnalyze) {
    bindGeminiModel(store, $('#word-model', dialog));
    let generation = 0, request;
    const analyze = $('#word-analyze', dialog), context = $('#word-context', dialog), status = $('#word-analysis-status', dialog);
    const changed = e => { if (e.target === context || e.target.id === 'word-model' || ['term', 'kind'].includes(e.target.name)) generation++; };
    form.addEventListener('input', changed); form.addEventListener('change', changed);
    dialog.addEventListener('close', () => request?.abort(), { once: true });
    analyze.onclick = async () => {
      const model = selectedGeminiModel(store);
      if (request || !confirm(`Study Hub chỉ dành cho người từ 18 tuổi. Gửi cụm từ và ngữ cảnh này cho Gemini (${model})? Có thể tính phí API; chỉ tiếp tục nếu bạn đủ tuổi và đồng ý gửi nội dung.`)) return;
      const stamp = generation, term = form.elements.term.value.trim(), kind = form.elements.kind.value;
      request = new AbortController(); analyze.disabled = true;
      status.textContent = 'Gemini đang phân tích…';
      try {
        const { word: result } = await store.remote('card', { term, kind, model, context: context.value.trim(), source: doc?.id ?? 'dictation', consent: true }, request.signal);
        if (!form.isConnected || !dialog.open) return;
        if (stamp !== generation) { status.textContent = 'Cụm hoặc ngữ cảnh đã đổi. Đã bỏ kết quả cũ, chưa điền vào thẻ.'; return; }
        if (result?.term !== term || result.kind !== kind || Object.keys(cardErrors(result, doc?.id ?? 'dictation')).length) {
          throw Error('Gemini trả thiếu metadata hợp lệ; chưa điền kết quả.');
        }
        for (const field of ['meaningVi', 'plain', 'level', 'pos', 'example', 'pattern']) {
          if (!form.elements[field].value.trim()) form.elements[field].value = result[field] ?? '';
        }
        status.textContent = 'Đã điền các trường trống. Định nghĩa bạn đã nhập được giữ nguyên. Kiểm tra trước khi lưu.';
      } catch (error) {
        if (form.isConnected) status.textContent = error.name === 'AbortError' ? 'Đã dừng.' : error.message;
      } finally { request = null; if (analyze.isConnected) analyze.disabled = false; }
    };
  }
  const use = $('#use-example', dialog);
  if (use) use.onclick = () => {
    $('[name="example"]', dialog).value = example;
    $('[name="exampleVi"]', dialog).value = '';
  };
  if (manual) {
    const form = $('form', dialog), sample = $('#word-sample', dialog);
    form.oninput = () => { sample.disabled = [...new FormData(form).entries()].some(([key, value]) => key !== 'kind' && value.trim()); };
    sample.onclick = () => {
      const fields = { term: 'after school', pos: 'prep phrase', meaningVi: 'sau giờ học',
        example: 'I play football / with my friends / after school.', exampleVi: 'Mình chơi bóng đá với bạn bè sau giờ học.',
        plain: 'When classes finish for the day.', pattern: 'after + noun', level: 'A1' };
      for (const [name, value] of Object.entries(fields)) form.elements[name].value = value;
      $('.word-more', form).open = true;
      sample.disabled = true;
    };
  }
  let submitting = false;
  $('form', dialog).onsubmit = async e => {
    e.preventDefault();
    if (submitting) return;
    const form = Object.fromEntries(new FormData(e.target));
    for (const key of Object.keys(form)) form[key] = form[key].trim();
    if (!strict && (!form.term || !form.meaningVi)) return;
    if (!strict && form.exampleVi && !form.example) {
      notify('Thêm câu ví dụ tiếng Anh để ôn từ bản dịch nhé.');
      e.target.elements.example.focus();
      return;
    }
    const saved = { ...word, ...form };
    for (const field of ['pos', 'plain', 'pattern', 'exampleVi', 'level']) if (!saved[field]) delete saved[field];
    if (strict) {
      const fields = cardErrors(saved, doc?.id ?? 'dictation');
      report(fields);
      if (Object.keys(fields).length) return;
    }
    store.set(targetKey, saved);
    if (strict) {
      submitting = true;
      const submit = $('button.primary', dialog); submit.disabled = true;
      try {
        await store.flush();
        if (!store.isSaved(targetKey)) { report({}, 'Chưa lưu được lên máy chủ. Bản nhập vẫn được giữ; kiểm tra kết nối hoặc sửa lỗi rồi thử lại.'); return; }
      } finally { submitting = false; if (submit.isConnected) submit.disabled = false; }
    }
    dialog.close();
    onSave?.(saved);
    notify(strict ? 'Đã lưu metadata trên máy chủ.' : key ? 'Đã cập nhật thẻ.' : 'Đã thêm vào Từ vựng → Kho thẻ.');
  };
}

export function removeWord(store, card, onRemove) {
  const count = card.aliases?.length || 1;
  const copies = count > 1 ? `\nCó ${count} bản giống hệt về cụm, nghĩa và câu ví dụ; tất cả sẽ được chuyển vào Đã xóa.` : '';
  if (!confirm(`Xóa “${card.word.term}” khỏi kho và lịch ôn?${copies}\nGiữ lịch sử FSRS và học liệu gốc. Có thể khôi phục trong Đã xóa.`)) return false;
  archiveStudyCard(store, card);
  onRemove?.();
  notify('Đã chuyển vào Đã xóa. Lịch sử ôn vẫn được giữ.');
  return true;
}

export function audioButton(text, label) {
  return text?.trim() ? `<button type="button" class="voice" data-say="${esc(text)}"
    aria-label="${esc(label)}" title="${esc(label)}">${icon('volume-2')}</button>` : '';
}

// Keep the current utterance alive and ignore late callbacks from a cancelled one.
export function speaker(main, signal, audioStarted) {
  const synth = window.speechSynthesis;
  let current, active, finishAudio;
  function clear() {
    finishAudio?.();
    finishAudio = null;
    active?.removeAttribute('data-speaking');
    active = current = null;
  }
  function stop() {
    if (!current) return;
    clear();
    synth.cancel();
  }
  function failed() {
    clear();
    const message = 'Chưa phát được tiếng Anh. Kiểm tra giọng đọc tiếng Anh trên thiết bị hoặc thử trình duyệt khác.';
    const status = $('#speech-error', main);
    if (status) status.textContent = message;
    else notify(message);
  }
  function play(text, button, rate = 1) {
    if (!text?.trim()) return;
    stop();
    if (!synth || !window.SpeechSynthesisUtterance) return failed();
    try {
      const voices = synth.getVoices().filter(v => /^en\b|^en_/i.test(v.lang));
      const voice = voices.find(v => v.localService && v.lang === 'en-US')
        ?? voices.find(v => v.localService) ?? voices.find(v => v.lang === 'en-US') ?? voices[0];
      const line = new SpeechSynthesisUtterance(text.trim());
      if (voice) line.voice = voice;
      line.lang = voice?.lang ?? 'en-US';
      line.rate = rate;
      line.onstart = () => { if (current === line) finishAudio = audioStarted(); };
      line.onend = () => { if (current === line) clear(); };
      line.onerror = () => { if (current === line) failed(); };
      current = line;
      active = button;
      button.setAttribute('data-speaking', '');
      const status = $('#speech-error', main);
      if (status) status.textContent = '';
      synth.speak(line);
    } catch { failed(); }
  }
  main.addEventListener('click', event => {
    const button = event.target.closest('[data-say]');
    if (button) play(button.dataset.say, button);
  }, { signal });
  signal.addEventListener('abort', stop);
  window.addEventListener('pagehide', stop, { signal });
  return { play, stop };
}
