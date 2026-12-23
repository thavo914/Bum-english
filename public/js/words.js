import { $, docLink, esc, fold, icon, modal, notify, weekLabel } from './common.js';
import { isWordType, wordTypes } from './word-types.js';

export async function wordBank(signal) {
  const response = await fetch('/api/vocabulary', { signal });
  if (!response.ok) throw Error('Không tải được kho từ vựng.');
  return response.json();
}

export function originLink({ href, title }) {
  return href ? `<a class="text-link" href="${esc(href)}">${icon('arrow-left')}${esc(title)}</a>` : `<small>${esc(title)}</small>`;
}

export function wordInfo({ pos, ipa }) {
  const tag = isWordType(pos) ? `<span class="word-type"><b lang="en">${esc(pos)}</b> · ${wordTypes[pos]}</span>` : '';
  return tag || ipa ? `<small class="word-info">${tag}${ipa ? `<span>${esc(ipa)}</span>` : ''}</small>` : '';
}

export function typeOptions(selected, include = () => true) {
  return Object.entries(wordTypes).filter(([pos]) => include(pos)).map(([pos, label]) =>
    `<option value="${pos}"${selected === pos ? ' selected' : ''}>${pos} · ${label}</option>`).join('');
}

export function wordOrigin({ docs, daily, store }, id) {
  const doc = docs.find(d => d.id === id);
  if (doc) return { id, title: [weekLabel(doc), doc.title].filter(Boolean).join(' · '), href: docLink(doc), week: doc.week };
  const lesson = daily.find(d => d.id === id);
  if (lesson) return { id, title: `DailyDictation · ${lesson.title}`, href: `#english/listening?daily=${id}` };
  if (id === 'transcript' || id.startsWith('tr-')) {
    const saved = id.startsWith('tr-') && store.get(`transcript:${id.slice(3)}`);
    return { id, title: 'Transcript', href: saved ? `#english/transcript?id=${id.slice(3)}` : '#english/transcript' };
  }
  return id === 'personal' ? { id, title: 'Tự thêm' } :
    { id, title: 'Câu tự nhập', href: '#english/listening?source=custom' };
}

export function saveWord(store, doc, word, { key, onSave, example } = {}) {
  const duplicate = !key && store.entries('word').find(row => fold(row.value.term) === fold(word.term));
  const manual = !key && doc?.id === 'personal';
  const dialog = modal(key ? 'Sửa thẻ' : word.term ? 'Lưu để ôn' : 'Thêm thẻ', `${duplicate ? '<p>Từ này đã có trong sổ. Em có thể lưu thêm nghĩa hoặc ví dụ mới.</p>' : ''}
    <form><label>Từ hoặc cụm từ<input name="term" lang="en" required maxlength="160" value="${esc(word.term)}"></label>
    ${word.ipa ? `<p>${esc(word.ipa)}</p>` : ''}
    <label>Từ loại<select name="pos"><option value="">Chưa phân loại</option>${typeOptions(word.pos)}</select></label>
    <label>Nghĩa tiếng Việt<input name="meaningVi" required maxlength="600" value="${esc(word.meaningVi)}"></label>
    <label>Câu ví dụ<textarea name="example" lang="en" maxlength="1200">${esc(word.example?.slice(0,1200))}</textarea></label>
    ${example && example !== word.example ? '<button id="use-example" class="text-link" type="button">Dùng câu vừa chọn trong transcript</button>' : ''}
    <details class="word-more"><summary>Thêm gợi ý ôn tập (tùy chọn)</summary>
      <label>Plain English<input name="plain" lang="en" maxlength="300" value="${esc(word.plain)}"></label>
      <label>Cấu trúc<input name="pattern" lang="en" maxlength="300" value="${esc(word.pattern)}"></label>
      <label>Bản dịch câu ví dụ · Việt → Anh<textarea name="exampleVi" maxlength="1200">${esc(word.exampleVi)}</textarea></label>
    </details>
    ${manual ? '<button id="word-sample" type="button" class="text-link">Dùng ví dụ: keep me in the loop</button>' : ''}
    <small>Nguồn: ${esc(doc?.title ?? 'Luyện nghe')}</small>
    <button class="primary">${icon('bookmark')}${key ? 'Lưu thay đổi' : 'Lưu từ'}</button></form>`);
  const use = $('#use-example', dialog);
  if (use) use.onclick = () => {
    $('[name="example"]', dialog).value = example;
    $('[name="exampleVi"]', dialog).value = '';
  };
  if (manual) {
    const form = $('form', dialog), sample = $('#word-sample', dialog);
    form.oninput = () => { sample.disabled = [...new FormData(form).values()].some(s => s.trim()); };
    sample.onclick = () => {
      const fields = { term: 'keep me in the loop', pos: 'idiom', meaningVi: 'cập nhật tình hình cho mình',
        example: 'Please / keep me in the loop / about the project.', exampleVi: 'Nhớ cập nhật tình hình dự án cho mình nhé.',
        plain: 'Keep me updated.', pattern: 'keep someone in the loop about something' };
      for (const [name, value] of Object.entries(fields)) form.elements[name].value = value;
      $('.word-more', form).open = true;
      sample.disabled = true;
    };
  }
  $('form', dialog).onsubmit = e => {
    e.preventDefault();
    const form = Object.fromEntries(new FormData(e.target));
    for (const key of Object.keys(form)) form[key] = form[key].trim();
    if (!form.term || !form.meaningVi) return;
    if (form.exampleVi && !form.example) {
      notify('Thêm câu ví dụ tiếng Anh để ôn từ bản dịch nhé.');
      e.target.elements.example.focus();
      return;
    }
    const saved = { ...word, ...form };
    for (const field of ['pos', 'plain', 'pattern', 'exampleVi']) if (!saved[field]) delete saved[field];
    store.set(key ?? `word:${doc?.id ?? 'dictation'}:${crypto.randomUUID()}`, saved);
    dialog.close();
    onSave?.(saved);
    notify(key ? 'Đã cập nhật thẻ.' : 'Đã thêm vào Từ vựng → Kho thẻ.');
  };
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
