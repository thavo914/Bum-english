// Literal matches only: retain apostrophes and prefer a complete phrase to a word inside it.
const key = s => s.trim().replace(/[’‘]/g, "'").replace(/\s+/g, ' ').toLowerCase();
const escape = s => key(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replaceAll("'", "['’‘]").replaceAll(' ', '\\s+');
const pattern = terms => new RegExp(`(?<![\\p{L}\\p{N}])(?:${terms.map(escape).join('|')})(?![\\p{L}\\p{N}])`, 'giu');
export const phrasePattern = term => pattern([term]);

export const glossary = [
  ['soccer game', 'noun phrase', 'trận bóng đá'], ['soccer player', 'noun phrase', 'cầu thủ bóng đá'],
  ['play soccer', 'collocation', 'chơi bóng đá'], ['what time', 'expression', 'mấy giờ'],
  ['come with me', 'verb phrase', 'đi cùng mình'], ['see you later', 'expression', 'hẹn gặp lại'],
  ['living room', 'noun phrase', 'phòng khách'], ['garage', 'n', 'nhà để xe'], ['in front of', 'prep', 'phía trước'],
  ['went camping', 'collocation', 'đã đi cắm trại'], ['went hiking', 'collocation', 'đã đi bộ đường dài'], ['tent', 'n', 'lều'],
  ['insect repellent', 'noun phrase', 'thuốc chống côn trùng'], ['on the weekend', 'prep phrase', 'vào cuối tuần'],
  ['cafeteria', 'n', 'căng tin'], ['menu', 'n', 'thực đơn'], ['on the menu', 'prep phrase', 'trong thực đơn'],
  ['grilled chicken', 'noun phrase', 'gà nướng'], ['soup of the day', 'noun phrase', 'món súp đặc biệt trong ngày'],
  ['vegetarian', 'adj', 'chay'], ['gluten-free', 'adj', 'không chứa gluten'],
  ['let me check', 'expression', 'để mình kiểm tra'], ['to be sure', 'expression', 'để chắc chắn'],
  ['last night', 'adv phrase', 'tối qua'], ['yesterday', 'adv', 'hôm qua'],
  ['have a good time', 'collocation', 'có khoảng thời gian vui vẻ'],
  ["I'm beat", 'idiom', 'mình mệt rã rời', 'I am very tired'], ['at about', 'expression', 'vào khoảng'],
  ['elementary school', 'noun phrase', 'trường tiểu học'], ['playground', 'n', 'sân chơi'],
  ['parking lot', 'noun phrase', 'bãi đỗ xe'], ['principal', 'n', 'hiệu trưởng'],
  ['in trouble', 'prep phrase', 'gặp rắc rối'], ['classroom', 'n', 'phòng học'],
  ['at the moment', 'prep phrase', 'lúc này', 'now'], ['right away', 'adv phrase', 'ngay lập tức', 'now'],
  ['in order to', 'expression', 'để', 'to'], ['give up', 'phrasal verb', 'bỏ cuộc, từ bỏ'],
  ['look for', 'phrasal verb', 'tìm kiếm'], ['running out of power', 'verb phrase', 'sắp hết pin', 'almost out of power'],
  ['one more', 'expression', 'thêm một'], ['going to', 'expression', 'sắp, dự định hoặc đang đi tới'],
  ['because', 'conj', 'bởi vì'], ['unless', 'conj', 'trừ khi, nếu không'],
  ["why don't you come with me", 'expression', 'bạn đi cùng mình nhé', 'do you want to come with me'],
  ['even though', 'conj', 'mặc dù', 'although'], ['after school', 'prep phrase', 'sau giờ học'],
  ['on the way', 'prep phrase', 'trên đường']
].map(([term, pos, meaningVi, plain]) => ({ term, pos, meaningVi, plain }));

// Expand only unambiguous forms. In particular, 'd and 's need more context.
const contractions = {
  "i'm": 'I am', "can't": 'cannot', "won't": 'will not', "don't": 'do not', "doesn't": 'does not',
  "didn't": 'did not', "isn't": 'is not', "aren't": 'are not', "wasn't": 'was not', "weren't": 'were not',
  "couldn't": 'could not', "wouldn't": 'would not', "shouldn't": 'should not', "haven't": 'have not',
  "hasn't": 'has not', "i'll": 'I will', "you'll": 'you will', "we'll": 'we will', "they'll": 'they will',
  "he'll": 'he will', "she'll": 'she will', "it'll": 'it will', "we're": 'we are', "you're": 'you are',
  "they're": 'they are', "i've": 'I have', "you've": 'you have', "we've": 'we have', "they've": 'they have'
};
const replacements = new Map([...Object.entries(contractions),
  ...glossary.filter(w => w.plain).map(w => [key(w.term), w.plain])]);
const plainPattern = pattern([...replacements.keys()].sort((a, b) => b.length - a.length));

const sentences = new Intl.Segmenter('en', { granularity: 'sentence' });
// Keep a short listening dialogue together, even with many brief replies.
// Longer transcripts remain bounded for reading and per-part analysis.
export const transcriptPartSentences = 30;
const partCharacterLimit = 3000;
const speaker = /^(?:(?:\[?\d{1,2}:\d\d(?::\d\d)?\]?\s+)?[\p{L}\d ._'’()-]{1,32}[:：]\s+|\[?\d{1,2}:\d\d(?::\d\d)?\]?\s+)/u;
const clean = text => text.replace(/\s+\/\s+/g, ' ').replace(/\s+/g, ' ').trim();

// Use the selected occurrence, not the first instance of a phrase in a long dialogue.
export function selectedPhrase(text, start, end) {
  const raw = text.slice(start, end).trim(), term = clean(raw);
  if (!/[a-z]/i.test(term) || term.length > 160) return;
  start += text.slice(start, end).indexOf(raw);
  end = start + raw.length;
  const segments = sentences.segment(text);
  const first = segments.containing(start), last = segments.containing(end - 1);
  const before = text.slice(first.index, start).replace(speaker, '');
  const sentence = clean(before + raw + text.slice(end, last.index + last.segment.length));
  const tokens = [...sentence.matchAll(/\S+/g)];
  const offset = clean(before + raw).length - term.length;
  const at = tokens.findIndex(t => t.index + t[0].length > offset);
  const count = term.split(' ').length, width = Math.max(count, 14);
  const from = Math.max(0, Math.min(at - Math.floor((width - count) / 2), tokens.length - width));
  const excerpt = tokens.slice(from, from + width).map(t => t[0]).join(' ');
  return { term, example: `${from ? '… ' : ''}${excerpt}${from + width < tokens.length ? ' …' : ''}`.slice(0, 1200) };
}

const abbreviationEnd = /\b(?:Mr|Mrs|Ms|Miss|Dr|Prof|Jr|Sr|St|vs|etc)\.\s*$/i;
function splitSentences(text) {
  const merged = [];
  for (const { segment } of sentences.segment(text)) {
    if (merged.length && abbreviationEnd.test(merged.at(-1))) merged[merged.length - 1] += segment;
    else merged.push(segment);
  }
  return merged;
}

export function transcriptParts(text) {
  const turns = [];
  for (const raw of text.trim().split(/\r?\n/)) {
    const line = raw.trim();
    if (/^WEBVTT$|^\d+$|^\d\d:\d\d.*-->/.test(line)) continue;
    if (!line || speaker.test(line) || !turns.length || /[.?!…]$/.test(turns.at(-1)) || !turns.at(-1)) turns.push(line);
    else turns[turns.length - 1] += ` ${line}`;
  }
  const parts = [];
  let length = 0;
  for (const turn of turns.filter(Boolean)) {
    const label = turn.match(speaker)?.[0] ?? '';
    for (const [index, segment] of splitSentences(turn.slice(label.length)).entries()) {
      let rest = segment.trim();
      while (rest) {
        const space = rest.length > 1000 ? rest.lastIndexOf(' ', 1000) : -1;
        const end = space > 0 ? space : 1000;
        const original = rest.slice(0, end).trim();
        if (!parts.length || parts.at(-1).length >= transcriptPartSentences || length + original.length > partCharacterLimit) {
          parts.push([]);
          length = 0;
        }
        parts.at(-1).push({ label: !index && rest === segment.trim() ? label : '', original });
        length += original.length;
        rest = rest.slice(end).trimStart();
      }
    }
  }
  return parts;
}

function rhythm(line, terms) {
  const words = line.replace(terms, m => m.replace(/ /g, '\u00a0')).split(/ +/);
  const blocks = [];
  let size = 0;
  for (const [i, word] of words.entries()) {
    const boundary = /[,;:]$/.test(words[i-1]) || /^(if|unless|but|so|because|when|although|and)$/i.test(word);
    const preposition = /^(to|with|in|at|on|for|from|after|before|about)$/i.test(word);
    if (i && i < words.length - 1 && (boundary || (size >= 3 && preposition) || size >= 5)) {
      blocks.push('/');
      size = 0;
    }
    blocks.push(word.replaceAll('\u00a0', ' '));
    size += word.split('\u00a0').length;
  }
  return blocks.join(' ');
}

// Keep the learner's own clauses in the explanation. "Do you know if …?"
// is an indirect question, not a first conditional.
function connection(line) {
  if (/\b(?:know|ask|wonder|check|see|sure|tell me) if\b/i.test(line)) {
    return { tip: 'Ở đây if có nghĩa là “liệu … có … không”. Người nói muốn biết một thông tin.', question: 'What does the speaker want to know?' };
  }
  const front = line.match(/^(if|unless|because|although|even though)\s+(.+?),\s+(.+)$/i);
  const middle = !front && line.match(/^(.+?),?\s+(if|unless|because|although|even though|but|so)\s+(.+)$/i);
  if (!front && !middle) return;
  const link = (front?.[1] ?? middle[2]).toLowerCase();
  const clause = front?.[2] ?? middle[3], other = front?.[3] ?? middle[1];
  if (link === 'if' || link === 'unless') {
    return { condition: link, tip: link === 'if' ? 'If nêu điều kiện. Vế còn lại cho biết kết quả.' : 'Unless = if … not. Chú ý nghĩa phủ định.',
      ideas: [[`Điều kiện (${link})`, clause], ['Kết quả', other]], question: 'What is the condition? What is the result?' };
  }
  if (link === 'because' || link === 'so') {
    if (link === 'so' && !/,\s*so\b/i.test(line)) return;
    const [cause, result] = link === 'so' ? [other, clause] : [clause, other];
    return { tip: 'Because chỉ lý do. So nối lý do với kết quả.', ideas: [['Lý do', cause], ['Kết quả', result]], question: 'Why did this happen?' };
  }
  return { tip: 'Hai vế diễn tả hai ý tương phản.', ideas: [['Ý đầu', front ? clause : other], ['Ý sau', front ? other : clause]],
    question: 'How are the two ideas different?' };
}

export function analyzePart(part, words) {
  const lookup = new Map([...glossary, ...words].map(w => [key(w.term), w]));
  const terms = pattern([...lookup.keys()].filter(Boolean).sort((a, b) => b.length - a.length));
  const found = new Map();
  const lines = part.map(({ label, original }) => {
    const hits = [];
    for (const { 0: quote, index } of original.matchAll(terms)) {
      const id = key(quote);
      if (!found.has(id)) found.set(id, { word: lookup.get(id), number: found.size, original, index, quote });
      hits.push({ index, quote, number: found.get(id).number });
    }
    const simple = original.replace(plainPattern, (m, i) => {
      // "Don't you …?" cannot be expanded in place to "Do not you …?".
      if (/n['’]t$/i.test(m) && /^(?:why |how |what |when |where |who )?$/i.test(original.slice(0, i)) && original.endsWith('?')) return m;
      const replacement = replacements.get(key(m));
      return i === 0 ? replacement[0].toUpperCase() + replacement.slice(1) : replacement;
    });
    return { label, original, simple, hits, chunked: rhythm(original, terms) };
  });
  const links = lines.map(l => connection(l.original)).filter(Boolean);
  const cue = links.find(c => c.condition === 'unless') ?? links.find(c => c.condition) ?? links[0];
  const timed = lines.some(line => /\bwhat time\b/i.test(line.original));
  return { lines, glossary: [...found.values()], ideas: cue?.ideas ?? [],
    tip: cue?.tip ?? (timed ? 'What time hỏi giờ. Nghe kỹ các con số trong câu trả lời.' : 'Tìm ai đang nói và họ đang nói về việc gì.'),
    question: cue?.question ?? (timed ? 'What time do you hear?' : 'What is this part about? Say it in one sentence.') };
}
