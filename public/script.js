// Bum Study Hub (Phase 1) - Dual-Subject Reader (English A2->B1 & Grade 9 Math), FSRS Vocab & Markdown Editor

function escapeHtml(text) {
    if (text === null || text === undefined) return '';
    return String(text)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}
window.escapeHtml = escapeHtml;

function typesetMath(el) {
    if (!el || !window.MathJax?.typesetPromise) return;
    window.MathJax.typesetClear?.([el]);
    window.MathJax.typesetPromise([el]).catch(() => {});
}

window.copySnippet = function(button) {
    const code = button.closest('.code-block-wrapper')?.querySelector('code');
    if (!code) return;
    navigator.clipboard.writeText(code.innerText).then(() => {
        const orig = button.innerText;
        button.innerText = 'Copied!';
        setTimeout(() => { button.innerText = orig; }, 1800);
    });
};

window.copyFrontMatterYaml = function(btn) {
    const base64 = btn?.getAttribute('data-yaml-base64');
    if (!base64) return;
    try {
        navigator.clipboard.writeText(atob(base64));
    } catch { /* ignore */ }
};

window.toggleFrontMatterTable = function(btn) {
    const panel = btn?.closest('.doc-frontmatter-panel');
    if (!panel) return;
    const collapsed = panel.classList.toggle('collapsed');
    const span = btn.querySelector('.fm-toggle-text');
    if (span) span.textContent = collapsed ? 'Expand' : 'Collapse';
};

