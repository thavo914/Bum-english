// Global Pomodoro Timer Widget + Daily Study Streak for Bum (English & Grade 9 Math)
(() => {
    const STORAGE_KEY = 'bum-hub:pomodoro:v1';
    const STREAK_KEY = 'bum-hub:streak:v1';
    const TAGS = ['Tiếng Anh', 'Toán 9', 'Từ vựng', 'Luyện đề'];
    const MODES = {
        focus: { label: 'Tập trung', minutes: 25, icon: '🍅' },
        short: { label: 'Nghỉ ngắn', minutes: 5, icon: '☕' },
        long: { label: 'Nghỉ dài', minutes: 15, icon: '🌿' }
    };

    const dateStr = (d = new Date()) => {
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${y}-${m}-${day}`;
    };

    function loadStreakDays() {
        try {
            const raw = JSON.parse(localStorage.getItem(STREAK_KEY) || '{}');
            return Array.isArray(raw.days) ? [...new Set(raw.days)].sort() : [];
        } catch {
            return [];
        }
    }

    function computeStreak(days) {
        if (!days.length) return { count: 0, activeToday: false };
        const set = new Set(days);
        const now = new Date();
        const today = dateStr(now);
        const activeToday = set.has(today);
        const cursor = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        if (!activeToday) cursor.setDate(cursor.getDate() - 1);
        let count = 0;
        while (set.has(dateStr(cursor))) {
            count += 1;
            cursor.setDate(cursor.getDate() - 1);
        }
        return { count, activeToday };
    }

    function updateStreakUI() {
        const { count, activeToday } = computeStreak(loadStreakDays());
        const pill = document.getElementById('streak-pill');
        const pillCount = document.getElementById('streak-pill-count');
        const popCount = document.getElementById('pomo-streak-count');
        if (pillCount) pillCount.textContent = String(count);
        if (pill) {
            pill.classList.toggle('active-today', activeToday);
            pill.title = activeToday
                ? `Chuỗi học của Bum: ${count} ngày liên tiếp (Đã điểm danh hôm nay!)`
                : `Chuỗi học của Bum: ${count} ngày · Hoàn thành 1 phiên Pomodoro hoặc ôn thẻ từ vựng để giữ lửa hôm nay!`;
        }
        if (popCount) popCount.textContent = `${count} ngày`;
    }

    window.recordStudyActivity = () => {
        const days = loadStreakDays();
        const today = dateStr();
        if (!days.includes(today)) {
            days.push(today);
            try { localStorage.setItem(STREAK_KEY, JSON.stringify({ days: days.slice(-365) })); } catch { /* ignore */ }
        }
        updateStreakUI();
    };

    function playChime() {
        try {
            const Ctx = window.AudioContext || window.webkitAudioContext;
            if (!Ctx) return;
            const ctx = new Ctx();
            const notes = [523.25, 659.25, 783.99];
            notes.forEach((freq, idx) => {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.type = 'sine';
                osc.frequency.value = freq;
                const start = ctx.currentTime + idx * 0.16;
                gain.gain.setValueAtTime(0.001, start);
                gain.gain.exponentialRampToValueAtTime(0.16, start + 0.03);
                gain.gain.exponentialRampToValueAtTime(0.001, start + 0.42);
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.start(start);
                osc.stop(start + 0.45);
            });
            setTimeout(() => ctx.close().catch(() => {}), 1500);
        } catch { /* ignore */ }
    }

    function formatClock(sec) {
        const clamped = Math.max(0, Math.ceil(sec));
        const m = Math.floor(clamped / 60);
        const s = clamped % 60;
        return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    }

    function loadState() {
        const today = dateStr();
        try {
            const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
            const sameDay = raw.date === today;
            return {
                mode: MODES[raw.mode] ? raw.mode : 'focus',
                focusMinutes: Number(raw.focusMinutes) || 25,
                tag: TAGS.includes(raw.tag) ? raw.tag : 'Tiếng Anh',
                remaining: typeof raw.remaining === 'number' ? raw.remaining : 25 * 60,
                until: typeof raw.until === 'number' ? raw.until : null,
                sound: raw.sound !== false,
                date: today,
                completedToday: sameDay ? Number(raw.completedToday || 0) : 0,
                todayByTag: sameDay && raw.todayByTag && typeof raw.todayByTag === 'object' ? raw.todayByTag : {}
            };
        } catch {
            return {
                mode: 'focus', focusMinutes: 25, tag: 'Tiếng Anh',
                remaining: 25 * 60, until: null, sound: true,
                date: today, completedToday: 0, todayByTag: {}
            };
        }
    }

    document.addEventListener('DOMContentLoaded', () => {
        const toggleBtn = document.getElementById('pomodoro-toggle');
        const pillTime = document.getElementById('pomodoro-pill-time');
        const popover = document.getElementById('pomodoro-popover');
        updateStreakUI();
        if (!toggleBtn || !pillTime || !popover) return;

        const baseTitle = document.title;
        const state = loadState();
        let tickId = null;

        const clockEl = popover.querySelector('#pomo-clock');
        const progressEl = popover.querySelector('#pomo-progress-fill');
        const startBtn = popover.querySelector('#pomo-start');
        const resetBtn = popover.querySelector('#pomo-reset');
        const skipBtn = popover.querySelector('#pomo-skip');
        const closeBtn = popover.querySelector('#pomo-close');
        const soundBtn = popover.querySelector('#pomo-sound');
        const countEl = popover.querySelector('#pomo-today-count');
        const breakdownEl = popover.querySelector('#pomo-tag-breakdown');
        const presetsRow = popover.querySelector('#pomo-focus-presets');
        const tagsRow = popover.querySelector('#pomo-tags');
        const modeBtns = [...popover.querySelectorAll('.pomo-mode-btn')];
        const presetBtns = [...popover.querySelectorAll('.pomo-preset-btn')];
        const tagBtns = [...popover.querySelectorAll('.pomo-tag-btn')];

        const totalSecondsFor = mode => (mode === 'focus' ? state.focusMinutes : MODES[mode].minutes) * 60;

        function saveState() {
            const today = dateStr();
            if (state.date !== today) {
                state.date = today;
                state.completedToday = 0;
                state.todayByTag = {};
            }
            try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { /* ignore */ }
        }

        function currentRemaining() {
            return state.until ? Math.max(0, Math.ceil((state.until - Date.now()) / 1000)) : state.remaining;
        }

        function notify(msg) {
            const toast = document.getElementById('app-toast');
            if (toast) {
                toast.textContent = msg;
                toast.classList.add('show');
                clearTimeout(toast._pomoTimer);
                toast._pomoTimer = setTimeout(() => toast.classList.remove('show'), 3600);
            }
        }

        function render() {
            const left = currentRemaining();
            const total = totalSecondsFor(state.mode);
            const clockStr = formatClock(left);
            const isRunning = Boolean(state.until);
            const meta = MODES[state.mode];

            pillTime.textContent = clockStr;
            toggleBtn.classList.toggle('running', isRunning);
            toggleBtn.classList.toggle('is-break', state.mode !== 'focus');
            toggleBtn.querySelector('.pomo-pill-icon').textContent = meta.icon;

            clockEl.textContent = clockStr;
            const pct = total > 0 ? Math.min(100, Math.max(0, ((total - left) / total) * 100)) : 0;
            progressEl.style.width = `${pct}%`;

            startBtn.textContent = isRunning ? '⏸ Tạm dừng' : (left < total && left > 0 ? '▶ Tiếp tục' : '▶ Bắt đầu');
            soundBtn.textContent = state.sound ? '🔔 Âm báo: Bật' : '🔕 Âm báo: Tắt';
            soundBtn.setAttribute('aria-pressed', String(state.sound));
            countEl.textContent = `${state.completedToday} phiên`;

            modeBtns.forEach(btn => {
                const active = btn.dataset.mode === state.mode;
                btn.classList.toggle('active', active);
                btn.setAttribute('aria-pressed', String(active));
            });

            presetsRow.hidden = state.mode !== 'focus';
            presetBtns.forEach(btn => {
                btn.classList.toggle('active', Number(btn.dataset.mins) === state.focusMinutes);
            });

            if (tagsRow) {
                tagsRow.hidden = state.mode !== 'focus';
                tagBtns.forEach(btn => {
                    const active = btn.dataset.tag === state.tag;
                    btn.classList.toggle('active', active);
                    btn.setAttribute('aria-pressed', String(active));
                });
            }

            if (breakdownEl) {
                const parts = TAGS.filter(t => (state.todayByTag[t] || 0) > 0).map(t => `${t}: ${state.todayByTag[t]}`);
                breakdownEl.hidden = !parts.length;
                breakdownEl.textContent = parts.join(' · ');
            }

            document.title = isRunning ? `${meta.icon} ${clockStr} · ${state.mode === 'focus' ? state.tag : meta.label}` : baseTitle;
            updateStreakUI();
        }

        function stopTicker() {
            if (tickId) { clearInterval(tickId); tickId = null; }
        }

        function finishSession(autoAdvance = true) {
            stopTicker();
            state.until = null;
            if (state.sound) playChime();
            if (state.mode === 'focus') {
                state.completedToday += 1;
                state.todayByTag[state.tag] = (state.todayByTag[state.tag] || 0) + 1;
                window.recordStudyActivity('pomodoro');
                const nextMode = state.completedToday % 4 === 0 ? 'long' : 'short';
                notify(`🎉 Xong 1 phiên ${state.tag}! Bum nghỉ ${MODES[nextMode].minutes} phút nhé.`);
                if (autoAdvance) {
                    state.mode = nextMode;
                    state.remaining = totalSecondsFor(nextMode);
                }
            } else {
                notify('⏰ Hết giờ nghỉ! Sẵn sàng cho phiên học tiếp theo nhé Bum.');
                if (autoAdvance) {
                    state.mode = 'focus';
                    state.remaining = totalSecondsFor('focus');
                }
            }
            saveState();
            render();
        }

        function startTicker() {
            stopTicker();
            tickId = setInterval(() => {
                if (currentRemaining() <= 0) finishSession(true);
                else render();
            }, 500);
        }

        function switchMode(mode) {
            stopTicker();
            state.mode = mode;
            state.until = null;
            state.remaining = totalSecondsFor(mode);
            saveState();
            render();
        }

        toggleBtn.onclick = e => {
            e.stopPropagation();
            const open = popover.hidden;
            popover.hidden = !open;
            toggleBtn.setAttribute('aria-expanded', String(open));
        };
        closeBtn.onclick = () => {
            popover.hidden = true;
            toggleBtn.setAttribute('aria-expanded', 'false');
        };
        document.addEventListener('click', e => {
            if (!popover.hidden && !popover.contains(e.target) && !toggleBtn.contains(e.target)) {
                popover.hidden = true;
                toggleBtn.setAttribute('aria-expanded', 'false');
            }
        });
        document.addEventListener('keydown', e => {
            if (e.key === 'Escape' && !popover.hidden) {
                popover.hidden = true;
                toggleBtn.setAttribute('aria-expanded', 'false');
            }
        });

        startBtn.onclick = () => {
            if (state.until) {
                state.remaining = currentRemaining();
                state.until = null;
                stopTicker();
            } else {
                const base = state.remaining > 0 ? state.remaining : totalSecondsFor(state.mode);
                state.until = Date.now() + base * 1000;
                startTicker();
            }
            saveState();
            render();
        };
        resetBtn.onclick = () => {
            stopTicker();
            state.until = null;
            state.remaining = totalSecondsFor(state.mode);
            saveState();
            render();
        };
        skipBtn.onclick = () => switchMode(state.mode === 'focus' ? 'short' : 'focus');
        soundBtn.onclick = () => { state.sound = !state.sound; saveState(); render(); };
        modeBtns.forEach(btn => { btn.onclick = () => switchMode(btn.dataset.mode); });
        presetBtns.forEach(btn => {
            btn.onclick = () => {
                state.focusMinutes = Number(btn.dataset.mins) || 25;
                if (state.mode === 'focus') {
                    stopTicker(); state.until = null; state.remaining = totalSecondsFor('focus');
                }
                saveState(); render();
            };
        });
        tagBtns.forEach(btn => {
            btn.onclick = () => { state.tag = btn.dataset.tag; saveState(); render(); };
        });

        if (state.until) {
            if (currentRemaining() <= 0) finishSession(true);
            else startTicker();
        }
        render();
    });
})();
