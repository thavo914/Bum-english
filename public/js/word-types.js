// Shared by Markdown compilation, the card editor and progress validation.
export const wordTypes = {
  n: 'danh từ', v: 'động từ', adj: 'tính từ', adv: 'trạng từ',
  'phrasal verb': 'cụm động từ', idiom: 'thành ngữ', collocation: 'kết hợp từ',
  'noun phrase': 'cụm danh từ', 'verb phrase': 'ngữ động từ', 'adv phrase': 'cụm trạng từ',
  'prep phrase': 'cụm giới từ', expression: 'cách diễn đạt',
  'n/v': 'danh từ / động từ', 'adj/v': 'tính từ / động từ', 'adj/adv': 'tính từ / trạng từ',
  prep: 'giới từ', conj: 'liên từ',
  pron: 'đại từ', det: 'từ hạn định', interj: 'thán từ',
  grammar: 'quy tắc ngữ pháp', 'sentence pattern': 'khung câu'
};

export const isWordType = pos => typeof pos === 'string' && Object.hasOwn(wordTypes, pos);
