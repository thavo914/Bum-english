import { $, all, esc, fold, icon, weekly } from './common.js';
import { audioButton, originLink, saveWord, typeOptions, wordBank, wordInfo, wordOrigin } from './words.js';
import { isWordType } from './word-types.js';
import { study } from './recall.js';

const route = '#english/vocabulary';
const deckLink = (group, pos) => `${route}?deck=${encodeURIComponent(group)}${pos ? `&pos=${encodeURIComponent(pos)}` : ''}`;

function cards(ctx, bank) {
  const saved = ctx.store.entries('word').sort((a, b) => b.updated - a.updated).map(({ key, value: word }) => {
    const [, source, id] = key.split(':');
    return { key, id, word, origin: wordOrigin(ctx, source) };
  });
  const lessons = [];
  for (const { id, docId, word, practice } of bank) {
    // A bookmarked lesson card is still the same card in today's queue.
    const copy = saved.find(c => c.origin.id === docId && c.word.term === word.term);
    if (copy) {
      copy.id = id;
      if (!copy.word.pos) copy.word = { ...copy.word, pos: word.pos };
      // A learner's own sentence must not be paired with the lesson's translation.
      copy.practice = practice && copy.word.example !== word.example ?
        { plain: practice.plain, pattern: practice.pattern } : practice;
    } else lessons.push({ id, word, practice, origin: wordOrigin(ctx, docId) });
  }
  return [...saved, ...lessons];
}

function matchesType(word, pos) {
  if (!pos) return true;
  if (!word.pos) return pos === 'unknown';
  return word.pos === pos || word.pos.split('/').includes(pos);
}

function inGroup({ key, origin, word }, group, pos) {
  if (!matchesType(word, pos)) return false;
  return group === 'all' || (group === 'saved' && key) || group === origin.id ||
    (group === 'transcript' && origin.id.startsWith('tr-')) ||
    (group === 'listening' && (origin.id.startsWith('dd-') || origin.id === 'dictation')) ||
    (origin.week && `week-${origin.week}` === group);
}

function explanation(w, practice) {
  const plain = w.plain || practice?.plain, pattern = w.pattern || practice?.pattern;
  return `<p class="word-meaning">${esc(w.meaningVi)}</p>
    ${plain ? `<p>Plain English: <span lang="en">${esc(plain)}</span></p>` : ''}
    ${w.example ? `<p lang="en">${esc(w.example)}${audioButton(w.example.replace(/\s+\/\s+/g, ' '), 'Nghe câu ví dụ')}</p>` : ''}
    ${pattern ? `<p>Cấu trúc: <span lang="en">${esc(pattern)}</span></p>` : ''}
    ${w.wordFamily ? `<small>Họ từ và cụm liên quan: ${esc(w.wordFamily)}</small>` : ''}`;
}

