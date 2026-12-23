import { posix as path } from 'node:path';
import { Marked } from 'marked';
import sanitize from 'sanitize-html';
import { parse } from 'yaml';
import katex from 'katex';

const escape = s => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
export const plain = s => s.replace(/<br\s*\/?>/gi, ' · ').replace(/<[^>]+>|[*`]/g, '')
  .replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu, '').trim();
const slug = s => plain(s).normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, '').trim().replace(/\s+/g, '-');

export function analyze(raw, file) {
  const source = raw.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  const header = source.match(/^---[ \t]*\n([\s\S]*?)\n(?:---|\.\.\.)[ \t]*\n/);
  const meta = header ? parse(header[1], { maxAliasCount: 0 }) ?? {} : {};
  const body = source.slice(header?.[0].length ?? 0);
  const title = plain(meta.title || body.match(/^# +(.+)/m)?.[1] || path.basename(file, '.md').replaceAll('-', ' '));
  return { source, body, meta, title };
}

// Resolve against the original file, before replacing paths with opaque IDs.
function resolveLink(href, file, files, image) {
  if (!image && /^https?:\/\/[^/]/i.test(href)) return { href, target: '_blank', rel: 'noopener noreferrer' };
  if (/^[a-z]+:|^\/\//i.test(href)) return;
  const [uri, hash] = href.split('#');
  let dest;
  try {
    const name = decodeURIComponent(uri.split('?')[0]).normalize('NFC').replaceAll('\\', '/');
    dest = !name ? file : name.startsWith('/') ? name.slice(1) : path.join(path.dirname(file), name);
    if (hash) dest = dest.trim();
  } catch { return; }
  const dir = dest.replace(/\/$/, '');
  const found = files.get(dest) ?? files.get(`${dir}/week-overview.md`) ?? files.get(`${dir}/README.md`)
    ?? files.get(`${dir}/01-knowledge.md`)
    ?? (file === 'math/assessments/test-demo-level-2.md' && /^(md|(?:\.\.\/)?images)\//.test(uri) &&
      files.get(`math/exams/${uri.replace(/^\.\.\//, '')}`));
  if (!found) return;
  if (found.ext) {
    const src = `/api/media?id=${found.id}`;
    if (image) return found.ext !== '.pdf' ? { src, loading: 'lazy' } : undefined;
    return { href: src, target: '_blank', rel: 'noopener noreferrer' };
  }
  if (image) return;
  let anchor = '';
  try { if (hash) anchor = `&at=${encodeURIComponent(slug(decodeURIComponent(hash)))}`; } catch { return; }
  return { href: `#read/${found.id}?${anchor.slice(1)}`.replace(/\?$/, '') };
}

// Protect LaTeX before GFM sees pipes, underscores or row breaks in a system.
const math = /```[\s\S]*?```|`[^`\n]+`|(?<!\\)\$\$([\s\S]*?)\$\$|\\\[([\s\S]*?)\\\]|\\\(([\s\S]*?)\\\)|(?<!\\)\$([^$\n]+?)(?<!\\)\$/g;
export function render(text, file, files, report = () => {}, check = false) {
  const formulas = [];
  const used = new Map();
  const parser = new Marked({ gfm: true, renderer: {
    heading({ tokens, depth }) {
      const label = this.parser.parseInline(tokens);
      const base = slug(label) || 'muc';
      const n = used.get(base) ?? 0;
      used.set(base, n + 1);
      return `<h${depth} id="s-${base}${n ? `-${n}` : ''}">${label}</h${depth}>\n`;
    }
  } });
  const source = text.replace(/[\uE000\uE001]/g, '').replace(math, (raw, a, b, c, d) => {
    if (raw.startsWith('`')) return raw;
    const tex = (a ?? b ?? c ?? d).trim().replace(/\\overparen\{([^{}]+)\}/g, '\\overset{\\frown}{$1}')
      .replaceAll('\\‿', '\\text{‿}');
    const display = a !== undefined || b !== undefined;
    if (check) {
      try { katex.renderToString(tex, { strict: 'ignore', maxExpand: 500, trust: false, displayMode: display }); }
      catch { report(raw, `Công thức cần kiểm tra: ${tex.slice(0, 75)}`); }
    }
    const i = formulas.push(`<span class="tex${display ? ' display' : ''}">${escape(tex)}</span>`) - 1;
    return `\uE000${i}\uE001`;
  }).replace(/^(>\s*)?\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*\n((?:>.*(?:\n|$))*)/gim,
    (_, marker, type, body) => `\n<aside class="callout ${type.toLowerCase()}">\n\n${body.replace(/^> ?/gm, '')}\n\n</aside>\n\n`)
    .replace(/(<\/summary>|<\/details>)/gi, '$1\n\n').replace(/<details\b[^>]*>/gi, '\n\n<details>')
    .replace(/<\/details>/gi, '\n\n</details>')
    .replace(/\]\(([^)\n]* [^)\n]*\.(?:md|png|jpe?g|pdf)(?:#[^)\n]*)?)\)/gi, (_, url) => `](${url.replaceAll(' ', '%20')})`);

  function link(tag, attrs) {
    const url = tag === 'a' ? attrs.href : attrs.src;
    const attribs = url && resolveLink(url, file, files, tag === 'img');
    if (!attribs) {
      if (url) report(url, `Bỏ liên kết ngoài danh mục hoặc không hợp lệ: ${url.slice(0, 150)}`);
      return { tagName: 'span', attribs: {} };
    }
    if (tag === 'img') attribs.alt = attrs.alt || 'Hình minh họa';
    return { tagName: tag, attribs };
  }
  const safe = sanitize(parser.parse(source), {
    allowedTags: [...sanitize.defaults.allowedTags, 'img', 'details', 'summary', 'input', 'del'],
    allowedAttributes: {
      a: ['href', 'target', 'rel'], img: ['alt', 'src', 'loading'], th: ['align'], td: ['align', 'colspan', 'rowspan'],
      aside: ['class'], input: ['type', 'disabled'], ol: ['start'],
      ...Object.fromEntries([1, 2, 3, 4, 5, 6].map(n => [`h${n}`, ['id']]))
    },
    allowedClasses: { aside: ['callout', 'tip', 'note', 'important', 'warning', 'caution'] },
    transformTags: { a: link, img: link, input: () => ({ tagName: 'input', attribs: { type: 'checkbox', disabled: '' } }) },
    allowProtocolRelative: false, allowedSchemes: ['http', 'https']
  });
  return safe.replace(/\uE000(\d+)\uE001/g, (_, i) => formulas[i] ?? '')
    .replace(/<table>/g, '<div class="table-scroll" tabindex="0"><table>').replace(/<\/table>/g, '</table></div>');
}

export function vocabulary(body, report) {
  const table = new Marked().lexer(body).find(t => t.type === 'table' && t.header.some(cell => /IPA/i.test(cell.text)));
  if (!table) return [];
  const columns = { term: /^(?:base )?word$|Từ gốc/i, ipa: /IPA/i, meaningVi: /meaning|nghĩa/i,
    example: /example|ví dụ/i, wordFamily: /word family/i };
  return table.rows.map(row => {
    const word = {};
    for (const [key, match] of Object.entries(columns)) {
      const i = table.header.findIndex(cell => match.test(plain(cell.text)));
      if (i >= 0) word[key] = plain(row[i].text);
    }
    word.term = word.term?.replace(/\s*\([^()]+\)$/, '');
    if (!word.term || !word.meaningVi || !word.example) report(row[0].text, 'Dòng từ vựng thiếu trường');
    return word;
  });
}
