// Bum Study Hub (Phase 2) - Azure AI Speech Pronunciation Assessment + 6 Neural TTS Voices + Sound-Block Lab
// Zero Gemini Chat / Zero Gemini Live — 100% focused phoneme & Sound-Block Chunking trainer for Bum (A2 -> B1).

async function encodeBlobToWav16k(blob) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) throw new Error('Trình duyệt không hỗ trợ xử lý âm thanh Web Audio.');
    const ctx = new AudioCtx();
    try {
        const arrayBuf = await blob.arrayBuffer();
        const decoded = await ctx.decodeAudioData(arrayBuf.slice(0));
        const targetRate = 16000;
        const length = Math.max(1, Math.ceil(decoded.duration * targetRate));
        const offline = new OfflineAudioContext(1, length, targetRate);
        const source = offline.createBufferSource();
        source.buffer = decoded;
        source.connect(offline.destination);
        source.start(0);
        const rendered = await offline.startRendering();
        const samples = rendered.getChannelData(0);

        const buffer = new ArrayBuffer(44 + samples.length * 2);
        const view = new DataView(buffer);
        const writeStr = (off, s) => { for (let i = 0; i < s.length; i++) view.setUint8(off + i, s.charCodeAt(i)); };
        writeStr(0, 'RIFF');
        view.setUint32(4, 36 + samples.length * 2, true);
        writeStr(8, 'WAVE');
        writeStr(12, 'fmt ');
        view.setUint32(16, 16, true);
        view.setUint16(20, 1, true); // PCM
        view.setUint16(22, 1, true); // Mono
        view.setUint32(24, targetRate, true);
        view.setUint32(28, targetRate * 2, true);
        view.setUint16(32, 2, true);
        view.setUint16(34, 16, true);
        writeStr(36, 'data');
        view.setUint32(40, samples.length * 2, true);
        let offset = 44;
        for (let i = 0; i < samples.length; i++, offset += 2) {
            const s = Math.max(-1, Math.min(1, samples[i]));
            view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
        }
        return new Blob([buffer], { type: 'audio/wav' });
    } finally {
        ctx.close().catch(() => {});
    }
}

