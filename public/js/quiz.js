import { $, icon, modal } from './common.js';

const label = letter => ({ T: 'True', F: 'False' })[letter] ?? letter;

// Each quiz belongs to one document step. "Toàn bài" and the individual
// parts share the same saved choices and submission.
export function mountQuiz(body, quiz, store, key, paper) {
  const { questions, solutions } = quiz;
  const items = questions.map(q => $(`[data-question="${q.number}"]`, body));
  const total = items.length;
  const saved = store.get(key);
  const previous = saved?.choices.length === total ? saved : null;
  const picks = Array.from({ length: total }, (_, i) => previous?.choices[i] ?? '-');
  let submitted = !!previous?.submitted;
  const bar = document.createElement('div');
  bar.className = 'quiz-bar';
  bar.innerHTML = `<div class="heading">
    <button class="quiz-count" aria-expanded="false" aria-label="Bảng câu hỏi">${icon('list-checks')}<span aria-live="polite"></span>${icon('chevron-down')}</button>
    <button class="primary small quiz-submit"></button></div>
    <nav class="quiz-map" aria-label="Đi đến câu hỏi" hidden></nav>`;
  const summary = document.createElement('div');
  summary.className = 'quiz-summary';
  summary.tabIndex = -1;
  if (paper) body.prepend(bar, summary);
  else items[0].before(bar, summary);
  const bottom = document.createElement('div');
  bottom.className = 'quiz-bottom';
  if (paper) $('#draft').closest('label').after(bottom);
  else items.at(-1).after(bottom);
  const toggle = $('.quiz-count', bar), map = $('.quiz-map', bar), submit = $('.quiz-submit', bar);
  function expand(open) {
    map.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
  }
  toggle.onclick = () => expand(map.hidden);
  function jump(i) {
    expand(false);
    const item = items[i];
    item.focus({ preventScroll: true });
    item.scrollIntoView({ block: 'start' });
  }
  function save() {
    store.set(key, picks.every(c => c === '-') ? null : { choices: picks.join(''), submitted });
  }
  function status(i) {
    if (picks[i] === '-') return 'blank';
    if (!submitted) return 'picked';
    return picks[i] === questions[i].correct ? 'right' : 'wrong';
  }
  const names = { blank: 'Bỏ trống', picked: 'Đã chọn', right: 'Đúng', wrong: 'Sai' };
  function update() {
    const answered = picks.filter(c => c !== '-').length;
    const correct = questions.filter((_, i) => status(i) === 'right').length;
    $('.quiz-count span', bar).textContent = submitted ? `Đúng ${correct}/${total}` : `Đã chọn ${answered}/${total}`;
    submit.disabled = !answered;
    submit.textContent = submitted ? 'Làm lại' : 'Nộp bài';
    map.innerHTML = questions.map((q, i) => `<button data-index="${i}" class="${status(i)}"
      aria-label="Câu ${q.number} · ${names[status(i)]}${picks[i] === '-' ? '' : ' ' + label(picks[i])}">${q.number}</button>`).join('');
    summary.hidden = !submitted;
    if (submitted) {
      const review = questions.map((q, i) => status(i) === 'right' ? '' :
        `<button class="${status(i)}" data-index="${i}" aria-label="Xem câu ${q.number}">${q.number}</button>`).join('');
      summary.innerHTML = `<strong>Trắc nghiệm · ${correct}/${total} câu đúng (${Math.round(correct * 100 / total)}%)</strong>
        <p>${answered - correct} câu sai · ${total - answered} câu bỏ trống</p>
        ${review ? `<span>Chọn câu để xem lại:</span><div>${review}</div>` : '<p>Đúng hết rồi, Bum!</p>'}
        ${paper ? '<button class="text-link show-key">Đối chiếu đáp án cuối bài</button>' : ''}`;
      if (paper) $('.show-key', summary).onclick = () => {
        const answers = bottom.querySelectorAll('details');
        if (answers.length === 1) answers[0].open = true;
        bottom.scrollIntoView();
      };
    } else summary.replaceChildren();
    bottom.innerHTML = submitted ? (paper ? `<div class="markdown">${solutions}</div>` : '') :
      `<button class="primary" ${answered ? '' : 'disabled'}>Nộp bài · ${answered}/${total}</button>`;
    if (!submitted) $('button', bottom).onclick = () => submit.click();
  }
  function draw() {
    questions.forEach(({ options, correct, explanation, number }, i) => {
      const item = items[i];
      $('.quiz-options', item)?.remove();
      const letters = options.length === 2 ? 'TF' : 'ABCD';
      const state = status(i);
      item.tabIndex = -1;
      item.dataset.state = state;
      const feedback = state === 'right' ? `<p class="quiz-right">${icon('circle-check')}Đúng · ${label(correct)}</p>` :
        `<div class="quiz-reason"><strong>${state === 'blank' ? 'Bỏ trống' : `Em chọn ${label(picks[i])}`} · Đáp án đúng: ${label(correct)}</strong>
          <div>${explanation}</div></div>`;
      item.insertAdjacentHTML('beforeend', `<fieldset class="quiz-options" aria-label="Đáp án câu ${number}" ${submitted ? 'disabled' : ''}>
        <div class="quiz-choices">${options.map((text, j) => {
          const letter = letters[j];
          return `<label${submitted && letter === correct ? ' class="correct"' : ''}>
            <input type="radio" name="${key}-${number}" value="${letter}" ${picks[i] === letter ? 'checked' : ''}>
            <span>${letter}</span><span lang="en">${text}</span></label>`;
        }).join('')}</div>${submitted ? feedback : ''}</fieldset>`);
      $('.quiz-options', item).onchange = e => {
        if (submitted) return;
        picks[i] = e.target.value;
        item.dataset.state = status(i);
        save();
        update();
      };
    });
    update();
  }
  function finish() {
    submitted = true;
    expand(false);
    save();
    store.flush();
    draw();
    summary.focus({ preventScroll: true });
    summary.scrollIntoView();
  }
  for (const el of [map, summary]) el.addEventListener('click', e => {
    const button = e.target.closest('[data-index]');
    if (button) jump(Number(button.dataset.index));
  });
  submit.onclick = () => {
    if (submitted) {
      submitted = false;
      picks.fill('-');
      save();
      draw();
      expand(false);
      (paper ? body : items[0]).scrollIntoView();
      return;
    }
    const blank = picks.filter(c => c === '-').length;
    if (!blank) return finish();
    const dialog = modal(`Còn ${blank} câu chưa chọn`, `<p>Câu bỏ trống không được tính điểm. Em muốn làm tiếp hay nộp luôn?</p>
      <div class="actions"><button class="secondary">Làm tiếp</button><button class="primary">Vẫn nộp bài</button></div>`);
    $('.secondary', dialog).onclick = () => { dialog.close(); jump(picks.indexOf('-')); };
    $('.primary', dialog).onclick = () => { dialog.close(); finish(); };
  };
  draw();
}