document.addEventListener('DOMContentLoaded', async () => {
    const root = document.documentElement;
    root.dataset.theme = localStorage.getItem('bum-hub:theme') || 'dark';
    await learningStore.setup();

    document.getElementById('theme-toggle').onclick = () => {
        root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
        localStorage.setItem('bum-hub:theme', root.dataset.theme);
    };

    const toastEl = document.getElementById('app-toast');
    let toastTimeout = null;
    function showToast(message) {
        if (!toastEl) return;
        toastEl.textContent = message;
        toastEl.classList.add('show');
        clearTimeout(toastTimeout);
        toastTimeout = setTimeout(() => toastEl.classList.remove('show'), 2600);
    }

    // -------------------------------------------------------------------------
    // 1. View Switching (Home Hub, Reader, Vocab, Practice, Pronunciation, Transcript, Dictation, Editor)
    // -------------------------------------------------------------------------
    const tabBtnHome = document.getElementById('tab-btn-home');
    const tabBtnReader = document.getElementById('tab-btn-reader');
    const tabBtnVocab = document.getElementById('tab-btn-vocab');
    const tabBtnPractice = document.getElementById('tab-btn-practice');
    const tabBtnPronunciation = document.getElementById('tab-btn-pronunciation');
    const tabBtnTranscript = document.getElementById('tab-btn-transcript');
    const tabBtnDictation = document.getElementById('tab-btn-dictation');
    const tabBtnEditor = document.getElementById('tab-btn-editor');

    const viewHome = document.getElementById('view-home');
    const viewReader = document.getElementById('view-reader');
    const viewVocab = document.getElementById('view-vocabulary');
    const viewPractice = document.getElementById('view-practice');
    const viewPronunciation = document.getElementById('view-pronunciation');
    const viewTranscript = document.getElementById('view-transcript');
    const viewDictation = document.getElementById('view-dictation');
    const viewEditor = document.getElementById('view-editor');

    let allDocuments = [];
    let filteredDocuments = [];
    let activeDocPath = null;
    let activeRawMarkdown = '';
    let currentCategoryFilter = 'all';
    let currentEditorPath = null;

    function switchView(viewName, path) {
        document.querySelectorAll('.nav-tab.active, .view-panel.active').forEach(el => el.classList.remove('active'));
        if (viewName === 'home') {
            tabBtnHome?.classList.add('active');
            viewHome?.classList.add('active');
            if (path === 'math' || path === 'english') dashboardUI.switchSubject(path);
            window.location.hash = path === 'math' ? 'math' : path === 'english' ? 'english' : 'home';
        } else if (viewName === 'vocab') {
            tabBtnVocab?.classList.add('active');
            viewVocab?.classList.add('active');
            window.location.hash = 'vocab';
            studyUI.open();
        } else if (viewName === 'practice') {
            tabBtnPractice?.classList.add('active');
            viewPractice?.classList.add('active');
            window.location.hash = 'practice';
            dailyPracticeUI.open();
        } else if (viewName === 'pronunciation') {
            tabBtnPronunciation?.classList.add('active');
            viewPronunciation?.classList.add('active');
            window.location.hash = 'pronunciation';
            if (typeof path === 'string' && path.trim()) pronunciationUI.loadText(path);
        } else if (viewName === 'transcript') {
            tabBtnTranscript?.classList.add('active');
            viewTranscript?.classList.add('active');
            window.location.hash = 'transcript';
            transcriptUI.open();
        } else if (viewName === 'dictation') {
            tabBtnDictation?.classList.add('active');
            viewDictation?.classList.add('active');
            window.location.hash = 'dictation';
            dictationUI.open();
        } else if (viewName === 'editor') {
            tabBtnEditor?.classList.add('active');
            viewEditor?.classList.add('active');
            const target = path || activeDocPath || currentEditorPath || allDocuments[0]?.path;
            if (target && currentEditorPath !== target) loadDocIntoEditor(target);
            window.location.hash = currentEditorPath ? `editor=${encodeURIComponent(currentEditorPath)}` : 'editor';
        } else {
            tabBtnReader?.classList.add('active');
            viewReader?.classList.add('active');
            if (path && path !== activeDocPath) {
                loadDocument(path);
            } else if (activeDocPath) {
                window.location.hash = `doc=${encodeURIComponent(activeDocPath)}`;
            } else if (allDocuments.length) {
                const home = allDocuments.find(d => d.path === DEFAULT_HOME_DOC)?.path || allDocuments[0].path;
                loadDocument(home);
            }
        }
        document.querySelectorAll('.nav-tab').forEach(b => b.setAttribute('aria-pressed', b.classList.contains('active')));
    }

    tabBtnHome?.addEventListener('click', () => switchView('home'));
    document.getElementById('brand-home-link')?.addEventListener('click', e => { e.preventDefault(); switchView('home'); });
    document.getElementById('btn-back-dashboard')?.addEventListener('click', () => {
        switchView('home', activeDocPath?.startsWith('math/') ? 'math' : 'english');
    });
    tabBtnReader?.addEventListener('click', () => switchView('reader'));
    tabBtnVocab?.addEventListener('click', () => switchView('vocab'));
    tabBtnPractice?.addEventListener('click', () => switchView('practice'));
    tabBtnPronunciation?.addEventListener('click', () => switchView('pronunciation'));
    tabBtnTranscript?.addEventListener('click', () => switchView('transcript'));
    tabBtnDictation?.addEventListener('click', () => switchView('dictation'));
    tabBtnEditor?.addEventListener('click', () => switchView('editor'));
    document.querySelectorAll('[data-open]').forEach(btn => {
        btn.onclick = () => switchView(btn.dataset.open);
    });

    // -------------------------------------------------------------------------
    // 2. Dual-Subject Markdown Reader & Scaling Engine
    // -------------------------------------------------------------------------
    const reviewedDocs = new Set(learningStore.entries('doc:').map(([path]) => path));
    const docListContainer = document.getElementById('doc-list-container');
    const docSearchInput = document.getElementById('doc-search-input');
    const btnClearDocSearch = document.getElementById('btn-clear-doc-search');
    const libraryFilter = document.getElementById('library-filter');
    const readProgressLabel = document.getElementById('read-progress-label');
    const readProgressBar = document.getElementById('read-progress-bar');

    const btnToggleSidebar = document.getElementById('btn-toggle-sidebar');
    const readerSidebar = document.getElementById('reader-sidebar');
    const sidebarBackdrop = document.getElementById('sidebar-backdrop');
    const readerScrollArea = document.getElementById('reader-scroll-area');

    const docBreadcrumbs = document.getElementById('doc-breadcrumbs');
    const docMainTitle = document.getElementById('doc-main-title');
    const docMetaFilepath = document.getElementById('doc-meta-filepath');
    const docMetaBadge = document.getElementById('doc-meta-badge');
    const docMetaReadingTime = document.getElementById('doc-meta-reading-time');
    const docMetaWordCount = document.getElementById('doc-meta-word-count');
    const docRenderedBody = document.getElementById('doc-rendered-body');
    const docRawBody = document.getElementById('doc-raw-body');
    const docFrontmatterContainer = document.getElementById('doc-frontmatter-container');
    const tocList = document.getElementById('toc-list');
    const renderTOC = readerContents(readerScrollArea, docRenderedBody, tocList);

    const btnToggleMarkDone = document.getElementById('btn-toggle-mark-done');
    const markDoneText = document.getElementById('mark-done-text');
    const btnCopyDocMarkdown = document.getElementById('btn-copy-doc-markdown');
    const btnToggleRaw = document.getElementById('btn-toggle-raw');
    const btnNavPrevDoc = document.getElementById('btn-nav-prev-doc');
    const btnNavNextDoc = document.getElementById('btn-nav-next-doc');
    const navPrevLabel = document.getElementById('nav-prev-label');
    const navNextLabel = document.getElementById('nav-next-label');

    const FILTER_MAP = {
        'english-lessons': 'English Lessons',
        'english-methods': 'English Methods',
        'english-exams': 'English Exams & Tests',
        'math-curriculum': 'Math 9 Curriculum',
        'math-exams': 'Math 9 Exams & Tests'
    };

    // Reader Zoom / Scale
    const STORAGE_KEY_SCALE = 'bum-hub:scale';
    const STORAGE_KEY_WIDTH = 'bum-hub:width';
    let readerScale = parseFloat(localStorage.getItem(STORAGE_KEY_SCALE)) || 1.0;
    let readerWidthMode = localStorage.getItem(STORAGE_KEY_WIDTH) || 'standard';
    const scalePopoverMenu = document.getElementById('scale-popover-menu');
    const readerMoreMenu = document.getElementById('reader-more-menu');
    const scalePercentText = document.getElementById('scale-percent-text');
    const readerScaleSlider = document.getElementById('reader-scale-slider');
    const readerZoomHud = document.getElementById('reader-zoom-hud');
    const zoomHudText = document.getElementById('zoom-hud-text');
    let zoomHudTimer = null;

    function showZoomHud(val) {
        if (!readerZoomHud || !zoomHudText) return;
        zoomHudText.textContent = typeof val === 'number' ? `${val}%` : val;
        readerZoomHud.classList.add('show');
        clearTimeout(zoomHudTimer);
        zoomHudTimer = setTimeout(() => readerZoomHud.classList.remove('show'), 1100);
    }

    function applyReaderScale(scale, persist = true) {
        readerScale = Math.min(2.0, Math.max(0.7, Math.round(scale * 100) / 100));
        const pct = Math.round(readerScale * 100);
        for (const el of [document.getElementById('doc-article'), docRenderedBody, docRawBody]) {
            el?.style.setProperty('--reader-scale', String(readerScale));
        }
        if (scalePercentText) scalePercentText.textContent = `${pct}%`;
        if (readerScaleSlider) readerScaleSlider.value = String(pct);
        if (persist) localStorage.setItem(STORAGE_KEY_SCALE, String(readerScale));
    }

    function applyReaderWidth(mode, persist = true) {
        readerWidthMode = mode;
        const article = document.getElementById('doc-article');
        if (article) {
            article.style.setProperty('--reader-max-width', mode === 'wide' ? '1180px' : mode === 'full' ? '100%' : '880px');
        }
        document.querySelectorAll('.width-toggle-btn').forEach(b => b.classList.toggle('active', b.dataset.width === mode));
        if (persist) localStorage.setItem(STORAGE_KEY_WIDTH, mode);
    }

    applyReaderScale(readerScale, false);
    applyReaderWidth(readerWidthMode, false);

    document.getElementById('btn-font-reset')?.addEventListener('click', e => {
        e.stopPropagation();
        if (readerMoreMenu) readerMoreMenu.style.display = 'none';
        scalePopoverMenu.style.display = scalePopoverMenu.style.display === 'block' ? 'none' : 'block';
    });
    document.getElementById('btn-scale-reset-direct')?.addEventListener('click', () => { applyReaderScale(1.0); showZoomHud(100); });
    document.getElementById('btn-scale-autofit-direct')?.addEventListener('click', () => { applyReaderScale(1.0); applyReaderWidth(window.innerWidth <= 860 ? 'full' : 'standard'); showZoomHud('Fit'); });
    document.getElementById('scale-presets-grid')?.addEventListener('click', e => {
        const chip = e.target.closest('.scale-chip');
        if (!chip) return;
        const v = chip.dataset.scale === 'auto' ? 1.0 : parseFloat(chip.dataset.scale);
        if (!isNaN(v)) { applyReaderScale(v); showZoomHud(Math.round(v * 100)); }
    });
    readerScaleSlider?.addEventListener('input', e => { applyReaderScale(Number(e.target.value) / 100, false); showZoomHud(Number(e.target.value)); });
    readerScaleSlider?.addEventListener('change', e => applyReaderScale(Number(e.target.value) / 100, true));
    document.getElementById('scale-width-toggles')?.addEventListener('click', e => {
        const btn = e.target.closest('.width-toggle-btn');
        if (btn) applyReaderWidth(btn.dataset.width);
    });

    document.getElementById('btn-reader-more')?.addEventListener('click', e => {
        e.stopPropagation();
        if (scalePopoverMenu) scalePopoverMenu.style.display = 'none';
        readerMoreMenu.style.display = readerMoreMenu.style.display === 'block' ? 'none' : 'block';
    });
    document.getElementById('edit-article')?.addEventListener('click', () => {
        readerMoreMenu.style.display = 'none';
        if (activeDocPath) switchView('editor', activeDocPath);
    });
    document.getElementById('btn-mobile-autofit')?.addEventListener('click', () => {
        readerMoreMenu.style.display = 'none';
        applyReaderScale(1.0);
        applyReaderWidth('full');
        showZoomHud('Fit');
    });
    document.getElementById('btn-mobile-copy-markdown')?.addEventListener('click', () => {
        readerMoreMenu.style.display = 'none';
        if (activeRawMarkdown) navigator.clipboard.writeText(activeRawMarkdown).then(() => showToast('Đã sao chép Markdown'));
    });

    document.addEventListener('click', e => {
        if (!e.target.closest('#reader-scale-container') && scalePopoverMenu) scalePopoverMenu.style.display = 'none';
        if (!e.target.closest('#reader-more-container') && readerMoreMenu) readerMoreMenu.style.display = 'none';
    });

    btnToggleSidebar?.addEventListener('click', () => {
        if (window.innerWidth > 860) {
            readerSidebar.classList.toggle('collapsed');
            return;
        }
        const open = readerSidebar.classList.toggle('open');
        sidebarBackdrop.classList.toggle('active', open);
    });
    sidebarBackdrop?.addEventListener('click', () => {
        readerSidebar.classList.remove('open');
        sidebarBackdrop.classList.remove('active');
    });

    let isRawMode = false;
    let currentDocHasFrontmatter = false;
    function toggleRawView() {
        isRawMode = !isRawMode;
        docRenderedBody.style.display = isRawMode ? 'none' : 'block';
        docRawBody.style.display = isRawMode ? 'block' : 'none';
        if (docFrontmatterContainer) docFrontmatterContainer.style.display = !isRawMode && currentDocHasFrontmatter ? 'block' : 'none';
    }
    btnToggleRaw?.addEventListener('click', toggleRawView);
    document.getElementById('btn-mobile-toggle-raw')?.addEventListener('click', () => { readerMoreMenu.style.display = 'none'; toggleRawView(); });
    btnCopyDocMarkdown?.addEventListener('click', () => {
        if (activeRawMarkdown) navigator.clipboard.writeText(activeRawMarkdown).then(() => showToast('Đã sao chép Markdown'));
    });

    btnToggleMarkDone?.addEventListener('click', () => {
        if (!activeDocPath) return;
        if (reviewedDocs.has(activeDocPath)) reviewedDocs.delete(activeDocPath);
        else {
            reviewedDocs.add(activeDocPath);
            window.recordStudyActivity?.('doc');
        }
        learningStore.set(`doc:${activeDocPath}`, reviewedDocs.has(activeDocPath) || null);
        updateReviewUI();
        updateProgressUI();
        dashboardUI.render(allDocuments);
    });

    function updateReviewUI() {
        const done = activeDocPath && reviewedDocs.has(activeDocPath);
        btnToggleMarkDone?.classList.toggle('completed', !!done);
        if (markDoneText) markDoneText.textContent = done ? 'Đã học' : 'Hoàn thành';
        document.querySelectorAll('.doc-item-link').forEach(l => l.classList.toggle('reviewed', reviewedDocs.has(l.dataset.path)));
    }

    function updateProgressUI() {
        const total = allDocuments.length;
        const count = reviewedDocs.size;
        if (readProgressLabel) readProgressLabel.innerHTML = `Đã học <strong>${count} / ${total}</strong>`;
        if (readProgressBar) readProgressBar.style.width = `${total ? Math.round((count / total) * 100) : 0}%`;
    }

    libraryFilter.onchange = () => { currentCategoryFilter = libraryFilter.value; filterAndRenderDocTree(); };
    docSearchInput?.addEventListener('input', () => {
        btnClearDocSearch.style.display = docSearchInput.value.trim() ? 'block' : 'none';
        filterAndRenderDocTree();
    });
    btnClearDocSearch?.addEventListener('click', () => {
        docSearchInput.value = '';
        btnClearDocSearch.style.display = 'none';
        filterAndRenderDocTree();
    });

    function filterAndRenderDocTree() {
        const q = foldText(docSearchInput.value.trim());
        const targetCat = FILTER_MAP[currentCategoryFilter];
        filteredDocuments = allDocuments.filter(doc => {
            if (targetCat && doc.category !== targetCat) return false;
            if (q) {
                return foldText(`${doc.title} ${doc.path} ${doc.subcategory} ${doc.badge}`).includes(q);
            }
            return true;
        });
        if (!filteredDocuments.length) {
            docListContainer.innerHTML = '<div style="color:var(--muted);padding:2rem 1rem;text-align:center">Không tìm thấy tài liệu phù hợp.</div>';
            return;
        }
        docListContainer.innerHTML = libraryTree(filteredDocuments, activeDocPath, reviewedDocs, !!q);
        docListContainer.querySelectorAll('.tree-group-header').forEach(h => {
            h.addEventListener('click', e => {
                e.stopPropagation();
                h.setAttribute('aria-expanded', h.closest('.tree-group').classList.toggle('expanded'));
            });
        });
        docListContainer.querySelectorAll('.doc-item-link').forEach(link => {
            link.addEventListener('click', e => {
                if (e.ctrlKey || e.metaKey || e.shiftKey) return;
                e.preventDefault();
                loadDocument(link.dataset.path);
                if (window.innerWidth <= 860) {
                    readerSidebar.classList.remove('open');
                    sidebarBackdrop.classList.remove('active');
                }
            });
        });
    }

    async function loadDocument(docPath, updateHash = true) {
        if (!docPath) return;
        activeDocPath = docPath;
        activeRawMarkdown = '';
        if (updateHash) window.location.hash = `doc=${encodeURIComponent(docPath)}`;

        document.querySelectorAll('.doc-item-link').forEach(link => {
            const match = link.dataset.path === docPath;
            link.classList.toggle('active', match);
            if (match) {
                const grp = link.closest('.tree-group');
                grp?.classList.add('expanded');
                grp?.querySelector('button')?.setAttribute('aria-expanded', 'true');
                link.scrollIntoView({ block: 'nearest' });
            }
        });

        docRenderedBody.innerHTML = '<div style="padding:3rem 0;color:var(--muted);text-align:center">Đang tải bài học…</div>';
        try {
            const res = await fetch(`/api/document?path=${encodeURIComponent(docPath)}`);
            const data = await res.json();
            if (activeDocPath !== docPath) return;
            if (!data.success) throw Error(data.error || 'Không mở được tài liệu.');

            activeRawMarkdown = data.rawMarkdown || '';
            docMainTitle.textContent = cleanTitle(data.title);
            docMetaFilepath.textContent = data.path;
            docMetaBadge.textContent = data.badge || data.category;
            docMetaReadingTime.textContent = `${data.readingTime} phút đọc`;
            docMetaWordCount.textContent = `${data.wordCount.toLocaleString()} từ`;

            const subjectLabel = docPath.startsWith('math/') ? '📐 Toán 9' : '🇬🇧 Tiếng Anh';
            docBreadcrumbs.innerHTML = `${subjectLabel} ${icon('chevron')} <strong>${escapeHtml(data.subcategory)}</strong>`;

            if (data.frontMatterHtml && data.frontMatter && Object.keys(data.frontMatter).length) {
                currentDocHasFrontmatter = true;
                docFrontmatterContainer.innerHTML = data.frontMatterHtml;
                docFrontmatterContainer.style.display = isRawMode ? 'none' : 'block';
            } else {
                currentDocHasFrontmatter = false;
                docFrontmatterContainer.innerHTML = '';
                docFrontmatterContainer.style.display = 'none';
            }

            docRenderedBody.innerHTML = data.html;
            docRawBody.textContent = data.rawMarkdown;

            // Rewrite internal links & relative images cleanly
            const base = new URL(`/${docPath}`, location.origin);
            for (const link of docRenderedBody.querySelectorAll('a[href]')) {
                const href = link.getAttribute('href');
                const local = href.match(/^file:.*\/nephew-english\/((?:english|math)\/[^#?]+)/i);
                const target = URL.parse ? URL.parse(local ? `/${local[1]}` : href, base) : new URL(local ? `/${local[1]}` : href, base);
                if (!target || target.origin !== location.origin || href.startsWith('#')) continue;
                const rel = decodeURIComponent(target.pathname.slice(1));
                if (!allDocuments.some(d => d.path === rel)) continue;
                link.href = `#doc=${encodeURIComponent(rel)}`;
                link.onclick = e => {
                    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
                    e.preventDefault();
                    loadDocument(rel);
                };
            }
            for (const img of docRenderedBody.querySelectorAll('img[src]')) {
                try {
                    const u = new URL(img.getAttribute('src'), base);
                    if (u.origin === location.origin) img.src = u.href;
                } catch { /* ignore */ }
            }

            typesetMath(docRenderedBody);
            if (typeof enhanceEnglishDocInReader === 'function') {
                enhanceEnglishDocInReader(docRenderedBody, docPath, {
                    openPronunciation: text => switchView('pronunciation', text)
                });
            }
            renderTOC();
            updateSequentialNav(docPath);
            updateReviewUI();
            readerScrollArea.scrollTop = 0;
        } catch (err) {
            docRenderedBody.innerHTML = `<div style="color:var(--red);padding:2rem">${escapeHtml(err.message)}</div>`;
        }
    }

    function updateSequentialNav(currentPath) {
        const docs = filteredDocuments.some(d => d.path === currentPath) ? filteredDocuments : allDocuments;
        const i = docs.findIndex(d => d.path === currentPath);
        if (i > 0) {
            btnNavPrevDoc.disabled = false;
            navPrevLabel.textContent = cleanTitle(docs[i - 1].title);
            btnNavPrevDoc.onclick = () => loadDocument(docs[i - 1].path);
        } else {
            btnNavPrevDoc.disabled = true;
            navPrevLabel.textContent = 'Đầu danh sách';
            btnNavPrevDoc.onclick = null;
        }
        if (i >= 0 && i < docs.length - 1) {
            btnNavNextDoc.disabled = false;
            navNextLabel.textContent = cleanTitle(docs[i + 1].title);
            btnNavNextDoc.onclick = () => loadDocument(docs[i + 1].path);
        } else {
            btnNavNextDoc.disabled = true;
            navNextLabel.textContent = 'Cuối danh sách';
            btnNavNextDoc.onclick = null;
        }
    }

    function route() {
        const hash = window.location.hash.slice(1);
        if (!hash || hash === 'home' || hash === 'english' || hash === 'math') {
            switchView('home', hash === 'math' ? 'math' : hash === 'english' ? 'english' : undefined);
        } else if (hash.startsWith('doc=')) {
            const p = decodeURIComponent(hash.slice(4));
            if (viewReader.classList.contains('active') && p === activeDocPath) return;
            switchView('reader', p);
        } else if (hash.startsWith('editor=')) {
            switchView('editor', decodeURIComponent(hash.slice(7)));
        } else if (['vocab', 'practice', 'pronunciation', 'transcript', 'dictation', 'editor', 'reader'].includes(hash)) {
            switchView(hash);
        }
    }

    async function loadDocumentsList() {
        try {
            const res = await fetch('/api/documents');
            const data = await res.json();
            if (!data.success || !Array.isArray(data.documents)) throw Error('Lỗi tải danh sách tài liệu.');
            allDocuments = data.documents;
            for (const opt of libraryFilter.options) {
                const cat = FILTER_MAP[opt.value];
                const cnt = allDocuments.filter(d => !cat || d.category === cat).length;
                opt.dataset.label ??= opt.textContent;
                opt.textContent = `${opt.dataset.label} (${cnt})`;
            }
            updateProgressUI();
            filterAndRenderDocTree();
            populateEditorFileSelector();
            dashboardUI.render(allDocuments);
            route();
            window.addEventListener('hashchange', route);
        } catch (err) {
            docListContainer.innerHTML = `<div style="color:var(--red);padding:1rem">${escapeHtml(err.message)}</div>`;
        }
    }

    // -------------------------------------------------------------------------
    // 3. Markdown Editor (English & Math with MathJax Preview)
    // -------------------------------------------------------------------------
    const editorFileSelector = document.getElementById('editor-file-selector');
    const editorDirtyIndicator = document.getElementById('editor-dirty-indicator');
    const editorStats = document.getElementById('editor-stats');
    const markdownEditorTextarea = document.getElementById('markdown-editor-textarea');
    const editorLivePreview = document.getElementById('editor-live-preview');
    const editorWorkspace = document.getElementById('editor-workspace');
    const btnEditorRevert = document.getElementById('btn-editor-revert');
    const btnEditorSave = document.getElementById('btn-editor-save');
    let originalEditorContent = '';
    let isEditorDirty = false;
    let previewTimer = null;

    function populateEditorFileSelector() {
        const grouped = {};
        for (const doc of allDocuments) {
            (grouped[doc.category] ||= []).push(doc);
        }
        editorFileSelector.innerHTML = Object.entries(grouped).map(([cat, docs]) =>
            `<optgroup label="${escapeHtml(cat)}">${docs.map(d => `<option value="${escapeHtml(d.path)}">${escapeHtml(cleanTitle(d.title))}</option>`).join('')}</optgroup>`
        ).join('');
        if (currentEditorPath) editorFileSelector.value = currentEditorPath;
    }

    function markEditorDirty(dirty) {
        isEditorDirty = dirty;
        editorDirtyIndicator.className = `dirty-badge ${dirty ? 'dirty' : 'clean'}`;
        editorDirtyIndicator.textContent = dirty ? '● Chưa lưu' : '✓ Đã lưu';
        btnEditorRevert.disabled = !dirty;
    }

    function onEditorInput() {
        const val = markdownEditorTextarea.value;
        markEditorDirty(val !== originalEditorContent);
        const words = val.trim() ? val.trim().split(/\s+/).length : 0;
        editorStats.textContent = `${words.toLocaleString()} words • ${val.length.toLocaleString()} chars`;
        clearTimeout(previewTimer);
        previewTimer = setTimeout(async () => {
            try {
                const res = await fetch('/api/document/preview', {
                    method: 'POST', headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ markdown: val })
                });
                const data = await res.json();
                if (data.success) {
                    editorLivePreview.innerHTML = data.html;
                    typesetMath(editorLivePreview);
                }
            } catch { /* ignore */ }
        }, 250);
    }

    async function loadDocIntoEditor(docPath) {
        if (!docPath) return;
        if (isEditorDirty && currentEditorPath && currentEditorPath !== docPath && !confirm('Bỏ các thay đổi chưa lưu?')) {
            editorFileSelector.value = currentEditorPath;
            return;
        }
        currentEditorPath = docPath;
        editorFileSelector.value = docPath;
        try {
            const res = await fetch(`/api/document?path=${encodeURIComponent(docPath)}`);
            const data = await res.json();
            if (!data.success) throw Error(data.error);
            originalEditorContent = data.rawMarkdown || '';
            markdownEditorTextarea.value = originalEditorContent;
            editorLivePreview.innerHTML = data.html;
            typesetMath(editorLivePreview);
            markEditorDirty(false);
            const words = originalEditorContent.trim() ? originalEditorContent.trim().split(/\s+/).length : 0;
            editorStats.textContent = `${words.toLocaleString()} words • ${originalEditorContent.length.toLocaleString()} chars`;
        } catch (e) { showToast(e.message); }
    }

    async function saveCurrentFile(andView = false) {
        if (!currentEditorPath) return;
        btnEditorSave.disabled = true;
        try {
            const content = markdownEditorTextarea.value;
            const res = await fetch('/api/document/save', {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ path: currentEditorPath, content })
            });
            const data = await res.json();
            if (!data.success) throw Error(data.error || 'Lưu thất bại');
            originalEditorContent = content;
            markEditorDirty(false);
            showToast('Đã lưu tài liệu thành công!');
            if (andView) {
                await loadDocument(currentEditorPath, false);
                switchView('reader', currentEditorPath);
            }
        } catch (e) { showToast(e.message); }
        finally { btnEditorSave.disabled = false; }
    }

    editorFileSelector?.addEventListener('change', e => loadDocIntoEditor(e.target.value));
    markdownEditorTextarea?.addEventListener('input', onEditorInput);
    markdownEditorTextarea?.addEventListener('keydown', e => {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); saveCurrentFile(false); }
    });
    btnEditorSave?.addEventListener('click', () => saveCurrentFile(false));
    document.getElementById('btn-editor-save-and-view')?.addEventListener('click', () => saveCurrentFile(true));
    btnEditorRevert?.addEventListener('click', () => {
        if (confirm('Hoàn tác các chỉnh sửa chưa lưu?')) {
            markdownEditorTextarea.value = originalEditorContent;
            onEditorInput();
        }
    });
    document.getElementById('btn-edit-current-doc')?.addEventListener('click', () => activeDocPath && switchView('editor', activeDocPath));

    for (const [id, cls] of [['btn-mode-split', 'split-mode'], ['btn-mode-editor', 'editor-mode'], ['btn-mode-preview', 'preview-mode']]) {
        document.getElementById(id)?.addEventListener('click', () => {
            editorWorkspace.className = `editor-workspace ${cls}`;
            document.querySelectorAll('.mode-btn').forEach(b => b.classList.toggle('active', b.id === id));
        });
    }

    // Create new file modal
    const modalNewFile = document.getElementById('modal-new-file');
    const newDocFolder = document.getElementById('new-doc-folder');
    const customFolderRow = document.getElementById('custom-folder-row');
    const customFolderInput = document.getElementById('custom-folder-input');
    const newDocFilename = document.getElementById('new-doc-filename');
    const newDocTemplate = document.getElementById('new-doc-template');
    const openNewModal = () => { modalNewFile.style.display = 'flex'; newDocFilename.value = ''; setTimeout(() => newDocFilename.focus(), 50); };
    const closeNewModal = () => { modalNewFile.style.display = 'none'; };

    document.getElementById('btn-create-new-doc')?.addEventListener('click', openNewModal);
    document.getElementById('btn-editor-new')?.addEventListener('click', openNewModal);
    document.getElementById('btn-close-modal')?.addEventListener('click', closeNewModal);
    document.getElementById('btn-cancel-new-file')?.addEventListener('click', closeNewModal);
    newDocFolder?.addEventListener('change', () => {
        customFolderRow.style.display = newDocFolder.value === 'custom' ? 'flex' : 'none';
    });
    document.getElementById('btn-submit-new-file')?.addEventListener('click', async () => {
        let folder = newDocFolder.value === 'custom' ? customFolderInput.value.trim() : newDocFolder.value;
        let name = newDocFilename.value.trim().replace(/\s+/g, '-');
        if (!folder || !name) return showToast('Nhập đủ thư mục và tên file.');
        if (!folder.endsWith('/')) folder += '/';
        if (!name.endsWith('.md')) name += '.md';
        const title = name.slice(0, -3).replace(/[-_]/g, ' ');
        const content = newDocTemplate.value === 'math'
            ? `# ${title}\n\n## 1. Kiến thức cốt lõi\n\n## 2. Bẫy ĐKXĐ cần tránh\n`
            : newDocTemplate.value === 'english'
                ? `# ${title}\n\n## 1. Word Family & Phrases\n\n## 2. Linearthinking S-V-O Notes\n`
                : `# ${title}\n\n`;
        try {
            const res = await fetch('/api/document/create', {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ path: folder + name, content })
            });
            const data = await res.json();
            if (!data.success) throw Error(data.error);
            closeNewModal();
            showToast(`Đã tạo ${name}`);
            await loadDocumentsList();
            switchView('editor', folder + name);
        } catch (e) { showToast(e.message); }
    });

    // -------------------------------------------------------------------------
    // 4. Initialize FSRS, Pronunciation, Daily Practice, Transcript & Dictation
    // -------------------------------------------------------------------------
    const studyUI = setupStudy({
        showToast,
        openView: () => switchView('vocab'),
        source: () => activeDocPath
    });
    const pronunciationUI = setupPronunciationCoach({ showToast });
    const dailyPracticeUI = setupDailyPractice({
        showToast,
        openPronunciation: text => switchView('pronunciation', text),
        openVocab: () => switchView('vocab')
    });
    const transcriptUI = setupTranscript({
        showToast,
        study: studyUI,
        openPronunciation: text => switchView('pronunciation', text)
    });
    const dictationUI = setupDictation({
        showToast,
        openPronunciation: text => switchView('pronunciation', text)
    });
    const dashboardUI = setupDashboard({
        openDoc: path => switchView('reader', path),
        openView: view => switchView(view),
        reviewedDocs
    });

    document.addEventListener('keydown', e => {
        if (['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement?.tagName)) {
            if (e.key === 'Escape') document.activeElement.blur();
            return;
        }
        if (e.key === '/' && viewReader.classList.contains('active')) {
            e.preventDefault();
            readerSidebar.classList.remove('collapsed');
            if (window.innerWidth <= 860 && !readerSidebar.classList.contains('open')) btnToggleSidebar.click();
            docSearchInput.focus();
        }
    });

    loadDocumentsList();
});
