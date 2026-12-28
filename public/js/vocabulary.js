import { $, all, esc, fold, icon, weekly } from './common.js';
import { audioButton, originLink, removeWord, saveWord, typeOptions, wordBank, wordInfo, wordOrigin } from './words.js';
import { isWordType } from './word-types.js';
import { study } from './recall.js';
import { studyCards } from './card-bank.js';
import { auditCards, cardKind, cardKinds, cefrLevels, restoreStudyCard } from './card-model.js';

const route = '#english/vocabulary';
const deckLink = (group, pos, kind = '', level = '', query = '') => `${route}?deck=${encodeURIComponent(group)}${pos ? `&pos=${encodeURIComponent(pos)}` : ''}${kind ? `&kind=${kind}` : ''}${level ? `&level=${level}` : ''}${query ? `&q=${encodeURIComponent(query)}` : ''}`;

function cards(ctx, bank) {
  return studyCards(ctx.store, bank).active
    .sort((a, b) => Number(!!b.key) - Number(!!a.key) || (b.updated || 0) - (a.updated || 0))
    .map(card => ({ ...card, origin: wordOrigin(ctx, card.source),
      aliases: card.aliases.map(copy => ({ ...copy, origin: wordOrigin(ctx, copy.source) })) }));
}

function matchesType(word, pos) {
  if (!pos) return true;
  if (!word.pos) return pos === 'unknown';
  return word.pos === pos || word.pos.split('/').includes(pos);
}

function inGroup({ key, origin, word, aliases }, group, pos) {
  if (!matchesType(word, pos)) return false;
  return ['all', 'trash'].includes(group) || (group === 'grammar' && cardKind(word) !== 'vocab') ||
    (group === 'structure' && cardKind(word) === 'structure') || (group === 'saved' && key) ||
    (!['grammar', 'structure'].includes(group) && group === origin.id) ||
    (group === 'transcript' && origin.id.startsWith('tr-')) ||
    (group === 'listening' && (origin.id.startsWith('dd-') || origin.id === 'dictation')) ||
    (origin.week && `week-${origin.week}` === group) ||
    !!aliases?.some(copy => inGroup(copy, group, pos));
}

function matchesCard(card, group, pos, kind, level, query) {
  const { word, practice } = card;
  return inGroup(card, group, pos) && (!kind || cardKind(word) === kind) &&
    (!level || (level === 'unknown' ? !word.level : word.level === level)) &&
    fold([...Object.values(word), ...Object.values(practice ?? {})].join(' ')).includes(fold(query.trim()));
}

function explanation(w, practice) {
  const plain = w.plain || practice?.plain, pattern = w.pattern || practice?.pattern;
  return `<p class="word-meaning">${esc(w.meaningVi)}</p>
    ${plain ? `<p>Plain English: <span lang="en">${esc(plain)}</span></p>` : ''}
    ${w.example ? `<p lang="en">${esc(w.example)}${audioButton(w.example.replace(/\s+\/\s+/g, ' '), 'Nghe câu ví dụ')}</p>` : ''}
    ${pattern ? `<p>Cấu trúc: <span lang="en">${esc(pattern)}</span></p>` : ''}
    ${w.wordFamily ? `<small>Họ từ và cụm liên quan: ${esc(w.wordFamily)}</small>` : ''}`;
}