// Built-in Vietnamese IPA articulation guide (instant, offline, zero AI quota)
const VIETNAMESE_IPA_TIPS = {
    'θ': 'Âm "th" vô thanh (/θ/ như think, both): Đặt nhẹ đầu lưỡi ra giữa hai hàm răng trên–dưới rồi thổi hơi nhẹ (không rung cổ họng). Tránh đọc thành "th" hay "t" tiếng Việt.',
    'ð': 'Âm "th" hữu thanh (/ð/ như this, they, weather): Đặt đầu lưỡi giữa hai hàm răng giống /θ/, nhưng rung dây thanh ở cổ họng (sờ cổ thấy rung).',
    'ʃ': 'Âm /ʃ/ (như she, shape, English): Chu tròn môi về phía trước, nâng thân lưỡi và thổi hơi êm "shhh".',
    'ʒ': 'Âm /ʒ/ (như usually, television): Giống khẩu hình /ʃ/ (chu môi), nhưng rung cổ họng.',
    'tʃ': 'Âm /tʃ/ (như challenge, watch, lunch): Chạm đầu lưỡi vào nướu trên rồi bật hơi mạnh cùng khẩu hình chu môi.',
    'dʒ': 'Âm /dʒ/ (như energy, gadget, gym): Giống /tʃ/ nhưng rung cổ họng khi bật âm.',
    's': 'Âm cuối /s/ (như habits, skips, sports): Khép nhẹ răng, thổi hơi sắc "xì" rõ ràng — đặc biệt đừng nuốt âm -s ở cuối từ!',
    'z': 'Âm /z/ (như plays, friends, easy): Giống /s/ nhưng rung cổ họng (như tiếng ong kêu "zzzz"). Hay quên ở cuối danh từ/động từ số nhiều.',
    'r': 'Âm /r/ tiếng Anh Mỹ: Cuộn đầu lưỡi ngược nhẹ vào trong, KHÔNG chạm vào vòm miệng (khác "r" rung của tiếng Việt), hơi chu môi.',
    'l': 'Âm /l/ cuối từ (như school, useful, healthy): Nâng đầu lưỡi chạm sát chân răng trên để giữ âm "ồ" gọn trong miệng.',
    'v': 'Âm /v/ (như survive, active, very): Chạm nhẹ răng cửa trên vào môi dưới rồi rung cổ họng (tránh đọc thành "d" hoặc bỏ mất khi ở cuối từ).',
    'f': 'Âm /f/ (như fast, enough, life): Răng trên chạm nhẹ môi dưới và thổi hơi (không rung cổ họng).',
    'p': 'Âm bật hơi /p/ (như practice, skip, keep): Mím chặt hai môi rồi bật mạnh một luồng hơi ra (đặt tay trước miệng phải thấy gió).',
    't': 'Âm bật hơi /t/ (như smart, habit, alert): Chạm đầu lưỡi vào lợi trên rồi bật hơi dứt khoát — chú ý không nuốt âm -t/-ed ở cuối từ.',
    'k': 'Âm bật hơi /k/ (như snack, backpack, workout): Nâng cuống lưỡi chạm vòm mềm rồi bật hơi gọn ở cuối từ.',
    'æ': 'Nguyên âm /æ/ (như habit, snack, gadget): Mở rộng miệng theo cả chiều dọc và ngang, lưỡi hạ thấp (lai giữa "a" và "e" ngắn).',
    'ɪ': 'Âm /ɪ/ ngắn (như skip, fit, live): Thả lỏng môi, đọc nhanh gọn giữa "i" và "ê" — tránh kéo dài thành "i" tiếng Việt.',
    'i': 'Âm /iː/ dài (như keep, sleep, team): Căng khóe miệng như đang cười và kéo dài hơi hơn /ɪ/.',
    'iː': 'Âm /iː/ dài (như keep, sleep, team): Căng khóe miệng như đang cười và kéo dài hơi hơn /ɪ/.',
    'ʊ': 'Âm /ʊ/ ngắn (như good, look, football): Hơi tròn môi nhưng thả lỏng, đọc ngắn gọn.',
    'u': 'Âm /uː/ dài (như school, food, routine): Chu tròn môi rõ và kéo dài âm "u".',
    'uː': 'Âm /uː/ dài (như school, food, routine): Chu tròn môi rõ và kéo dài âm "u".',
    'ŋ': 'Âm mũi /ŋ/ (như morning, gaming, strong): Nâng cuống lưỡi lên vòm mềm, cho hơi đi qua mũi giống "ng" tiếng Việt nhưng không đọc thêm âm "g" cứng.',
    'ə': 'Âm schwa /ə/ (âm yếu phổ biến nhất tiếng Anh): Thả lỏng hoàn toàn miệng và lưỡi, phát âm "ơ" cực ngắn và nhẹ.'
};

function getPhonemeTip(phoneme) {
    const clean = String(phoneme || '').trim().replace(/^\/|\/$/g, '');
    if (VIETNAMESE_IPA_TIPS[clean]) return VIETNAMESE_IPA_TIPS[clean];
    const base = clean.replace(/ː|ː|ˈ|ˌ/g, '');
    return VIETNAMESE_IPA_TIPS[base] || null;
}

