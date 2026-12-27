import path from 'node:path';
import { Buffer } from 'node:buffer';
import { Marked } from 'marked';
import hljs from 'highlight.js/lib/common';
import { load as yamlLoad } from 'js-yaml';

// Setup Marked with custom renderers for heading anchors and syntax-highlighted code blocks
const marked = new Marked({
  gfm: true,
  breaks: false
});

marked.use({
  renderer: {
    heading({ tokens, depth }) {
      const text = this.parser.parseInline(tokens);
      const plainText = text.replace(/<[^>]*>/g, '').trim();
      const id = plainText.toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu, '').replace(/\s+/g, '-');
      return `<h${depth} id="${id}">${text} <a class="header-anchor" href="#${id}" title="Link to this section">#</a></h${depth}>`;
    },
    code({ text, lang }) {
      if (lang === 'mermaid') {
        return `<div class="mermaid-block"><pre class="mermaid">${escapeHtml(text)}</pre></div>`;
      }
      const validLang = (lang && hljs.getLanguage(lang)) ? lang : 'plaintext';
      let highlighted = text;
      try {
        highlighted = hljs.highlight(text, { language: validLang }).value;
      } catch {
        highlighted = escapeHtml(text);
      }
      return `<div class="code-block-wrapper"><div class="code-header"><span class="code-lang">${validLang}</span><button type="button" class="copy-code-btn" onclick="copySnippet(this)">Copy</button></div><pre><code class="hljs language-${validLang}">${highlighted}</code></pre></div>`;
    },
    table(token) {
      let headerCells = '';
      const headers = token.header || [];
      for (let r = 0; r < headers.length; r++) {
        headerCells += this.tablecell(headers[r]);
      }
      const headerRow = headerCells ? this.tablerow({ text: headerCells }) : '';

      let bodyRows = '';
      const rows = token.rows || [];
      for (let r = 0; r < rows.length; r++) {
        const row = rows[r];
        let cellContent = '';
        for (let o = 0; o < row.length; o++) {
          cellContent += this.tablecell(row[o]);
        }
        bodyRows += this.tablerow({ text: cellContent });
      }
      if (bodyRows) {
        bodyRows = `<tbody>${bodyRows}</tbody>`;
      }
      const thead = headerRow ? `<thead>${headerRow}</thead>` : '';
      return `<div class="table-container"><table>${thead}${bodyRows}</table></div>`;
    }
  }
});

// Convert GitHub style callouts (> [!NOTE], > [!TIP], > [!WARNING], > [!IMPORTANT], > [!CAUTION])
function transformCallouts(markdown) {
  const alertRegex = /^>\s*\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*\n((?:>.*(?:\n|$))*)/gim;
  return markdown.replace(alertRegex, (match, type, body) => {
    const cleanBody = body.replace(/^>\s?/gm, '');
    const upperType = type.toUpperCase();
    const icon = upperType === 'WARNING' ? '⚠️' :
                 upperType === 'TIP' ? '💡' :
                 upperType === 'IMPORTANT' ? '⭐' :
                 upperType === 'CAUTION' ? '🛑' : 'ℹ️';
    return `<div class="callout callout-${type.toLowerCase()}"><div class="callout-header"><span class="callout-icon">${icon}</span> <span class="callout-title">${upperType}</span></div><div class="callout-body">\n\n${cleanBody}\n</div></div>\n\n`;
  });
}