export function wordLibrary(ctx, root, bank, filter, pos = '', kind = '', level = '', query = '') {
  const { store, docs } = ctx;
  const savedOnly = root.id === 'reviews';
  const deck = docs.find(d => d.wordCount && d.id === filter);
  const filters = [
    ...(!savedOnly ? [['all', 'Tất cả nguồn']] : []),
    ['saved', 'Từ đã lưu'], ['grammar', 'Ngữ pháp & cấu trúc'], ['structure', 'Cấu trúc câu'],
    ['trash', 'Đã xóa'], ['transcript', 'Transcript'], ['listening', 'Luyện nghe'], ['personal', 'Tự thêm'],
    ...weekly(docs.filter(d => d.wordCount), 'english').map(n => [`week-${n}`, `Tuần ${n}`]),
    ...(deck ? [[deck.id, wordOrigin(ctx, deck.id).title]] : [])
  ];
  root.dataset.study = 'english';
  root.innerHTML = `<div class="stack word-library">
    <div class="word-search">
      <label class="search">${icon('search')}<input type="search" id="word-search" aria-label="Tìm thẻ" placeholder="Tìm từ, nghĩa hoặc câu ví dụ…" maxlength="300" value="${esc(query)}"></label>
      <select id="word-source" aria-label="Lọc nguồn thẻ">${filters.map(([id, label]) =>
        `<option value="${id}"${filter === id ? ' selected' : ''}>${esc(label)}</option>`).join('')}</select>
      <select id="word-pos" aria-label="Lọc từ loại"></select>
      <select id="word-kind" aria-label="Lọc nhóm thẻ"><option value="">Tất cả nhóm thẻ</option>${Object.entries(cardKinds).map(([id, name]) =>
        `<option value="${id}"${kind === id ? ' selected' : ''}>${name}</option>`).join('')}</select>
      <select id="word-level" aria-label="Lọc Level"><option value="">Tất cả Level</option>${[...cefrLevels, 'unknown'].map(value =>
        `<option value="${value}"${level === value ? ' selected' : ''}>${value === 'unknown' ? 'Chưa đánh giá' : value}</option>`).join('')}</select>
    </div>
    <div class="heading word-count"><small aria-live="polite"></small>
      ${savedOnly ? `<a class="text-link" href="${route}">${icon('wallet-cards')}Ôn hôm nay</a>` : ''}
      <a class="text-link" id="word-listen"></a>
    </div>
    <p class="word-trash-note" hidden>Thẻ đã gỡ không xuất hiện trong lượt ôn. Khôi phục giữ lại lịch sử FSRS trước đó.</p>
    <details class="word-audit"><summary>Kiểm tra thẻ thiếu thông tin và cụm lặp</summary><div></div></details>
    <div class="word-grid"></div>
  </div>`;
  const search = $('#word-search', root), source = $('#word-source', root), type = $('#word-pos', root);
  const category = $('#word-kind', root), cefr = $('#word-level', root);
  function render() {
    const query = search.value, group = source.value;
    const trash = group === 'trash';
    const list = trash ? studyCards(store, bank).trash.map(card => ({ ...card, origin: wordOrigin(ctx, card.source) })) : cards(ctx, bank);
    $('.word-trash-note', root).hidden = !trash;
    const audit = auditCards(list);
    const labels = { meaningVi: 'nghĩa', plain: 'Plain English', level: 'Level', example: 'ví dụ', pattern: 'khung câu', pos: 'từ loại', source: 'nguồn' };
    $('.word-audit div', root).innerHTML = `<p>${audit.repeatedTerms.length} nhóm cùng cụm (có thể khác nghĩa), ${audit.missing.length} thẻ thiếu thông tin. ${audit.note}</p>
      ${audit.repeatedTerms.length ? `<h3>Cụm lặp cần đối chiếu</h3><ul>${audit.repeatedTerms.slice(0, 20).map(group =>
        `<li><b>${esc(group[0].word.term)}</b>: ${group.map(card => esc(card.word.meaningVi)).join(' · ')}</li>`).join('')}</ul>` : ''}
      ${audit.missing.length ? `<h3>Thiếu thông tin · tối đa 20 mục</h3><ul>${audit.missing.slice(0, 20).map(card =>
        `<li>${esc(card.term)}: ${card.fields.map(field => labels[field]).join(', ')}</li>`).join('')}</ul>` : ''}`;
    const available = code => code === pos || list.some(c => matchesType(c.word, code));
    type.innerHTML = `<option value="">Tất cả từ loại</option>${typeOptions(pos, available)}
      ${available('unknown') ? '<option value="unknown">Chưa phân loại</option>' : ''}`;
    type.value = pos;
    const rows = list.filter(card => matchesCard(card, group, pos, kind, level, query));
    $('.word-count small', root).textContent = `${rows.length} thẻ`;
    const listen = $('#word-listen', root);
    listen.hidden = trash;
    const saved = savedOnly || ['saved', 'transcript', 'personal', 'listening'].includes(group);
    const target = saved ? 'source=saved' : group.startsWith('week-') ? `week=${group.slice(5)}` :
      group === deck?.id ? `lesson=${group}` : 'source=words';
    listen.href = `#english/listening?${target}`;
    listen.innerHTML = `${icon('headphones')}${saved ? 'Nghe từ đã lưu' : 'Nghe từ và câu'}`;
    const grid = $('.word-grid', root);
    const back = deckLink(savedOnly ? 'saved' : group, pos, kind, level, query);
    grid.innerHTML = rows.map(({ word: w, origin, key, id, practice }, i) => `<section class="panel block word-entry">
      <div class="heading"><h2 lang="en">${esc(w.term)}${audioButton(w.term, `Nghe từ ${w.term}`)}</h2>
        <div class="tools"><button class="round" data-edit="${i}" aria-label="${key ? 'Sửa' : 'Lưu'} ${esc(w.term)}">
          ${icon(key ? 'pencil' : 'bookmark')}</button>
         ${trash ? `<button class="secondary small" data-restore="${i}">${icon('rotate-ccw')}Khôi phục thẻ</button>` :
           `<button class="secondary small" data-remove="${i}" aria-label="Xóa ${esc(w.term)}">${icon('trash-2')}Xóa thẻ</button>`}</div></div>
      ${wordInfo(w)}
      <details><summary>Xem nghĩa và ví dụ</summary>${explanation(w, practice)}</details>
      ${trash ? '' : `<a class="secondary small" href="${esc(back)}&amp;practice=${id}">${icon('play')}Ôn tự do</a>`}
      ${originLink(origin)}
    </section>`).join('') || `<section class="panel empty"><h2>Chưa có thẻ phù hợp</h2>
      <p>Thử đổi từ khóa, nguồn thẻ hoặc từ loại.</p><a class="secondary" href="#english/transcript">Phân tích transcript</a></section>`;
    all('[data-edit]', grid).forEach(btn => btn.onclick = () => {
      const { word, key, origin, id, practice } = rows[btn.dataset.edit];
      saveWord(store, origin, { plain: practice?.plain, pattern: practice?.pattern, ...word, cardId: id }, { key, onSave: render });
    });
    all('[data-remove]', grid).forEach(btn => btn.onclick = () => {
      removeWord(store, rows[btn.dataset.remove], render);
    });
    all('[data-restore]', grid).forEach(btn => btn.onclick = () => {
      restoreStudyCard(store, rows[btn.dataset.restore]);
      render();
    });
    if (trash) all('[data-edit]', grid).forEach(btn => btn.hidden = true);
  }
  const update = () => {
    pos = type.value;
    kind = category.value;
    level = cefr.value;
    if (!savedOnly) history.replaceState(history.state, '', deckLink(source.value, pos, kind, level, search.value));
    render();
  };
  source.onchange = type.onchange = category.onchange = cefr.onchange = update;
  search.oninput = update;
  render();
}

