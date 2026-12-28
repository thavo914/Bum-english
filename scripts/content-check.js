import { catalog } from '../src/content/catalog.js';

const { manifest: { docs, media, vocabulary }, warnings, excluded, words } = catalog({ check: true });
const count = (list, key) => new Set(list.map(doc => doc[key]).filter(Boolean)).size;
const english = docs.filter(doc => doc.subject === 'english');
const math = docs.filter(doc => doc.subject === 'math');
console.log('Loại khỏi website:\n' + excluded.join('\n'));
console.log(`\n${warnings.length} cảnh báo:\n` + warnings.join('\n'));
console.log(`\nĐã lập chỉ mục: ${docs.length} Markdown, ${media.filter(m => m.ext === '.pdf').length} PDF, ${media.filter(m => m.ext !== '.pdf').length} ảnh. Loại ${excluded.length} tệp.`);
const listening = english.reduce((sum, doc) => sum + (doc.wordCount ?? 0), 0);
console.log(`Anh: ${count(english, 'week')} tuần, ${count(english.filter(d => d.day), 'sessionId')} buổi theo ngày, ${english.filter(d => d.kind === 'knowledge' && !d.day).length} buổi theo tuần, ${words} dòng từ trong bảng, ${listening} mục luyện nghe.`);
const exercises = english.filter(d => d.kind === 'exercises');
const interactive = exercises.filter(d => d.quizzes);
const questions = interactive.flatMap(d => Object.values(d.quizzes)).reduce((n, shape) => n + shape.length, 0);
console.log(`Bài tập Anh: ${interactive.length}/${exercises.length} buổi có trắc nghiệm tự chấm, ${questions} câu.`);
console.log(`Smart Review: ${vocabulary.filter(c => c.word.pos && (c.practice || (c.word.exampleVi && c.word.plain && c.word.pattern))).length}/${vocabulary.length} thẻ có từ loại, câu mẫu song ngữ và cấu trúc.`);
console.log(`Toán: ${count(math, 'week')} tuần, ${math.filter(d => d.kind === 'homework').length} buổi về nhà, ${count(math, 'topic')} chuyên đề.`);
