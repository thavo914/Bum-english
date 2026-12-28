import { assembleCards } from './card-model.js';
import { grammarCards } from './practice-data.js';

export function studyCards(store, bank) {
  return assembleCards([
    ...bank.map(card => ({ ...card, source: card.docId })),
    ...grammarCards.map(card => ({ ...card, source: 'grammar' }))
  ], store.entries('word').map(row => ({ ...row, source: row.key.split(':')[1] })),
  store.entries('archive'), store.entries('review'));
}
