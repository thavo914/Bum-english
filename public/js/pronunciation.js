import { $, esc, dayKey } from './common.js';
import { audioButton } from './words.js';
import { speechVoices, phonemeTips, speakingTopics } from './practice-data.js';
import { recorder, recordingControls, wav16k } from './recording.js';

export async function pronunciation(ctx, header) {
  const { main, store, signal } = ctx;
  const text = store.get('speech:reference') || speakingTopics[0].sample;
  main.innerHTML = `${header}<div class="study-grid pronunciation">
    <section class="panel block" data-study="english"><h2>Sound-Block Lab</h2>
      <p>Nghe mẫu → đọc theo cụm → ghi âm và tự nghe lại. Dấu / là chỗ ngắt nhẹ, không đọc thành tiếng.</p>
      <label class="field">Câu hoặc đoạn tiếng Anh<textarea id="pron-text" maxlength="1500" lang="en" rows="4">${esc(text)}</textarea></label>
      <div class="sound-blocks"></div>
      <div class="actions"><label class="field">Giọng Azure<select id="pron-voice">${speechVoices.map(([id, label]) =>
        `<option value="${id}">${label}</option>`).join('')}</select></label>
        <label class="field">Tốc độ<select id="pron-speed"><option value=".85">Chậm · 0.85×</option><option value="1" selected>Thường · 1×</option></select></label></div>
      <div class="actions"><button class="secondary" id="pron-listen">Nghe giọng máy</button>
        <button class="secondary" id="pron-azure" disabled>Nghe giọng Azure</button></div>
      <audio id="pron-model" controls hidden></audio>
      ${recordingControls()}
      <div class="service-consent"><label><input type="checkbox" id="pron-consent"> Cho phép gửi câu và bản ghi này tới Microsoft Azure để chấm phát âm.</label>
        <p>Chỉ gửi khi em bấm nút chấm; cần người hướng dẫn cho phép sử dụng dịch vụ. Không tải bản ghi lên kho audio.</p></div>
      <button class="primary" id="pron-assess" disabled>Gửi bản ghi để chấm phát âm</button>
      <p id="pron-service" role="status">Đang kiểm tra cấu hình dịch vụ…</p>
      <div id="pron-result"></div>
    </section><aside class="stack">
      <section class="panel block"><h2>Lượt chấm đã lưu</h2><p>Điểm tham khảo từ Azure, không phải điểm thi hay sao bài học.</p><div id="pron-history"></div></section>
      <section class="panel block"><h2>Mẹo luyện</h2><p>Chọn một câu ngắn, đọc rõ ý trước khi tăng tốc. Nếu không dùng được micro, em vẫn nghe và tự đọc theo mẫu được.</p>
        <a class="text-link" href="#english/practice?step=3">Luyện nói O-R-E-O</a></section>
    </aside></div>`;
  const input = $('#pron-text'), service = $('#pron-service'), result = $('#pron-result');
  let configured = false, blob, sampleURL, busy = false, takeText = '';
  const clean = () => input.value.replace(/\s*\/\s*/g, ' ').replace(/\s+/g, ' ').trim();
  const history = () => {
    const list = store.entries('pron').sort((a, b) => b.updated - a.updated).slice(0, 12);
    $('#pron-history').innerHTML = list.map(r => `<p><b>${r.value.overall ?? '—'}/100</b> · ${esc(r.value.text.slice(0, 80))}
      <small>${esc(new Date(r.updated).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' }))}</small></p>`).join('') || '<p>Chưa gửi bản ghi nào để chấm.</p>';
  };
  function update() {
    $('.sound-blocks').innerHTML = input.value.split(/\s*\/\s*/).filter(Boolean).map(p => `<span lang="en">${esc(p)}</span>`).join('');
    $('#pron-assess').disabled = busy || !configured || !blob || !clean() || !$('#pron-consent').checked || takeText !== clean();
  }
  input.oninput = () => { store.set('speech:reference', input.value); update(); };
  $('#pron-consent').onchange = update;
  $('#pron-listen').onclick = e => ctx.speech.play(clean(), e.currentTarget, Number($('#pron-speed').value));
  recorder($('.local-recording'), signal, { onRecorded: value => { blob = value; takeText = clean(); update(); } });
  signal.addEventListener('abort', () => { $('#pron-model', main)?.pause(); if (sampleURL) URL.revokeObjectURL(sampleURL); }, { once: true });
  $('#pron-azure').onclick = async () => {
    const button = $('#pron-azure');
    button.disabled = true;
    service.textContent = 'Đang gửi văn bản tới Azure để lấy giọng đọc…';
    try {
      const response = await fetch('/api/speech/tts', { method: 'POST', signal, headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: clean(), voice: $('#pron-voice').value, rate: Number($('#pron-speed').value) }) });
      if (!response.ok) throw Error((await response.json()).error);
      const audio = await response.blob();
      if (signal.aborted) return;
      if (sampleURL) URL.revokeObjectURL(sampleURL);
      sampleURL = URL.createObjectURL(audio);
      const player = $('#pron-model');
      player.src = sampleURL; player.hidden = false;
      await player.play().catch(() => {});
      service.textContent = 'Đã có giọng đọc Azure.';
    } catch (e) { if (!signal.aborted) service.textContent = e.message; }
    finally { if (!signal.aborted) button.disabled = !configured; }
  };
  $('#pron-assess').onclick = async () => {
    if (busy || !configured || !blob || !$('#pron-consent').checked) return;
    busy = true; update();
    service.textContent = 'Đang chuyển WAV và gửi Azure để chấm…';
    const reference = clean(), recording = blob;
    try {
      const wav = await wav16k(recording);
      if (signal.aborted) return;
      const response = await fetch('/api/speech/pronunciation', { method: 'POST', signal,
        headers: { 'Content-Type': 'audio/wav', 'X-Reference-Text': encodeURIComponent(reference) }, body: wav });
      const data = await response.json();
      if (!response.ok) throw Error(data.error);
      if (signal.aborted) return;
      result.innerHTML = `<h3>Kết quả tham khảo</h3><div class="pron-scores">${[
        ['Tổng', data.overall], ['Chính xác', data.accuracy], ['Trôi chảy', data.fluency],
        ['Đầy đủ', data.completeness], ['Ngữ điệu', data.prosody]
      ].map(([label, value]) => `<div><strong>${value ?? '—'}</strong><small>${label}</small></div>`).join('')}</div>
        <p>Máy nhận diện: <span lang="en">${esc(data.recognized)}</span></p>
        <div class="pron-words">${data.words.map(w => `<details><summary><span lang="en">${esc(w.word)}</span> · ${w.score ?? '—'}/100</summary>
          <p>${esc(w.error)}</p>${audioButton(w.word, 'Nghe từ này')}
          ${w.phonemes.map(p => `<p><code>/${esc(p.phoneme)}/</code> · ${p.score ?? '—'}
            ${phonemeTips[p.phoneme] ? `<br>${esc(phonemeTips[p.phoneme])}` : ''}</p>`).join('')}</details>`).join('')}</div>`;
      store.set(`pron:${dayKey()}:${crypto.randomUUID()}`, Object.fromEntries(
        ['overall', 'accuracy', 'fluency', 'completeness', 'prosody'].map(k => [k, data[k] ?? null]).concat([['text', reference]])));
      history();
      service.textContent = 'Đã chấm. Chọn một từ cần luyện và thử lại; máy có thể nhận sai khi âm thanh không rõ.';
    } catch (e) { if (!signal.aborted) service.textContent = e.message; }
    finally { if (!signal.aborted) { busy = false; update(); } }
  };
  update(); history();
  try {
    const response = await fetch('/api/speech/status', { signal });
    if (!response.ok) throw Error('Chưa kiểm tra được cấu hình dịch vụ.');
    const status = await response.json();
    if (signal.aborted) return;
    configured = status.configured;
    $('#pron-azure').disabled = !configured;
    const local = ['127.0.0.1', 'localhost', '[::1]'].includes(location.hostname);
    service.textContent = configured ? 'Azure đã được cấu hình. Nghe Azure gửi văn bản; chấm phát âm gửi cả câu và bản ghi khi em cho phép.' :
      `Chưa cấu hình Azure ${local ? 'trên máy local này. Key trên Cloudflare không tự đồng bộ về máy.' : 'cho môi trường này.'} Nghe giọng máy, ghi âm và tự nghe lại vẫn hoạt động; không tạo điểm giả.`;
    update();
  } catch (e) { if (!signal.aborted) service.textContent = e.message; }
}
