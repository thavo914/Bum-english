import { $, all, esc, icon, dayKey, teachingWeek } from './common.js';
import { audioButton, wordBank } from './words.js';
import { rewrites, speakingTopics, workoutSteps } from './practice-data.js';
import { recorder, recordingControls } from './recording.js';

export async function practice(ctx, params, header) {
  const { main, store, signal } = ctx, date = dayKey(), prefix = `workout:${date}`;
  const requested = Number(params.get('step') ?? store.get(`${prefix}:step`));
  const step = Number.isInteger(requested) && requested >= 0 && requested < 5 ? requested : 0;
  const done = store.get(`${prefix}:done`) ?? [];
  main.innerHTML = `${header}<section class="panel block workout" data-study="english">
    <div class="heading"><div><h2>Daily Practice · 25 phút</h2><p>${date} · ${done.length}/5 chặng</p></div>
      <a class="text-link" href="#english/vocabulary">${icon('wallet-cards')}Ôn FSRS</a></div>
    <p>Nói hoặc gõ câu trả lời, sau đó đối chiếu. Đây là luyện tự do, không tự chấm FSRS hay thay điểm bài học.</p>
    <nav class="workout-steps" aria-label="Chặng luyện tập">${workoutSteps.map(([name, mins], i) =>
      `<a href="#english/practice?step=${i}"${i === step ? ' aria-current="step"' : ''}><strong>${i + 1}. ${name}</strong><small>${mins} phút${done.includes(i) ? ' · ✓' : ''}</small></a>`).join('')}</nav>
    <div class="heading workout-clock"><span id="workout-time"></span><div class="tools">
      <button class="secondary small" id="workout-run">Bắt đầu</button><button class="round" id="workout-reset" aria-label="Đặt lại chặng">${icon('rotate-ccw')}</button></div></div>
    <div id="workout-body"></div>
    <div class="actions"><button class="secondary" id="workout-done" aria-pressed="${done.includes(step)}">
      ${done.includes(step) ? 'Bỏ đánh dấu hoàn thành' : 'Hoàn thành chặng này'}</button>
      ${step < 4 ? `<a class="primary" href="#english/practice?step=${step + 1}">Chặng tiếp${icon('arrow-right')}</a>` : '<a class="primary" href="#today">Về hôm nay</a>'}</div>
    <p class="fine-print">Đồng hồ chỉ là lời nhắc, không tự cộng thời gian học hoặc đánh dấu hoàn thành.</p>
  </section>`;
  store.set(`${prefix}:step`, step);
  const clockKey = `${prefix}:clock:${step}`;
  let clock = store.get(clockKey) ?? { until: null, remaining: workoutSteps[step][1] * 60 };
  const remaining = () => clock.until ? Math.max(0, Math.ceil((clock.until - Date.now()) / 1000)) : clock.remaining;
  function drawClock() {
    const secs = remaining();
    $('#workout-time').textContent = `${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}`;
    $('#workout-run').textContent = clock.until ? 'Tạm dừng' : 'Bắt đầu';
    if (clock.until && !secs) { clock = { until: null, remaining: 0 }; store.set(clockKey, clock); }
  }
  $('#workout-run').onclick = () => {
    clock = clock.until ? { until: null, remaining: remaining() } :
      { until: Date.now() + (clock.remaining || workoutSteps[step][1] * 60) * 1000, remaining: clock.remaining };
    store.set(clockKey, clock); drawClock();
  };
  $('#workout-reset').onclick = () => {
    clock = { until: null, remaining: workoutSteps[step][1] * 60 }; store.set(clockKey, clock); drawClock();
  };
  drawClock();
  const interval = setInterval(drawClock, 1000);
  signal.addEventListener('abort', () => clearInterval(interval), { once: true });
  $('#workout-done').onclick = () => {
    store.set(`${prefix}:done`, done.includes(step) ? done.filter(n => n !== step) : [...done, step]);
    ctx.refresh();
  };
  const body = $('#workout-body');
  if (step === 0) {
    const mistakes = store.entries('mistake').filter(r => !r.value.done).slice(0, 4);
    const yesterday = store.entries('workout').filter(r => r.key.endsWith(':notes') && r.key.split(':')[1] < date && r.value.trim())
      .sort((a, b) => b.updated - a.updated).slice(0, 2);
    body.innerHTML = `<h3>Nhớ lại trước khi xem cách sửa</h3>
      ${mistakes.map(r => `<details><summary>${esc(r.value.reason)}</summary><p>${esc(r.value.fix || 'Mở bài gốc trong Sổ lỗi để kiểm tra cách sửa.')}</p></details>`).join('')}
      ${yesterday.map(r => `<details><summary>Nhật ký ${r.key.split(':')[1]}</summary><p class="pre-wrap">${esc(r.value)}</p></details>`).join('')}
      ${!mistakes.length && !yesterday.length ? '<p>Chưa có lỗi đã ghi. Thử sửa: <span lang="en">She play football every day.</span></p><details><summary>Kiểm tra</summary><p>She plays football every day. Với she, hiện tại đơn khẳng định thêm -s vào play.</p></details>' : ''}
      <a class="text-link" href="#review/mistakes">Mở Sổ lỗi sai</a>`;
  } else if (step === 1) {
    body.textContent = 'Đang chuẩn bị thẻ…';
    const bank = await wordBank(signal);
    if (signal.aborted) return;
    const week = teachingWeek(ctx.docs, 'english', store);
    const chosen = bank.filter(c => ctx.docs.some(d => d.id === c.docId && d.week === week));
    const seed = Number(date.replaceAll('-', ''));
    const deck = [...chosen.slice(seed % Math.max(chosen.length, 1)), ...chosen.slice(0, seed % Math.max(chosen.length, 1))].slice(0, 12);
    const sprintKey = `${prefix}:sprint:${week}`;
    let sprint = store.get(sprintKey) ?? { index: 0, ratings: [] }, countdown;
    signal.addEventListener('abort', () => clearTimeout(countdown), { once: true });
    function draw() {
      clearTimeout(countdown);
      if (!deck.length) { body.innerHTML = '<p>Chọn tuần có bảng từ vựng để luyện thẻ.</p>'; return; }
      const index = Math.min(sprint.index, deck.length - 1), card = deck[index].word;
      body.innerHTML = `<h3>Phản xạ tự do · ${index + 1}/${deck.length}</h3>
        <p>Nói từ tiếng Anh cho nghĩa sau. Không cần gõ thật nhanh.</p><blockquote>${esc(card.meaningVi)}</blockquote>
        <button class="secondary" id="sprint-count">Thử trong 3 giây</button>
        <details id="sprint-answer"><summary>Hiện đáp án</summary>
          <h3 lang="en">${esc(card.term)}${audioButton(card.term, 'Nghe từ')}</h3><p lang="en">${esc(card.example)}</p></details>
        <p>${sprint.ratings.filter(r => r === 'fast').length} thẻ nhớ nhanh · ${sprint.ratings.filter(r => r === 'slow').length} thẻ cần nghĩ thêm</p>
        <div class="actions"><button class="secondary" data-speed="slow">Cần nghĩ thêm</button><button class="secondary" data-speed="fast">Nhớ ngay</button></div>
        <div class="actions"><button class="text-link" id="sprint-prev"${index ? '' : ' disabled'}>Thẻ trước</button>
          <button class="text-link" id="sprint-next"${index < deck.length - 1 ? '' : ' disabled'}>Thẻ tiếp</button></div>`;
      $('#sprint-count').onclick = e => {
        e.target.textContent = 'Đang đếm…';
        countdown = setTimeout(() => { if (!signal.aborted) $('#sprint-answer').open = true; }, 3000);
      };
      function move(next) { sprint = { ...sprint, index: next }; store.set(sprintKey, sprint); draw(); }
      all('[data-speed]', body).forEach(b => b.onclick = () => {
        const ratings = Array.from({ length: deck.length }, (_, i) => i === index ? b.dataset.speed : sprint.ratings[i] ?? null);
        sprint = { index, ratings }; move(Math.min(deck.length - 1, index + 1));
      });
      $('#sprint-prev').onclick = () => move(index - 1);
      $('#sprint-next').onclick = () => move(index + 1);
    }
    draw();
  } else if (step === 2) {
    body.innerHTML = `<h3>Biến đổi câu · Bài luyện tự soạn</h3><p>Có thể có nhiều cách diễn đạt đúng. Không tự chấm sai chỉ vì khác câu mẫu.</p>
      <ol class="rewrite-list">${rewrites.map(d => `<li><small>${esc(d.tag)}</small><p>${esc(d.prompt)}</p>
        <label class="field">Câu của em<input data-rewrite="${d.id}" lang="en" maxlength="1200" value="${esc(store.get(`${prefix}:rewrite:${d.id}`))}"></label>
        <details><summary>Gợi ý và đáp án mẫu</summary><p>${esc(d.hint)}</p><p lang="en">${esc(d.answer)}${audioButton(d.answer, 'Nghe câu mẫu')}</p><p>${esc(d.note)}</p></details></li>`).join('')}</ol>`;
    all('[data-rewrite]', body).forEach(el => el.oninput = () => store.set(`${prefix}:rewrite:${el.dataset.rewrite}`, el.value));
  } else if (step === 3) {
    const selected = store.get(`${prefix}:topic`) ?? speakingTopics[0].id;
    const topic = speakingTopics.find(t => t.id === selected) ?? speakingTopics[0];
    body.innerHTML = `<h3>Nói O-R-E-O</h3><p>Opinion → Reason → Example → Opinion. Bắt đầu với 3–4 câu; thử 45–75 giây khi đã quen.</p>
      <label class="field">Chủ đề<select id="workout-topic">${speakingTopics.map(t => `<option value="${t.id}"${t === topic ? ' selected' : ''}>${esc(t.title)}</option>`).join('')}</select></label>
      <blockquote lang="en">${esc(topic.question)}${audioButton(topic.question, 'Nghe câu hỏi')}</blockquote>
      <p>Cụm có thể dùng: ${topic.phrases.map(p => `<b lang="en">${esc(p)}</b>`).join(' · ')}</p>
      <ol>${topic.outline.map(t => `<li>${esc(t)}</li>`).join('')}</ol>
      <label class="field">Nháp bài nói<textarea id="workout-speech" maxlength="3000" lang="en">${esc(store.get(`${prefix}:speech:${topic.id}`))}</textarea></label>
      ${recordingControls()}
      <details><summary>Bài mẫu để đối chiếu</summary><p lang="en">${esc(topic.sample)}${audioButton(topic.sample.replaceAll(' / ', ' '), 'Nghe bài mẫu')}</p>
        <p>Tự kiểm tra: đã trả lời câu hỏi, có because hoặc ví dụ, giữ đúng thì và đọc rõ âm cuối chưa?</p></details>
      <button class="text-link" id="workout-pron">Mở phòng luyện phát âm</button>`;
    $('#workout-topic').onchange = e => { store.set(`${prefix}:topic`, e.target.value); ctx.refresh(); };
    $('#workout-speech').oninput = e => store.set(`${prefix}:speech:${topic.id}`, e.target.value);
    recorder($('.local-recording'), signal, { seconds: 75 });
    $('#workout-pron').onclick = () => {
      store.set('speech:reference', ($('#workout-speech').value.trim() || topic.sample).slice(0, 1500));
      location.hash = '#english/pronunciation';
    };
  } else {
    body.innerHTML = `<h3>Ghi lỗi nhanh</h3><p>Ghi câu sai → cách sửa → “lần sau mình sẽ…”. Chặng 1 của ngày tiếp theo sẽ nhắc lại phần này.</p>
      <label class="field">Nhật ký riêng<textarea id="workout-notes" maxlength="4000" rows="7"
        placeholder="She play → She plays. Lần sau mình sẽ kiểm tra chủ ngữ trước.">${esc(store.get(`${prefix}:notes`))}</textarea></label>`;
    $('#workout-notes').oninput = e => store.set(`${prefix}:notes`, e.target.value);
  }
}
