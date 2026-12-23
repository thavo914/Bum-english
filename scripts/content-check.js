import { catalog } from '../src/content/catalog.js';

const { manifest: { docs, media }, warnings, excluded, words } = catalog({ check: true });
const count = (list, key) => new Set(list.map(doc => doc[key]).filter(Boolean)).size;
const english = docs.filter(doc => doc.subject === 'english');
const math = docs.filter(doc => doc.subject === 'math');
console.log('Loại khỏi website:\n' + excluded.join('\n'));
console.log(`\n${warnings.length} cảnh báo:\n` + warnings.join('\n'));
console.log(`\nĐã lập chỉ mục: ${docs.length} Markdown, ${media.filter(m => m.ext === '.pdf').length} PDF, ${media.filter(m => m.ext !== '.pdf').length} ảnh. Loại ${excluded.length} tệp.`);
const listening = english.reduce((sum, doc) => sum + (doc.wordCount ?? 0), 0);
console.log(`Anh: ${count(english, 'week')} tuần, ${count(english.filter(d => d.day), 'sessionId')} buổi theo ngày, ${english.filter(d => d.kind === 'knowledge' && !d.day).length} buổi theo tuần, ${words} dòng từ trong bảng, ${listening} mục luyện nghe.`);
console.log(`Toán: ${count(math, 'week')} tuần, ${math.filter(d => d.kind === 'homework').length} buổi về nhà, ${count(math, 'topic')} chuyên đề.`);
