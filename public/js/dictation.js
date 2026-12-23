// Keep contractions, ignore case and punctuation between words.
export function tokens(text) {
  return text.normalize('NFC').toLowerCase().replace(/[’‘]/g, "'")
    .match(/[\p{L}\p{N}]+(?:'[\p{L}\p{N}]+)*/gu) ?? [];
}

// Align the two sentences first: a missed word shouldn't shift every later word.
export function compareDictation(attempt, answer) {
  const a = tokens(attempt), b = tokens(answer);
  const edits = Array.from({ length: a.length + 1 }, () => new Uint16Array(b.length + 1));
  for (let i = 0; i <= a.length; i++) edits[i][0] = i;
  for (let j = 0; j <= b.length; j++) edits[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      edits[i][j] = a[i-1] === b[j-1] ? edits[i-1][j-1]
        : 1 + Math.min(edits[i-1][j], edits[i][j-1], edits[i-1][j-1]);
    }
  }
  const missing = [], extra = [], wrong = [];
  let i = a.length, j = b.length;
  while (i || j) {
    if (i && j && a[i-1] === b[j-1]) { i--; j--; }
    else if (i && edits[i][j] === edits[i-1][j] + 1) extra.unshift(a[--i]);
    else if (j && edits[i][j] === edits[i][j-1] + 1) missing.unshift(b[--j]);
    else wrong.unshift([a[--i], b[--j]]);
  }
  return { correct: !!b.length && !edits[a.length][b.length], missing, extra, wrong };
}

export function recordAttempt(store, source, attempt, answer, correct, saveCorrect = false) {
  const target = tokens(answer).join(' ');
  const previous = store.entries('dictation').find(row =>
    row.key.split(':')[1] === source && tokens(row.value.answer).join(' ') === target);
  if (correct && !previous && !saveCorrect) return;
  const key = previous?.key ?? `dictation:${source}:${crypto.randomUUID()}`;
  // Keep the original mistake visible after a successful retry.
  store.set(key, { answer, attempt: correct && previous ? previous.value.attempt : attempt, corrected: correct });
}
