// Bum Study Hub (Phase 2) - Daily Practice 2.0 (25-min Teen Workout A2 -> B1 + Grade 10 Exam Prep)
// Zero free-form Gemini Chat & Zero Gemini Live. Uses /api/retell (single-turn O-R-E-O review/sample) + /api/transcribe (STT).

function speakPracticeText(text, rate = 0.95) {
    if (!('speechSynthesis' in window) || !text) return;
    try {
        window.speechSynthesis.cancel();
        const cleaned = String(text).replace(/\s*\/\s*/g, ' ').replace(/\[Ø\]/g, '').replace(/\s+/g, ' ').trim();
        const utter = new SpeechSynthesisUtterance(cleaned);
        utter.lang = 'en-US';
        utter.rate = rate;
        window.speechSynthesis.speak(utter);
    } catch { /* ignore */ }
}

const BUM_SWITCH_DRILLS = [
    {
        tag: 'Word Formation · Đề vào 10',
        prompt: 'Viết lại dùng tính từ của CARE: "Lucie always takes good care of her personal belongings."',
        hint: 'Lucie is always ... with her personal belongings.',
        answer: 'Lucie is always careful with her personal belongings.',
        note: 'take care of ➔ be careful with (bẫy hay gặp ở bài biến đổi từ loại).'
    },
    {
        tag: 'Điều kiện Loại 1 / Unless · Huế 2026',
        prompt: 'Ghép 2 câu bằng IF theo trục Điều kiện ➔ Kết quả: "You want to stay healthy. You should play sports."',
        hint: 'You will stay healthy if ...',
        answer: 'You will stay healthy if you play sports.',
        note: 'Mệnh đề If dùng Hiện tại đơn (play), mệnh đề chính dùng will + V-inf.'
    },
    {
        tag: 'So sánh kép · Huế 2026',
        prompt: 'Đổi sang cấu trúc The more..., the more...: "She feels more stressful when she works harder."',
        hint: 'The harder ..., the more ...',
        answer: 'The harder she works, the more stressful she feels.',
        note: 'Đặt Nguyên nhân (works harder) ở vế 1, Kết quả (feels more stressful) ở vế 2.'
    },
    {
        tag: 'Đại từ quan hệ · Cần Thơ 2026',
        prompt: 'Ghép 2 câu dùng WHO (không để thừa đại từ she!): "The lady is very kind. She often helps street children."',
        hint: 'The lady who ... is very kind.',
        answer: 'The lady who often helps street children is very kind.',
        note: 'Bẫy phổ biến: đã thay "She" bằng "who" thì tuyệt đối KHÔNG giữ lại "she".'
    },
    {
        tag: 'Nhân – Quả (such...that) · Huế 2026',
        prompt: 'Đổi sang "It is such...that": "The mountain is very high. No one can climb up to the top."',
        hint: 'It is such a high mountain that ...',
        answer: 'It is such a high mountain that no one can climb up to the top.',
        note: 'such + (a/an) + adj + N + that + mệnh đề kết quả.'
    },
    {
        tag: 'Plain English A2 → B1',
        prompt: 'Nói gọn, tự nhiên hơn bằng cụm Sound-Block: "In the morning, I do not eat breakfast because I do not have enough time."',
        hint: 'I often skip breakfast because ...',
        answer: 'I often skip breakfast / because I\'m in a rush / in the morning.',
        note: 'Dùng "skip breakfast" và "in a rush" thay cho cách dịch từng từ tiếng Việt.'
    },
    {
        tag: 'Liên từ cảnh báo · TP.HCM',
        prompt: 'Ghép 2 câu bằng OR (nếu không thì): "Start your homework early. Otherwise, you will sleep late."',
        hint: 'Start your homework early, or ...',
        answer: 'Start your homework early, or you will sleep late.',
        note: 'Câu mệnh lệnh + , or + S + will + V (cảnh báo hậu quả).'
    },
    {
        tag: 'Bẫy ERR-10 (Dự đoán có dấu hiệu)',
        prompt: 'Sửa câu sai: "Look at those dark clouds! It will rain in a few minutes."',
        hint: 'Có dấu hiệu ngay trước mắt ➔ dùng be going to!',
        answer: 'Look at those dark clouds! It is going to rain in a few minutes.',
        note: 'Có bằng chứng nhìn thấy ngay trước mắt ➔ dùng "be going to", không dùng "will".'
    }
];

