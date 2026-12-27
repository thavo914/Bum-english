// FSRS Vocabulary & Grammar Review Engine for Bum (A2 -> B1 & Grade 10 Word Formation)
function listeningSpan(text, start, end) {
    const selected = text.slice(start, end).trim();
    if (!selected) return null;
    start += text.slice(start, end).indexOf(selected);
    end = start + selected.length;
    const clean = s => s.replace(/\s+\/\s+/g, ' ').replace(/\s+/g, ' ').trim();
    const term = clean(selected);
    if (term.length > 180 || !/[a-z]/i.test(term)) return null;
    const segments = new Intl.Segmenter('en', { granularity: 'sentence' }).segment(text);
    const first = segments.containing(start), last = segments.containing(end - 1);
    const before = text.slice(Math.max(first.index, start - 850), start)
        .replace(/^\s*(?:\d{1,2}:\d\d(?::\d\d)?\s*)?(?:[A-Z]|Speaker \d+|Man|Woman):\s*/i, '');
    const after = text.slice(end, Math.min(end + 850, last.index + last.segment.length));
    return { term, sentence: clean(before + selected + after), offset: clean(before + selected).length - term.length };
}

function termRegex(term) {
    const escaped = term.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/[’‘']/g, "['’‘]").replace(/\s+/g, '\\s+');
    return new RegExp(`(?<![\\p{L}\\p{N}])${escaped}(?![\\p{L}\\p{N}])`, 'giu');
}