export async function vocabulary(ctx, params, header) {
  const filter = params.get('deck');
  ctx.main.innerHTML = `${header}<div class="word-nav">
    <a href="${route}"${!filter ? ' aria-current="page"' : ''}>Ôn hôm nay</a>
    <a href="${route}?deck=all"${filter && !['grammar', 'trash'].includes(filter) ? ' aria-current="page"' : ''}>Kho thẻ</a>
    <a href="${route}?deck=grammar"${filter === 'grammar' ? ' aria-current="page"' : ''}>Ngữ pháp</a>
    <a href="${route}?deck=trash"${filter === 'trash' ? ' aria-current="page"' : ''}>Đã xóa</a>
    <button class="primary" id="add-card" data-study="english">${icon('plus')}Thêm thẻ</button>
  </div><div id="speech-error" role="status"></div><div id="vocabulary" data-study="english">Đang mở kho thẻ…</div>`;
  $('#add-card').onclick = () => saveWord(ctx.store, wordOrigin(ctx, 'personal'), { term: '' }, {
    onSave: () => {
      if (location.hash === `${route}?deck=saved`) ctx.refresh();
      else location.hash = `${route}?deck=saved`;
    }
  });
  const bank = await wordBank(ctx.signal);
  if (ctx.signal.aborted) return;
  const root = $('#vocabulary');
  if (!filter) return study(ctx, root, cards(ctx, bank));
  const requested = params.get('pos');
  const pos = isWordType(requested) || requested === 'unknown' ? requested : '';
  const kind = Object.hasOwn(cardKinds, params.get('kind')) ? params.get('kind') : '';
  const level = [...cefrLevels, 'unknown'].includes(params.get('level')) ? params.get('level') : '';
  const query = (params.get('q') ?? '').slice(0, 300);
  const practice = params.get('practice');
  if (practice) {
    const list = cards(ctx, bank);
    const group = list.filter(card => matchesCard(card, filter, pos, kind, level, query));
    const index = group.findIndex(c => c.id === practice || c.key?.endsWith(`:${practice}`));
    if (filter !== 'trash' && index >= 0) return study(ctx, root, list, { group, index, back: deckLink(filter, pos, kind, level, query) });
  }
  wordLibrary(ctx, root, bank, filter, pos, kind, level, query);
}
