// Shared by the browser and API. Metadata is optional for legacy cards, never guessed.
export const cardKinds = { vocab: 'Từ vựng', grammar: 'Ngữ pháp', structure: 'Cấu trúc câu' };
export const cefrLevels = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
export const cardId = value => typeof value === 'string' &&
  /^(?:[a-f\d]{20}|[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12})$/i.test(value);
export const cardKind = word => Object.hasOwn(cardKinds, word.kind) ? word.kind : 'vocab';
const normalize = value => String(value ?? '').normalize('NFC').toLowerCase()
  .replace(/[‘’]/g, "'").replace(/\s+\/\s+/g, ' ').replace(/\s+/g, ' ').trim();
export const exactCardKey = word => JSON.stringify([word.term, word.meaningVi, word.example].map(normalize));
export const archivedCard = (store, id) => !!store.get(`archive:${id}`);

// Preserve seed review IDs, even after an edited title or a bookmarked lesson.
export function assembleCards(bank, saved, archives = [], reviews = []) {
  const remaining = new Map(saved.map(row => [row.key, row]));
  const candidates = [];
  const archived = new Map(archives.map(row => [row.key.slice('archive:'.length), row]));
  for (const seed of bank) {
    const copies = [...remaining.values()].filter(row => row.value.cardId === seed.id ||
      (!row.value.cardId && row.source === seed.source && normalize(row.value.term) === normalize(seed.word.term)));
    copies.sort((a, b) => (b.updated || 0) - (a.updated || 0));
    if (!copies.length) candidates.push(seed);
    for (const row of copies) {
      remaining.delete(row.key);
      candidates.push({
        ...seed, key: row.key, updated: row.updated,
        word: { ...seed.word, ...row.value },
        practice: seed.practice && row.value.example !== seed.word.example ?
          { plain: seed.practice.plain, pattern: seed.practice.pattern } : seed.practice
      });
    }
  }
  for (const row of remaining.values()) candidates.push({
    id: row.value.cardId || row.key.split(':')[2], key: row.key,
    word: row.value, source: row.source, updated: row.updated
  });
  const reviewed = new Set(reviews.map(row => row.key.slice('review:'.length)));
  const groups = new Map(), trash = [];
  // Multiple old bookmarks of one seed still represent one learning identity.
  const byId = new Map();
  for (const card of candidates) {
    if (!byId.has(card.id) || (card.updated || 0) > (byId.get(card.id).updated || 0)) byId.set(card.id, card);
  }
  for (const [id, row] of archived) {
    trash.push({ ...byId.get(id), id, word: row.value.word, source: row.value.source, updated: row.updated });
  }
  for (const card of byId.values()) {
    if (archived.has(card.id)) continue;
    const signature = exactCardKey(card.word);
    if (!groups.has(signature)) groups.set(signature, []);
    groups.get(signature).push(card);
  }
  const active = [];
  for (const group of groups.values()) {
    group.sort((a, b) => Number(reviewed.has(b.id)) - Number(reviewed.has(a.id)) ||
      (b.updated || 0) - (a.updated || 0));
    active.push({ ...group[0], aliases: group });
  }
  return { active, trash };
}

export function archiveStudyCard(store, card) {
  for (const copy of card.aliases || [card]) store.set(`archive:${copy.id}`, { word: copy.word, source: copy.source });
}
export function restoreStudyCard(store, card) {
  store.set(`archive:${card.id}`, null);
}

export function auditCards(cards) {
  const terms = new Map();
  const missing = [];
  for (const card of cards) {
    const key = normalize(card.word.term);
    if (!terms.has(key)) terms.set(key, []);
    terms.get(key).push(card);
    const fields = ['meaningVi', 'plain', 'level', 'example'].filter(k => !(card.word[k] || card.practice?.[k])?.trim());
    if (cardKind(card.word) === 'vocab' && !card.word.pos) fields.push('pos');
    if (!card.source?.trim()) fields.push('source');
    if (cardKind(card.word) === 'structure' && !(card.word.pattern || card.practice?.pattern)?.trim()) fields.push('pattern');
    if (fields.length) missing.push({ id: card.id, term: card.word.term, fields });
  }
  return {
    repeatedTerms: [...terms.values()].filter(group => group.length > 1),
    missing,
    note: 'Cùng cụm chưa chắc trùng nghĩa; không tự xóa hoặc gộp lịch ôn.'
  };
}
