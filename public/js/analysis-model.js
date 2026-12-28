import { cardErrors, containsQuote, plainQuote } from './card-validation.js';

export const analysisVersion = 1;
export const analysisKey = (id, index) => `analysis:${id}:${index}`;
export function validLesson(lesson, lines) {
  if (!lesson || Object.keys(lesson).some(k => !['lines', 'terms', 'question'].includes(k)) ||
    !Array.isArray(lesson.lines) || lesson.lines.length !== lines.length ||
    !Array.isArray(lesson.terms) || lesson.terms.length > 8 ||
    typeof lesson.question !== 'string' || !lesson.question.trim() || lesson.question.length > 300 ||
    JSON.stringify(lesson).length > 18000 || new TextEncoder().encode(JSON.stringify(lesson)).length > 45000) return false;
  const allowedWord = ['term', 'kind', 'pos', 'meaningVi', 'plain', 'level', 'example', 'pattern'];
  const occupied = new Map();
  return lesson.lines.every((line, i) => line && Object.keys(line).every(k => ['original', 'simple', 'chunked'].includes(k)) &&
    line.original === lines[i].original && typeof line.simple === 'string' && !!line.simple.trim() && line.simple.length <= 1600 &&
    typeof line.chunked === 'string' && line.chunked.length <= 1600 && plainQuote(line.chunked) === plainQuote(line.original) &&
    (!/\bunless\b/i.test(line.original) || /\b(if|unless)\b/i.test(line.simple)) &&
    (!/\b(may|might)\b/i.test(line.original) || !/\bwill\b/i.test(line.simple) ||
      /\b(may|might)\b/i.test(line.simple) || /\bwill\b/i.test(line.original))) &&
    lesson.terms.every(term => Number.isInteger(term?.line) && term.line >= 0 && term.line < lines.length &&
      typeof term.quote === 'string' && term.quote === term.word?.term && lines[term.line].original.includes(term.quote) &&
      containsQuote(lines[term.line].original, term.quote) &&
      Object.keys(term).every(k => ['line', 'quote', 'word'].includes(k)) &&
      Object.keys(term.word).every(k => allowedWord.includes(k)) &&
      !Object.keys(cardErrors(term.word, 'transcript')).length &&
      typeof term.word.pattern === 'string' && term.word.pattern.length <= 300 &&
      (() => {
        const start = lines[term.line].original.indexOf(term.quote), end = start + term.quote.length;
        const spans = occupied.get(term.line) ?? [];
        if (spans.some(([from, to]) => start < to && end > from)) return false;
        spans.push([start, end]); occupied.set(term.line, spans); return true;
      })());
}
export function cachedLesson(store, id, index, record, lines) {
  const value = store.get(analysisKey(id, index));
  return value?.version === analysisVersion && value.text === record.text && value.source === record.source &&
    validLesson(value.lesson, lines) ? value : null;
}