// Protect LaTeX math blocks ($...$ and $$...$$) from being mangled by Markdown underscores/asterisks
function protectMath(markdown) {
  const tokens = [];
  const stash = match => {
    const idx = tokens.push(match) - 1;
    return `@@MATH_TOKEN_${idx}@@`;
  };
  // Protect fenced code blocks first so we don't touch $ inside code
  const codeBlocks = [];
  let text = markdown.replace(/```[\s\S]*?```|`[^`\n]+`/g, m => {
    const idx = codeBlocks.push(m) - 1;
    return `@@CODE_TOKEN_${idx}@@`;
  });
  text = text.replace(/\$\$[\s\S]+?\$\$/g, stash);
  text = text.replace(/(?<!\\)\$(?!\s)([^$\n]+?)(?<!\s)\$/g, stash);
  text = text.replace(/@@CODE_TOKEN_(\d+)@@/g, (_, i) => codeBlocks[Number(i)]);
  return { text, tokens };
}

function restoreMath(html, tokens) {
  return html.replace(/@@MATH_TOKEN_(\d+)@@/g, (_, i) => escapeHtml(tokens[Number(i)]));
}

// Extract headings for Table of Contents
function extractHeadings(markdown) {
  const headings = [];
  const lines = markdown.split('\n');
  let inCode = false;
  for (const line of lines) {
    if (line.trim().startsWith('```')) { inCode = !inCode; continue; }
    if (inCode) continue;
    const match = line.match(/^(#{1,3})\s+(.+)$/);
    if (match) {
      const depth = match[1].length;
      const rawText = match[2].trim();
      const plainText = rawText.replace(/[*_`[\]]/g, '').trim();
      const id = plainText.toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu, '').replace(/\s+/g, '-');
      headings.push({ depth, text: plainText, id });
    }
  }
  return headings;
}

function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function extractFrontMatter(rawContent) {
  if (!rawContent || typeof rawContent !== 'string') {
    return { frontMatter: null, frontMatterRaw: '', body: rawContent || '' };
  }
  const cleanContent = rawContent.replace(/^\uFEFF/, '');
  const match = cleanContent.match(/^(?:[ \t]*\r?\n)*---[ \t]*\r?\n([\s\S]*?)\r?\n(?:---|\.\.\.)[ \t]*(?:\r?\n|$)/);
  if (!match) {
    return { frontMatter: null, frontMatterRaw: '', body: cleanContent };
  }
  const frontMatterRaw = match[1];
  const body = cleanContent.slice(match[0].length);
  let frontMatter = null;
  try {
    const parsed = yamlLoad(frontMatterRaw);
    if (parsed && typeof parsed === 'object') {
      frontMatter = parsed;
    }
  } catch {
    console.warn('Invalid YAML front matter');
  }
  return { frontMatter, frontMatterRaw, body };
}

function formatFrontMatterValue(val, depth = 0) {
  if (val === null || val === undefined) return '<span class="fm-null">null</span>';
  if (typeof val === 'boolean') {
    return `<span class="fm-badge fm-bool ${val ? 'fm-bool-true' : 'fm-bool-false'}">${val ? '✓ true' : '✗ false'}</span>`;
  }
  if (typeof val === 'number') return `<span class="fm-badge fm-number">${val}</span>`;
  if (val instanceof Date) return `<span class="fm-badge fm-date">📅 ${val.toISOString().slice(0, 10)}</span>`;
  if (typeof val === 'string') {
    const trimmed = val.trim();
    if (/^https?:\/\//i.test(trimmed)) {
      return `<a href="${encodeURI(trimmed)}" target="_blank" rel="noopener noreferrer" class="fm-link">${escapeHtml(trimmed)} ↗</a>`;
    }
    if (/^\d{4}-\d{2}-\d{2}(?:T.*)?$/.test(trimmed)) {
      return `<span class="fm-badge fm-date">📅 ${escapeHtml(trimmed.slice(0, 10))}</span>`;
    }
    if (val.includes('\n')) return `<pre class="fm-multiline">${escapeHtml(val)}</pre>`;
    return `<span class="fm-text">${escapeHtml(val)}</span>`;
  }
  if (Array.isArray(val)) {
    if (val.length === 0) return '<span class="fm-empty">[]</span>';
    const allPrimitives = val.every(v => typeof v !== 'object' || v === null);
    if (allPrimitives) {
      return `<div class="fm-tags">${val.map(item => `<span class="fm-tag">${escapeHtml(String(item))}</span>`).join('')}</div>`;
    }
    return `<ul class="fm-list">${val.map(item => `<li>${formatFrontMatterValue(item, depth + 1)}</li>`).join('')}</ul>`;
  }
  if (typeof val === 'object') {
    const keys = Object.keys(val);
    if (keys.length === 0) return '<span class="fm-empty">{}</span>';
    let subRows = '';
    for (const k of keys) {
      subRows += `<tr><td class="fm-sub-key">${escapeHtml(k)}</td><td class="fm-sub-val">${formatFrontMatterValue(val[k], depth + 1)}</td></tr>`;
    }
    return `<table class="fm-subtable"><tbody>${subRows}</tbody></table>`;
  }
  return escapeHtml(String(val));
}

function renderFrontMatterTable(frontMatter, frontMatterRaw = '') {
  if (!frontMatter || typeof frontMatter !== 'object') return '';
  const entries = Object.entries(frontMatter);
  if (entries.length === 0) return '';
  const encodedRaw = Buffer.from(frontMatterRaw || '').toString('base64');
  let rowsHtml = '';
  for (const [key, val] of entries) {
    rowsHtml += `<tr><td class="fm-key"><code>${escapeHtml(key)}</code></td><td class="fm-val">${formatFrontMatterValue(val)}</td></tr>`;
  }
  return `
    <div class="doc-frontmatter-panel" id="doc-frontmatter-panel">
      <div class="doc-frontmatter-header">
        <div class="doc-frontmatter-title">
          <span class="fm-title-text">Document Metadata</span>
          <span class="fm-count-badge">${entries.length} ${entries.length === 1 ? 'property' : 'properties'}</span>
        </div>
        <div class="doc-frontmatter-actions">
          <button type="button" class="fm-action-btn copy-fm-btn" data-yaml-base64="${encodedRaw}" onclick="copyFrontMatterYaml(this)">Copy YAML</button>
          <button type="button" class="fm-action-btn toggle-fm-btn" onclick="toggleFrontMatterTable(this)"><span class="fm-toggle-text">Collapse</span></button>
        </div>
      </div>
      <div class="doc-frontmatter-body" id="doc-frontmatter-body">
        <div class="table-container doc-frontmatter-table-wrapper">
          <table class="doc-frontmatter-table">
            <thead><tr><th class="fm-th-key">Key</th><th class="fm-th-val">Value</th></tr></thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

// Categorize both English (A2 -> B1) and Grade 9 Math documents for Bum Study Hub
export function analyzeDoc(relPath, content) {
  const { frontMatter, body } = extractFrontMatter(content);

  const lines = body.split('\n');
  let title = '';
  if (frontMatter && typeof frontMatter.title === 'string' && frontMatter.title.trim()) {
    title = frontMatter.title.trim();
  }
  if (!title) {
    for (const line of lines) {
      if (line.startsWith('# ')) {
        title = line.replace(/^#\s+/, '').replace(/[*_`]/g, '').trim();
        break;
      }
    }
  }

  const baseName = path.basename(relPath, '.md');
  if (!title) {
    title = baseName.replace(/[-_]/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  }

  const words = body.trim() ? body.trim().split(/\s+/).length : 0;
  const readingTime = Math.max(1, Math.ceil(words / 200));

  let category = 'English Methods';
  let subcategory = 'General';
  let sortOrder = 9999;
  let badge = '';

  if (frontMatter && typeof frontMatter.category === 'string' && frontMatter.category.trim()) {
    category = frontMatter.category.trim();
  }
  if (frontMatter && typeof frontMatter.badge === 'string' && frontMatter.badge.trim()) {
    badge = frontMatter.badge.trim();
  }

  if (relPath.startsWith('english/lessons/week-')) {
    category = 'English Lessons';
    const weekMatch = relPath.match(/week-(\d+)/);
    const weekNum = weekMatch ? parseInt(weekMatch[1], 10) : 0;
    subcategory = `English Week ${weekNum}`;

    const dayMatch = relPath.match(/day-(\d+)/);
    if (baseName === 'week-overview') {
      badge = 'Overview';
      sortOrder = weekNum * 100 + 0;
    } else if (dayMatch) {
      const dayNum = parseInt(dayMatch[1], 10);
      const isEx = baseName.includes('exercise');
      badge = `Day ${dayNum} · ${isEx ? 'Bài tập' : 'Kiến thức'}`;
      sortOrder = weekNum * 100 + dayNum * 2 + (isEx ? 1 : 0);
    } else if (baseName.includes('knowledge')) {
      badge = 'Kiến thức';
      sortOrder = weekNum * 100 + 1;
    } else if (baseName.includes('exercise')) {
      badge = 'Thực chiến';
      sortOrder = weekNum * 100 + 2;
    } else {
      badge = 'Lesson';
      sortOrder = weekNum * 100 + 9;
    }
  } else if (relPath.startsWith('english/documents/')) {
    category = 'English Methods';
    subcategory = 'Linearthinking & Sound-Block';
    const num = baseName.match(/^(\d+)/);
    sortOrder = 2000 + (num ? parseInt(num[1], 10) : 0);
    badge = 'Phương pháp';
  } else if (relPath.startsWith('english/assessments/')) {
    category = 'English Exams & Tests';
    subcategory = 'Đánh giá & Sổ lỗi Anh';
    const weekTest = baseName.match(/test-week-(\d+)/);
    sortOrder = 2200 + (baseName === 'MISTAKE_LOG' ? 0 : weekTest ? parseInt(weekTest[1], 10) : 50);
    badge = baseName === 'MISTAKE_LOG' ? 'Sổ lỗi' : 'Test';
  } else if (relPath.startsWith('english/exams/')) {
    category = 'English Exams & Tests';
    subcategory = 'Đề thi Vào 10 Anh';
    sortOrder = 2500;
    const year = baseName.match(/20\d{2}/)?.[0];
    badge = baseName === 'QUESTION_REGISTRY' ? 'Registry' : (year ? `Đề ${year}` : 'Đề thi');
  } else if (relPath.startsWith('english/')) {
    category = 'English Methods';
    subcategory = 'Tài nguyên Anh';
    sortOrder = 2900;
    badge = 'Guide';
  } else if (relPath.startsWith('math/lessons/week-')) {
    category = 'Math 9 Curriculum';
    const weekMatch = relPath.match(/week-(\d+)/);
    const weekNum = weekMatch ? parseInt(weekMatch[1], 10) : 0;
    subcategory = `Math Week ${weekNum}`;
    if (baseName === 'week-overview') {
      badge = 'Overview';
      sortOrder = 4000 + weekNum * 100 + 0;
    } else if (baseName.includes('kien-thuc') || baseName.includes('knowledge')) {
      badge = 'Kiến thức';
      sortOrder = 4000 + weekNum * 100 + 1;
    } else if (baseName.includes('bai-tap') || baseName.includes('exercise')) {
      badge = 'Bài tập';
      sortOrder = 4000 + weekNum * 100 + 2;
    } else {
      badge = 'Toán 9';
      sortOrder = 4000 + weekNum * 100 + 9;
    }
  } else if (relPath.startsWith('math/topics/')) {
    category = 'Math 9 Curriculum';
    subcategory = 'Chuyên đề Toán 9';
    sortOrder = 5100;
    badge = 'Chuyên đề';
  } else if (relPath.startsWith('math/cheatsheets/')) {
    category = 'Math 9 Curriculum';
    subcategory = 'Công thức Toán 9';
    sortOrder = 5200;
    badge = 'Công thức';
  } else if (relPath.startsWith('math/assessments/') || relPath.startsWith('math/exams/')) {
    category = 'Math 9 Exams & Tests';
    subcategory = relPath.includes('assessments') ? 'Đánh giá & Bẫy Toán' : 'Đề thi Vào 10 Toán';
    sortOrder = relPath.includes('assessments') ? 5300 : 5400;
    badge = baseName === 'MISTAKE_LOG' ? 'Sổ bẫy' : 'Đề Toán';
  } else if (relPath.startsWith('math/')) {
    category = 'Math 9 Curriculum';
    subcategory = 'Tổng quan Toán 9';
    sortOrder = 5000;
    badge = 'Toán 9';
  }

  return {
    path: relPath,
    title,
    subject: relPath.startsWith('math/') ? 'math' : 'english',
    category,
    subcategory,
    badge,
    sortOrder,
    wordCount: words,
    readingTime,
    fileName: baseName
  };
}

export async function renderMarkdown(rawMarkdown, file) {
  const { frontMatter, frontMatterRaw, body } = extractFrontMatter(rawMarkdown);
  const frontMatterHtml = renderFrontMatterTable(frontMatter, frontMatterRaw);
  const { text: mathSafeBody, tokens } = protectMath(transformCallouts(body));
  const rawHtml = await marked.parse(mathSafeBody);
  const html = restoreMath(rawHtml, tokens);
  return {
    success: true,
    ...(file ? { ...analyzeDoc(file, rawMarkdown), rawMarkdown } : {}),
    headings: extractHeadings(body),
    html: file ? html : frontMatterHtml + html,
    frontMatter, frontMatterRaw, frontMatterHtml
  };
}
