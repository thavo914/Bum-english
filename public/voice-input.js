// Reusable Gemini Audio STT recording button for Chat, Practice, and Storytelling
let activeVoiceRecorderStop = null;

function pickRecorderMime() {
    if (typeof MediaRecorder === 'undefined') return '';
    const candidates = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus'];
    return candidates.find(t => MediaRecorder.isTypeSupported?.(t)) || '';
}

function createVoiceInputButton(inputEl, showToast) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'practice-mic-btn';
    btn.textContent = '🎙️';
    btn.title = 'Ghi âm giọng nói & chuyển thành chữ bằng Gemini Audio';
    btn.setAttribute('aria-label', 'Ghi âm giọng nói');

    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
        btn.onclick = () => showToast?.('Trình duyệt này không hỗ trợ ghi âm micro.');
        return btn;
    }

    let recorder = null;
    let stream = null;
    let chunks = [];
    let tickId = null;
    let busy = false;

    const cleanupStream = () => {
        if (tickId) { clearInterval(tickId); tickId = null; }
        if (stream) {
            stream.getTracks().forEach(t => t.stop());
            stream = null;
        }
        if (activeVoiceRecorderStop === stopRecording) activeVoiceRecorderStop = null;
    };

    const resetBtn = () => {
        btn.classList.remove('listening', 'transcribing');
        btn.disabled = false;
        btn.textContent = '🎙️';
    };

    const stopRecording = () => {
        if (recorder && recorder.state !== 'inactive') {
            try { recorder.stop(); } catch { /* ignore */ }
        } else {
            cleanupStream();
            resetBtn();
        }
    };

    btn.onclick = async () => {
        if (busy) return;
        if (recorder && recorder.state === 'recording') {
            stopRecording();
            return;
        }
        if (activeVoiceRecorderStop && activeVoiceRecorderStop !== stopRecording) {
            activeVoiceRecorderStop();
        }
        try {
            stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            const mimeType = pickRecorderMime();
            recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
            chunks = [];
            const startedAt = Date.now();
            const prefix = inputEl.value.trim();

            recorder.ondataavailable = e => { if (e.data?.size) chunks.push(e.data); };
            recorder.onstop = async () => {
                const recordedMime = recorder?.mimeType || mimeType || 'audio/webm';
                recorder = null;
                cleanupStream();
                if (!chunks.length) { resetBtn(); return; }
                const blob = new Blob(chunks, { type: recordedMime });
                chunks = [];
                if (blob.size < 800) {
                    resetBtn();
                    showToast?.('Đoạn ghi âm quá ngắn. Hãy nói thêm một chút rồi bấm dừng.');
                    return;
                }
                busy = true;
                btn.classList.remove('listening');
                btn.classList.add('transcribing');
                btn.disabled = true;
                btn.textContent = '⏳';
                try {
                    const res = await fetch('/api/transcribe', {
                        method: 'POST',
                        headers: { 'Content-Type': (blob.type || 'audio/webm').split(';')[0] },
                        body: blob
                    });
                    const data = await res.json().catch(() => ({}));
                    if (!res.ok || !data.success) {
                        throw new Error(data.error || 'Không thể chuyển giọng nói thành chữ.');
                    }
                    const text = (data.text || '').trim();
                    if (!text) {
                        showToast?.('Không nghe rõ lời nói. Hãy thử ghi âm lại gần micro hơn.');
                    } else {
                        inputEl.value = prefix ? `${prefix} ${text}` : text;
                        inputEl.dispatchEvent(new Event('input'));
                        inputEl.focus();
                    }
                } catch (err) {
                    showToast?.(err.message || 'Lỗi nhận diện giọng nói.');
                } finally {
                    busy = false;
                    resetBtn();
                }
            };

            recorder.start();
            activeVoiceRecorderStop = stopRecording;
            btn.classList.add('listening');
            btn.textContent = '⏹ 0s';
            tickId = setInterval(() => {
                const sec = Math.floor((Date.now() - startedAt) / 1000);
                btn.textContent = `⏹ ${sec}s`;
                if (sec >= 90) stopRecording();
            }, 500);
        } catch {
            cleanupStream();
            resetBtn();
            showToast?.('Không truy cập được micro. Hãy cấp quyền micro cho trình duyệt.');
        }
    };
    return btn;
}
window.createVoiceInputButton = createVoiceInputButton;