export function wordLibrary(ctx, root, bank, filter, pos = '') {
  const { store, docs } = ctx;
  const savedOnly = root.id === 'reviews';
  const deck = docs.find(d => d.wordCount && d.id === filter);
  const filters = [
    ...(!savedOnly ? [['all', 'Tất cả nguồn']] : []),
    ['saved', 'Từ đã lưu'], ['transcript', 'Transcript'], ['listening', 'Luyện nghe'], ['personal', 'Tự thêm'],
    ...weekly(docs.filter(d => d.wordCount), 'english').map(n => [`week-${n}`, `Tuần ${n}`]),
    ...(deck ? [[deck.id, wordOrigin(ctx, deck.id).title]] : [])
  ];
  root.dataset.study = 'english';
  root.innerHTML = `<div class="stack word-library">
    <div class="word-search">
      <label class="search">${icon('search')}<input type="search" id="word-search" aria-label="Tìm thẻ" placeholder="Tìm từ, nghĩa hoặc câu ví dụ…"></label>
      <select id="word-source" aria-label="Lọc nguồn thẻ">${filters.map(([id, label]) =>
        `<option value="${id}"${filter === id ? ' selected' : ''}>${esc(label)}</option>`).join('')}</select>
      <select id="word-pos" aria-label="Lọc từ loại"></select>
    </div>
    <div class="heading word-count"><small aria-live="polite"></small>
      ${savedOnly ? `<a class="text-link" href="${route}">${icon('wallet-cards')}Ôn hôm nay</a>` : ''}
      <a class="text-link" id="word-listen"></a>
    </div>
    <div class="word-grid"></div>
  </div>`;
  const search = $('#word-search', root), source = $('#word-source', root), type = $('#word-pos', root);
  function render() {
    const query = fold(search.value.trim()), group = source.value;
    const list = cards(ctx, bank);
    const available = code => code === pos || list.some(c => matchesType(c.word, code));
    type.innerHTML = `<option value="">Tất cả từ loại</option>${typeOptions(pos, available)}
      ${available('unknown') ? '<option value="unknown">Chưa phân loại</option>' : ''}`;
    type.value = pos;
    const rows = list.filter(card => {
      const { word, practice } = card;
      return inGroup(card, group, pos) && fold([...Object.values(word), ...Object.values(practice ?? {})].join(' ')).includes(query);
    });
    $('.word-count small', root).textContent = `${rows.length} thẻ`;
    const listen = $('#word-listen', root);
    const saved = savedOnly || ['saved', 'transcript', 'personal', 'listening'].includes(group);
    const target = saved ? 'source=saved' : group.startsWith('week-') ? `week=${group.slice(5)}` :
      group === deck?.id ? `lesson=${group}` : 'source=words';
    listen.href = `#english/listening?${target}`;
    listen.innerHTML = `${icon('headphones')}${saved ? 'Nghe từ đã lưu' : 'Nghe từ và câu'}`;
    const grid = $('.word-grid', root);
    const back = deckLink(savedOnly ? 'saved' : group, pos);
    grid.innerHTML = rows.map(({ word: w, origin, key, id, practice }, i) => `<section class="panel block word-entry">
      <div class="heading"><h2 lang="en">${esc(w.term)}${audioButton(w.term, `Nghe từ ${w.term}`)}</h2>
        <div class="tools"><button class="round" data-edit="${i}" aria-label="${key ? 'Sửa' : 'Lưu'} ${esc(w.term)}">
          ${icon(key ? 'pencil' : 'bookmark')}</button>
        ${key ? `<button class="round" data-remove="${i}" aria-label="Xóa ${esc(w.term)}">${icon('trash-2')}</button>` : ''}</div></div>
      ${wordInfo(w)}
      <details><summary>Xem nghĩa và ví dụ</summary>${explanation(w, practice)}</details>
      <a class="secondary small" href="${esc(back)}&amp;practice=${id}">${icon('play')}Ôn tự do</a>
      ${originLink(origin)}
    </section>`).join('') || `<section class="panel empty"><h2>Chưa có thẻ phù hợp</h2>
      <p>Thử đổi từ khóa, nguồn thẻ hoặc từ loại.</p><a class="secondary" href="#english/transcript">Phân tích transcript</a></section>`;
    all('[data-edit]', grid).forEach(btn => btn.onclick = () => {
      const { word, key, origin } = rows[btn.dataset.edit];
      saveWord(store, origin, word, { key, onSave: render });
    });
    all('[data-remove]', grid).forEach(btn => btn.onclick = () => {
      const { word, key } = rows[btn.dataset.remove];
      if (!confirm(`Xóa “${word.term}” khỏi từ đã lưu?`)) return;
      store.set(key, null);
      render();
    });
  }
  source.onchange = type.onchange = () => {
    pos = type.value;
    if (!savedOnly) history.replaceState(history.state, '', deckLink(source.value, pos));
    render();
  };
  search.oninput = render;
  render();
}

export async function vocabulary(ctx, params, header) {
  const filter = params.get('deck');
  ctx.main.innerHTML = `${header}<div class="word-nav">
    <a href="${route}"${!filter ? ' aria-current="page"' : ''}>Ôn hôm nay</a>
    <a href="${route}?deck=all"${filter ? ' aria-current="page"' : ''}>Kho thẻ</a>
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
  const practice = params.get('practice');
  if (practice) {
    const list = cards(ctx, bank);
    const group = list.filter(card => inGroup(card, filter, pos));
    const index = group.findIndex(c => c.id === practice || c.key?.endsWith(`:${practice}`));
    if (index >= 0) return study(ctx, root, list, { group, index, back: deckLink(filter, pos) });
  }
  wordLibrary(ctx, root, bank, filter, pos);
}
