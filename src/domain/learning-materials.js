// A release consumes only its own verified 96-card set. Partial/stale imports
// cannot silently change the lesson cards or their review identities.
export async function learningMaterials(query, manifest) {
  const bundled = manifest.vocabulary.filter(card => card.provenance?.courseId === manifest.course?.id);
  if (!manifest.course) return { origin: 'bundled', cards: manifest.vocabulary };
  let rows;
  try {
    rows = await query('SELECT id, content FROM learning_materials WHERE course_id=? ORDER BY id LIMIT 1000', manifest.course.id);
  } catch (error) {
    // Supports upgrading an older installation before applying the additive
    // migration. An unavailable/broken database must not be disguised as empty.
    if (!/no such table: (?:main\.)?learning_materials/i.test(error.message)) throw error;
    return { courseId: manifest.course.id, origin: 'bundled', cards: bundled };
  }
  const expected = new Map(bundled.map(card => [card.id, JSON.stringify(card)]));
  const valid = rows.length === bundled.length && rows.every(row => expected.get(row.id) === row.content);
  return { courseId: manifest.course.id, origin: valid ? 'd1' : 'bundled',
    cards: valid ? rows.map(row => JSON.parse(row.content)) : bundled };
}

export async function vocabularyFor(query, owner, manifest) {
  const { cards } = await learningMaterials(query, manifest);
  if (!manifest.retiredVocabulary?.length || !owner) return cards;
  const progress = await query(`SELECT item, content FROM learning_progress
    WHERE owner=? AND (item LIKE 'review:%' OR item LIKE 'word:%')`, owner);
  const referenced = new Set(), legacySaved = new Set();
  for (const row of progress) {
    const value = JSON.parse(row.content);
    if (row.item.startsWith('review:') && Array.isArray(value) && value.length) referenced.add(row.item.slice(7));
    if (row.item.startsWith('word:') && value) {
      if (value.cardId) referenced.add(value.cardId);
      else legacySaved.add(`${row.item.split(':')[1]}:${value.term?.trim().toLowerCase()}`);
    }
  }
  return [...cards, ...manifest.retiredVocabulary.filter(card => referenced.has(card.id) ||
    legacySaved.has(`${card.docId}:${card.word.term.trim().toLowerCase()}`)).map(card => ({ ...card, retired: true }))];
}