function setupStudy({ showToast, openView, source }) {
    const get = id => document.getElementById(`study-${id}`);
    const view = document.getElementById('view-vocabulary');
    const status = get('status'), exercise = get('exercise'), mode = get('mode');
    const sentence = get('sentence'), input = get('input'), type = get('type');
    const tabs = [...view.querySelectorAll('[data-study]')];
    const fields = {
        meaning: 'Nghĩa / quy tắc tiếng Việt',
        word_family: 'Họ từ (Word Family · Thi vào 10)',
        plain: 'Plain English (A2–B1)',
        pattern: 'Cấu trúc / Công thức',
        level: 'CEFR',
        ipa: 'IPA',
        collocations: 'Cụm từ đi kèm',
        chunked: 'Câu chia nhịp (Sound Blocks /)',
        example: 'Ví dụ teen',
        rewrite: 'Câu tương đương (Viết lại câu)',
        mistake: 'Câu bẫy để sửa',
        alternatives: 'Cách nói khác',
        skeleton: 'Khung cốt lõi S - V - O (Linearthinking)',
        prompt: 'Thử nói thành tiếng với Leo'
    };

    const norm = s => s.trim().toLowerCase().replace(/[’‘]/g, "'").replace(/\s+/g, ' ');
    const signature = c => JSON.stringify([c.type, norm(c.sentence), norm(c.term)]);
    const analysisCache = new Map();
    const vocabulary = new Map();
    let loadingVocabulary;
    const origin = c => c.week ? `Tuần ${c.week}` : 'Cá nhân';
    const duration = ms => ms < 3600000 ? `${Math.max(1, Math.round(ms / 60000))} phút` :
        ms < 86400000 ? `${Math.round(ms / 3600000)} giờ` : `${Math.round(ms / 86400000)} ngày`;

    let data, seeds, deck = [], lastSentence = '', lastSource = '', page = 'today';
    let editing, drafts = [], draftSource, requestId = 0, turn = 0, pageIndex = 0, pending = false, refreshTimer;
    let sessionDone = 0, freeCard, speech;

    function node(tag, text, className) {
        const n = document.createElement(tag);
        if (text) n.textContent = text;
        if (className) n.className = className;
        return n;
    }
    function button(text, click, style) {
        const b = node('button', text, style);
        b.onclick = click;
        return b;
    }
    const api = studyRequest;
    function message(error) {
        status.textContent = error.message || error;
        status.scrollIntoView({ block: 'nearest' });
    }
    function filterOptions(select) {
        const prev = select.value;
        const weeks = [...new Set(deck.map(c => c.week).filter(Boolean))].sort((a, b) => b - a);
        const labels = ['Cá nhân', ...weeks.map(w => `Tuần ${w}`)];
        select.replaceChildren(new Option('Tất cả nguồn', ''), ...labels.map(s => new Option(s, s)));
        if (labels.includes(prev)) select.value = prev;
    }

    async function load({ quiet = false } = {}) {
        clearTimeout(refreshTimer);
        const id = ++requestId;
        ++turn;
        if (!quiet && page !== 'editor') {
            status.textContent = 'Đang tải lịch ôn FSRS…';
            exercise.replaceChildren();
        }
        try {
            const [result, notes] = await Promise.all([api(), seeds || api('deck')]);
            if (id !== requestId) return;
            data = result;
            if (!seeds) {
                seeds = [...notes].sort((a, b) => (b.week || 0) - (a.week || 0));
            }
            const byId = new Map();
            const seen = new Set();
            for (const seed of seeds) {
                const key = signature(seed);
                if (seen.has(key)) continue;
                seen.add(key);
                byId.set(seed.id, seed);
            }
            for (const c of result.cards) {
                if (c.archived) byId.delete(c.id);
                else {
                    byId.set(c.id, { week: byId.get(c.id)?.week, ...c });
                    if (Object.keys(fields).every(k => c[k])) analysisCache.set(signature(c), c);
                }
            }
            const unique = new Map();
            for (const card of byId.values()) {
                const key = signature(card);
                if (!unique.has(key) || data.states[card.id] || card.updated) unique.set(key, card);
            }
            deck = [...unique.values()].sort((a, b) => (b.updated || 0) - (a.updated || 0));
            indexVocabulary();
            filterOptions(get('source'));
            filterOptions(get('filter'));
            if (!quiet && page !== 'editor') display(page);
        } catch (e) {
            if (id !== requestId) return;
            if (quiet) throw e;
            message(e);
            status.append(button('Tải lại', load));
        }
    }

    function display(name) {
        clearTimeout(refreshTimer);
        stopSpeech();
        freeCard = null;
        get('source').disabled = false;
        get('metrics').hidden = false;
        page = name;
        ++turn;
        status.textContent = '';
        tabs.forEach(t => t.classList.toggle('active', t.dataset.study === name));
        ['home', 'editor', 'library', 'stats'].forEach(id => {
            get(id).hidden = id !== (['today', 'grammar'].includes(name) ? 'home' : name);
        });
        view.scrollTop = 0;
        if (name === 'editor') return;
        if (!data) return load();
        if (name === 'library') list();
        else if (name === 'stats') stats();
        else review();
    }

    tabs.forEach(t => t.onclick = () => {
        if (pending) return;
        if (t.dataset.study === 'grammar' || t.dataset.study === 'today') {
            get('source').value = '';
            sessionDone = 0;
        }
        display(t.dataset.study);
    });

    const due = c => data.states[c.id] && Date.parse(data.states[c.id].due) <= Date.now();
    const fresh = c => !data.states[c.id];
    const metrics = entries => entries.map(([label, value]) => {
        const box = node('div');
        box.append(node('strong', String(value)), node('span', label));
        return box;
    });

    function stats() {
        const box = get('stats');
        const total = deck.filter(c => !fresh(c)).length;
        const retention = n => {
            const win = data.history.filter(d => Date.parse(data.day) - Date.parse(d.day) < n * 86400000);
            const tests = win.reduce((a, b) => a + b.tested, 0);
            return tests ? `${Math.round(win.reduce((a, b) => a + b.recalled, 0) * 100 / tests)}%` : '—';
        };
        let streak = 0;
        const start = data.history[0]?.day === data.day ? 0 : 1;
        while (data.history[streak] && Date.parse(data.day) - Date.parse(data.history[streak].day) === (start + streak) * 86400000) streak++;
        const grid = node('div', '', 'study-numbers');
        grid.append(...metrics([['Thẻ đã học', `${total}/${deck.length}`], ['Ngày liên tiếp', streak],
            ['Nhớ · 7 ngày', retention(7)], ['Nhớ · 30 ngày', retention(30)]]));
        box.replaceChildren(grid, node('p', 'Tỷ lệ nhớ = lượt ôn không chọn Again, bỏ qua lần đầu học thẻ.', 'subtitle'),
            node('h2', 'Các ngày gần đây'));
        if (!data.history.length) box.append(node('p', 'Chưa có lượt ôn. Bắt đầu ở mục Hôm nay nhé Bum!'));
        for (const row of data.history.slice(0, 14)) {
            box.append(node('p', `${row.day} · ${row.total} lượt · ${row.fresh} mới · ${row.again} Again`));
        }
    }

    function highlight(text, terms) {
        const p = node('p');
        const matches = terms.flatMap(t => [...text.matchAll(termRegex(t))])
            .sort((a, b) => a.index - b.index || b[0].length - a[0].length);
        let offset = 0;
        for (const m of matches) {
            if (m.index < offset) continue;
            p.append(text.slice(offset, m.index), node('mark', m[0]));
            offset = m.index + m[0].length;
        }
        p.append(text.slice(offset));
        return p;
    }

    function stopSpeech() {
        if (!speech) return;
        speech = null;
        window.speechSynthesis?.cancel();
    }
    window.addEventListener('hashchange', stopSpeech);

    function listen(text, label) {
        const play = button(label, () => {
            stopSpeech();
            if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) {
                return showToast('Trình duyệt này chưa hỗ trợ đọc thành tiếng.');
            }
            const utterance = new SpeechSynthesisUtterance(text.replace(/\s+\/\s+/g, ' '));
            utterance.lang = 'en-US';
            utterance.rate = 0.9;
            const voices = speechSynthesis.getVoices().filter(v => /^en[-_]/i.test(v.lang));
            const voice = voices.find(v => v.localService && v.lang === 'en-US') || voices.find(v => v.localService);
            if (voice) utterance.voice = voice;
            utterance.onend = utterance.onerror = e => {
                if (speech !== utterance) return;
                speech = null;
                if (e.error) showToast('Không đọc được. Hãy kiểm tra giọng tiếng Anh trên thiết bị.');
            };
            speech = utterance;
            speechSynthesis.speak(utterance);
        }, 'study-listen');
        play.insertAdjacentHTML('afterbegin', icon('headphones'));
        return play;
    }

    function answer(card, compact = false) {
        const box = node('div', '', 'study-answer');
        const title = node('div', '', 'practice-actions');
        title.append(node('h3', card.term), listen(card.term, 'Nghe phát âm'));
        box.append(title, node('p', card.meaning));
        if (card.ipa) box.append(node('p', `IPA: ${card.ipa}`));
        if (card.word_family && card.word_family !== 'N/A') {
            box.append(node('p', `🌲 Họ từ (Word Family): ${card.word_family}`));
        }
        if (card.plain) box.append(node('p', `Plain English: ${card.plain}`));
        const sent = card.sentence && card.sentence !== card.term ? card.sentence : card.example;
        if (sent) {
            const line = highlight(sent, [card.term]);
            line.append(listen(sent, 'Nghe câu'));
            box.append(line);
        }
        if (card.pattern) box.append(node('p', `Cấu trúc: ${card.pattern}`));
        const more = node('details');
        more.append(node('summary', 'Xem thêm cách dùng & Linearthinking'));
        for (const name of ['level', 'alternatives', 'collocations', 'skeleton', 'chunked', 'example', 'prompt']) {
            if (!card[name] || (name === 'example' && card[name] === sent)) continue;
            const line = node('p', `${fields[name]}: ${card[name]}`);
            if (name === 'example') line.append(listen(card[name], 'Nghe ví dụ'));
            (compact ? more : box).append(line);
        }
        if (more.childElementCount > 1) box.append(more);
        if (card.source?.startsWith('english/') && card.source.endsWith('.md')) {
            const link = node('a', 'Mở bài học gốc →');
            link.href = `#doc=${encodeURIComponent(card.source)}`;
            box.append(link);
        }
        return box;
    }

    const vietnamese = text => /[àáâãèéêìíòóôõùúýăđĩũơưạ-ỹ]/iu.test(text);
    function gloss(c) {
        return c.meaning.replace(/\([^()]*[a-z][^()]*\)/gi, part => vietnamese(part) ? part : '')
            .replace(termRegex(c.term), '…').replace(/\s+([.,;:])/g, '$1').replace(/\s+/g, ' ').trim();
    }

    function questions(c) {
        const q = { recognize: [c.type === 'grammar' ? 'Tự nhắc lại quy tắc.' : 'Bum có nhớ nghĩa của từ/cụm này không?', c.term] };
        const clue = gloss(c);
        const blank = c.sentence.replace(termRegex(c.term), '_____');
        if (blank !== c.sentence && /[\p{L}\p{N}]/u.test(blank)) q.blank = ['Điền từ/cụm còn thiếu vào câu.', blank];
        if (vietnamese(clue)) q.recall = ['Nói cụm tiếng Anh tương ứng, rồi đặt 1 câu ngắn.', clue];
        if (c.type === 'vocab') {
            if (vietnamese(clue) && clue.length <= 130 && !clue.includes('…') &&
                !(q.blank && termRegex(c.term).test(c.meaning))) {
                q.choice = ['Chọn nghĩa phù hợp nhất.', c.term, clue];
            } else if (q.blank) q.choice = ['Chọn cụm gốc để hoàn thành câu.', blank, c.term];
            q.speak = ['Tự nói 1 câu theo nhịp Sound-Block với cụm này.', c.term];
        }
        if (c.rewrite) q.rewrite = [`Viết lại câu (giữ nguyên nghĩa), dùng “${c.term}”.`, c.rewrite];
        else if (c.sentence && q.blank) q.rewrite = [`Đổi cách diễn đạt thay cho “${c.term}”.`, c.sentence];
        if (c.mistake && c.sentence) {
            q.fix = ['Tìm và sửa lỗi bẫy đề thi trong câu sau.', c.mistake];
            if (c.type === 'grammar' && c.sentence === c.term) return { fix: q.fix };
        }
        return q;
    }

    function shuffled(items) {
        for (let i = items.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [items[i], items[j]] = [items[j], items[i]];
        }
        return items;
    }

    function multipleChoice(card, correct, byMeaning) {
        const choices = [correct];
        const normalize = text => norm(text).replace(/[.!?…]+$/, '');
        const seen = new Set([normalize(correct)]);
        for (const c of shuffled(deck.filter(c => c.type === 'vocab'))) {
            if (norm(c.term) === norm(card.term) || norm(c.meaning) === norm(card.meaning)) continue;
            const text = byMeaning ? gloss(c) : c.term;
            if (byMeaning && (!vietnamese(text) || text.includes('…') || termRegex(card.term).test(text))) continue;
            if (!byMeaning && (/[\[\]…+]|\.{3}/.test(text) || termRegex(text).test(card.sentence))) continue;
            const key = normalize(text);
            if (!key || text.length > (byMeaning ? 130 : 70) || seen.has(key)) continue;
            seen.add(key);
            choices.push(text);
            if (choices.length === 4) return shuffled(choices);
        }
        return null;
    }

    function smartMode(card, options, stage) {
        if (card.type === 'grammar') {
            const order = ['fix', 'blank', 'rewrite', 'recall', 'recognize'].filter(k => options[k]);
            return order[stage % order.length];
        }
        const steps = ['recognize', 'choice', 'blank', 'recall', 'speak'];
        return steps.slice(stage).find(k => options[k]) || 'recognize';
    }

    function progress(remaining) {
        const total = sessionDone + remaining;
        get('session').hidden = !total;
        get('count').textContent = `Buổi ôn · ${sessionDone}/${total} lượt`;
        get('progress').max = total || 1;
        get('progress').value = sessionDone;
    }

    function review() {
        if (!data || pending) return;
        clearTimeout(refreshTimer);
        const selected = deck.filter(c => (page !== 'grammar' || c.type === 'grammar') &&
            (!get('source').value || origin(c) === get('source').value));
        const history = data.history.find(d => d.day === data.day);
        const slots = Math.max(0, data.limit - (history?.fresh || 0));
        const waiting = selected.filter(due).sort((a, b) => Date.parse(data.states[a.id].due) - Date.parse(data.states[b.id].due));
        const unseen = selected.filter(fresh);
        progress(waiting.length + Math.min(slots, unseen.length));
        get('metrics').replaceChildren(...metrics([['Đến hạn', waiting.length], ['Có thể học mới', Math.min(slots, unseen.length)],
            ['Mới hôm nay', `${history?.fresh || 0}/${data.limit}`], ['Lượt hôm nay', history?.total || 0]]));
        get('policy').textContent = `${page === 'grammar' ? 'Ngữ pháp' : 'Từ vựng & Word Family'} · ${selected.length} thẻ. FSRS 90% · ${data.limit} thẻ mới/ngày (giờ Việt Nam).`;
        const queue = waiting.length ? waiting : slots ? unseen : [];
        if (!queue.length) {
            stopSpeech();
            ++turn;
            const upcoming = selected.filter(c => !fresh(c)).map(c => Date.parse(data.states[c.id].due)).sort((a, b) => a - b)[0];
            exercise.replaceChildren(node('h2', !slots && unseen.length ? '🎉 Đã đủ 10 thẻ mới hôm nay!' : 'Chưa có thẻ cần ôn'),
                node('p', upcoming ? `Lượt tiếp theo: ${new Date(upcoming).toLocaleString('vi-VN')}` : 'Bôi đen cụm từ mới trong Thư viện hoặc bấm "＋ Thêm thẻ" nhé.'));
            const midnight = Date.parse(`${data.day}T00:00:00+07:00`) + 86400000;
            const wait = Math.min(upcoming || Infinity, midnight) - Date.now();
            if (wait > 0) refreshTimer = setTimeout(load, Math.min(86400000, wait + 500));
            return;
        }
        const available = mode.value === 'mix' ? queue : queue.filter(c => questions(c)[mode.value]);
        const choices = available.length ? available : queue;
        const card = choices.find(c => (!c.sentence || c.sentence !== lastSentence) && (!c.source || c.source !== lastSource)) ||
            choices.find(c => !c.sentence || c.sentence !== lastSentence) || choices[0];
        showQuestion(card, true);
    }

    function showQuestion(card, scheduled) {
        stopSpeech();
        freeCard = scheduled ? null : card;
        get('metrics').hidden = !scheduled;
        get('session').hidden = !scheduled;
        get('source').disabled = !scheduled;
        const token = ++turn;
        const state = data.states[card.id];
        const rep = state?.reps || 0;
        const options = questions(card);
        let key = options[mode.value] ? mode.value : smartMode(card, options, state?.stage || 0);
        let choices;
        if (key === 'choice') {
            const [, prompt, correct] = options.choice;
            choices = multipleChoice(card, correct, prompt === card.term);
            if (!choices) key = options.blank ? 'blank' : 'recognize';
        }
        const [task, question, correct] = options[key];
        const meta = `${origin(card)} · ${card.type === 'grammar' ? 'Ngữ pháp' : 'Từ vựng'} · ${!scheduled ? 'Ôn tự do' : rep ? 'Đến hạn' : 'Thẻ mới'}`;
        const header = node('div', '', 'study-prompt');
        header.append(node('small', meta), node('span', mode.querySelector(`[value="${key}"]`).textContent));
        const heading = node('h2', question);
        const controls = node('div', '', 'practice-actions');
        const entry = node('textarea');
        entry.rows = 2;
        entry.placeholder = 'Nói thành tiếng hoặc gõ câu trả lời…';
        entry.setAttribute('aria-label', 'Câu trả lời');
        const answers = node('div', '', 'study-choices');
        const reveal = button(key === 'recognize' ? 'Lật thẻ' : 'Hiện đáp án', () => revealAnswer(), 'banner-action-btn study-reveal');

        async function revealAnswer(picked) {
            if (token !== turn || !reveal.isConnected) return;
            controls.remove();
            entry.readOnly = true;
            const solution = answer(card, true);
            if (choices) {
                for (const [i, b] of [...answers.children].entries()) {
                    b.disabled = true;
                    if (choices[i] === correct) b.classList.add('correct');
                    else if (choices[i] === picked) b.classList.add('incorrect');
                }
                const letter = 'ABCD'[choices.indexOf(correct)];
                const result = picked === correct ? 'Chính xác!' : picked ? 'Chưa đúng.' : 'Đã xem đáp án.';
                const feedback = node('strong', `${result} Đáp án ${letter}: ${correct}`);
                feedback.setAttribute('role', 'status');
                solution.prepend(feedback);
            }
            if (key === 'blank' && entry.value.trim()) {
                solution.prepend(node('strong', norm(entry.value) === norm(card.term) ? 'Chính xác cụm gốc!' : 'So sánh với cụm gốc bên dưới.'));
            }
            exercise.append(solution);
            if (!scheduled) return;
            const grades = node('div', '', 'study-grades');
            exercise.append(node('p', 'Bum nhớ đến mức nào? · Phím 1–4', 'study-rating'), grades);

            async function preview() {
                grades.textContent = 'Đang tính lịch ôn…';
                try {
                    const { intervals } = await api('preview', { id: card.id, rep });
                    if (token !== turn) return;
                    grades.replaceChildren();
                    const ratings = [['Again', 'Không nhớ'], ['Hard', 'Hơi ngập ngừng'], ['Good', 'Nhớ ngay'], ['Easy', 'Rất dễ']];
                    ratings.forEach(([label, meaning], i) => {
                        const b = button(`${i + 1} · ${label}`, async () => {
                            if (pending || token !== turn) return;
                            pending = true;
                            for (const item of grades.children) item.disabled = true;
                            try {
                                const result = await api('rate', { id: card.id, rep, rating: i + 1 });
                                window.recordStudyActivity?.('fsrs');
                                lastSentence = card.sentence;
                                lastSource = card.source;
                                data.states[card.id] = result.state;
                                let row = data.history.find(d => d.day === result.day);
                                if (!row) {
                                    row = { day: result.day, total: 0, fresh: 0, again: 0, tested: 0, recalled: 0 };
                                    data.history.unshift(row);
                                }
                                row.total++;
                                sessionDone++;
                                if (!rep) row.fresh++;
                                else { row.tested++; if (i) row.recalled++; }
                                if (!i) row.again++;
                                pending = false;
                                if (token === turn) {
                                    review();
                                    if (window.matchMedia('(max-width: 650px)').matches) get('session').scrollIntoView({ block: 'start' });
                                    else view.scrollTop = 0;
                                }
                            } catch (e) {
                                pending = false;
                                grades.replaceChildren(button('Tải lại lịch ôn', load));
                                message(e);
                            }
                        });
                        b.dataset.rating = i + 1;
                        b.append(node('span', meaning), node('small', duration(intervals[i])));
                        grades.append(b);
                    });
                } catch (e) {
                    grades.replaceChildren(button('Thử lại', preview), button('Cập nhật', load));
                    message(e);
                }
            }
            await preview();
        }

        exercise.replaceChildren(header, node('p', task), heading);
        if (question === card.term) controls.append(listen(card.term, 'Nghe phát âm'));
        if (choices) {
            choices.forEach((choice, i) => {
                const option = button('', () => revealAnswer(choice));
                option.append(node('strong', 'ABCD'[i]), node('span', choice));
                answers.append(option);
            });
            exercise.append(answers);
        } else if (key !== 'recognize') {
            exercise.append(entry);
        }
        controls.append(reveal, node('small', 'Space · Xem đáp án'));
        exercise.append(controls);
        if (!scheduled) exercise.append(button('Về kho thẻ', () => display('library')));
    }

    document.addEventListener('keydown', e => {
        if (!view.classList.contains('active') || get('home').hidden || pending || e.defaultPrevented ||
            e.repeat || e.isComposing || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey ||
            document.querySelector('dialog[open]') || e.target.closest('input, textarea, select, [contenteditable]')) return;
        const action = e.key === ' ' && !e.target.closest('button, a, summary') ? exercise.querySelector('.study-reveal') :
            /^[1-4]$/.test(e.key) ? exercise.querySelector(`[data-rating="${e.key}"]`) : null;
        if (!action || action.disabled) return;
        e.preventDefault();
        action.click();
    });

    mode.onchange = () => freeCard ? showQuestion(freeCard, false) : review();
    get('source').onchange = () => { sessionDone = 0; review(); };
    get('refresh').onclick = load;

    function payload(c) {
        return Object.fromEntries(['id', 'term', 'type', 'sentence', 'source', ...Object.keys(fields)]
            .filter(k => typeof c[k] === 'string').map(k => [k, c[k]]));
    }

    function list() {
        const q = foldText(get('search').value.trim());
        const filtered = deck.filter(c => (!get('kind').value || c.type === get('kind').value) &&
            (!get('filter').value || origin(c) === get('filter').value) &&
            (!q || foldText(`${c.term} ${c.meaning} ${c.word_family || ''} ${c.sentence} ${c.source || ''}`).includes(q)));
        const out = get('list');
        const size = 15;
        pageIndex = Math.min(pageIndex, Math.max(0, Math.ceil(filtered.length / size) - 1));
        out.replaceChildren(node('p', `${filtered.length} thẻ · Trang ${pageIndex + 1}`, 'subtitle'));
        for (const c of filtered.slice(pageIndex * size, (pageIndex + 1) * size)) {
            const detail = node('details', '', 'study-row');
            const heading = node('summary');
            const schedule = fresh(c) ? 'Chưa học' : due(c) ? 'Đến hạn' : new Date(data.states[c.id].due).toLocaleDateString('vi-VN');
            heading.append(node('strong', c.term), node('small', ` · ${origin(c)} · ${schedule}`));
            const actions = node('div', '', 'practice-actions');
            actions.append(button('Ôn tự do', () => {
                display(c.type === 'grammar' ? 'grammar' : 'today');
                showQuestion(c, false);
            }), button('Sửa', () => editor(c)), button('Xóa', async () => {
                if (!confirm(`Gỡ “${c.term}” khỏi lịch ôn và kho thẻ?`)) return;
                try {
                    await api('archive', { id: c.id, card: payload(c) });
                    await load();
                } catch (e) { message(e); }
            }, 'danger'));
            detail.append(heading, answer(c), actions);
            out.append(detail);
        }
        if (pageIndex) out.append(button('← Trước', () => { pageIndex--; list(); view.scrollTop = 0; }));
        if ((pageIndex + 1) * size < filtered.length) out.append(button('Tiếp →', () => { pageIndex++; list(); view.scrollTop = 0; }));
    }
    get('search').oninput = get('filter').onchange = get('kind').onchange = () => { pageIndex = 0; list(); };

    function redraw() {
        get('tags').replaceChildren();
        get('highlight').replaceChildren(highlight(sentence.value, drafts.map(d => d.term)));
        get('fields').replaceChildren();
        for (const draft of drafts) {
            get('tags').append(button(`${draft.term} ×`, () => {
                drafts = drafts.filter(d => d !== draft);
                if (editing) input.value = draft.term;
                redraw();
            }));
            const panel = node('fieldset');
            panel.append(node('legend', draft.term));
            const details = node('details');
            details.append(node('summary', 'Họ từ (Word Family), cách dùng và bài tập'));
            for (const [field, label] of Object.entries(fields)) {
                const line = node('label', label);
                const ctrl = node('textarea');
                ctrl.rows = 2;
                ctrl.maxLength = 3000;
                ctrl.value = draft[field] || '';
                ctrl.oninput = () => draft[field] = ctrl.value;
                line.append(ctrl);
                (field === 'meaning' || field === 'word_family' ? panel : details).append(line);
            }
            panel.append(details);
            get('fields').append(panel);
        }
    }

    function addTerms(terms) {
        const items = terms.map(s => s.trim()).filter(Boolean);
        const unique = new Map(drafts.map(c => [norm(c.term), c]));
        for (const term of items) {
            if (term.length > 180 || !termRegex(term).test(sentence.value)) {
                message(`Không tìm thấy cụm nguyên vẹn trong câu hoặc cụm quá dài: ${term}`);
                return false;
            }
            if (!unique.has(norm(term))) unique.set(norm(term), { term });
        }
        if (unique.size > (editing ? 1 : 12)) {
            message(editing ? 'Mỗi lượt chỉ sửa một thẻ.' : 'Tối đa 12 cụm mỗi lần lưu.');
            return false;
        }
        drafts = [...unique.values()];
        status.textContent = input.value = '';
        redraw();
        return true;
    }

    input.onkeydown = e => {
        if (e.key === 'Enter' && !e.isComposing) {
            e.preventDefault();
            addTerms(input.value.split(/[,;\n]/));
        }
    };
    sentence.oninput = () => get('highlight').replaceChildren(highlight(sentence.value, drafts.map(d => d.term)));
    get('select').onclick = () => {
        const term = sentence.value.slice(sentence.selectionStart, sentence.selectionEnd);
        if (!term.trim()) return message('Bôi đen cụm từ trong câu gốc trước.');
        addTerms([term]);
    };

    function editor(card, original = '', seed = null) {
        editing = card;
        get('matches').replaceChildren();
        draftSource = card?.source || seed?.source || '';
        sentence.value = card?.sentence || original;
        type.value = card?.type || (page === 'grammar' ? 'grammar' : 'vocab');
        input.value = '';
        drafts = card ? [{ ...card }] : seed ? [seed] : [];
        get('form-title').textContent = card ? 'Sửa thẻ' : 'Thêm thẻ mới';
        display('editor');
        redraw();
    }

    function ready() {
        if (input.value.trim() && !addTerms(input.value.split(/[,;\n]/))) return false;
        if (!drafts.length) { message('Thêm ít nhất một cụm từ.'); return false; }
        if ((!editing || editing.id.startsWith('user:')) && drafts.some(d => !termRegex(d.term).test(sentence.value))) {
            message('Hãy chọn đúng cụm từ có trong câu gốc.');
            return false;
        }
        return true;
    }

    get('analyze').onclick = async () => {
        if (!ready()) return;
        const original = sentence.value, current = drafts, category = type.value;
        get('analyze').disabled = true;
        status.textContent = 'Gemini đang phân tích A2 → B1 & Word Family…';
        try {
            const key = term => signature({ sentence: original, type: category, term });
            const terms = drafts.map(c => c.term).filter(t => !analysisCache.has(key(t)));
            if (terms.length) {
                const result = await api('analyze', { sentence: original, terms, type: category });
                for (const card of result.cards) analysisCache.set(key(card.term), card);
            }
            if (drafts !== current || page !== 'editor' || sentence.value !== original || type.value !== category) return;
            drafts = drafts.map(({ term }) => ({ ...analysisCache.get(key(term)), term }));
            redraw();
            status.textContent = 'Kiểm tra nghĩa, Word Family và ví dụ trước khi lưu.';
        } catch (e) { if (drafts === current) message(e); }
        finally { get('analyze').disabled = false; }
    };

    get('save').onclick = async () => {
        if (!ready()) return;
        if (!data) return message('Hãy tải lại lịch ôn trước khi lưu.');
        if (drafts.some(d => !d.meaning?.trim())) return message('Nhập nghĩa cho từng thẻ hoặc bấm "Phân tích với Gemini".');
        const cards = drafts.map(d => payload({ ...d, id: editing?.id || `user:${crypto.randomUUID()}`,
            type: type.value, sentence: sentence.value.trim(), source: draftSource }));
        const existing = cards.map(c => deck.find(old => old.id !== c.id && signature(old) === signature(c)));
        if (existing.some(Boolean)) {
            if (editing) return message('Cụm này đã có trong câu gốc. Hãy sửa thẻ tương ứng trong kho.');
            const names = existing.filter(Boolean).map(c => c.term).join(', ');
            if (!confirm(`Đã có: ${names}. Cập nhật nội dung các thẻ này và giữ lịch ôn?`)) return;
            existing.forEach((old, i) => {
                if (old) cards[i] = payload({ ...old, ...cards[i], id: old.id, source: old.source || draftSource });
            });
        }
        get('save').disabled = true;
        try {
            await api('save', { cards });
            showToast(`Đã lưu ${cards.length} thẻ vào kho FSRS.`);
            get('search').value = get('kind').value = get('filter').value = '';
            pageIndex = 0;
            page = 'library';
            await load();
        } catch (e) { message(e); }
        finally { get('save').disabled = false; }
    };

    get('add').onclick = () => editor();
    get('cancel').onclick = () => display('library');

    function indexVocabulary() {
        vocabulary.clear();
        for (const card of deck) {
            if (card.type !== 'vocab') continue;
            const key = norm(card.term);
            if (!vocabulary.has(key)) vocabulary.set(key, []);
            vocabulary.get(key).push(card);
        }
    }

    async function ensureVocabulary(refresh = false) {
        if (data && !refresh && !loadingVocabulary) return;
        loadingVocabulary ??= load({ quiet: true }).finally(() => { loadingVocabulary = null; });
        await loadingVocabulary;
        if (!data) throw Error('Chưa tải được kho thẻ. Hãy thử lại.');
    }

    // 1-click highlight-to-save from the Reader!
    const quick = get('quick'), meaning = get('quick-meaning'), submit = get('quick-submit');
    const cancel = get('quick-cancel'), feedback = get('quick-status');
    const saveBtn = document.getElementById('save-selection');

    function quickAdd(span, from, seed = {}) {
        if (!span || !termRegex(span.term).test(span.sentence)) {
            return showToast('Chọn một từ hoặc cụm đầy đủ, tối đa 180 ký tự.');
        }
        saveBtn.hidden = true;
        const card = { ...seed, ...span, type: 'vocab', source: from, id: `user:${crypto.randomUUID()}` };
        const key = signature(card);
        get('quick-title').textContent = card.term;
        get('quick-source').textContent = `${from} → Kho từ vựng FSRS`;
        get('quick-context').replaceChildren(highlight(card.sentence, [card.term]));
        meaning.value = card.meaning || '';
        meaning.oninput = () => {
            submit.textContent = meaning.value.trim() ? 'Lưu vào kho' : 'Gemini phân tích & lưu';
            feedback.textContent = '';
        };
        meaning.oninput();
        quick.showModal();
        quick.querySelector('form').onsubmit = async event => {
            event.preventDefault();
            if (submit.disabled) return;
            submit.disabled = cancel.disabled = meaning.disabled = true;
            feedback.textContent = 'Đang kiểm tra kho thẻ…';
            try {
                await ensureVocabulary();
                if (deck.some(c => signature(c) === key)) {
                    quick.close();
                    showToast('Cụm từ trong câu này đã có trong kho.');
                    return;
                }
                let details = { meaning: meaning.value.trim() };
                if (!details.meaning) {
                    feedback.textContent = 'Gemini đang phân tích nghĩa & Word Family…';
                    if (!analysisCache.has(key)) {
                        const result = await api('analyze', { sentence: card.sentence, terms: [card.term], type: card.type });
                        analysisCache.set(key, result.cards[0]);
                    }
                    details = analysisCache.get(key);
                }
                const item = payload({ ...details, ...card, meaning: details.meaning });
                feedback.textContent = 'Đang lưu…';
                await api('save', { cards: [item] });
                deck.unshift(item);
                indexVocabulary();
                quick.close();
                showToast(`Đã lưu “${card.term}” vào kho FSRS.`);
            } catch (e) {
                feedback.textContent = e.message;
            } finally {
                submit.disabled = cancel.disabled = meaning.disabled = false;
            }
        };
    }
    cancel.onclick = () => quick.close();
    quick.oncancel = e => { if (submit.disabled) e.preventDefault(); };

    const reader = document.getElementById('doc-rendered-body');
    const transcriptResults = document.getElementById('lesson-results');
    document.addEventListener('selectionchange', () => {
        const selection = window.getSelection();
        saveBtn.hidden = true;
        if (quick.open || !selection.rangeCount || selection.isCollapsed) return;
        const range = selection.getRangeAt(0);
        const startNode = range.startContainer.nodeType === Node.TEXT_NODE
            ? range.startContainer.parentElement : range.startContainer;
        const inReader = reader && reader.contains(range.commonAncestorContainer);
        const inTranscript = transcriptResults && transcriptResults.contains(range.commonAncestorContainer);
        if (!inReader && !inTranscript) return;
        const context = startNode.closest?.('p, li, td, blockquote, pre, h2, h3');
        const term = range.toString().trim();
        if (!term || term.length > 180 || !/[a-z]/i.test(term)) return;
        const original = context?.textContent.trim() || term;
        if (!original.includes(term) || original.length > 2000) return;

        saveBtn.textContent = '＋ Lưu cụm từ';
        const rect = range.getBoundingClientRect();
        saveBtn.hidden = false;
        saveBtn.style.left = `${Math.max(6, Math.min(innerWidth - saveBtn.offsetWidth - 6, rect.left))}px`;
        saveBtn.style.top = `${Math.max(5, rect.top - saveBtn.offsetHeight - 6)}px`;
        saveBtn.onmousedown = e => e.preventDefault();
        saveBtn.onclick = () => {
            saveBtn.hidden = true;
            selection.removeAllRanges();
            quickAdd({ term, sentence: original }, inTranscript ? 'Transcript' : (source() || 'Thư viện'));
        };
    });

    // Wire [data-quick-from] buttons on dictation & transcript textareas
    document.querySelectorAll('[data-quick-from]').forEach(btn => {
        const field = document.getElementById(btn.dataset.quickFrom);
        if (!field) return;
        const syncState = () => {
            const span = field.selectionStart !== field.selectionEnd
                ? listeningSpan(field.value, field.selectionStart, field.selectionEnd) : null;
            btn.disabled = !span;
        };
        field.addEventListener('select', syncState);
        field.addEventListener('keyup', syncState);
        field.addEventListener('mouseup', syncState);
        field.addEventListener('input', syncState);
        btn.onclick = () => {
            const span = listeningSpan(field.value, field.selectionStart, field.selectionEnd);
            if (!span) return showToast('Hãy bôi đen 1 từ hoặc cụm tiếng Anh trước.');
            const originLabel = btn.dataset.quickFrom.startsWith('dictation') ? 'Nghe chép' : 'Transcript';
            quickAdd({ term: span.term, sentence: span.sentence }, originLabel);
        };
    });

    function transcriptButton(original, start, end, preset = {}) {
        const span = listeningSpan(original, start, end) || {
            term: original.slice(start, end).trim(),
            sentence: original.trim()
        };
        const btn = node('button', '＋ Lưu vào kho FSRS', 'practice-tts-btn');
        btn.type = 'button';
        btn.onclick = () => {
            quickAdd({
                term: span.term,
                sentence: span.sentence,
                meaning: preset.meaning || '',
                plain: preset.plain || '',
                example: preset.example || ''
            }, 'Transcript');
        };
        return btn;
    }

    function checkTranscript(forceLoad = false) {
        if (forceLoad && !deck.length) ensureVocabulary();
    }

    document.getElementById('reader-scroll-area')?.addEventListener('scroll', () => { saveBtn.hidden = true; });
    window.addEventListener('hashchange', () => { saveBtn.hidden = true; });

    return {
        open: () => {
            if (page === 'editor') return;
            page = 'today';
            sessionDone = 0;
            get('source').value = '';
            mode.value = 'mix';
            load();
        },
        transcriptButton,
        checkTranscript,
        count: () => deck.length
    };
}
