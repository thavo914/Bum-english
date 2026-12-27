// Bum Study Hub (Phase 3) - Teen A2->B1 Listening Schedule & LCS Dictation Mistake Log
// Tailored to DailyDictation Short Stories (A2 -> B1) instead of corporate TOEIC.

// Align words via LCS so a single missed word doesn't shift the rest of the sentence.
function compareDictation(attempt, answer) {
    const words = text => text.toLowerCase().replaceAll('’', "'").match(/[a-z0-9]+(?:'[a-z0-9]+)*/g) || [];
    const heard = words(attempt);
    const expected = words(answer);
    if (!heard.length || !expected.length) return { summary: '', missing: [], extra: [], accuracy: null };

    const lengths = Array.from({ length: heard.length + 1 }, () => new Uint16Array(expected.length + 1));
    for (let i = 1; i <= heard.length; i++) {
        for (let j = 1; j <= expected.length; j++) {
            lengths[i][j] = heard[i - 1] === expected[j - 1]
                ? lengths[i - 1][j - 1] + 1
                : Math.max(lengths[i - 1][j], lengths[i][j - 1]);
        }
    }
    const matched = lengths[heard.length][expected.length];
    const accuracy = Math.round((matched / expected.length) * 100);
    const missing = [], extra = [];
    let i = heard.length, j = expected.length;
    while (i || j) {
        if (i && j && heard[i - 1] === expected[j - 1]) {
            i--;
            j--;
        } else if (!j || (i && lengths[i - 1][j] >= lengths[i][j - 1])) {
            extra.unshift(heard[--i]);
        } else {
            missing.unshift(expected[--j]);
        }
    }
    const summary = [
        missing.length && `❌ Nghe thiếu (${missing.length}): ${missing.join(' · ')}`,
        extra.length && `⚠️ Nghe dư / nhầm (${extra.length}): ${extra.join(' · ')}`
    ].filter(Boolean).join('\n') || '🎉 Chuẩn từng từ 100%!';
    return { summary, missing, extra, accuracy };
}

// DailyDictation Short Stories A2 -> B1 list (Story 1 .. Story 200)
function buildBumListeningList() {
    const list = [];
    for (let i = 1; i <= 200; i++) list.push(`Short Story ${i}`);
    return list;
}

function getTodayListenMap() {
    const map = new Map();
    const list = buildBumListeningList();
    const saved = learningStore.get('listen:schedule');
    const nextIdx = typeof saved?.nextIdx === 'number' && saved.nextIdx >= 0 && saved.nextIdx < list.length
        ? saved.nextIdx : 0;
    const add = (idx, role) => { if (idx >= 0 && idx < list.length) map.set(list[idx], role); };
    add(nextIdx, 'Chép mới');
    add(nextIdx + 1, 'Chép mới');
    add(nextIdx - 2, 'Chép lại');
    add(nextIdx - 1, 'Chép lại');
    add(nextIdx - 4, 'Nghe lại');
    add(nextIdx - 3, 'Nghe lại');
    return { map, list, nextIdx };
}

function setupListeningSchedule(showToast) {
    const panel = document.getElementById('listen-schedule');
    if (!panel) return;
    const metaEl = document.getElementById('listen-sched-meta');
    const gridEl = document.getElementById('listen-sched-grid');
    const prevBtn = document.getElementById('listen-sched-prev');
    const doneBtn = document.getElementById('listen-sched-done');
    const jumpSel = document.getElementById('listen-sched-jump');

    const LIST = buildBumListeningList();
    const STORE_KEY = 'listen:schedule';

    const load = () => {
        const saved = learningStore.get(STORE_KEY);
        const nextIdx = typeof saved?.nextIdx === 'number' && saved.nextIdx >= 0 && saved.nextIdx < LIST.length
            ? saved.nextIdx : 0;
        const checked = saved?.checked && typeof saved.checked === 'object' ? { ...saved.checked } : {};
        return { nextIdx, checked };
    };

    const state = load();
    const save = () => learningStore.set(STORE_KEY, { nextIdx: state.nextIdx, checked: state.checked });

    jumpSel.innerHTML = LIST.map((name, idx) => `<option value="${idx}">${name}</option>`).join('');

    function render() {
        const idx = state.nextIdx;
        const remaining = Math.max(0, LIST.length - idx);
        const newItems = [idx, idx + 1].filter(i => i < LIST.length);
        const reDictItems = [idx - 2, idx - 1].filter(i => i >= 0);
        const listenItems = [idx - 4, idx - 3].filter(i => i >= 0);
        const allIndices = [...newItems, ...reDictItems, ...listenItems];
        const doneCount = allIndices.filter(i => state.checked[i]).length;

        metaEl.textContent = `Tiến độ hôm nay: ${doneCount}/${allIndices.length} bài · Đang ở ${LIST[idx]} (còn ${remaining} bài)`;
        jumpSel.value = String(idx);
        prevBtn.disabled = idx <= 0;
        doneBtn.disabled = idx >= LIST.length - 1;

        const renderGroup = (title, badge, indices) => `
            <div class="listen-sched-col">
                <div class="listen-col-head"><span>${title}</span><small>${badge}</small></div>
                <div class="listen-chip-list">
                    ${indices.length ? indices.map(i => {
                        const checked = Boolean(state.checked[i]);
                        return `<label class="listen-chip ${checked ? 'checked' : ''}">
                            <input type="checkbox" data-idx="${i}" ${checked ? 'checked' : ''}>
                            <span>${LIST[i]}</span>
                        </label>`;
                    }).join('') : '<small class="listen-empty">Sẽ mở sau ngày đầu</small>'}
                </div>
            </div>
        `;

        gridEl.innerHTML =
            renderGroup('✍️ Chép mới', 'Lần 1', newItems) +
            renderGroup('✍️ Chép lại', 'Lần 2', reDictItems) +
            renderGroup('🎧 Nghe lại không chữ', 'Lần 3', listenItems);

        gridEl.querySelectorAll('input[type="checkbox"]').forEach(cb => {
            cb.onchange = () => {
                const i = Number(cb.dataset.idx);
                if (cb.checked) state.checked[i] = true;
                else delete state.checked[i];
                save();
                render();
            };
        });
    }

    prevBtn.onclick = () => {
        state.nextIdx = Math.max(0, state.nextIdx - 2);
        state.checked = {};
        save();
        render();
    };
    doneBtn.onclick = () => {
        state.nextIdx = Math.min(LIST.length - 1, state.nextIdx + 2);
        state.checked = {};
        save();
        window.recordStudyActivity?.('dictation');
        render();
        showToast?.(`🎉 Xong lịch nghe hôm nay! Bài mới tiếp theo: ${LIST[state.nextIdx]}`);
    };
    jumpSel.onchange = () => {
        state.nextIdx = Number(jumpSel.value);
        state.checked = {};
        save();
        render();
    };

    render();
}

function setupDictation({ showToast, openPronunciation }) {
    const attempt = document.getElementById('dictation-attempt');
    const answer = document.getElementById('dictation-answer');
    const result = document.getElementById('dictation-result');
    const saved = document.getElementById('dictation-saved');
    const aiOut = document.getElementById('dictation-ai-feedback');
    const frame = document.getElementById('dictation-frame');
    if (!attempt || !answer) return { open: () => {} };

    function compare() {
        const diff = compareDictation(attempt.value, answer.value);
        if (!diff.summary) {
            result.textContent = '';
            return;
        }
        result.textContent = diff.accuracy != null
            ? `Độ khớp: ${diff.accuracy}%\n${diff.summary}`
            : diff.summary;
    }

    function renderEntries() {
        const entries = learningStore.entries('dict:').reverse().map(([ans, att]) => ({ answer: ans, attempt: att }));
        saved.textContent = '';
        if (!entries.length) {
            saved.innerHTML = '<small class="subtitle">Chưa có câu nghe sai nào được lưu.</small>';
            return;
        }
        for (const entry of entries) {
            const row = document.createElement('div');
            row.className = 'dict-saved-row';
            const open = document.createElement('button');
            open.type = 'button';
            open.className = 'dict-saved-open';
            open.textContent = entry.answer;
            open.title = `Bum đã nghe: ${entry.attempt}`;
            open.onclick = () => {
                attempt.value = entry.attempt;
                answer.value = entry.answer;
                compare();
                attempt.focus();
            };
            const remove = document.createElement('button');
            remove.type = 'button';
            remove.className = 'danger';
            remove.textContent = '✕';
            remove.title = 'Xóa câu này';
            remove.onclick = () => {
                learningStore.set(`dict:${entry.answer}`, null);
                renderEntries();
            };
            row.append(open, remove);
            saved.append(row);
        }
    }

    attempt.oninput = answer.oninput = compare;

    document.getElementById('dictation-clear').onclick = () => {
        attempt.value = answer.value = '';
        if (aiOut) { aiOut.hidden = true; aiOut.textContent = ''; }
        compare();
        attempt.focus();
    };

    document.getElementById('dictation-save').onclick = () => {
        const entry = { attempt: attempt.value.trim(), answer: answer.value.trim() };
        if (!entry.attempt || !entry.answer) return showToast?.('Nhập cả câu Bum nghe được và đáp án gốc.');
        learningStore.set(`dict:${entry.answer}`, entry.attempt);
        window.recordStudyActivity?.('dictation');
        renderEntries();
        showToast?.('Đã lưu vào Sổ nghe sai (đồng bộ D1).');
    };

    document.getElementById('dictation-to-pron').onclick = () => {
        const text = answer.value.trim() || attempt.value.trim();
        if (!text) return showToast?.('Hãy dán đáp án tiếng Anh trước khi chuyển sang Luyện phát âm.');
        openPronunciation?.(text);
    };

    const analyzeBtn = document.getElementById('dictation-analyze');
    if (analyzeBtn && aiOut) {
        analyzeBtn.onclick = async () => {
            const heard = attempt.value.trim();
            const orig = answer.value.trim();
            if (!heard || !orig) return showToast?.('Nhập cả câu Bum nghe được và đáp án gốc.');
            analyzeBtn.disabled = true;
            aiOut.hidden = false;
            aiOut.textContent = '🤖 Đang phân tích vì sao nghe nhầm & chia cụm Sound-Block…';
            try {
                const source = `Dictation listening check (A2->B1). Explain concisely in Vietnamese why a 14-year-old Vietnamese learner might mishear this sentence (linking sounds, weak forms, ending -s/-ed), and split the correct transcript into / Sound Blocks.\nOfficial transcript: "${orig}"`;
                const res = await fetch('/api/retell', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ mode: 'review', source, attempt: `What I heard: "${heard}"` })
                });
                const data = await res.json().catch(() => ({}));
                if (!res.ok || !data.success) throw new Error(data.error || 'Không thể phân tích lúc này.');
                aiOut.innerHTML = window.marked ? window.marked.parse(data.text) : `<pre>${escapeHtml(data.text)}</pre>`;
            } catch (err) {
                aiOut.textContent = `⚠️ ${err.message}`;
            } finally {
                analyzeBtn.disabled = false;
            }
        };
    }

    renderEntries();
    setupListeningSchedule(showToast);

    let frameLoaded = false;
    return {
        open() {
            if (!frameLoaded && frame) {
                frameLoaded = true;
                frame.src = 'https://dailydictation.com/exercises/short-stories';
            }
            renderEntries();
        }
    };
}
