// Bum Study Hub (Phase 3) - 2-Library Transcript & Audio Hub (R2 90-day Audio + Playlist + A-B Loop + Blind Mode + Inline Retell)
// Zero free-form Gemini Chat — uses /api/transcript (cached in D1), /api/retell (inline storytelling review), /api/transcribe (STT).

const MAX_TRANSCRIPT_WORDS = 3000;
const BATCH_MAX_CHARS = 5500;
const BATCH_MAX_TURNS = 60;
const AUDIO_MAX_BYTES = 15 * 1024 * 1024;

function transcriptBatches(text) {
    const batches = [];
    const turns = text.trim().split(/\n(?=\s*\n|[ \t]*(?:\d{1,2}:\d\d(?::\d\d)?\s*)?[\p{L}\d ._'’()-]{1,32}[:：]\s)/u);
    let batch = [], length = 0;
    for (let turn of turns) {
        turn = turn.trim();
        while (turn) {
            let end = Math.min(turn.length, BATCH_MAX_CHARS);
            if (end < turn.length) {
                const head = turn.slice(0, end);
                const sentence = Math.max(head.lastIndexOf('. '), head.lastIndexOf('? '), head.lastIndexOf('! '));
                const boundary = Math.max(head.lastIndexOf('\n'), head.lastIndexOf(' '));
                end = sentence > 2000 ? sentence + 1 : boundary > 0 ? boundary : end;
            }
            if (batch.length && (length + end > BATCH_MAX_CHARS || batch.length === BATCH_MAX_TURNS)) {
                batches.push(batch);
                batch = [];
                length = 0;
            }
            batch.push(turn.slice(0, end));
            length += end;
            turn = turn.slice(end).trimStart();
        }
    }
    if (batch.length) batches.push(batch);
    return batches;
}

function normalizeLessonCode(text) {
    if (!text) return '';
    const s = String(text);
    const st = s.match(/\b(?:short\s*story|story)\s*#?(\d{1,3})\b/i);
    if (st) return `Short Story ${Number(st[1])}`;
    const conv = s.match(/\b(?:unit|week|de|exam|test)\s*#?(\d{1,3})\b/i);
    if (conv) return `${conv[0].trim()}`;
    return '';
}

function setupTranscript({ showToast, study, openPronunciation }) {
    const get = name => document.getElementById(`lesson-${name}`);
    const input = get('input'), source = get('source'), results = get('results');
    const run = get('run'), stop = get('stop'), copy = get('copy'), status = get('status');
    const sample = get('sample'), clear = get('clear');
    const saved = get('saved'), filter = get('filter');
    const composer = get('composer'), newBtn = get('new-btn'), composerClose = get('composer-close');
    const catTabs = [...document.querySelectorAll('.lesson-cat-tab')];
    const catPicks = [...document.querySelectorAll('.lesson-cat-pick')];
    const lessonPickerWrap = get('study-picker'), lessonSelect = get('study-select');
    const audioOnlyBtn = get('audio-only'), playlistBtn = get('playlist-btn');
    const customTitle = get('custom-title');
    const audioFile = get('audio-file'), audioName = get('audio-name'), audioClear = get('audio-clear');
    const audioBar = get('audio-bar'), audioPlayer = get('audio-player');
    const audioNow = get('audio-now'), audioNextBtn = get('audio-next'), blindToggle = get('blind-toggle');
    const audioBack = get('audio-back'), audioFwd = get('audio-fwd'), audioAb = get('audio-ab');
    const audioRepeat = get('audio-repeat'), audioPlayCount = get('audio-playcount'), audioDelete = get('audio-delete');
    const audioVolume = get('audio-volume'), audioVolLabel = get('audio-vol-label');
    const speedBtns = [...document.querySelectorAll('.lesson-speed-btn')];
    if (!input || !results) return { open: () => {} };

    const STEP_LABELS = ['C1', 'C2', 'N1', 'N2'];
    const STEP_TITLES = ['Chép lần 1', 'Chép lần 2', 'Nghe lại lần 1', 'Nghe lại lần 2'];

    const savedVol = Number(localStorage.getItem('bum-hub:lesson-audio-vol'));
    if (!Number.isNaN(savedVol) && savedVol >= 0 && savedVol <= 1) {
        audioVolume.value = String(savedVol);
        audioVolLabel.textContent = `${Math.round(savedVol * 100)}%`;
        audioPlayer.volume = savedVol;
    }

    let batches = [], completed = [], request, recordId, stored = 0, items = [];
    let pendingAudio = null, previewUrl = null, overLimit = false, playCount = 1;
    let loopA = null, loopB = null;
    let activeCat = 'exam';
    let composerCat = 'exam';
    let audioOnly = false;
    let playingId = null;
    let playlist = [];
    let playlistIdx = -1;
    let loadedList = false;

    const fmtTime = sec => {
        const s = Math.max(0, Math.floor(sec || 0));
        return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
    };

    const element = (tag, text, className) => {
        const node = document.createElement(tag);
        if (text) node.textContent = text;
        if (className) node.className = className;
        return node;
    };

    const displayTitleOf = item => learningStore.get(`title:${item.id}`) || item.title;

    function metaOf(item) {
        const storedMeta = learningStore.get(`tmeta:${item.id}`);
        if (storedMeta && (storedMeta.cat === 'exam' || storedMeta.cat === 'other' || storedMeta.cat === 'toeic')) {
            const normalizedCat = storedMeta.cat === 'other' ? 'other' : 'exam';
            return { cat: normalizedCat, lesson: storedMeta.lesson || normalizeLessonCode(displayTitleOf(item)) };
        }
        const title = displayTitleOf(item);
        const lesson = normalizeLessonCode(title);
        const looksStudy = Boolean(lesson) || /\b(story|exam|unit|week|đề)\b/i.test(title);
        return { cat: looksStudy ? 'exam' : 'other', lesson };
    }

    function populateLessonSelect(selectedLesson = '') {
        if (!lessonSelect) return;
        const { map, list, nextIdx } = typeof getTodayListenMap === 'function'
            ? getTodayListenMap() : { map: new Map(), list: [], nextIdx: 0 };
        lessonSelect.replaceChildren();
        lessonSelect.append(new Option('— Gắn mã bài học (tùy chọn) —', ''));
        if (map.size) {
            const gToday = document.createElement('optgroup');
            gToday.label = '⭐ Lịch nghe hôm nay của Bum';
            for (const [name, role] of map.entries()) {
                gToday.append(new Option(`${name} (${role})`, name));
            }
            lessonSelect.append(gToday);
        }
        if (list.length) {
            const gNear = document.createElement('optgroup');
            gNear.label = 'Bài nghe lân cận';
            const from = Math.max(0, nextIdx - 6);
            const to = Math.min(list.length - 1, nextIdx + 12);
            for (let i = from; i <= to; i++) {
                if (!map.has(list[i])) gNear.append(new Option(list[i], list[i]));
            }
            lessonSelect.append(gNear);
        }
        if (selectedLesson && ![...lessonSelect.options].some(o => o.value === selectedLesson)) {
            lessonSelect.append(new Option(selectedLesson, selectedLesson));
        }
        lessonSelect.value = selectedLesson || '';
    }

    function setComposerCat(cat, lesson = '') {
        composerCat = cat === 'other' ? 'other' : 'exam';
        catPicks.forEach(b => b.classList.toggle('active', b.dataset.pick === composerCat));
        if (lessonPickerWrap) lessonPickerWrap.hidden = composerCat !== 'exam';
        if (composerCat === 'exam') populateLessonSelect(lesson);
    }

    function saveMeta(id) {
        if (!id) return;
        const lesson = composerCat === 'exam'
            ? (lessonSelect?.value || normalizeLessonCode(customTitle.value.trim()) || '')
            : '';
        learningStore.set(`tmeta:${id}`, { cat: composerCat, ...(lesson ? { lesson } : {}) });
    }

    function saveCustomTitle(id) {
        if (!id) return;
        const val = customTitle.value.trim();
        learningStore.set(`title:${id}`, val || null);
    }

    function resetABLoop() {
        loopA = loopB = null;
        audioAb.textContent = 'A–B';
        audioAb.setAttribute('aria-pressed', 'false');
    }

    function updateRepeatBadge() {
        const target = Number(audioRepeat.value || 1);
        if (target === 0) audioPlayCount.textContent = 'Đang lặp vô hạn';
        else if (target > 1) audioPlayCount.textContent = `Lượt ${playCount}/${target}`;
        else audioPlayCount.textContent = '';
    }

    function stopPlaylist() {
        playlist = [];
        playlistIdx = -1;
        playlistBtn?.setAttribute('aria-pressed', 'false');
        if (playlistBtn) playlistBtn.textContent = '▶ Phát nối tiếp';
        if (audioNextBtn) audioNextBtn.hidden = true;
    }

    function updateNowPlayingLabel(title) {
        if (!audioNow) return;
        if (playlist.length && playlistIdx >= 0) {
            audioNow.textContent = `📻 Playlist (${playlistIdx + 1}/${playlist.length}): ${title}`;
            if (audioNextBtn) audioNextBtn.hidden = playlist.length < 2;
        } else {
            audioNow.textContent = title ? `🎵 ${title}` : '🎵 Audio đính kèm';
            if (audioNextBtn) audioNextBtn.hidden = true;
        }
    }

    function revokePreview() {
        if (previewUrl) { URL.revokeObjectURL(previewUrl); previewUrl = null; }
    }

    function hideAudioPlayer() {
        revokePreview();
        resetABLoop();
        stopPlaylist();
        playingId = null;
        audioPlayer.pause();
        audioPlayer.removeAttribute('src');
        audioPlayer.load();
        audioBar.hidden = true;
        showHistory();
    }

    function showAudioPlayer(src, title = '', id = null) {
        resetABLoop();
        playingId = id;
        audioPlayer.src = src;
        audioPlayer.playbackRate = Number(speedBtns.find(b => b.classList.contains('active'))?.dataset.rate || 1);
        audioPlayer.volume = Number(audioVolume.value ?? 1);
        audioPlayer.loop = Number(audioRepeat.value || 1) === 0;
        playCount = 1;
        updateRepeatBadge();
        updateNowPlayingLabel(title);
        audioBar.hidden = false;
        showHistory();
    }

    async function playItemAudio(item, autoPlay = true) {
        const title = displayTitleOf(item);
        if (playingId === item.id && audioPlayer.src && !audioBar.hidden) {
            if (audioPlayer.paused) audioPlayer.play().catch(() => {});
            else audioPlayer.pause();
            showHistory();
            return;
        }
        const src = `/api/transcript/audio/${item.id}`;
        try {
            const probe = await fetch(src, { headers: { Range: 'bytes=0-0' } });
            if (!probe.ok && probe.status !== 206) {
                learningStore.set(`has_audio:${item.id}`, null);
                showHistory();
                return showToast?.('File audio này đã hết hạn hoặc bị xóa.');
            }
            learningStore.set(`has_audio:${item.id}`, true);
            showAudioPlayer(src, title, item.id);
            if (autoPlay) audioPlayer.play().catch(() => {});
        } catch {
            showToast?.('Không thể phát audio lúc này.');
        }
    }

    async function uploadAudio(id, file) {
        if (!id || !file) return;
        const type = file.type && file.type.startsWith('audio/') ? file.type : 'audio/mpeg';
        const res = await fetch(`/api/transcript/audio/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': type },
            body: file
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.success) throw new Error(data.error || 'Không tải lên được file âm thanh.');
        learningStore.set(`has_audio:${id}`, true);
        pendingAudio = null;
        audioFile.value = '';
        audioName.textContent = `${file.name} (đã lưu R2 · 90 ngày)`;
        audioClear.hidden = true;
        revokePreview();
        showAudioPlayer(`/api/transcript/audio/${id}?t=${Date.now()}`, customTitle.value.trim() || file.name, id);
        showHistory();
    }

    async function loadSavedAudio(id, title = '') {
        if (!id) return hideAudioPlayer();
        try {
            const res = await fetch(`/api/transcript/audio/${id}`, { headers: { Range: 'bytes=0-0' } });
            if (res.ok || res.status === 206) {
                learningStore.set(`has_audio:${id}`, true);
                showAudioPlayer(`/api/transcript/audio/${id}`, title, id);
                audioName.textContent = 'Đã đính kèm audio (lưu trên R2 · tự xóa sau 90 ngày)';
                audioClear.hidden = true;
            } else {
                learningStore.set(`has_audio:${id}`, null);
                if (playingId === id) hideAudioPlayer();
            }
        } catch {
            if (playingId === id) hideAudioPlayer();
        }
    }

    function highlight(original, terms, glossary) {
        const paragraph = element('p');
        const normalize = text => text.replace(/[’‘]/g, "'").toLowerCase();
        const key = text => normalize(text.trim()).replace(/\s+/g, ' ');
        const lookup = new Map((terms || []).map(term => [key(term.quote), term]));
        const phrases = [...lookup.keys()].filter(Boolean).sort((a, b) => b.length - a.length);
        if (!phrases.length) {
            paragraph.textContent = original;
            return paragraph;
        }
        const pattern = phrases.map(s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replaceAll(' ', '\\s+')).join('|');
        const wordChar = /[\p{L}\p{N}]/u;
        let offset = 0;
        for (const match of original.replace(/[’‘]/g, "'").matchAll(new RegExp(pattern, 'giu'))) {
            const start = match.index, end = start + match[0].length;
            if (wordChar.test(original[start - 1] || '') || wordChar.test(original[end] || '')) continue;
            const term = lookup.get(key(match[0]));
            if (!term) continue;
            const id = `${key(term.quote)}:${term.meaning}`;
            if (!glossary.has(id)) {
                const card = element('details', '', 'lesson-term');
                const heading = element('summary');
                heading.append(element('span', term.kind, `lesson-tag ${term.kind}`),
                    element('strong', original.slice(start, end)), ` — ${term.meaning}`);
                const save = study.transcriptButton(original, start, end, {
                    meaning: term.meaning, plain: term.replacement, example: term.example
                });
                card.append(heading, element('p', `Nói đơn giản (A2): ${term.replacement}`),
                    element('p', term.example, 'lesson-example'), save);
                glossary.set(id, card);
            }
            const button = element('button', '', `lesson-highlight ${term.kind}`);
            button.type = 'button';
            button.title = `${term.kind} · ${term.meaning}`;
            button.append(element('strong', original.slice(start, end)));
            const openGlossary = () => {
                if (!window.getSelection().isCollapsed) return;
                const card = glossary.get(id);
                card.open = true;
                card.firstChild.focus({ preventScroll: true });
                card.scrollIntoView({ block: 'center' });
            };
            let clickTimer;
            button.onclick = event => {
                clearTimeout(clickTimer);
                if (!event.detail) openGlossary();
                else if (event.detail === 1) clickTimer = setTimeout(openGlossary, 260);
            };
            paragraph.append(original.slice(offset, start), button);
            offset = end;
        }
        paragraph.append(original.slice(offset));
        return paragraph;
    }

    function renderPart(lesson, passages, number) {
        const section = element('article', '', 'lesson-part');
        if (batches.length > 1) section.append(element('h2', `Phần ${number} / ${batches.length}`));
        const glossary = new Map();
        const compare = element('div', '', 'lesson-compare');
        compare.lang = 'en';
        (lesson.passages || []).forEach((part, i) => {
            const original = highlight(passages[i] || '', part.terms, glossary);
            const simple = element('p', part.simple);
            original.prepend(element('span', 'Bản gốc', 'lesson-label'));
            simple.prepend(element('span', 'Plain English · A2–B1', 'lesson-label'));
            compare.append(original, simple);
        });
        section.append(compare);

        if (glossary.size) {
            section.append(element('h3', `Từ vựng & thành ngữ B1–B2 đáng học · ${glossary.size}`),
                element('p', 'Bấm vào cụm in đậm để xem nghĩa, cách nói đơn giản và lưu 1 chạm vào FSRS.', 'subtitle'),
                ...glossary.values());
        } else {
            section.append(element('p', 'Đoạn này từ vựng khá cơ bản (A1–A2).', 'subtitle'));
        }

        const chunkedText = (lesson.passages || []).map(part => part.chunked).filter(Boolean).join('\n');
        const practice = element('details', '', 'lesson-practice');
        practice.append(element('summary', '🧱 Chunked Transcript · Luyện đọc theo cụm Sound-Block'));
        practice.append(element('p', chunkedText, 'lesson-chunks'));
        const pronBtn = element('button', '🎯 Chấm phát âm đoạn này (Azure)', 'practice-tts-btn');
        pronBtn.type = 'button';
        pronBtn.onclick = () => openPronunciation?.(chunkedText.slice(0, 1450));
        practice.append(pronBtn);

        if (lesson.phrases?.length) {
            const phrases = element('ul');
            for (const phrase of lesson.phrases) phrases.append(element('li', phrase));
            practice.append(phrases);
        }
        if (lesson.question) {
            practice.append(element('strong', 'Câu hỏi luyện phản xạ'), element('p', lesson.question));
        }
        section.append(practice);

        // Inline Storytelling Retell Box powered by /api/retell (ZERO free Chat!)
        const retell = element('details', '', 'lesson-retell');
        retell.append(element('summary', '🎬 Kể lại câu chuyện (3–4 câu · Storytelling A2→B1)'));
        const retellBody = element('div', '', 'lesson-retell-body');
        retellBody.append(element('p', 'Cảnh 1 (Ai / Ở đâu) ➔ Cảnh 2 (Chuyện gì xảy ra) ➔ Cảnh 3 (Cách giải quyết) ➔ Câu 4 (Cảm nhận của Bum)', 'subtitle'));

        const inputRow = element('div', '', 'lesson-retell-input-row');
        const textarea = element('textarea', '', 'lesson-retell-textarea');
        textarea.rows = 3;
        textarea.lang = 'en';
        textarea.placeholder = 'Tự kể lại đoạn vừa nghe trong 3–4 câu tiếng Anh đơn giản (hoặc bấm 🎙️ để nói)…';
        const draftKey = () => recordId ? `bum-hub:retell:${recordId}:${number}` : null;
        const savedDraft = draftKey() ? localStorage.getItem(draftKey()) : '';
        if (savedDraft) textarea.value = savedDraft;
        textarea.oninput = () => {
            const k = draftKey();
            if (k) { try { localStorage.setItem(k, textarea.value); } catch { /* ignore */ } }
        };
        inputRow.append(textarea);
        if (typeof window.createVoiceInputButton === 'function') {
            inputRow.append(window.createVoiceInputButton(textarea, showToast));
        }

        const passageText = passages.join('\n').slice(0, 3500);
        const feedbackEl = element('div', '', 'dp-oreo-feedback');
        feedbackEl.hidden = true;

        const callRetell = async (mode) => {
            const story = textarea.value.trim();
            if (mode === 'review' && !story) {
                showToast?.('Hãy gõ hoặc bấm 🎙️ kể lại 3–4 câu trước khi chấm.');
                textarea.focus();
                return;
            }
            feedbackEl.hidden = false;
            feedbackEl.textContent = mode === 'sample'
                ? '✨ Gemini đang viết bài kể mẫu 3–4 câu A2→B1 có Sound-Block…'
                : '🤖 Gemini đang chấm bài kể của Bum…';
            try {
                const res = await fetch('/api/retell', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ mode, source: passageText, attempt: story })
                });
                const data = await res.json().catch(() => ({}));
                if (!res.ok || !data.success) throw new Error(data.error || 'Không kết nối được Gemini.');
                feedbackEl.innerHTML = window.marked ? window.marked.parse(data.text) : `<pre>${escapeHtml(data.text)}</pre>`;
                window.recordStudyActivity?.('transcript-retell');
            } catch (err) {
                feedbackEl.textContent = `⚠️ ${err.message}`;
            }
        };

        const actions = element('div', '', 'lesson-retell-actions');
        const gradeBtn = element('button', '🤖 Chấm bài kể của Bum', 'banner-action-btn');
        gradeBtn.type = 'button';
        gradeBtn.onclick = () => callRetell('review');

        const modelBtn = element('button', '✨ AI tạo bài kể mẫu');
        modelBtn.type = 'button';
        modelBtn.onclick = () => callRetell('sample');

        actions.append(gradeBtn, modelBtn);
        retellBody.append(inputRow, actions, feedbackEl);
        retell.append(retellBody);
        section.append(retell);

        results.append(section);
        if (glossary.size) study.checkTranscript(number === 1);
    }

    function updateControls() {
        const busy = Boolean(request);
        const done = batches.length > 0 && completed.length === batches.length;
        input.readOnly = busy;
        run.hidden = busy || (done && stored === completed.length);
        run.disabled = !batches.length || overLimit;
        run.textContent = stored < completed.length ? 'Thử lưu lại' :
            completed.length ? 'Tiếp tục phân tích' : '✨ Phân tích với Gemini';
        stop.hidden = !busy;
        copy.hidden = !done;
        sample.disabled = busy || !!input.value.trim();
        clear.disabled = busy || !input.value;
    }

    function reset() {
        batches = transcriptBatches(input.value);
        recordId = null;
        stored = 0;
        completed = [];
        results.replaceChildren();
        status.textContent = '';
        status.classList.remove('lesson-error');
        const words = input.value.match(/\S+/g)?.length || 0;
        overLimit = words > MAX_TRANSCRIPT_WORDS;
        get('count').textContent = words ? `${words.toLocaleString('vi-VN')} / ${MAX_TRANSCRIPT_WORDS.toLocaleString('vi-VN')} từ · ${batches.length} phần` : '';
        if (overLimit) {
            status.textContent = `Transcript đang có ${words.toLocaleString('vi-VN')} từ (tối đa ${MAX_TRANSCRIPT_WORDS.toLocaleString('vi-VN')} từ/bài). Hãy cắt ngắn hơn trước khi phân tích.`;
            status.classList.add('lesson-error');
        }
        if (!pendingAudio && !playingId) hideAudioPlayer();
        updateControls();
    }

    function restore(record) {
        input.value = record.source;
        pendingAudio = null;
        audioFile.value = '';
        audioName.textContent = '';
        audioClear.hidden = true;
        reset();
        recordId = record.id;
        for (const { lesson, passages, part } of record.parts) {
            renderPart(lesson, passages, part);
            completed.push(lesson);
        }
        stored = completed.length;
        const savedTitle = learningStore.get(`title:${record.id}`) || '';
        customTitle.value = savedTitle;
        const meta = metaOf({ id: record.id, title: savedTitle || record.source.slice(0, 110) });
        setComposerCat(meta.cat, meta.lesson);
        source.open = false;
        if (composer) composer.hidden = false;
        status.textContent = `Đã mở ${stored}/${record.total} phần từ cache D1 (không tốn lượt gọi Gemini).`;
        loadSavedAudio(record.id, savedTitle || record.source.slice(0, 70));
        updateControls();
        results.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    function filteredItems() {
        const query = filter.value.trim().toLowerCase();
        const { map: todayMap } = typeof getTodayListenMap === 'function' ? getTodayListenMap() : { map: new Map() };
        const enriched = items.map(item => {
            const title = displayTitleOf(item);
            const meta = metaOf(item);
            const hasAudio = !!learningStore.get(`has_audio:${item.id}`);
            const todayRole = meta.cat === 'exam'
                ? (todayMap.get(meta.lesson) || todayMap.get(normalizeLessonCode(title)) || null)
                : null;
            return { item, title, meta, hasAudio, todayRole };
        });

        const examCount = enriched.filter(e => e.meta.cat === 'exam').length;
        const otherCount = enriched.filter(e => e.meta.cat === 'other').length;
        const cExam = document.getElementById('cat-count-exam');
        const cOther = document.getElementById('cat-count-other');
        const cAll = document.getElementById('cat-count-all');
        if (cExam) cExam.textContent = String(examCount);
        if (cOther) cOther.textContent = String(otherCount);
        if (cAll) cAll.textContent = String(enriched.length);

        const list = enriched.filter(e => {
            if (activeCat !== 'all' && e.meta.cat !== activeCat) return false;
            if (audioOnly && !e.hasAudio) return false;
            if (query && !e.title.toLowerCase().includes(query) &&
                !e.item.title.toLowerCase().includes(query) &&
                !(e.meta.lesson || '').toLowerCase().includes(query)) return false;
            return true;
        });

        if (activeCat === 'exam') {
            list.sort((a, b) => Number(Boolean(b.todayRole)) - Number(Boolean(a.todayRole)) || (b.item.updated - a.item.updated));
        }
        return list;
    }

    function showHistory() {
        saved.replaceChildren();
        const list = filteredItems();
        for (const { item, title, meta, hasAudio, todayRole } of list) {
            const row = element('div', '', `lesson-history-row ${recordId === item.id ? 'is-open' : ''} ${playingId === item.id ? 'is-playing' : ''}`);

            const playBtn = element('button', playingId === item.id && !audioPlayer.paused ? '⏸' : '▶', `lesson-row-play ${hasAudio ? '' : 'no-audio'}`);
            playBtn.type = 'button';
            playBtn.disabled = !hasAudio;
            playBtn.title = hasAudio ? 'Nghe nhanh audio bài này' : 'Bài này chưa đính kèm audio';
            playBtn.onclick = event => {
                event.stopPropagation();
                stopPlaylist();
                playItemAudio(item, true);
            };

            const open = element('button', '', 'lesson-row-open');
            open.type = 'button';
            const titleLine = element('span', title, 'lesson-row-title');
            if (todayRole) {
                titleLine.prepend(element('span', `⭐ Hôm nay · ${todayRole}`, 'lesson-today-badge'), ' ');
            } else if (meta.lesson && !title.toLowerCase().includes(meta.lesson.toLowerCase())) {
                titleLine.prepend(element('span', meta.lesson, 'lesson-code-badge'), ' ');
            }
            const sub = element('small', `${new Date(item.updated).toLocaleDateString('vi-VN')} · ${item.saved}/${item.total} phần${hasAudio ? ' · 🎵 Audio' : ''}`);
            open.append(titleLine, sub);
            open.onclick = async () => {
                if (request) return;
                request = new AbortController();
                updateControls();
                try {
                    const record = await savedTranscript(item.id);
                    if (!record.parts.length) return showToast?.('Transcript không còn trong lịch sử.');
                    if (!request.signal.aborted) restore(record);
                } catch (e) { showToast?.(e.message); }
                finally { request = null; updateControls(); }
            };

            const catBtn = element('button', meta.cat === 'exam' ? '🎯 Bài học' : '🎙️ Khác', `lesson-row-cat ${meta.cat}`);
            catBtn.type = 'button';
            catBtn.title = 'Đổi phân loại giữa Bài đang học và Nguồn khác';
            catBtn.onclick = event => {
                event.stopPropagation();
                const nextCat = meta.cat === 'exam' ? 'other' : 'exam';
                learningStore.set(`tmeta:${item.id}`, {
                    cat: nextCat,
                    ...(nextCat === 'exam' && meta.lesson ? { lesson: meta.lesson } : {})
                });
                if (recordId === item.id) setComposerCat(nextCat, meta.lesson);
                showHistory();
            };

            const steps = element('div', '', 'lesson-step-group');
            STEP_LABELS.forEach((label, idx) => {
                const key = `tstep:${item.id}:${idx}`;
                const btn = element('button', label, 'lesson-step-btn');
                btn.type = 'button';
                btn.title = STEP_TITLES[idx];
                const active = !!learningStore.get(key);
                btn.setAttribute('aria-pressed', String(active));
                btn.onclick = event => {
                    event.stopPropagation();
                    const next = btn.getAttribute('aria-pressed') !== 'true';
                    btn.setAttribute('aria-pressed', String(next));
                    learningStore.set(key, next ? true : null);
                };
                steps.append(btn);
            });

            const remove = element('button', '✕', 'danger lesson-row-del');
            remove.type = 'button';
            remove.title = 'Xóa bài này khỏi lịch sử';
            remove.onclick = async event => {
                event.stopPropagation();
                if (request || !confirm('Xóa bản phân tích này khỏi lịch sử? Các thẻ từ vựng FSRS vẫn được giữ.')) return;
                try {
                    await studyRequest('transcript-delete', { id: item.id });
                    learningStore.set(`title:${item.id}`, null);
                    learningStore.set(`has_audio:${item.id}`, null);
                    learningStore.set(`tmeta:${item.id}`, null);
                    for (let idx = 0; idx < 4; idx++) learningStore.set(`tstep:${item.id}:${idx}`, null);
                    fetch(`/api/transcript/audio/${item.id}`, { method: 'DELETE' }).catch(() => {});
                    if (recordId === item.id) { customTitle.value = ''; reset(); }
                    if (playingId === item.id) hideAudioPlayer();
                    items = items.filter(t => t.id !== item.id);
                    showHistory();
                } catch (e) { showToast?.(e.message); }
            };

            row.append(playBtn, open, catBtn, steps, remove);
            saved.append(row);
        }

        if (!saved.childElementCount) {
            const msg = !items.length
                ? 'Chưa có bài transcript nào. Bấm "＋ Thêm bài mới" để dán đoạn hội thoại hoặc video YouTube đầu tiên cho Bum!'
                : activeCat === 'exam'
                    ? 'Chưa có bài nào trong kho Bài đang học (có thể đổi nhãn ở tab Tất cả).'
                    : 'Không tìm thấy bài phù hợp với bộ lọc hiện tại.';
            saved.append(element('p', msg, 'lesson-empty'));
        }
    }

    async function refreshLibrary() {
        if (!loadedList) saved.textContent = 'Đang tải danh sách…';
        try {
            items = (await studyRequest('transcripts', {})).items || [];
            loadedList = true;
            if (activeCat === 'exam' && items.length && !items.some(i => metaOf(i).cat === 'exam')) {
                setActiveCat('all');
            } else {
                showHistory();
            }
            if (!items.length && composer) composer.hidden = false;
        } catch (e) {
            saved.textContent = e.message;
        }
    }

    function setActiveCat(cat) {
        activeCat = cat;
        catTabs.forEach(btn => {
            const on = btn.dataset.cat === cat;
            btn.classList.toggle('active', on);
            btn.setAttribute('aria-selected', String(on));
        });
        showHistory();
    }

    catTabs.forEach(btn => { btn.onclick = () => setActiveCat(btn.dataset.cat); });
    catPicks.forEach(btn => {
        btn.onclick = () => {
            setComposerCat(btn.dataset.pick, lessonSelect?.value || '');
            if (recordId) { saveMeta(recordId); showHistory(); }
        };
    });
    if (lessonSelect) {
        lessonSelect.onchange = () => {
            const val = lessonSelect.value;
            if (val && !customTitle.value.trim()) customTitle.value = val;
            if (recordId) { saveCustomTitle(recordId); saveMeta(recordId); showHistory(); }
        };
    }

    if (newBtn) {
        newBtn.onclick = () => {
            if (!composer) return;
            const opening = composer.hidden;
            composer.hidden = false;
            if (opening || recordId) {
                input.value = '';
                customTitle.value = '';
                pendingAudio = null;
                audioFile.value = '';
                audioName.textContent = '';
                audioClear.hidden = true;
                setComposerCat(activeCat === 'other' ? 'other' : 'exam', '');
                source.open = true;
                reset();
            }
            composer.scrollIntoView({ behavior: 'smooth', block: 'start' });
            customTitle.focus();
        };
    }
    if (composerClose) composerClose.onclick = () => { if (composer) composer.hidden = true; };
    if (audioOnlyBtn) {
        audioOnlyBtn.onclick = () => {
            audioOnly = !audioOnly;
            audioOnlyBtn.setAttribute('aria-pressed', String(audioOnly));
            showHistory();
        };
    }
    if (playlistBtn) {
        playlistBtn.onclick = () => {
            if (playlist.length) {
                stopPlaylist();
                audioPlayer.pause();
                showHistory();
                return showToast?.('Đã dừng Playlist.');
            }
            const playable = filteredItems().filter(e => e.hasAudio).map(e => e.item);
            if (!playable.length) return showToast?.('Chưa có bài nào có audio trong danh sách đang lọc.');
            playlist = playable;
            playlistIdx = 0;
            playlistBtn.setAttribute('aria-pressed', 'true');
            playlistBtn.textContent = '⏹ Dừng Playlist';
            playItemAudio(playlist[0], true);
            showToast?.(`Đang phát nối tiếp ${playlist.length} bài audio.`);
        };
    }
    if (audioNextBtn) {
        audioNextBtn.onclick = () => {
            if (!playlist.length) return;
            playlistIdx = (playlistIdx + 1) % playlist.length;
            playItemAudio(playlist[playlistIdx], true);
        };
    }
    if (blindToggle) {
        blindToggle.onclick = () => {
            const blind = blindToggle.getAttribute('aria-pressed') !== 'true';
            blindToggle.setAttribute('aria-pressed', String(blind));
            blindToggle.textContent = blind ? '👁 Hiện lại chữ' : '🙈 Ẩn chữ';
            results.classList.toggle('is-blind', blind);
        };
    }

    filter.oninput = showHistory;

    async function saveParts() {
        while (stored < completed.length) {
            status.textContent = `Đang lưu phần ${stored + 1} vào D1…`;
            await studyRequest('transcript-save', {
                id: recordId, part: stored + 1, total: batches.length, source: stored ? undefined : input.value.trim(),
                passages: batches[stored], lesson: completed[stored]
            });
            stored++;
        }
    }

    input.oninput = reset;
    sample.onclick = () => {
        customTitle.value = 'Short Story 1 · Gaming & Morning Routine';
        input.value = `Bum: I tried waking up at six o'clock this morning, but I turned off the alarm and fell back asleep.
Leo: Don't give up! Building a new routine takes practice. Why were you so tired?
Bum: I stayed up late playing Minecraft with my friends, so I ran out of energy during the first class.
Leo: If you put your phone outside your bedroom tonight, you will sleep much better tomorrow.`;
        reset();
        input.focus();
    };

    audioFile.onchange = async () => {
        const file = audioFile.files?.[0];
        if (!file) return;
        if (file.size > AUDIO_MAX_BYTES) {
            audioFile.value = '';
            return showToast?.('File âm thanh tối đa 15 MB. Hãy cắt đoạn ngắn hơn.');
        }
        pendingAudio = file;
        audioName.textContent = `${file.name} (${(file.size / (1024 * 1024)).toFixed(1)} MB)`;
        audioClear.hidden = false;
        revokePreview();
        previewUrl = URL.createObjectURL(file);
        showAudioPlayer(previewUrl, customTitle.value.trim() || file.name, recordId);
        if (recordId) {
            try {
                showToast?.('Đang tải file âm thanh lên R2…');
                await uploadAudio(recordId, file);
                showToast?.('Đã lưu file âm thanh lên R2 (90 ngày).');
            } catch (e) { showToast?.(e.message); }
        }
    };
    audioClear.onclick = () => {
        pendingAudio = null;
        audioFile.value = '';
        audioName.textContent = '';
        audioClear.hidden = true;
        if (!recordId) hideAudioPlayer();
    };
    audioBack.onclick = () => { audioPlayer.currentTime = Math.max(0, (audioPlayer.currentTime || 0) - 5); };
    audioFwd.onclick = () => {
        const dur = Number.isFinite(audioPlayer.duration) ? audioPlayer.duration : Infinity;
        audioPlayer.currentTime = Math.min(dur, (audioPlayer.currentTime || 0) + 5);
    };
    audioAb.onclick = () => {
        if (loopA === null) {
            loopA = audioPlayer.currentTime || 0;
            audioAb.textContent = `A: ${fmtTime(loopA)} → B?`;
            audioAb.setAttribute('aria-pressed', 'true');
        } else if (loopB === null) {
            const now = audioPlayer.currentTime || 0;
            if (Math.abs(now - loopA) < 0.5) return showToast?.('Hãy phát thêm ít nhất 1 giây rồi bấm đặt điểm B.');
            loopB = Math.max(loopA, now);
            loopA = Math.min(loopA, now);
            audioAb.textContent = `🔁 ${fmtTime(loopA)}–${fmtTime(loopB)}`;
            audioPlayer.currentTime = loopA;
            audioPlayer.play().catch(() => {});
        } else {
            resetABLoop();
        }
    };
    audioPlayer.ontimeupdate = () => {
        if (loopA !== null && loopB !== null && audioPlayer.currentTime >= loopB) audioPlayer.currentTime = loopA;
    };
    audioPlayer.onplay = showHistory;
    audioPlayer.onpause = showHistory;

    document.addEventListener('keydown', event => {
        if (audioBar.hidden || !audioPlayer.src || !event.altKey) return;
        if (event.code === 'Space') {
            event.preventDefault();
            if (audioPlayer.paused) audioPlayer.play().catch(() => {});
            else audioPlayer.pause();
        } else if (event.key === 'ArrowLeft') {
            event.preventDefault();
            audioBack.click();
        } else if (event.key === 'ArrowRight') {
            event.preventDefault();
            audioFwd.click();
        }
    });

    speedBtns.forEach(btn => {
        btn.onclick = () => {
            speedBtns.forEach(b => b.classList.toggle('active', b === btn));
            audioPlayer.playbackRate = Number(btn.dataset.rate || 1);
        };
    });
    customTitle.oninput = () => {
        if (recordId) { saveCustomTitle(recordId); saveMeta(recordId); showHistory(); }
    };
    audioVolume.oninput = () => {
        const vol = Number(audioVolume.value);
        audioPlayer.volume = vol;
        audioVolLabel.textContent = `${Math.round(vol * 100)}%`;
        try { localStorage.setItem('bum-hub:lesson-audio-vol', String(vol)); } catch { /* ignore */ }
    };
    audioRepeat.onchange = () => {
        const target = Number(audioRepeat.value || 1);
        audioPlayer.loop = target === 0;
        playCount = 1;
        updateRepeatBadge();
    };
    audioPlayer.onended = () => {
        const target = Number(audioRepeat.value || 1);
        if (target === 0) return;
        if (playCount < target) {
            playCount++;
            updateRepeatBadge();
            audioPlayer.currentTime = 0;
            audioPlayer.play().catch(() => {});
        } else if (playlist.length && playlistIdx >= 0) {
            playCount = 1;
            updateRepeatBadge();
            if (playlistIdx + 1 < playlist.length) {
                playlistIdx += 1;
                playItemAudio(playlist[playlistIdx], true);
            } else {
                stopPlaylist();
                showToast?.('🎉 Đã phát xong toàn bộ Playlist!');
                showHistory();
            }
        } else {
            playCount = 1;
            updateRepeatBadge();
            showHistory();
        }
    };
    audioDelete.onclick = async () => {
        const targetId = playingId || recordId;
        if (targetId) {
            if (!confirm('Xóa file âm thanh đính kèm của bài này?')) return;
            await fetch(`/api/transcript/audio/${targetId}`, { method: 'DELETE' }).catch(() => {});
            learningStore.set(`has_audio:${targetId}`, null);
            showToast?.('Đã xóa file âm thanh.');
        }
        pendingAudio = null;
        audioFile.value = '';
        audioName.textContent = '';
        audioClear.hidden = true;
        hideAudioPlayer();
    };
    clear.onclick = () => {
        input.value = '';
        customTitle.value = '';
        pendingAudio = null;
        audioFile.value = '';
        audioName.textContent = '';
        audioClear.hidden = true;
        hideAudioPlayer();
        reset();
        input.focus();
    };
    copy.onclick = async () => {
        const simple = completed.flatMap(lesson => (lesson.passages || []).map(part => part.simple)).join('\n');
        try {
            await navigator.clipboard.writeText(simple);
            showToast?.('Đã sao chép bản Plain English.');
        } catch {
            window.prompt('Sao chép bản đơn giản:', simple);
        }
    };
    stop.onclick = () => request?.abort();
    run.onclick = async () => {
        if (request || !batches.length) return;
        if (/^https?:\/\/\S+$/i.test(input.value.trim())) {
            status.textContent = 'Hãy dán lời thoại tiếng Anh thay vì đường dẫn video.';
            return;
        }
        request = new AbortController();
        status.classList.remove('lesson-error');
        source.open = false;
        updateControls();
        try {
            if (!recordId) {
                status.textContent = 'Đang kiểm tra cache D1…';
                const bytes = new TextEncoder().encode(input.value.trim());
                if (bytes.length > 800000) throw Error('Transcript quá dài. Hãy chia thành các bài nhỏ hơn.');
                const digest = await crypto.subtle.digest('SHA-256', bytes);
                const id = Array.from(new Uint8Array(digest), n => n.toString(16).padStart(2, '0')).join('');
                const existing = await savedTranscript(id);
                if (existing.parts.length) {
                    const queued = pendingAudio;
                    const typedTitle = customTitle.value.trim();
                    const pickedCat = composerCat;
                    const pickedLesson = lessonSelect?.value || '';
                    restore(existing);
                    if (typedTitle) { customTitle.value = typedTitle; saveCustomTitle(id); }
                    setComposerCat(pickedCat, pickedLesson);
                    saveMeta(id);
                    if (queued) {
                        status.textContent = 'Đang tải file âm thanh đính kèm lên R2…';
                        await uploadAudio(id, queued);
                        status.textContent = 'Đã mở bản phân tích và lưu file âm thanh (90 ngày).';
                    }
                    refreshLibrary();
                } else {
                    recordId = id;
                    saveCustomTitle(id);
                    saveMeta(id);
                    if (pendingAudio) {
                        status.textContent = 'Đang tải file âm thanh lên R2…';
                        await uploadAudio(id, pendingAudio);
                    }
                }
                if (completed.length === batches.length) return;
            }
            await saveParts();
            while (completed.length < batches.length) {
                request.signal.throwIfAborted();
                const i = completed.length;
                status.textContent = `Gemini đang phân tích phần ${i + 1} / ${batches.length}…`;
                const response = await fetch('/api/transcript', {
                    method: 'POST', headers: { 'Content-Type': 'application/json' },
                    signal: request.signal,
                    body: JSON.stringify({
                        passages: batches[i],
                        before: batches[i - 1]?.join('\n').slice(-250),
                        after: batches[i + 1]?.join('\n').slice(0, 250)
                    })
                });
                const lesson = await response.json();
                if (!response.ok || !lesson.success) {
                    status.textContent = lesson.error || 'Không thể phân tích. Hãy thử lại.';
                    status.classList.add('lesson-error');
                    return;
                }
                renderPart(lesson, batches[i], i + 1);
                completed.push(lesson);
                await saveParts();
            }
            status.textContent = 'Đã phân tích và lưu cache vào D1. Mở lại bài này không tốn lượt gọi Gemini.';
            window.recordStudyActivity?.('transcript');
            refreshLibrary();
        } catch (e) {
            status.textContent = request.signal.aborted
                ? 'Đã dừng. Các phần đã phân tích vẫn ở bên dưới.'
                : stored < completed.length ? 'Chưa lưu được. Nhấn Thử lưu lại để giữ kết quả.'
                    : e.message || 'Chưa nhận được kết quả. Kiểm tra kết nối hoặc API key.';
            status.classList.toggle('lesson-error', !request.signal.aborted);
        } finally {
            if (!completed.length) source.open = true;
            request = null;
            updateControls();
        }
    };

    populateLessonSelect();
    reset();
    return {
        open() {
            populateLessonSelect(lessonSelect?.value || '');
            refreshLibrary();
        }
    };
}
