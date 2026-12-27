// Sidebar Tree & Table of Contents for Bum Study Hub (Dual Subject: English A2->B1 & Grade 9 Math)
const PINNED_DOCS = [
    { path: 'english/documents/01-linearthinking-comprehensive-guide.md', label: 'Cẩm nang Linearthinking', iconName: 'map' },
    { path: 'english/documents/02-sound-block-chunking-comprehensive-guide.md', label: 'Cẩm nang Sound-Block', iconName: 'headphones' },
    { path: 'english/assessments/MISTAKE_LOG.md', label: 'Sổ lỗi Tiếng Anh', iconName: 'log' },
    { path: 'math/assessments/MISTAKE_LOG.md', label: 'Sổ bẫy Toán 9', iconName: 'target' }
];
const DEFAULT_HOME_DOC = 'english/lessons/week-06-future-tech-linearthinking/01-knowledge.md';

const icon = name => `<svg class="icon" aria-hidden="true"><use href="#icon-${name}"/></svg>`;
const cleanTitle = title => title.replace(/^[^\p{L}\p{N}]+/u, '').trim();
const foldText = text => text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replaceAll('đ', 'd');

function libraryTree(docs, current, reviewed, searching) {
    const pinnedPaths = new Set(PINNED_DOCS.map(p => p.path));
    const link = (doc, overrideLabel, iconName) => {
        const label = overrideLabel || cleanTitle(doc.title);
        return `<a class="doc-item-link ${current === doc.path ? 'active' : ''} ${reviewed.has(doc.path) ? 'reviewed' : ''}"
            href="#doc=${encodeURIComponent(doc.path)}" data-path="${escapeHtml(doc.path)}" title="${escapeHtml(doc.path)}">
            ${iconName ? icon(iconName) : ''}
            <span>${escapeHtml(label)}</span></a>`;
    };

    const featured = PINNED_DOCS
        .map(p => {
            const found = docs.find(d => d.path === p.path);
            return found ? link(found, p.label, p.iconName) : '';
        })
        .filter(Boolean);

    const entries = docs.filter(d => !pinnedPaths.has(d.path));
    const tree = Object.groupBy(entries, doc => doc.subcategory);

    const formatGroupName = group => {
        if (group.startsWith('English Week ')) return group.replace('English Week ', '🇬🇧 Tuần ');
        if (group.startsWith('Math Week ')) return group.replace('Math Week ', '📐 Toán Tuần ');
        return group;
    };

    const section = (name, groups) => {
        const available = groups.filter(group => tree[group]?.length);
        if (!available.length) return '';
        return `<h3>${name}</h3>` + available.map(group => {
            const items = tree[group];
            const open = searching || items.some(d => d.path === current);
            return `<div class="tree-group ${open ? 'expanded' : ''}">
                <button class="tree-group-header" aria-expanded="${open}">
                    ${icon('chevron')}${icon('folder')} ${escapeHtml(formatGroupName(group))}
                    <span>${items.length}</span>
                </button>
                <div class="tree-group-items">${items.map(d => link(d)).join('')}</div>
            </div>`;
        }).join('');
    };

    const engWeeks = Object.keys(tree)
        .filter(g => g.startsWith('English Week '))
        .sort((a, b) => b.localeCompare(a, 'en', { numeric: true }));

    const mathWeeks = Object.keys(tree)
        .filter(g => g.startsWith('Math Week '))
        .sort((a, b) => b.localeCompare(a, 'en', { numeric: true }));

    return (featured.length ? `<h3>Góc học tập</h3>${featured.join('')}` : '')
        + section('🇬🇧 Tiếng Anh theo tuần', engWeeks)
        + section('📚 Phương pháp & Đề thi Anh', ['Linearthinking & Sound-Block', 'Đánh giá & Sổ lỗi Anh', 'Đề thi Vào 10 Anh', 'Tài nguyên Anh'])
        + section('📐 Toán 9 theo tuần', mathWeeks)
        + section('📐 Chuyên đề & Đề thi Toán', ['Chuyên đề Toán 9', 'Công thức Toán 9', 'Đánh giá & Bẫy Toán', 'Đề thi Vào 10 Toán', 'Tổng quan Toán 9']);
}

function readerContents(area, body, list) {
    const panel = list.closest('nav');
    const meter = document.getElementById('reading-meter');
    const toggle = document.getElementById('toggle-contents');
    let items = [];
    function track() {
        const top = area.getBoundingClientRect().top;
        const distance = area.scrollHeight - area.clientHeight;
        const percent = distance > 0 ? area.scrollTop / distance : 0;
        if (meter) meter.style.width = `${percent * 100}%`;
        const active = percent > .995 ? items.at(-1) :
            items.findLast(item => item.heading.getBoundingClientRect().top <= top + 65) || items[0];
        for (const item of items) item.link.classList.toggle('active', item === active);
    }
    area.addEventListener('scroll', track, { passive: true });
    new ResizeObserver(track).observe(body);
    if (toggle) toggle.onclick = () => panel.classList.toggle('open');
    document.addEventListener('click', event => {
        if (!panel.contains(event.target) && event.target !== toggle) panel.classList.remove('open');
    });
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape') panel.classList.remove('open');
    });
    panel.querySelector('.back-to-top-btn').onclick = () => {
        panel.classList.remove('open');
        area.scrollTo({ top: 0, behavior: 'smooth' });
    };
    return () => {
        panel.classList.remove('open');
        list.replaceChildren();
        const headings = [...body.querySelectorAll('h2[id], h3[id]')].filter(heading => !heading.closest('[hidden]'));
        items = headings.map(heading => {
            const li = document.createElement('li');
            const link = document.createElement('a');
            link.className = `toc-link toc-${heading.localName}`;
            link.href = `#${heading.id}`;
            const label = heading.cloneNode(true);
            label.querySelectorAll('.header-anchor').forEach(el => el.remove());
            const text = cleanTitle(label.textContent);
            link.textContent = text.replace(/^\d+\.\s+/, '').replace(/\s*\([^)]*\)\s*$/, '') || text;
            link.onclick = event => {
                event.preventDefault();
                panel.classList.remove('open');
                heading.scrollIntoView({ behavior: 'smooth', block: 'start' });
            };
            li.append(link);
            list.append(li);
            return { link, heading };
        });
        if (!items.length) list.textContent = 'Không có tiêu đề phụ';
        track();
    };
}
