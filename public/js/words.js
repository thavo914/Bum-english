import { $, esc, fold, icon, modal, notify } from './common.js';

export function saveWord(store, doc, word) {
  const duplicate = store.entries('word').find(row => fold(row.value.term) === fold(word.term));
  const dialog = modal('Lưu để ôn', `${duplicate ? '<p>Từ này đã có trong sổ. Bạn có thể lưu thêm ví dụ mới.</p>' : ''}
    <form><label>Từ hoặc cụm từ<input name="term" required maxlength="160" value="${esc(word.term)}"></label>
    ${word.ipa ? `<p>${esc(word.ipa)}</p>` : ''}
    <label>Nghĩa tiếng Việt<input name="meaningVi" required maxlength="600" value="${esc(word.meaningVi)}"></label>
    <label>Câu ví dụ<textarea name="example" maxlength="1200">${esc(word.example?.slice(0,1200))}</textarea></label>
    <small>Nguồn: ${esc(doc?.title ?? 'Luyện nghe')}</small>
    <button class="primary">${icon('bookmark')}Lưu từ</button></form>`);
  $('form', dialog).onsubmit = e => {
    e.preventDefault();
    const form = Object.fromEntries(new FormData(e.target));
    form.term = form.term.trim();
    if (!form.term || !form.meaningVi.trim()) return;
    store.set(`word:${doc?.id ?? 'dictation'}:${crypto.randomUUID()}`, { ...word, ...form });
    dialog.close();
    notify('Đã thêm vào Ôn lại → Từ vựng đã lưu.');
  };
}

export function audioButton(text, label) {
  return text?.trim() ? `<button type="button" class="voice" data-say="${esc(text)}"
    aria-label="${esc(label)}" title="${esc(label)}">${icon('volume-2')}</button>` : '';
}

// Keep the current utterance alive and ignore late callbacks from a cancelled one.
export function speaker(main, signal) {
  const synth = window.speechSynthesis;
  let current, active;
  function clear() {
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
