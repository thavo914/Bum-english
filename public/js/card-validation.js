import { cardKinds, cefrLevels } from './card-model.js';
import { isWordType } from './word-types.js';

export const cardFieldLabels = {
  term: 'Từ / cụm từ', kind: 'Nhóm thẻ', meaningVi: 'Nghĩa tiếng Việt', plain: 'Plain English',
  level: 'Level CEFR', pos: 'Loại chi tiết', example: 'Ví dụ', source: 'Nguồn', pattern: 'Khung / quy tắc'
};
export const requiredCardFields = ['term', 'kind', 'meaningVi', 'plain', 'level', 'pos', 'example', 'source'];
export const cardLimits = { term: 160, kind: 20, meaningVi: 600, plain: 300, level: 2, pos: 32,
  example: 1200, source: 160, pattern: 300 };
export const plainQuote = value => String(value ?? '').normalize('NFC').replace(/[‘’]/g, "'")
  .replace(/\s+\/\s+/g, ' ').replace(/\s+/g, ' ').trim();
export function containsQuote(text, term) {
  const quote = plainQuote(term).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return !!quote && new RegExp(`(^|[^\\p{L}\\p{N}])${quote}(?=$|[^\\p{L}\\p{N}])`, 'iu').test(plainQuote(text));
}
export function cardErrors(word, source) {
  const card = { ...word, source }, errors = {};
  for (const field of requiredCardFields) {
    if (typeof card[field] !== 'string' || !card[field].trim()) errors[field] = `Thiếu ${cardFieldLabels[field]}.`;
    else if (card[field].length > cardLimits[field]) errors[field] = `${cardFieldLabels[field]} quá dài.`;
  }
  if (word?.kind && !Object.hasOwn(cardKinds, word.kind)) errors.kind = 'Nhóm thẻ không hợp lệ.';
  if (word?.level && !cefrLevels.includes(word.level)) errors.level = 'Chọn một Level A1, A2, B1, B2, C1 hoặc C2.';
  if (word?.pos && (!isWordType(word.pos) || (word.kind === 'grammar' ? word.pos !== 'grammar' :
    word.kind === 'structure' ? word.pos !== 'sentence pattern' : ['grammar', 'sentence pattern'].includes(word.pos)))) {
    errors.pos = 'Loại chi tiết chưa phù hợp nhóm thẻ.';
  }
  if (['grammar', 'structure'].includes(word?.kind) &&
    (typeof word.pattern !== 'string' || !word.pattern.trim() || word.pattern.length > cardLimits.pattern)) {
    errors.pattern = 'Ngữ pháp / Cấu trúc cần khung hoặc quy tắc cụ thể (tối đa 300 ký tự).';
  }
  if (word?.kind === 'vocab' && typeof word.term === 'string' && word.term.trim() &&
    typeof word.example === 'string' && word.example.trim() && !containsQuote(word.example, word.term)) {
    errors.example = 'Ví dụ phải giữ nguyên từ / cụm từ đang học, không cắt giữa cụm.';
  }
  if (word?.pattern !== undefined && (typeof word.pattern !== 'string' || word.pattern.length > 300)) errors.pattern = 'Khung / quy tắc tối đa 300 ký tự.';
  return errors;
}