// Teen A2 -> B1 Sound-Block Drill Bank tailored to Bum's curriculum & Grade 10 Entrance Exam
const BUM_PRON_DRILLS = {
    gaming: {
        label: '🎮 Gaming & Công nghệ',
        items: [
            {
                title: 'Cân bằng chơi game & học bài',
                chunked: 'I really enjoy / playing Minecraft / with my friends, / but I always finish / my homework first.'
            },
            {
                title: 'Tránh bẫy thức khuya (Week 4)',
                chunked: 'If I stay up late / playing mobile games, / I will feel tired / and lose focus / during morning classes.'
            },
            {
                title: 'Robot & công nghệ tương lai (Week 6)',
                chunked: 'Smart robots can help us / save a lot of time, / so students have more energy / for creative projects.'
            }
        ]
    },
    school: {
        label: '🏫 Trường học & Bạn bè',
        items: [
            {
                title: 'Cải thiện Tiếng Anh (Đề Huế 2026)',
                chunked: 'Hi Mai, / your English is getting / much better! / I practise speaking regularly / and watch short English videos.'
            },
            {
                title: 'Chuẩn bị thi vào lớp 10',
                chunked: 'The harder we practise / reading by chunks, / the faster we can understand / long exam passages.'
            },
            {
                title: 'Đừng bỏ cuộc khi tập thói quen mới',
                chunked: 'Building a good study routine / takes patience and practice. / Don\'t give up / if you miss one day!'
            }
        ]
    },
    sports: {
        label: '⚽ Thể thao & Sức khỏe',
        items: [
            {
                title: 'Giữ dáng & không bỏ bữa sáng (Đề Cần Thơ 2026)',
                chunked: 'Many people skip breakfast / because they do not have / enough time / to eat in the morning.'
            },
            {
                title: 'Ngủ đủ giấc giúp não tỉnh táo',
                chunked: 'A lack of sleep / will affect your brain functions, / and it can lead / to too much stress.'
            },
            {
                title: 'Chạy bộ & đá bóng buổi chiều',
                chunked: 'Playing football after school / keeps me energetic, / and it helps me / relax with my classmates.'
            }
        ]
    },
    exam: {
        label: '📝 Đọc hiểu Thi Vào 10',
        items: [
            {
                title: 'Động vật di cư (Đề Cần Thơ 2024)',
                chunked: 'By working as a group, / migrating animals can survive / some of the world\'s / most extraordinary journeys.'
            },
            {
                title: 'Thói quen sống xanh & môi trường',
                chunked: 'If every student brings / a reusable water bottle / to school, / we will reduce / a huge amount of plastic waste.'
            },
            {
                title: 'Lịch trình tàu cao tốc (Đề Huế 2026)',
                chunked: 'According to the timetable, / the high-speed train to Da Nang / leaves at six thirty / tomorrow morning.'
            }
        ]
    }
};

function stripSoundSlashes(text) {
    return String(text || '')
        .replace(/\s*\/\s*/g, ' ')
        .replace(/\s+([.,!?;:])/g, '$1')
        .replace(/\s+/g, ' ')
        .trim();
}

