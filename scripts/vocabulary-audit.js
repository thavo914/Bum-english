// Offline, read-only audit of Bum's own public content. No AI/provider calls.
import { catalog } from '../src/content/catalog.js';
import { grammarCards } from '../public/js/practice-data.js';
import { auditCards, assembleCards } from '../public/js/card-model.js';

const { manifest } = catalog();
const bank = [...manifest.vocabulary.map(card => ({ ...card, source: card.docId })),
  ...grammarCards.map(card => ({ ...card, source: 'grammar' }))];
const { active } = assembleCards(bank, []);
const audit = auditCards(active);
const courseCards = active.filter(card => card.provenance?.courseId === manifest.course?.id);
const courseAudit = auditCards(courseCards);
console.log(JSON.stringify({
  curriculum: manifest.course ? { id: manifest.course.id, cards: courseCards.length,
    kinds: Object.fromEntries(['vocab','grammar','structure'].map(kind => [kind,courseCards.filter(c=>c.word.kind===kind).length])),
    missing: courseAudit.missing } : null,
  sourceCards: bank.length,
  exactAliasGroups: active.filter(card => card.aliases.length > 1).map(card => card.aliases.map(c => ({ id: c.id, term: c.word.term }))),
  repeatedTerms: audit.repeatedTerms.map(group => group.map(card => ({ id: card.id, term: card.word.term, meaningVi: card.word.meaningVi, source: card.source }))),
  missing: audit.missing,
  note: audit.note
}, null, 2));
if (manifest.course && (courseCards.length !== 96 || courseAudit.missing.length)) process.exitCode = 1;