const BUM_OREO_TOPICS = [
    {
        id: 'gaming',
        label: '🎮 Chơi game & quản lý thời gian',
        question: 'Do you think playing video games is good or bad for middle school students? Explain in 45–75 seconds.',
        mustUse: ['manage my time', 'take a short break', 'focus on homework', 'as a result'],
        outline: [
            'O (Opinion): Nêu thẳng quan điểm — tốt nếu chơi có giới hạn.',
            'R (Reason): Vì giúp giải trí sau giờ học căng thẳng.',
            'E (Example): Kể thói quen của Bum (chơi Minecraft/Roblox 30 phút sau khi xong bài).',
            'O (Outcome): Nhờ vậy vừa vui vừa giữ điểm tốt trên lớp.'
        ]
    },
    {
        id: 'morning',
        label: '⏰ Thói quen buổi sáng khỏe mạnh',
        question: 'What is your ideal morning routine to stay energetic and alert at school?',
        mustUse: ['skip breakfast', 'stay alert', 'energetic', 'first thing in the morning'],
        outline: [
            'O (Opinion): Một buổi sáng gọn gàng giúp cả ngày tỉnh táo.',
            'R (Reason): Vì não cần nước, bữa sáng và vài phút vận động nhẹ.',
            'E (Example): Dậy lúc 6:00, uống nước ấm, ăn sáng đủ chất và không lướt điện thoại.',
            'O (Outcome): Vào lớp không buồn ngủ và tiếp thu bài Toán/Anh nhanh hơn.'
        ]
    },
    {
        id: 'phone',
        label: '📱 Dùng điện thoại khi học bài',
        question: 'Should students keep their smartphones on their study desk while doing homework?',
        mustUse: ['get distracted', 'turn off notifications', 'finish faster', 'instead of'],
        outline: [
            'O (Opinion): Không nên để điện thoại ngay trước mặt khi làm bài.',
            'R (Reason): Vì tin nhắn và video ngắn làm mất tập trung rất nhanh.',
            'E (Example): Để máy ở bàn khác hoặc bật chế độ im lặng trong 25 phút Pomodoro.',
            'O (Outcome): Làm bài xong sớm hơn và có thêm thời gian nghỉ ngơi.'
        ]
    },
    {
        id: 'sport',
        label: '⚽ Môn thể thao yêu thích',
        question: 'What sport or physical activity do you like best, and how does it help you keep in shape?',
        mustUse: ['keep in shape', 'exercise regularly', 'reduce stress', 'spend time with friends'],
        outline: [
            'O (Opinion): Nêu môn thể thao Bum thích nhất (bóng đá, cầu lông, chạy bộ…).',
            'R (Reason): Giúp tăng sức bền và giảm căng thẳng sau giờ ôn thi.',
            'E (Example): Chơi mấy lần/tuần, chơi cùng ai ở đâu.',
            'O (Outcome): Cảm thấy khỏe khoắn, ngủ ngon hơn vào buổi tối.'
        ]
    },
    {
        id: 'tech',
        label: '🤖 Công nghệ & AI trong học tập',
        question: 'How can technology or AI help Grade 9 students prepare for the Grade 10 entrance exam?',
        mustUse: ['look up new words', 'check pronunciation', 'depend too much on', 'useful tool'],
        outline: [
            'O (Opinion): Công nghệ là trợ lý cực hữu ích nếu biết cách dùng đúng.',
            'R (Reason): Giúp tra từ, luyện phát âm chuẩn và ôn từ vựng đúng lịch.',
            'E (Example): Dùng app luyện phát âm mỗi tối 10 phút thay vì học vẹt.',
            'O (Outcome): Tự tin hơn khi đọc hiểu và nói tiếng Anh, nhưng không ỷ lại làm bài hộ.'
        ]
    }
];