function setupPronunciationCoach({ showToast }) {
    const textEl = document.getElementById('pron-text');
    const chunkPreviewEl = document.getElementById('pron-chunk-preview');
    const catSel = document.getElementById('pron-category');
    const presetListEl = document.getElementById('pron-presets');
    const voiceSel = document.getElementById('pron-voice');
    const rateSel = document.getElementById('pron-rate');
    const listenBtn = document.getElementById('pron-listen-btn');
    const sampleBtn = document.getElementById('pron-sample-btn');
    const recordBtn = document.getElementById('pron-record-btn');
    const clockEl = document.getElementById('pron-clock');
    const statusEl = document.getElementById('pron-status');
    const compareBox = document.getElementById('pron-compare-audio');
    const modelWrap = document.getElementById('pron-model-wrap');
    const modelLabel = document.getElementById('pron-model-label');
    const modelAudio = document.getElementById('pron-model-audio');
    const userWrap = document.getElementById('pron-user-wrap');
    const playbackEl = document.getElementById('pron-playback');
    const resultEl = document.getElementById('pron-result');
    const historyEl = document.getElementById('pron-history');
    if (!textEl || !recordBtn) return { loadText: () => {} };

    let recorder = null;
    let stream = null;
    let chunks = [];
    let tickId = null;
    let playbackUrl = null;
    let busy = false;
    let flatSampleIdx = 0;
    const ttsCache = new Map();
    const allSamples = Object.values(BUM_PRON_DRILLS).flatMap(g => g.items.map(i => i.chunked));

    // Restore saved Azure Neural voice
    try {
        const savedVoice = localStorage.getItem('bum-hub:pron-voice');
        if (savedVoice && voiceSel && [...voiceSel.options].some(o => o.value === savedVoice)) {
            voiceSel.value = savedVoice;
        }
    } catch { /* ignore */ }
    if (voiceSel) {
        voiceSel.onchange = () => {
            try { localStorage.setItem('bum-hub:pron-voice', voiceSel.value); } catch { /* ignore */ }
        };
    }

    const scoreTone = n => n == null ? '' : n >= 80 ? 'good' : n >= 60 ? 'mid' : 'bad';

    function renderChunkPreview() {
        if (!chunkPreviewEl) return;
        const raw = textEl.value.trim();
        if (!raw || !raw.includes('/')) {
            chunkPreviewEl.hidden = true;
            chunkPreviewEl.innerHTML = '';
            return;
        }
        const parts = raw.split(/\s*\/\s*/).map(s => s.trim()).filter(Boolean);
        chunkPreviewEl.innerHTML = `<span class="pron-chunk-label">🧱 Ngắt nhịp Sound-Block (đọc liền từng cụm):</span>` +
            parts.map(p => `<span class="pron-chunk-pill" lang="en">${escapeHtml(p)}</span>`).join('<span class="pron-chunk-sep">/</span>');
        chunkPreviewEl.hidden = false;
    }

    function renderPresets() {
        if (!catSel || !presetListEl) return;
        const cat = BUM_PRON_DRILLS[catSel.value] || BUM_PRON_DRILLS.gaming;
        presetListEl.innerHTML = '';
        for (const item of cat.items) {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'pron-preset-chip';
            btn.innerHTML = `<strong>${escapeHtml(item.title)}</strong><span>${escapeHtml(item.chunked)}</span>`;
            btn.onclick = () => {
                textEl.value = item.chunked;
                renderChunkPreview();
                textEl.focus();
                showToast?.(`Đã nạp mẫu: ${item.title}`);
            };
            presetListEl.append(btn);
        }
    }

    function loadHistory() {
        const todayKey = `pron:${new Date().toISOString().slice(0, 10)}`;
        const items = learningStore.get(todayKey);
        return Array.isArray(items) ? items : [];
    }

    function saveScoreToHistory(data, cleanText) {
        const todayKey = `pron:${new Date().toISOString().slice(0, 10)}`;
        const list = loadHistory();
        list.unshift({
            time: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
            overall: data.overall ?? 0,
            accuracy: data.accuracy ?? 0,
            fluency: data.fluency ?? 0,
            text: cleanText.slice(0, 80)
        });
        learningStore.set(todayKey, list.slice(0, 10));
        renderHistory();
    }

    function renderHistory() {
        if (!historyEl) return;
        const list = loadHistory();
        if (!list.length) {
            historyEl.hidden = true;
            return;
        }
        const best = Math.max(...list.map(x => x.overall || 0));
        historyEl.hidden = false;
        historyEl.innerHTML = `
            <div class="pron-history-head">
                <strong>🏆 Kỷ lục hôm nay: ${best}/100</strong>
                <span>${list.length} lượt chấm</span>
            </div>
            <div class="pron-history-list">
                ${list.slice(0, 5).map(item => `
                    <div class="pron-history-item">
                        <span class="pron-history-score ${scoreTone(item.overall)}">${item.overall}</span>
                        <span class="pron-history-text" lang="en">${escapeHtml(item.text)}</span>
                        <small>${escapeHtml(item.time)}</small>
                    </div>`).join('')}
            </div>
        `;
    }

    if (catSel) {
        catSel.innerHTML = Object.entries(BUM_PRON_DRILLS)
            .map(([k, v]) => `<option value="${k}">${escapeHtml(v.label)}</option>`).join('');
        catSel.onchange = renderPresets;
        renderPresets();
    }

    textEl.addEventListener('input', renderChunkPreview);
    if (!textEl.value.trim()) {
        textEl.value = BUM_PRON_DRILLS.gaming.items[0].chunked;
    }
    renderChunkPreview();
    renderHistory();

    async function fetchAzureTtsUrl(text, voice, rate) {
        const clean = stripSoundSlashes(text);
        const key = `${voice}|${rate}|${clean}`;
        if (ttsCache.has(key)) return ttsCache.get(key);
        const res = await fetch('/api/tts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: clean, voice, rate })
        });
        if (!res.ok) {
            const err = await res.json().catch(() => ({}));
            throw new Error(err.error || `Không tạo được giọng đọc mẫu (${res.status}).`);
        }
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        ttsCache.set(key, url);
        return url;
    }

    async function playModelVoice(text, rateOverride = null) {
        const voice = voiceSel?.value || 'en-US-JennyNeural';
        const rate = rateOverride ?? Number(rateSel?.value || 1);
        const voiceName = voiceSel?.selectedOptions?.[0]?.textContent || voice;
        const clean = stripSoundSlashes(text);
        try {
            const url = await fetchAzureTtsUrl(clean, voice, rate);
            if (compareBox) compareBox.hidden = false;
            if (modelWrap) modelWrap.hidden = false;
            if (modelLabel) modelLabel.textContent = `🎧 Giọng chuẩn · ${voiceName} (${rate}×)`;
            if (modelAudio) {
                modelAudio.src = url;
                modelAudio.play().catch(() => {});
            }
            return true;
        } catch (err) {
            // Fallback to browser SpeechSynthesis if Azure key isn't configured yet
            if ('speechSynthesis' in window) {
                window.speechSynthesis.cancel();
                const u = new SpeechSynthesisUtterance(clean);
                u.lang = voice.slice(0, 5);
                u.rate = rate;
                window.speechSynthesis.speak(u);
            }
            showToast?.(err.message);
            return false;
        }
    }

    listenBtn.onclick = async () => {
        const raw = textEl.value.trim() || textEl.placeholder.trim();
        if (!textEl.value.trim()) { textEl.value = raw; renderChunkPreview(); }
        listenBtn.disabled = true;
        listenBtn.textContent = '⏳ Đang tạo giọng...';
        try {
            await playModelVoice(raw);
        } finally {
            listenBtn.disabled = false;
            listenBtn.textContent = '🔊 Nghe giọng chuẩn';
        }
    };

    sampleBtn.onclick = () => {
        textEl.value = allSamples[flatSampleIdx % allSamples.length];
        flatSampleIdx += 1;
        renderChunkPreview();
        textEl.focus();
    };

    const cleanup = () => {
        if (tickId) { clearInterval(tickId); tickId = null; }
        if (stream) { stream.getTracks().forEach(t => t.stop()); stream = null; }
        recordBtn.classList.remove('recording');
    };

    function renderAssessment(data) {
        const metrics = [
            { label: 'Tổng điểm', val: data.overall },
            { label: 'Chính xác', val: data.accuracy },
            { label: 'Trôi chảy', val: data.fluency },
            { label: 'Ngữ điệu', val: data.prosody },
            { label: 'Đầy đủ', val: data.completeness }
        ];
        const weakWords = (data.words || []).filter(w =>
            w.errorType === 'Omission' || w.errorType === 'Mispronunciation' || (w.score != null && w.score < 78)
        );

        // Collect unique weak phoneme tips in Vietnamese
        const seenPhonemes = new Set();
        const ipaTips = [];
        for (const w of weakWords) {
            for (const p of w.phonemes || []) {
                if (p.score != null && p.score < 75 && !seenPhonemes.has(p.phoneme)) {
                    const tip = getPhonemeTip(p.phoneme);
                    if (tip) {
                        seenPhonemes.add(p.phoneme);
                        ipaTips.push({ phoneme: p.phoneme, word: w.word, tip });
                    }
                }
            }
        }

        const stars = (data.overall ?? 0) >= 85 ? '⭐ ⭐ ⭐ Xuất sắc!'
            : (data.overall ?? 0) >= 70 ? '⭐ ⭐ Khá tốt — sửa thêm vài âm là vượt 85!'
                : '⭐ Nghe giọng mẫu 0.85× rồi đọc chậm từng Sound-Block nhé!';

        resultEl.innerHTML = `
            <div class="pron-star-banner">${stars}</div>
            <div class="pron-scores">
                ${metrics.map(m => `
                    <div class="pron-score-card ${scoreTone(m.val)}">
                        <span>${m.label}</span>
                        <strong>${m.val != null ? m.val : '—'}</strong>
                    </div>`).join('')}
            </div>
            <div class="pron-heatmap-head">
                <strong>Chi tiết từng từ (bấm vào từ để xem từng âm vị / IPA &amp; nghe lại):</strong>
                <span class="pron-legend"><i class="dot good"></i> ≥80 · <i class="dot mid"></i> 60–79 · <i class="dot bad"></i> &lt;60</span>
            </div>
            <div class="pron-words" lang="en">
                ${(data.words || []).map((w, idx) => {
                    const isOmit = w.errorType === 'Omission';
                    const isInsert = w.errorType === 'Insertion';
                    const tone = isOmit ? 'omit' : isInsert ? 'mid' : scoreTone(w.score);
                    const badge = isOmit ? 'thiếu' : isInsert ? 'dư' : (w.score ?? '');
                    return `<button type="button" class="pron-word ${tone}" data-idx="${idx}" title="${escapeHtml(w.errorType)}">
                        <span>${escapeHtml(w.word)}</span><small>${badge}</small>
                    </button>`;
                }).join('')}
            </div>
            <div id="pron-word-detail" class="pron-word-detail" hidden></div>
            ${weakWords.length ? `
                <div class="pron-weak-box">
                    <div class="pron-weak-head">
                        <strong>⚠️ ${weakWords.length} từ Bum cần luyện thêm:</strong>
                        <button type="button" id="pron-listen-weak" class="practice-tts-btn">🔊 Nghe chậm 0.85× các từ yếu</button>
                    </div>
                    <ul class="pron-weak-list">
                        ${weakWords.slice(0, 8).map(w => {
                            const badPh = (w.phonemes || []).filter(p => p.score != null && p.score < 75)
                                .map(p => `/${p.phoneme}/ (${p.score})`).join(', ');
                            const reason = w.errorType === 'Omission' ? 'Bị bỏ sót từ này'
                                : badPh ? `Âm yếu: ${badPh}` : `Điểm chính xác: ${w.score}/100`;
                            return `<li><strong>${escapeHtml(w.word)}</strong> — ${escapeHtml(reason)}</li>`;
                        }).join('')}
                    </ul>
                    ${ipaTips.length ? `
                        <div class="pron-ipa-tips">
                            <strong>💡 Mẹo đặt lưỡi &amp; môi cho các âm yếu:</strong>
                            <ul>
                                ${ipaTips.slice(0, 4).map(t =>
                                    `<li><code>/${escapeHtml(t.phoneme)}/</code> <em>(${escapeHtml(t.word)})</em>: ${escapeHtml(t.tip)}</li>`
                                ).join('')}
                            </ul>
                        </div>` : ''}
                </div>` : '<p class="pron-perfect">🎉 Quá đỉnh! Bum phát âm rõ ràng và chuẩn xác ở tất cả các từ!</p>'}
        `;
        resultEl.hidden = false;

        const detailEl = resultEl.querySelector('#pron-word-detail');
        resultEl.querySelectorAll('.pron-word').forEach(btn => {
            btn.onclick = () => {
                const w = data.words[Number(btn.dataset.idx)];
                if (!w) return;
                resultEl.querySelectorAll('.pron-word.selected').forEach(b => b.classList.remove('selected'));
                btn.classList.add('selected');
                const phHtml = w.phonemes?.length
                    ? w.phonemes.map(p => `<span class="pron-ph ${scoreTone(p.score)}">/${escapeHtml(p.phoneme)}/ <b>${p.score ?? '—'}</b></span>`).join('')
                    : '<span>Không có dữ liệu âm vị (từ bị bỏ sót hoặc dư).</span>';
                const weakTip = (w.phonemes || [])
                    .filter(p => p.score != null && p.score < 78)
                    .map(p => getPhonemeTip(p.phoneme))
                    .find(Boolean);
                detailEl.innerHTML = `
                    <div class="pron-detail-top">
                        <strong>${escapeHtml(w.word)}</strong>
                        <span>Điểm: ${w.score ?? '—'}/100 · ${escapeHtml(w.errorType)}</span>
                        <button type="button" class="practice-tts-btn pron-word-tts">🔊 Nghe từ này (0.85×)</button>
                    </div>
                    <div class="pron-phonemes">${phHtml}</div>
                    ${weakTip ? `<p class="pron-detail-tip">💡 ${escapeHtml(weakTip)}</p>` : ''}
                `;
                detailEl.hidden = false;
                detailEl.querySelector('.pron-word-tts').onclick = () => playModelVoice(w.word, 0.85);
            };
        });

        const weakListenBtn = resultEl.querySelector('#pron-listen-weak');
        if (weakListenBtn) {
            weakListenBtn.onclick = () => {
                const phrase = weakWords.slice(0, 6).map(w => w.word).join('. ');
                playModelVoice(phrase, 0.85);
            };
        }
    }

    recordBtn.onclick = async () => {
        if (busy) return;
        const rawText = textEl.value.trim() || textEl.placeholder.trim();
        if (!textEl.value.trim()) { textEl.value = rawText; renderChunkPreview(); }
        const refText = stripSoundSlashes(rawText);
        if (!refText) return showToast?.('Hãy nhập câu tiếng Anh cần luyện.');

        if (recorder && recorder.state === 'recording') {
            recorder.stop();
            return;
        }
        if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
            return showToast?.('Trình duyệt này không hỗ trợ ghi âm micro.');
        }

        try {
            stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            chunks = [];
            recorder = new MediaRecorder(stream);
            const startedAt = Date.now();

            recorder.ondataavailable = e => { if (e.data?.size) chunks.push(e.data); };
            recorder.onstop = async () => {
                const rawMime = recorder?.mimeType || 'audio/webm';
                recorder = null;
                cleanup();
                if (!chunks.length) {
                    recordBtn.textContent = '🎙️ Bắt đầu đọc';
                    return;
                }
                const rawBlob = new Blob(chunks, { type: rawMime });
                chunks = [];
                if (playbackUrl) URL.revokeObjectURL(playbackUrl);
                playbackUrl = URL.createObjectURL(rawBlob);
                playbackEl.src = playbackUrl;
                if (compareBox) compareBox.hidden = false;
                if (userWrap) userWrap.hidden = false;

                busy = true;
                recordBtn.disabled = true;
                recordBtn.textContent = '⏳ Đang chấm điểm...';
                statusEl.textContent = 'Đang chuyển WAV 16kHz & gửi Azure AI Speech...';

                try {
                    const wavBlob = await encodeBlobToWav16k(rawBlob);
                    const res = await fetch('/api/pronunciation', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'audio/wav',
                            'X-Reference-Text': encodeURIComponent(refText)
                        },
                        body: wavBlob
                    });
                    const data = await res.json().catch(() => ({}));
                    if (!res.ok || !data.success) {
                        statusEl.textContent = data.error || 'Không thể chấm phát âm.';
                        showToast?.(data.error || 'Lỗi chấm phát âm Azure Speech.');
                        return;
                    }
                    statusEl.textContent = `Hoàn tất · Tổng điểm: ${data.overall ?? '—'}/100`;
                    renderAssessment(data);
                    saveScoreToHistory(data, refText);
                    window.recordStudyActivity?.('pronunciation');
                } catch (err) {
                    statusEl.textContent = `Lỗi: ${err.message}`;
                    showToast?.(`Lỗi xử lý âm thanh: ${err.message}`);
                } finally {
                    busy = false;
                    recordBtn.disabled = false;
                    recordBtn.textContent = '🎙️ Đọc lại lần nữa';
                }
            };

            recorder.start();
            recordBtn.classList.add('recording');
            recordBtn.textContent = '⏹ Dừng & Chấm điểm';
            statusEl.textContent = 'Đang ghi âm… Hãy đọc đều nhịp theo các cụm Sound-Block.';
            clockEl.textContent = '00:00';
            tickId = setInterval(() => {
                const sec = Math.floor((Date.now() - startedAt) / 1000);
                clockEl.textContent = `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
                if (sec >= 45 && recorder?.state === 'recording') recorder.stop();
            }, 250);
        } catch {
            cleanup();
            recordBtn.textContent = '🎙️ Bắt đầu đọc';
            showToast?.('Không truy cập được micro. Hãy cấp quyền micro cho trình duyệt.');
        }
    };

    return {
        loadText(text) {
            if (!text) return;
            textEl.value = String(text).trim().slice(0, 1500);
            renderChunkPreview();
            textEl.focus();
        }
    };
}
