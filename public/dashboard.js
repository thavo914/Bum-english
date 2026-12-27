// Bum Study Hub - Dynamic Teen Dashboard (English Hub A2->B1 & Math 9 Hub)
// Restores Bum's original 14-year-old dark neon dashboard while dynamically pulling all English & Math weeks, topics, cheatsheets, and exams from /api/documents.

function setupDashboard({ openDoc, openView, reviewedDocs }) {
    const panelEnglish = document.getElementById('panel-english');
    const panelMath = document.getElementById('panel-math');
    const tabEnglish = document.getElementById('hub-tab-english');
    const tabMath = document.getElementById('hub-tab-math');
    if (!panelEnglish || !panelMath) return { render: () => {}, switchSubject: () => {} };

    let activeSubject = localStorage.getItem('bum-hub:subject') || 'english';
    let cachedDocs = [];

    function switchSubject(subject) {
        activeSubject = subject === 'math' ? 'math' : 'english';
        try { localStorage.setItem('bum-hub:subject', activeSubject); } catch { /* ignore */ }
        tabEnglish?.classList.toggle('active-english', activeSubject === 'english');
        tabMath?.classList.toggle('active-math', activeSubject === 'math');
        panelEnglish.classList.toggle('active', activeSubject === 'english');
        panelMath.classList.toggle('active', activeSubject === 'math');
    }

    tabEnglish?.addEventListener('click', () => switchSubject('english'));
    tabMath?.addEventListener('click', () => switchSubject('math'));

    const docBtn = (path, label, cls) =>
        `<button type="button" class="hub-btn ${cls}" data-doc="${escapeHtml(path)}">${label}</button>`;

    const resCard = (path, iconEmoji, title, sub, isMath = false) => `
        <button type="button" class="hub-resource-card ${isMath ? 'math-res' : ''}" data-doc="${escapeHtml(path)}">
            <div class="hub-resource-icon">${iconEmoji}</div>
            <div>
                <div class="hub-resource-title">${escapeHtml(title)}</div>
                <div class="hub-resource-sub">${escapeHtml(sub)}</div>
            </div>
        </button>`;

    const weekTitlePretty = slug => {
        const m = slug.match(/^week-(\d+)[-_]?(.*)$/i);
        if (!m) return slug;
        const num = Number(m[1]);
        const rest = m[2].replace(/[-_]+/g, ' ').replace(/\b\w/g, c => c.toUpperCase()).trim();
        return rest ? `Tuần ${num}: ${rest}` : `Tuần ${num}`;
    };

    const topicScoreHint = slug => {
        if (slug.startsWith('01-')) return '1.5 - 2.0 đ';
        if (slug.startsWith('02-')) return '0.5 - 1.0 đ';
        if (slug.startsWith('03-')) return '1.0 - 1.5 đ';
        if (slug.startsWith('04-')) return '1.5 - 2.0 đ';
        if (slug.startsWith('05-') || slug.startsWith('06-')) return '1.0 - 1.5 đ';
        if (slug.startsWith('10-')) return '3.0 - 3.5 đ';
        if (slug.startsWith('09-')) return '0.5 - 1.0 đ';
        if (slug.startsWith('11-') || slug.startsWith('12-')) return '0.5 đ (Điểm 10)';
        return 'Trọng tâm';
    };

    function starsFor(paths) {
        const done = paths.filter(p => reviewedDocs.has(p)).length;
        if (!paths.length) return '☆☆☆';
        if (done >= paths.length) return '⭐⭐⭐';
        if (done > 0) return '⭐⭐☆';
        return '☆☆☆';
    }

    function renderEnglishHub(docs) {
        const engDocs = docs.filter(d => d.path.startsWith('english/'));
        const has = p => engDocs.some(d => d.path === p);

        // Quick Tools strip for Phase 1-3 English tools
        const toolsHtml = `
            <div class="hub-section-title">🚀 Công Cụ Luyện Tiếng Anh (A2 → B1)</div>
            <div class="hub-tools-grid">
                <button type="button" class="hub-tool-card" data-open="practice">
                    <span class="hub-tool-icon">⚡</span>
                    <div><strong>Luyện hằng ngày (25′)</strong><small>Phản xạ 3s · Đổi câu Vào 10 · Nói O-R-E-O</small></div>
                </button>
                <button type="button" class="hub-tool-card" data-open="vocab">
                    <span class="hub-tool-icon">🃏</span>
                    <div><strong>Từ vựng FSRS</strong><small>100+ thẻ · Word Family · Phân tích Gemini</small></div>
                </button>
                <button type="button" class="hub-tool-card" data-open="pronunciation">
                    <span class="hub-tool-icon">🎙️</span>
                    <div><strong>Chấm phát âm Azure</strong><small>Chấm từng âm vị IPA · 6 giọng chuẩn bản xứ</small></div>
                </button>
                <button type="button" class="hub-tool-card" data-open="transcript">
                    <span class="hub-tool-icon">📝</span>
                    <div><strong>Transcript &amp; Audio</strong><small>Phân tích B1/B2 · R2 Audio · Kể lại 3–4 câu</small></div>
                </button>
                <button type="button" class="hub-tool-card" data-open="dictation">
                    <span class="hub-tool-icon">🎧</span>
                    <div><strong>Nghe chép Short Stories</strong><small>Lịch nghe hằng ngày · So sánh từng từ LCS</small></div>
                </button>
            </div>
        `;

        // Quick resources
        const resources = [
            ['english/documents/01-linearthinking-comprehensive-guide.md', '🧠', 'Linearthinking Guide', 'Phương pháp đọc hiểu S-V-O & ghép câu'],
            ['english/documents/02-sound-block-chunking-comprehensive-guide.md', '🧱', 'Sound-Block Chunking', 'Nói theo cụm hơi thở (/) tự nhiên'],
            ['english/assessments/MISTAKE_LOG.md', '🚨', 'English Mistake Log', 'Sổ bẫy đề thi cần tránh (ERR-01 → ERR-10)'],
            ['english/exams/QUESTION_REGISTRY.md', '📑', 'Ngân Hàng 380+ Câu Vào 10', 'Phân loại theo CEFR & dạng bài']
        ].filter(([p]) => has(p));

        const resHtml = resources.length
            ? `<div class="hub-resource-banner">${resources.map(r => resCard(r[0], r[1], r[2], r[3], false)).join('')}</div>`
            : '';

        // Group English Lessons by Week (newest first so Week 6 & Week 5 appear right on top!)
        const weekMap = new Map();
        for (const d of engDocs) {
            const m = d.path.match(/^english\/lessons\/([^/]+)\/(.+)$/);
            if (!m) continue;
            const [, weekSlug, rest] = m;
            if (!weekMap.has(weekSlug)) weekMap.set(weekSlug, { slug: weekSlug, days: new Map(), flat: [] });
            const w = weekMap.get(weekSlug);
            const dm = rest.match(/^(day-\d+)\/(.+)$/);
            if (dm) {
                const [, daySlug, file] = dm;
                if (!w.days.has(daySlug)) w.days.set(daySlug, []);
                w.days.get(daySlug).push({ doc: d, file });
            } else {
                w.flat.push({ doc: d, file: rest });
            }
        }

        const weeksSorted = [...weekMap.values()].sort((a, b) => b.slug.localeCompare(a.slug));
        const weeksHtml = weeksSorted.map(w => {
            const cards = [];
            if (w.days.size) {
                const dayEntries = [...w.days.entries()].sort((a, b) => a[0].localeCompare(b[0]));
                for (const [daySlug, files] of dayEntries) {
                    const know = files.find(f => /01-knowledge/i.test(f.file))?.doc;
                    const ex = files.find(f => /02-exercises/i.test(f.file))?.doc;
                    const dayNum = Number(daySlug.replace(/\D+/g, '')) || 1;
                    const title = cleanTitle(know?.title || ex?.title || `Day ${dayNum}`);
                    const paths = [know?.path, ex?.path].filter(Boolean);
                    cards.push(`
                        <div class="hub-card">
                            <div>
                                <div class="hub-card-header">
                                    <div class="hub-card-title">${escapeHtml(title)}</div>
                                    <span class="hub-stars">${starsFor(paths)}</span>
                                </div>
                                <p>Day ${dayNum} · Kiến thức cốt lõi, Word Family &amp; Bài tập tương tác.</p>
                            </div>
                            <div class="hub-btn-group">
                                ${know ? docBtn(know.path, '📘 Knowledge', 'hub-btn-blue') : ''}
                                ${ex ? docBtn(ex.path, '🎮 Exercises', 'hub-btn-secondary') : ''}
                            </div>
                        </div>
                    `);
                }
            } else {
                // Flat weekly module (Week 5, Week 6)
                const overview = w.flat.find(f => /overview/i.test(f.file))?.doc;
                const know = w.flat.find(f => /01-knowledge/i.test(f.file))?.doc;
                const ex = w.flat.find(f => /02-exercises/i.test(f.file))?.doc;
                const others = w.flat.filter(f => ![overview, know, ex].includes(f.doc));
                const paths = [overview?.path, know?.path, ex?.path, ...others.map(o => o.doc.path)].filter(Boolean);
                cards.push(`
                    <div class="hub-card hub-card-featured">
                        <div>
                            <div class="hub-card-header">
                                <div class="hub-card-title">${escapeHtml(cleanTitle(overview?.title || know?.title || weekTitlePretty(w.slug)))}</div>
                                <span class="hub-stars">${starsFor(paths)}</span>
                            </div>
                            <p>Chuyên đề Linearthinking &amp; Đọc hiểu trên đề thi thật tuyển sinh vào lớp 10.</p>
                        </div>
                        <div class="hub-btn-group">
                            ${overview ? docBtn(overview.path, '🗺️ Tổng quan', 'hub-btn-secondary') : ''}
                            ${know ? docBtn(know.path, '📘 Lý thuyết', 'hub-btn-blue') : ''}
                            ${ex ? docBtn(ex.path, '🎮 Thực chiến', 'hub-btn-blue') : ''}
                        </div>
                    </div>
                `);
            }
            return `<section><div class="hub-section-title">⚡ ${escapeHtml(weekTitlePretty(w.slug))}</div><div class="hub-grid">${cards.join('')}</div></section>`;
        }).join('');

        // English Exams & Assessments
        const examDocs = engDocs.filter(d =>
            (d.path.startsWith('english/exams/md/') || d.path.startsWith('english/assessments/test-')) &&
            !d.path.endsWith('README.md')
        );
        const examsHtml = examDocs.length ? `
            <section>
                <div class="hub-section-title">📝 Đề Thi Thật Vào 10 &amp; Bài Kiểm Tra Tiếng Anh (${examDocs.length})</div>
                <div class="hub-grid">
                    ${examDocs.map(d => `
                        <div class="hub-card">
                            <div>
                                <div class="hub-card-header">
                                    <div class="hub-card-title">${escapeHtml(cleanTitle(d.title))}</div>
                                    <span class="hub-stars">${starsFor([d.path])}</span>
                                </div>
                                <p>${escapeHtml(d.subcategory)} · ${d.readingTime} phút đọc</p>
                            </div>
                            <div class="hub-btn-group">
                                ${docBtn(d.path, '📖 Mở đề &amp; Lời giải', 'hub-btn-blue')}
                            </div>
                        </div>`).join('')}
                </div>
            </section>` : '';

        panelEnglish.innerHTML = toolsHtml + resHtml + weeksHtml + examsHtml;
    }

    function renderMathHub(docs) {
        const mathDocs = docs.filter(d => d.path.startsWith('math/'));
        const has = p => mathDocs.some(d => d.path === p);

        const resources = [
            ['math/cheatsheets/cong-thuc-dai-so-9.md', '⚡', 'Sổ Tay Đại Số 9', 'Công thức tóm tắt 1 trang'],
            ['math/cheatsheets/cong-thuc-hinh-hoc-9.md', '📐', 'Sổ Tay Hình Học 9', 'Hệ thức lượng, đường tròn, tứ giác'],
            ['math/assessments/MISTAKE_LOG.md', '🚨', 'Sổ Tay Bẫy Tử Thần', 'Triệt tiêu 7 lỗi ẩu mất điểm (TRAP-01 → 07)'],
            ['math/exams/README.md', '📚', 'Kho Đề Thi Vào 10 Môn Toán', 'Hà Nội, TP.HCM, Cần Thơ…']
        ].filter(([p]) => has(p));

        const resHtml = resources.length
            ? `<div class="hub-resource-banner">${resources.map(r => resCard(r[0], r[1], r[2], r[3], true)).join('')}</div>`
            : '';

        // 1. Math Weekly Lessons (Week 6 -> Week 1, newest first!)
        const weekMap = new Map();
        for (const d of mathDocs) {
            const m = d.path.match(/^math\/lessons\/([^/]+)\/(.+)$/);
            if (!m) continue;
            const [, weekSlug, rest] = m;
            if (!weekMap.has(weekSlug)) weekMap.set(weekSlug, { slug: weekSlug, items: [] });
            weekMap.get(weekSlug).items.push({ doc: d, rest });
        }
        const weeksSorted = [...weekMap.values()].sort((a, b) => b.slug.localeCompare(a.slug));
        const weeksHtml = weeksSorted.length ? `
            <section>
                <div class="hub-section-title">🗓️ Lộ Trình Toán 9 Theo Tuần (${weeksSorted.length} tuần · Mới nhất trên cùng)</div>
                <div class="hub-grid">
                    ${weeksSorted.map(w => {
                        const overview = w.items.find(x => /week-overview/i.test(x.rest))?.doc;
                        const lessons = w.items.filter(x => !/week-overview|homework\//i.test(x.rest)).map(x => x.doc);
                        const homeworks = w.items.filter(x => /homework\//i.test(x.rest)).map(x => x.doc);
                        const allPaths = w.items.map(x => x.doc.path);
                        const title = cleanTitle(overview?.title || lessons[0]?.title || weekTitlePretty(w.slug));
                        const btns = [];
                        if (overview) btns.push(docBtn(overview.path, '🗺️ Tổng quan', 'hub-btn-secondary'));
                        lessons.slice(0, 2).forEach((l, i) => {
                            const lbl = /bai-tap|exercises/i.test(l.path) ? '✍️ Bài tập' : (i === 0 ? '📘 Lý thuyết' : '📘 Phần ' + (i + 1));
                            btns.push(docBtn(l.path, lbl, 'hub-btn-green'));
                        });
                        const hwLinks = homeworks.length
                            ? `<div class="hub-sub-links"><span>📝 BTVN:</span>${homeworks.map(h =>
                                `<button type="button" class="hub-mini-chip" data-doc="${escapeHtml(h.path)}">${escapeHtml(cleanTitle(h.title).replace(/^.*?(Thứ\s*\d|Ngày\s*\d)/i, '$1').slice(0, 24))}</button>`
                            ).join('')}</div>` : '';
                        const extraLinks = lessons.length > 2
                            ? `<div class="hub-sub-links"><span>📄 Thêm:</span>${lessons.slice(2).map(l =>
                                `<button type="button" class="hub-mini-chip" data-doc="${escapeHtml(l.path)}">${escapeHtml(cleanTitle(l.title).slice(0, 28))}</button>`
                            ).join('')}</div>` : '';

                        return `
                            <div class="hub-card math-card">
                                <div>
                                    <div class="hub-card-header">
                                        <div class="hub-card-title">${escapeHtml(weekTitlePretty(w.slug))}</div>
                                        <span class="hub-stars">${starsFor(allPaths)}</span>
                                    </div>
                                    <p>${escapeHtml(title)}</p>
                                    ${hwLinks}
                                    ${extraLinks}
                                </div>
                                <div class="hub-btn-group">${btns.join('')}</div>
                            </div>`;
                    }).join('')}
                </div>
            </section>` : '';

        // 2. Math Topics (math/topics/<slug>/)
        const topicMap = new Map();
        for (const d of mathDocs) {
            const m = d.path.match(/^math\/topics\/([^/]+)\/(.+)$/);
            if (!m) continue;
            const [, slug, rest] = m;
            if (!topicMap.has(slug)) topicMap.set(slug, { slug, readme: null, guides: [] });
            const t = topicMap.get(slug);
            if (rest === 'README.md') t.readme = d;
            else if (rest.startsWith('md/') && !rest.endsWith('README.md')) t.guides.push(d);
        }
        const topicsSorted = [...topicMap.values()].sort((a, b) => a.slug.localeCompare(b.slug));
        const topicsHtml = topicsSorted.length ? `
            <section>
                <div class="hub-section-title">📚 ${topicsSorted.length} Chuyên Đề Trọng Tâm Ôn Thi Vào 10</div>
                <div class="hub-grid">
                    ${topicsSorted.map(t => {
                        const title = cleanTitle(t.readme?.title || t.guides[0]?.title || t.slug);
                        const primary = t.guides[0] || t.readme;
                        const extra = t.guides.slice(1);
                        return `
                            <div class="hub-card math-card">
                                <div>
                                    <div class="hub-card-header">
                                        <div class="hub-card-title">${escapeHtml(title)}</div>
                                        <span class="hub-math-badge">${escapeHtml(topicScoreHint(t.slug))}</span>
                                    </div>
                                    <p>${t.guides.length ? `${t.guides.length} tài liệu chuyên sâu + phương pháp giải từng bước.` : 'Tổng hợp lý thuyết, công thức chuẩn và dạng bài.'}</p>
                                    ${extra.length ? `<div class="hub-sub-links">${extra.map(g =>
                                        `<button type="button" class="hub-mini-chip" data-doc="${escapeHtml(g.path)}">📄 ${escapeHtml(cleanTitle(g.title).slice(0, 32))}</button>`
                                    ).join('')}</div>` : ''}
                                </div>
                                <div class="hub-btn-group">
                                    ${t.readme && primary !== t.readme ? docBtn(t.readme.path, '📋 Tổng quan', 'hub-btn-secondary') : ''}
                                    ${primary ? docBtn(primary.path, '📖 Lý Thuyết &amp; Dạng Bài', 'hub-btn-green') : ''}
                                </div>
                            </div>`;
                    }).join('')}
                </div>
            </section>` : '';

        // 3. Math Official Exams
        const mathExams = mathDocs.filter(d => d.path.startsWith('math/exams/md/') && !d.path.endsWith('README.md'));
        const examsHtml = mathExams.length ? `
            <section>
                <div class="hub-section-title">🏆 Kho Đề Thi Tuyển Sinh Vào 10 Môn Toán (${mathExams.length} đề)</div>
                <div class="hub-grid">
                    ${mathExams.map(d => `
                        <div class="hub-card math-card">
                            <div>
                                <div class="hub-card-header">
                                    <div class="hub-card-title">${escapeHtml(cleanTitle(d.title))}</div>
                                    <span class="hub-stars">${starsFor([d.path])}</span>
                                </div>
                                <p>Đề thi chính thức / tham khảo kèm lời giải chi tiết &amp; công thức MathJax.</p>
                            </div>
                            <div class="hub-btn-group">
                                ${docBtn(d.path, '📐 Mở đề thi &amp; Lời giải', 'hub-btn-green')}
                            </div>
                        </div>`).join('')}
                </div>
            </section>` : '';

        panelMath.innerHTML = resHtml + weeksHtml + topicsHtml + examsHtml;
    }

    function wireClicks(container) {
        container.querySelectorAll('[data-doc]').forEach(btn => {
            btn.onclick = () => openDoc?.(btn.dataset.doc);
        });
        container.querySelectorAll('[data-open]').forEach(btn => {
            btn.onclick = () => openView?.(btn.dataset.open);
        });
    }

    function render(docs = cachedDocs) {
        cachedDocs = docs;
        renderEnglishHub(docs);
        renderMathHub(docs);
        wireClicks(panelEnglish);
        wireClicks(panelMath);
        switchSubject(activeSubject);
    }

    return { render, switchSubject };
}