function setupDailyPractice({ showToast, openPronunciation, openVocab }) {
    const rootEl = document.getElementById('practice-workspace');
    if (!rootEl) return { open: () => {} };

    const todayStr = new Date().toISOString().slice(0, 10);
    const dayKey = `daily:${todayStr}`;
    const BLOCKS = [
        { id: 0, name: 'Sửa lỗi cũ', mins: 3 },
        { id: 1, name: 'Phản xạ 3s', mins: 6 },
        { id: 2, name: 'Đổi câu Vào 10', mins: 6 },
        { id: 3, name: 'Tự nói O-R-E-O', mins: 7 },
        { id: 4, name: 'Ghi lỗi nhanh', mins: 3 }
    ];

    let activeBlock = 0;
    let doneBlocks = new Set(Array.isArray(learningStore.get(`day:${dayKey}`)) ? learningStore.get(`day:${dayKey}`) : []);
    let timerInterval = null;
    let remainingSec = BLOCKS[0].mins * 60;
    let running = false;
    let deckCards = [];
    let deckLoaded = false;

    // Flashcard state
    let flashIdx = 0;
    let flashRevealed = false;
    let flashCountdown = null;
    const flashRatings = new Map();
    const flashDrafts = new Map();

    // O-R-E-O state
    let oreoIdx = 0;
    let oreoRecorder = null;
    let oreoStream = null;
    let oreoTick = null;
    let oreoAudioUrl = null;
    let oreoTranscriptText = '';
    let oreoFeedbackText = '';
    const oreoUsedChips = new Set();

    const saveDone = () => {
        learningStore.set(`day:${dayKey}`, [...doneBlocks]);
    };

    const stopBlockTimer = () => {
        if (timerInterval) { clearInterval(timerInterval); timerInterval = null; }
        running = false;
    };

    const stopOreoRecorder = () => {
        if (oreoTick) { clearInterval(oreoTick); oreoTick = null; }
        if (oreoRecorder && oreoRecorder.state !== 'inactive') {
            try { oreoRecorder.stop(); } catch { /* ignore */ }
        }
        if (oreoStream) { oreoStream.getTracks().forEach(t => t.stop()); oreoStream = null; }
    };

    const stopFlashCountdown = () => {
        if (flashCountdown) { clearInterval(flashCountdown); flashCountdown = null; }
    };

    async function ensureDeck() {
        if (deckLoaded) return;
        deckLoaded = true;
        try {
            const [starter, saved] = await Promise.all([
                fetch('/api/study/deck').then(r => r.ok ? r.json() : []).catch(() => []),
                fetch('/api/study').then(r => r.ok ? r.json() : { cards: [] }).catch(() => ({ cards: [] }))
            ]);
            const merged = [...(saved?.cards || []).filter(c => !c.archived), ...(Array.isArray(starter) ? starter : [])];
            const seen = new Set();
            const picked = [];
            for (const c of merged) {
                const key = (c.term || '').toLowerCase();
                if (!key || seen.has(key) || (!c.meaning && !c.plain)) continue;
                seen.add(key);
                picked.push(c);
            }
            // Deterministic daily shuffle so Bum gets a fresh 10-card sprint each day
            const seed = Number(todayStr.replace(/-/g, '')) || 1;
            picked.sort((a, b) => {
                const ha = ((a.term.charCodeAt(0) * 31 + seed) % 97);
                const hb = ((b.term.charCodeAt(0) * 31 + seed) % 97);
                return ha - hb;
            });
            deckCards = picked.slice(0, 12);
        } catch {
            deckCards = [];
        }
    }

    function getRecentErrorNotes() {
        const entries = learningStore.entries('notes:')
            .filter(([k, val]) => typeof val === 'string' && val.trim() && k !== `daily:${todayStr}`)
            .sort((a, b) => b[0].localeCompare(a[0]));
        const lines = [];
        for (const [k, val] of entries.slice(0, 4)) {
            for (const line of val.split('\n').map(s => s.trim()).filter(Boolean)) {
                lines.push({ source: k.replace(/^daily:/, ''), text: line });
            }
        }
        return lines.slice(0, 10);
    }

    function updateTimerUI() {
        const clock = rootEl.querySelector('#dp-timer-clock');
        const btn = rootEl.querySelector('#dp-timer-toggle');
        if (clock) {
            clock.textContent = `${String(Math.floor(remainingSec / 60)).padStart(2, '0')}:${String(remainingSec % 60).padStart(2, '0')}`;
        }
        if (btn) {
            btn.textContent = running ? '⏸ Tạm dừng' : remainingSec === BLOCKS[activeBlock].mins * 60 ? '▶ Bắt đầu' : '▶ Tiếp tục';
        }
    }

    function renderShell() {
        const totalMins = BLOCKS.reduce((s, b) => s + b.mins, 0);
        const stars = doneBlocks.size >= 5 ? '⭐ ⭐ ⭐' : doneBlocks.size >= 3 ? '⭐ ⭐' : doneBlocks.size >= 1 ? '⭐' : '☆☆☆';
        rootEl.innerHTML = `
            <div class="dp-header">
                <div>
                    <h1>⚡ Daily Practice 2.0 · Buổi luyện ${totalMins} phút</h1>
                    <p class="subtitle">Ngày ${todayStr} · Luyện phản xạ A2 → B1 &amp; Ôn thi vào lớp 10 (${doneBlocks.size}/${BLOCKS.length} phần · ${stars})</p>
                </div>
                <div class="dp-timer-bar">
                    <strong id="dp-timer-clock">03:00</strong>
                    <button type="button" id="dp-timer-toggle" class="primary-btn">▶ Bắt đầu</button>
                    <button type="button" id="dp-timer-reset">↻</button>
                </div>
            </div>
            <div class="session-steps" id="dp-steps">
                ${BLOCKS.map(b => `
                    <button type="button" class="${doneBlocks.has(b.id) ? 'finished' : ''}" aria-pressed="${b.id === activeBlock}" data-block="${b.id}">
                        <strong>${b.id + 1}. ${escapeHtml(b.name)}</strong>
                        <small>${b.mins}′${doneBlocks.has(b.id) ? ' ✓' : ''}</small>
                    </button>`).join('')}
            </div>
            <div id="dp-body" class="dp-body"></div>
            <div class="practice-actions dp-footer">
                <button type="button" id="dp-mark-done" class="banner-action-btn">
                    ${doneBlocks.has(activeBlock) ? '✓ Đã xong phần này (Bỏ dấu)' : '✓ Hoàn thành phần này'}
                </button>
                ${activeBlock < BLOCKS.length - 1 ? '<button type="button" id="dp-next-block">Phần tiếp theo →</button>' : ''}
                <button type="button" id="dp-open-fsrs">🃏 Mở Kho FSRS</button>
            </div>
        `;

        rootEl.querySelectorAll('#dp-steps button').forEach(b => {
            b.onclick = () => selectBlock(Number(b.dataset.block));
        });
        rootEl.querySelector('#dp-timer-toggle').onclick = () => {
            if (running) {
                stopBlockTimer();
                updateTimerUI();
                return;
            }
            if (remainingSec <= 0) remainingSec = BLOCKS[activeBlock].mins * 60;
            running = true;
            timerInterval = setInterval(() => {
                remainingSec = Math.max(0, remainingSec - 1);
                updateTimerUI();
                if (remainingSec <= 0) {
                    stopBlockTimer();
                    updateTimerUI();
                    showToast?.(`Hết giờ phần ${activeBlock + 1} (${BLOCKS[activeBlock].name})!`);
                }
            }, 1000);
            updateTimerUI();
        };
        rootEl.querySelector('#dp-timer-reset').onclick = () => {
            stopBlockTimer();
            remainingSec = BLOCKS[activeBlock].mins * 60;
            updateTimerUI();
        };
        rootEl.querySelector('#dp-mark-done').onclick = () => {
            if (doneBlocks.has(activeBlock)) {
                doneBlocks.delete(activeBlock);
            } else {
                doneBlocks.add(activeBlock);
                window.recordStudyActivity?.('practice');
                saveDone();
                if (activeBlock < BLOCKS.length - 1) {
                    selectBlock(activeBlock + 1);
                    return;
                }
                showToast?.('🏆 Bum đã hoàn thành cả 5 phần luyện tập hôm nay!');
            }
            saveDone();
            renderShell();
            renderActiveBlock();
        };
        rootEl.querySelector('#dp-next-block')?.addEventListener('click', () => selectBlock(activeBlock + 1));
        rootEl.querySelector('#dp-open-fsrs')?.addEventListener('click', () => openVocab?.());
        updateTimerUI();
    }

    function selectBlock(idx) {
        stopBlockTimer();
        stopFlashCountdown();
        stopOreoRecorder();
        activeBlock = idx;
        remainingSec = BLOCKS[idx].mins * 60;
        renderShell();
        renderActiveBlock();
    }

    async function renderActiveBlock() {
        const container = rootEl.querySelector('#dp-body');
        if (!container) return;

        // BLOCK 1: Error Warm-up
        if (activeBlock === 0) {
            const notes = getRecentErrorNotes();
            container.innerHTML = `
                <h2>Block 1 · Sửa lỗi cũ trước khi học mới (3 phút)</h2>
                <p class="subtitle">Đọc to từng câu đã sửa bên dưới 2 lần và tick vào ô vuông để não "khóa" lại cách nói đúng.</p>
                ${notes.length ? `
                    <ul class="dp-warmup-list">
                        ${notes.map((n, i) => `
                            <li>
                                <label>
                                    <input type="checkbox" class="warmup-check" data-idx="${i}">
                                    <span>${escapeHtml(n.text)} <small class="dp-src">(${escapeHtml(n.source)})</small></span>
                                </label>
                                <button type="button" class="practice-tts-btn dp-warmup-tts" data-text="${escapeHtml(n.text)}">🔊</button>
                            </li>`).join('')}
                    </ul>` : `
                    <div class="dp-empty-card">
                        <strong>🎯 Chưa có lỗi cũ nào từ hôm trước!</strong>
                        <p>Hôm nay khi làm Block 5 (Ghi lỗi nhanh), Bum ghi lại 2–3 lỗi hay nhầm (Word Form, thiếu -s/-ed, quên ĐKXĐ/giới từ…) — ngày mai hệ thống sẽ tự nhắc lại ngay tại đây.</p>
                        <p class="subtitle">Khởi động nhanh bằng 2 bẫy kinh điển lớp 10:</p>
                        <ul class="dp-warmup-list">
                            <li><label><input type="checkbox" class="warmup-check"> ❌ Look at the clouds, it will rain → ✅ <strong>It is going to rain.</strong> [ERR-10]</label></li>
                            <li><label><input type="checkbox" class="warmup-check"> ❌ The lady who she helps kids → ✅ <strong>The lady who helps kids.</strong> [Relative Clause]</label></li>
                        </ul>
                    </div>`}
            `;
            container.querySelectorAll('.dp-warmup-tts').forEach(btn => {
                btn.onclick = () => {
                    const m = btn.dataset.text.match(/✅\s*([^[\n]+)/);
                    speakPracticeText(m ? m[1] : btn.dataset.text);
                };
            });
            return;
        }

        // BLOCK 2: 3-Second Active Reflex Flashcards (from Bum's FSRS deck)
        if (activeBlock === 1) {
            container.innerHTML = '<div style="padding:2rem;color:var(--muted)">Đang chuẩn bị bộ thẻ phản xạ 3 giây…</div>';
            await ensureDeck();
            if (!deckCards.length) {
                container.innerHTML = '<div class="dp-empty-card">Chưa có thẻ từ vựng nào để luyện phản xạ. Hãy mở tab Từ vựng để thêm thẻ nhé!</div>';
                return;
            }
            const renderFlash = () => {
                stopFlashCountdown();
                const card = deckCards[flashIdx];
                const fastCount = [...flashRatings.values()].filter(v => v === 'fast').length;
                const slowCount = [...flashRatings.values()].filter(v => v === 'slow').length;
                const curRating = flashRatings.get(flashIdx);
                const curDraft = flashDrafts.get(flashIdx) || '';
                const exampleText = card.example || card.sentence || card.term;

                container.innerHTML = `
                    <h2>Block 2 · ⚡ Phản xạ 3 giây từ kho bài học của Bum (6 phút)</h2>
                    <div class="flash-deck">
                        <div class="flash-top">
                            <span class="flash-counter">Thẻ <strong>${flashIdx + 1}/${deckCards.length}</strong> · <small>${escapeHtml(card.level || 'A2→B1')}</small></span>
                            <span class="flash-score">⚡ Nhanh: <strong>${fastCount}</strong> · 🐢 Chậm: <strong>${slowCount}</strong></span>
                        </div>
                        <div class="flash-card">
                            <div class="flash-kicker">Bật ngay từ / cụm tiếng Anh trong 3 giây</div>
                            <div class="flash-prompt">${escapeHtml(card.meaning || card.plain)}</div>
                            ${card.word_family ? `<div class="flash-hint-wf">🧩 Word Family: <em>${escapeHtml(card.word_family)}</em></div>` : ''}
                            <div class="practice-input-row">
                                <input type="text" class="practice-answer-input flash-answer-input" placeholder="Gõ hoặc bấm 🎙️ nói từ/câu tiếng Anh rồi nhấn Enter…" autocomplete="off">
                            </div>
                            <div class="flash-timer-bar"><div class="flash-timer-fill"></div></div>
                            <div class="flash-actions">
                                <button type="button" class="flash-cd-btn">⏱ Đếm 3s</button>
                                <button type="button" class="flash-reveal-btn primary-btn">${flashRevealed ? '🙈 Ẩn đáp án' : '👁 Xem đáp án'}</button>
                            </div>
                            <div class="flash-answer" ${flashRevealed ? '' : 'hidden'}>
                                <div class="flash-answer-head">
                                    <strong lang="en">${escapeHtml(card.term)} ${card.ipa ? `<small>${escapeHtml(card.ipa)}</small>` : ''}</strong>
                                    <div class="flash-ans-btns">
                                        <button type="button" class="practice-tts-btn flash-tts">🔊 Nghe</button>
                                        <button type="button" class="practice-tts-btn flash-pron">🎯 Chấm phát âm</button>
                                    </div>
                                </div>
                                <div class="flash-answer-body" lang="en">
                                    ${card.chunked ? `<p>🧱 <strong>${escapeHtml(card.chunked)}</strong></p>` : ''}
                                    <p>${escapeHtml(exampleText)}</p>
                                </div>
                                <div class="flash-rate-row">
                                    <button type="button" class="flash-rate-btn ${curRating === 'fast' ? 'active' : ''}" data-rate="fast">⚡ Phản xạ nhanh (&lt;3s)</button>
                                    <button type="button" class="flash-rate-btn slow ${curRating === 'slow' ? 'active' : ''}" data-rate="slow">🐢 Còn ngập ngừng</button>
                                </div>
                            </div>
                        </div>
                        <div class="flash-nav">
                            <button type="button" class="flash-prev" ${flashIdx === 0 ? 'disabled' : ''}>← Thẻ trước</button>
                            <button type="button" class="flash-next" ${flashIdx === deckCards.length - 1 ? 'disabled' : ''}>Thẻ tiếp →</button>
                        </div>
                    </div>
                `;
                const ansInput = container.querySelector('.flash-answer-input');
                ansInput.value = curDraft;
                if (typeof window.createVoiceInputButton === 'function') {
                    ansInput.after(window.createVoiceInputButton(ansInput, showToast));
                }
                ansInput.oninput = () => flashDrafts.set(flashIdx, ansInput.value);
                ansInput.onkeydown = e => {
                    if (e.key === 'Enter') {
                        e.preventDefault();
                        stopFlashCountdown();
                        flashRevealed = true;
                        container.querySelector('.flash-answer').hidden = false;
                        container.querySelector('.flash-reveal-btn').textContent = '🙈 Ẩn đáp án';
                    }
                };
                const fill = container.querySelector('.flash-timer-fill');
                const cdBtn = container.querySelector('.flash-cd-btn');
                cdBtn.onclick = () => {
                    stopFlashCountdown();
                    let left = 3;
                    cdBtn.textContent = `⏱ ${left}s...`;
                    fill.style.transition = 'none';
                    fill.style.width = '100%';
                    requestAnimationFrame(() => {
                        fill.style.transition = 'width 3s linear';
                        fill.style.width = '0%';
                    });
                    flashCountdown = setInterval(() => {
                        left -= 1;
                        if (left <= 0) {
                            stopFlashCountdown();
                            cdBtn.textContent = '⏱ Hết 3s!';
                            flashRevealed = true;
                            container.querySelector('.flash-answer').hidden = false;
                            container.querySelector('.flash-reveal-btn').textContent = '🙈 Ẩn đáp án';
                        } else {
                            cdBtn.textContent = `⏱ ${left}s...`;
                        }
                    }, 1000);
                };
                container.querySelector('.flash-reveal-btn').onclick = () => {
                    stopFlashCountdown();
                    flashRevealed = !flashRevealed;
                    renderFlash();
                };
                container.querySelector('.flash-tts').onclick = () => speakPracticeText(card.chunked || exampleText);
                container.querySelector('.flash-pron').onclick = () => openPronunciation?.(card.chunked || exampleText);
                container.querySelectorAll('.flash-rate-btn').forEach(b => {
                    b.onclick = () => {
                        flashRatings.set(flashIdx, b.dataset.rate);
                        if (flashIdx < deckCards.length - 1) { flashIdx += 1; flashRevealed = false; }
                        renderFlash();
                    };
                });
                container.querySelector('.flash-prev').onclick = () => { if (flashIdx > 0) { flashIdx -= 1; flashRevealed = false; renderFlash(); } };
                container.querySelector('.flash-next').onclick = () => { if (flashIdx < deckCards.length - 1) { flashIdx += 1; flashRevealed = false; renderFlash(); } };
            };
            renderFlash();
            return;
        }

        // BLOCK 3: Grade 10 Exam Switching & Plain English Rewrite
        if (activeBlock === 2) {
            container.innerHTML = `
                <h2>Block 3 · 🔄 Biến đổi câu Thi Vào 10 &amp; Plain English (6 phút)</h2>
                <p class="subtitle">Gõ hoặc bấm 🎙️ đọc câu biến đổi của Bum, nhấn Enter để so đáp án chuẩn và ghi nhớ bẫy đề thi.</p>
                <ol class="switch-drill-list" id="dp-switch-list"></ol>
            `;
            const list = container.querySelector('#dp-switch-list');
            BUM_SWITCH_DRILLS.forEach(item => {
                const li = document.createElement('li');
                li.innerHTML = `
                    <span class="dp-switch-tag">${escapeHtml(item.tag)}</span>
                    <div class="dp-switch-prompt">${escapeHtml(item.prompt)}</div>
                    <small class="subtitle">Gợi ý: ${escapeHtml(item.hint)}</small>
                    <div class="practice-input-row switch-input-row">
                        <input type="text" class="practice-answer-input" placeholder="Gõ câu viết lại của Bum rồi nhấn Enter…" autocomplete="off">
                    </div>
                    <details class="switch-reveal">
                        <summary>👁 Xem đáp án &amp; giải thích bẫy</summary>
                        <div class="switch-answer-body">
                            <p lang="en"><strong>✅ ${escapeHtml(item.answer)}</strong></p>
                            <p class="subtitle">💡 ${escapeHtml(item.note)}</p>
                            <div class="practice-actions">
                                <button type="button" class="practice-tts-btn dp-sw-tts">🔊 Nghe</button>
                                <button type="button" class="practice-tts-btn dp-sw-pron">🎯 Chấm phát âm</button>
                            </div>
                        </div>
                    </details>
                `;
                const input = li.querySelector('input');
                const det = li.querySelector('details');
                if (typeof window.createVoiceInputButton === 'function') {
                    input.after(window.createVoiceInputButton(input, showToast));
                }
                input.onkeydown = e => {
                    if (e.key === 'Enter') { e.preventDefault(); det.open = true; }
                };
                li.querySelector('.dp-sw-tts').onclick = () => speakPracticeText(item.answer);
                li.querySelector('.dp-sw-pron').onclick = () => openPronunciation?.(item.answer);
                list.append(li);
            });
            return;
        }

        // BLOCK 4: O-R-E-O 60-Second Speaking + Recorder + Single-Turn Gemini Review (/api/retell)
        if (activeBlock === 3) {
            const topic = BUM_OREO_TOPICS[oreoIdx] || BUM_OREO_TOPICS[0];
            container.innerHTML = `
                <h2>Block 4 · 🎙️ Tự nói O-R-E-O 45–75 giây (Linearthinking)</h2>
                <div class="dp-oreo-top">
                    <label>Chọn chủ đề hôm nay
                        <select id="dp-oreo-select">
                            ${BUM_OREO_TOPICS.map((t, i) => `<option value="${i}" ${i === oreoIdx ? 'selected' : ''}>${escapeHtml(t.label)}</option>`).join('')}
                        </select>
                    </label>
                    <button type="button" id="dp-oreo-tts" class="practice-tts-btn">🔊 Nghe câu hỏi</button>
                </div>
                <blockquote class="dp-oreo-q" lang="en">${escapeHtml(topic.question)}</blockquote>
                <div class="must-use-bar" id="dp-must-use">
                    <span class="must-use-label">🎯 Tick cụm Must-Use khi nói trúng:</span>
                    ${topic.mustUse.map(c => `<button type="button" class="must-use-chip ${oreoUsedChips.has(c) ? 'used' : ''}" data-chip="${escapeHtml(c)}">${escapeHtml(c)}</button>`).join('')}
                </div>
                <details class="dp-oreo-frame" open>
                    <summary>🧭 Khung dàn ý 4 bước O-R-E-O (không dịch từng từ!)</summary>
                    <ol>${topic.outline.map(line => `<li>${escapeHtml(line)}</li>`).join('')}</ol>
                </details>
                <div class="voice-recorder-box">
                    <div class="recorder-row">
                        <div class="recorder-info">
                            <strong>🎙️ Ghi âm bài nói 45–75 giây</strong>
                            <small>Đồng hồ chuyển xanh khi Bum nói đạt chuẩn 45–75 giây — nghe lại để tự kiểm tra âm cuối -s/-ed!</small>
                        </div>
                        <div class="recorder-controls">
                            <span id="dp-oreo-clock" class="recorder-clock">00:00</span>
                            <button type="button" id="dp-oreo-rec" class="recorder-btn primary-btn">● Bắt đầu ghi</button>
                        </div>
                    </div>
                    <div id="dp-oreo-playback" class="recorder-playback" ${oreoAudioUrl ? '' : 'hidden'}>
                        ${oreoAudioUrl ? `<audio controls src="${oreoAudioUrl}"></audio>` : ''}
                    </div>
                </div>
                <div class="dp-oreo-review">
                    <label for="dp-oreo-text"><strong>📝 Bản text bài nói của Bum</strong> <small>(bấm 🎙️ để tự chuyển giọng nói thành chữ hoặc tự gõ)</small></label>
                    <div class="practice-input-row">
                        <textarea id="dp-oreo-text" rows="3" lang="en" placeholder="I think playing video games is good if students manage their time well..."></textarea>
                    </div>
                    <div class="practice-actions">
                        <button type="button" id="dp-oreo-grade" class="banner-action-btn">🤖 Chấm bài nói A2→B1</button>
                        <button type="button" id="dp-oreo-sample">✨ Xem bài mẫu A2→B1</button>
                        <button type="button" id="dp-oreo-to-pron">🎯 Chấm phát âm bài này</button>
                    </div>
                    <div id="dp-oreo-feedback" class="dp-oreo-feedback" ${oreoFeedbackText ? '' : 'hidden'}></div>
                </div>
            `;

            const sel = container.querySelector('#dp-oreo-select');
            sel.onchange = () => {
                stopOreoRecorder();
                oreoIdx = Number(sel.value);
                oreoUsedChips.clear();
                oreoTranscriptText = '';
                oreoFeedbackText = '';
                renderActiveBlock();
            };
            container.querySelector('#dp-oreo-tts').onclick = () => speakPracticeText(topic.question);
            container.querySelectorAll('.must-use-chip').forEach(btn => {
                btn.onclick = () => {
                    const k = btn.dataset.chip;
                    if (oreoUsedChips.has(k)) oreoUsedChips.delete(k);
                    else oreoUsedChips.add(k);
                    btn.classList.toggle('used', oreoUsedChips.has(k));
                };
            });

            const recBtn = container.querySelector('#dp-oreo-rec');
            const clockEl = container.querySelector('#dp-oreo-clock');
            const playWrap = container.querySelector('#dp-oreo-playback');
            recBtn.onclick = async () => {
                if (oreoRecorder && oreoRecorder.state === 'recording') {
                    stopOreoRecorder();
                    recBtn.classList.remove('recording');
                    recBtn.textContent = '● Bắt đầu ghi';
                    return;
                }
                if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
                    return showToast?.('Trình duyệt không hỗ trợ ghi âm micro.');
                }
                try {
                    oreoStream = await navigator.mediaDevices.getUserMedia({ audio: true });
                    const chunks = [];
                    oreoRecorder = new MediaRecorder(oreoStream);
                    oreoRecorder.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
                    oreoRecorder.onstop = () => {
                        if (!chunks.length) return;
                        if (oreoAudioUrl) URL.revokeObjectURL(oreoAudioUrl);
                        oreoAudioUrl = URL.createObjectURL(new Blob(chunks, { type: oreoRecorder?.mimeType || 'audio/webm' }));
                        playWrap.hidden = false;
                        playWrap.innerHTML = `<audio controls src="${oreoAudioUrl}"></audio>`;
                    };
                    oreoRecorder.start();
                    const startedAt = Date.now();
                    recBtn.classList.add('recording');
                    recBtn.textContent = '■ Dừng ghi';
                    clockEl.classList.remove('in-zone');
                    clockEl.textContent = '00:00';
                    oreoTick = setInterval(() => {
                        const sec = Math.floor((Date.now() - startedAt) / 1000);
                        clockEl.textContent = `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
                        clockEl.classList.toggle('in-zone', sec >= 45 && sec <= 75);
                    }, 250);
                } catch {
                    showToast?.('Không truy cập được micro. Hãy cấp quyền micro cho trình duyệt.');
                }
            };

            const txtEl = container.querySelector('#dp-oreo-text');
            txtEl.value = oreoTranscriptText;
            txtEl.oninput = () => { oreoTranscriptText = txtEl.value; };
            if (typeof window.createVoiceInputButton === 'function') {
                txtEl.after(window.createVoiceInputButton(txtEl, showToast));
            }

            const fbEl = container.querySelector('#dp-oreo-feedback');
            const renderFeedback = text => {
                oreoFeedbackText = text;
                fbEl.hidden = false;
                fbEl.innerHTML = window.marked ? window.marked.parse(text) : `<pre>${escapeHtml(text)}</pre>`;
            };
            if (oreoFeedbackText) renderFeedback(oreoFeedbackText);

            const callRetell = async (mode) => {
                const attempt = txtEl.value.trim();
                if (mode === 'review' && !attempt) {
                    showToast?.('Hãy bấm 🎙️ ghi âm hoặc gõ bài nói của Bum trước khi chấm.');
                    txtEl.focus();
                    return;
                }
                const source = `Topic: ${topic.question}\nMust-use phrases: ${topic.mustUse.join(', ')}\nO-R-E-O outline:\n${topic.outline.join('\n')}`;
                fbEl.hidden = false;
                fbEl.textContent = mode === 'sample' ? '✨ Đang tạo bài mẫu A2→B1 có Sound-Block…' : '🤖 Đang chấm bài nói của Bum…';
                try {
                    const res = await fetch('/api/retell', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ mode, source, attempt })
                    });
                    const data = await res.json().catch(() => ({}));
                    if (!res.ok || !data.success) throw new Error(data.error || 'Không thể kết nối Gemini.');
                    renderFeedback(data.text);
                    window.recordStudyActivity?.('practice');
                } catch (err) {
                    fbEl.textContent = `⚠️ ${err.message}`;
                }
            };

            container.querySelector('#dp-oreo-grade').onclick = () => callRetell('review');
            container.querySelector('#dp-oreo-sample').onclick = () => callRetell('sample');
            container.querySelector('#dp-oreo-to-pron').onclick = () => {
                const text = txtEl.value.trim() || topic.question;
                openPronunciation?.(text);
            };
            return;
        }

        // BLOCK 5: Quick Error Log (persisted to D1 via learningStore)
        if (activeBlock === 4) {
            const notesKey = `notes:daily:${todayStr}`;
            const saved = learningStore.get(notesKey) || '';
            container.innerHTML = `
                <h2>Block 5 · 📝 Sổ lỗi nhanh (3 phút)</h2>
                <p class="subtitle">Ghi lại 2–3 lỗi Bum vừa gặp hôm nay. Ngày mai Block 1 sẽ tự động lôi lên đầu buổi để ôn!</p>
                <div class="error-quick-form">
                    <input type="text" class="eq-wrong" placeholder="Câu đã nói / viết sai (❌)…">
                    <input type="text" class="eq-fix" placeholder="Cách sửa đúng (✅)…">
                    <select class="eq-tag" aria-label="Nhóm lỗi">
                        <option value="Word Form">Word Form</option>
                        <option value="Thì/Động từ">Thì / Động từ</option>
                        <option value="Ending -s/-ed">Âm cuối -s/-ed</option>
                        <option value="Giới từ">Giới từ</option>
                        <option value="Bẫy Đề 10">Bẫy Đề 10</option>
                    </select>
                    <button type="button" class="eq-add primary-btn">+ Thêm</button>
                </div>
                <label class="session-log">
                    <span>Nhật ký lỗi hôm nay (${todayStr}) — tự đồng bộ Cloud D1</span>
                    <textarea id="dp-notes-area" rows="5" maxlength="32000" placeholder="❌ Câu sai → ✅ Câu đúng [Tag lỗi]"></textarea>
                </label>
            `;
            const area = container.querySelector('#dp-notes-area');
            area.value = saved;
            const persist = () => learningStore.set(notesKey, area.value.trim() ? area.value : null);
            area.oninput = persist;
            container.querySelector('.eq-add').onclick = () => {
                const w = container.querySelector('.eq-wrong');
                const f = container.querySelector('.eq-fix');
                const t = container.querySelector('.eq-tag');
                if (!w.value.trim() && !f.value.trim()) return;
                const line = `❌ ${w.value.trim()} → ✅ ${f.value.trim()} [${t.value}]`;
                area.value = area.value.trim() ? `${area.value.trim()}\n${line}` : line;
                w.value = '';
                f.value = '';
                persist();
                showToast?.('Đã lưu lỗi vào D1 để nhắc ở Block 1 ngày mai!');
            };
        }
    }

    return {
        open() {
            renderShell();
            renderActiveBlock();
        }
    };
}

// Enhance English documents in Reader with 1-click "🎯 Luyện phát âm đoạn này" buttons on reading passages
function enhanceEnglishDocInReader(container, docPath, { openPronunciation }) {
    if (!container || !docPath || !docPath.startsWith('english/')) return;
    const quotes = [...container.querySelectorAll('blockquote')];
    for (const bq of quotes) {
        const text = bq.textContent.replace(/\s+/g, ' ').trim();
        // Only attach to English passages/dialogues (at least 35 chars, mostly ASCII letters, not Vietnamese callouts)
        if (text.length < 35 || text.length > 1450) continue;
        const asciiLetters = (text.match(/[A-Za-z]/g) || []).length;
        const vietChars = (text.match(/[ăâđêôơưáàảãạấầẩẫậắằẳẵặéèẻẽẹếềểễệíìỉĩịóòỏõọốồổỗộớờởỡợúùủũụứừửữựýỳỷỹỵ]/gi) || []).length;
        if (asciiLetters < 25 || vietChars > asciiLetters * 0.25) continue;
        if (bq.querySelector('.reader-pron-bar')) continue;

        const bar = document.createElement('div');
        bar.className = 'reader-pron-bar';
        const listenBtn = document.createElement('button');
        listenBtn.type = 'button';
        listenBtn.className = 'practice-tts-btn';
        listenBtn.textContent = '🔊 Nghe nhanh';
        listenBtn.onclick = () => speakPracticeText(text);

        const pronBtn = document.createElement('button');
        pronBtn.type = 'button';
        pronBtn.className = 'practice-tts-btn';
        pronBtn.textContent = '🎯 Chấm phát âm đoạn này';
        pronBtn.onclick = () => openPronunciation?.(text);

        bar.append(listenBtn, pronBtn);
        bq.append(bar);
    }
}
