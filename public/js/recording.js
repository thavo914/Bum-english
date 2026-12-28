// A recording is local and ephemeral. Nothing is uploaded by this component.
export function recorder(root, signal, { seconds = 45, onRecorded } = {}) {
  const button = root.querySelector('[data-record]'), status = root.querySelector('[data-record-status]');
  const audio = root.querySelector('audio');
  let stream, media, timer, url, started, disposed = false;
  const tracksOff = () => { stream?.getTracks().forEach(t => t.stop()); stream = null; };
  const stop = () => {
    clearInterval(timer);
    if (media?.state === 'recording') media.stop();
    tracksOff();
  };
  const dispose = () => {
    disposed = true;
    stop();
    audio.pause();
    audio.removeAttribute('src');
    if (url) URL.revokeObjectURL(url);
  };
  signal.addEventListener('abort', dispose, { once: true });
  window.addEventListener('pagehide', dispose, { signal });
  window.addEventListener('pageshow', () => { if (!signal.aborted) disposed = false; }, { signal });
  button.onclick = async () => {
    if (media?.state === 'recording') return stop();
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
      status.textContent = 'Máy này chưa hỗ trợ ghi âm. Em vẫn có thể nói trực tiếp hoặc gõ bài.';
      return;
    }
    button.disabled = true;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (disposed) { tracksOff(); return; }
      const current = new MediaRecorder(stream), chunks = [];
      let size = 0;
      media = current;
      audio.pause();
      current.ondataavailable = e => {
        if (!e.data.size || disposed) return;
        size += e.data.size;
        if (size > 4 * 1024 * 1024) { stop(); status.textContent = 'Bản ghi quá lớn. Thử câu ngắn hơn nhé.'; return; }
        chunks.push(e.data);
      };
      current.onstop = () => {
        clearInterval(timer);
        tracksOff();
        if (disposed) return;
        button.textContent = 'Ghi âm lại';
        if (url) URL.revokeObjectURL(url);
        if (!chunks.length || size > 4 * 1024 * 1024) return;
        const blob = new Blob(chunks, { type: current.mimeType });
        url = URL.createObjectURL(blob);
        audio.src = url;
        audio.hidden = false;
        status.textContent = 'Đã ghi. Nghe lại và tự kiểm tra âm cuối. Bản ghi chỉ ở trang này.';
        onRecorded?.(blob);
      };
      current.onerror = () => { stop(); status.textContent = 'Ghi âm bị ngắt. Hãy thử lại.'; };
      current.start();
      started = Date.now();
      button.textContent = 'Dừng ghi âm';
      const tick = () => {
        const elapsed = Math.floor((Date.now() - started) / 1000);
        status.textContent = `Đang ghi ${elapsed}/${seconds} giây`;
        if (elapsed >= seconds) stop();
      };
      tick();
      timer = setInterval(tick, 250);
    } catch {
      tracksOff();
      status.textContent = 'Chưa có quyền micro. Em có thể cấp quyền hoặc dùng ô nhập chữ.';
    } finally { if (!disposed) button.disabled = false; }
  };
  return { stop };
}

export const recordingControls = () => `<div class="local-recording">
  <button class="secondary" data-record type="button">Ghi âm để nghe lại</button>
  <p data-record-status role="status">Micro chỉ bật khi em bấm ghi. Rời trang sẽ tắt micro và xóa bản ghi khỏi bộ nhớ.</p>
  <audio controls hidden preload="metadata"></audio></div>`;

export async function wav16k(blob) {
  const context = new AudioContext();
  try {
    const decoded = await context.decodeAudioData(await blob.arrayBuffer());
    if (decoded.duration > 45.5 || decoded.duration <= 0) throw Error('Đọc một đoạn không quá 45 giây nhé.');
    const offline = new OfflineAudioContext(1, Math.ceil(Math.min(decoded.duration, 45) * 16000), 16000);
    const source = offline.createBufferSource();
    source.buffer = decoded;
    source.connect(offline.destination);
    source.start();
    const samples = (await offline.startRendering()).getChannelData(0);
    const buffer = new ArrayBuffer(44 + samples.length * 2), view = new DataView(buffer);
    const str = (at, s) => [...s].forEach((c, i) => view.setUint8(at + i, c.charCodeAt(0)));
    str(0, 'RIFF'); view.setUint32(4, buffer.byteLength - 8, true); str(8, 'WAVE'); str(12, 'fmt ');
    view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true);
    view.setUint32(24, 16000, true); view.setUint32(28, 32000, true); view.setUint16(32, 2, true);
    view.setUint16(34, 16, true); str(36, 'data'); view.setUint32(40, samples.length * 2, true);
    samples.forEach((sample, i) => { const s = Math.max(-1, Math.min(1, sample)); view.setInt16(44 + i * 2, s < 0 ? s * 32768 : s * 32767, true); });
    return new Blob([buffer], { type: 'audio/wav' });
  } finally { await context.close(); }
}
