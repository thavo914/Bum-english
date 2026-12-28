import { $, all, esc, icon, modal, notify } from './common.js';
import { buildProGradePrompt, parseImportedGrade, submissionFingerprint } from './grade-model.js';

const tidyText = (text, max) => String(text ?? '').replace(/\s+\n/g, '\n').replace(/\n{3,}/g, '\n\n')
  .replace(/[ \t]{2,}/g, ' ').trim().slice(0, max);

function extractQuestionsAndKey(paper) {
  const article = $('article.markdown', paper);
  const qClone = article ? article.cloneNode(true) : null;
  if (qClone) {
    for (const el of all('details, .quiz-bar, .quiz-summary, .quiz-bottom, .quiz-feedback', qClone)) el.remove();
  }
  const keyParts = [];
  if (article) {
    for (const d of all('details', article)) keyParts.push(d.textContent);
  }
  const externalAnswers = $('.markdown.answers', paper);
  if (externalAnswers) keyParts.push(externalAnswers.textContent);
  return {
    questionsText: tidyText(qClone?.textContent || '', 7500),
    referenceKey: tidyText(keyParts.join('\n\n'), 5500)
  };
}

function extractMcqWrong(doc, content, full, step, store, paper) {
  const wrong = [];
  for (const qId of Object.keys(doc.quizzes ?? {})) {
    if (!full && qId !== step.id) continue;
    const saved = store.get(`quiz:${doc.id}:${qId}`);
    if (!saved?.submitted) continue;
    const quiz = (content.fragments?.[qId] ?? content).quiz;
    if (!quiz?.questions) continue;
    quiz.questions.forEach((q, i) => {
      const picked = saved.choices?.[i] ?? '-';
      if (picked === q.correct) return;
      const itemEl = $(`[data-question="${q.number}"]`, paper);
      const clone = itemEl ? itemEl.cloneNode(true) : null;
      if (clone) for (const el of all('.quiz-feedback', clone)) el.remove();
      const stem = tidyText(clone?.textContent || `Câu ${q.number}`, 480);
      wrong.push({
        number: q.number,
        stem: stem || `Câu ${q.number}`,
        picked: picked === '-' ? 'Bỏ trống' : picked,
        correct: q.correct
      });
    });
  }
  return wrong.slice(0, 30);
}

const verdictLabel = { correct: 'Đúng', partial: 'Gần đúng', wrong: 'Cần sửa' };

export function mountGradePanel({ paper, doc, step, key, content, full, store, signal }) {
  const host = $('#grade-panel', paper);
  if (!host) return;
  const gradeKey = `grade:${key}`;
  let busy = false;

  function collect() {
    const writtenAnswer = ($('#draft', paper)?.value ?? '').trim().slice(0, 6000);
    const mcqWrong = extractMcqWrong(doc, content, full, step, store, paper);
    const { questionsText, referenceKey } = extractQuestionsAndKey(paper);
    const payload = {
      docId: doc.id,
      stepId: step.id,
      stepLabel: step.label,
      title: doc.title,
      subject: doc.subject,
      questionsText,
      referenceKey,
      writtenAnswer,
      mcqWrong
    };
    return { ...payload, fingerprint: submissionFingerprint(payload) };
  }

  function hasData(data) {
    return !!data.writtenAnswer || data.mcqWrong.length > 0;
  }

  function renderResult(saved, currentFp) {
    if (!saved?.result) return '';
    const { result, mode, model, fingerprint } = saved;
    const stale = fingerprint !== currentFp;
    const badge = mode === 'pro-import' ? 'Gemini Pro $20 · Đã nhập' : `Model Free · ${model}`;
    return `<div class="grade-result">
      <div class="grade-result-head">
        <span class="grade-score">${icon('circle-check')}Điểm: ${esc(result.score)}</span>
        <span class="grade-mode">${esc(badge)}</span>
        <button type="button" class="text-link grade-clear" id="grade-clear">${icon('trash-2')}Xóa bản chấm</button>
      </div>
      ${stale ? '<p class="grade-stale">Bài làm vừa thay đổi so với lần chấm này. Bấm chấm lại hoặc Export mới để cập nhật.</p>' : ''}
      <p class="grade-summary">${esc(result.summary)}</p>
      ${result.items.length ? `<ul class="grade-items">${result.items.map(item => `<li class="grade-item ${esc(item.verdict)}">
        <div class="grade-item-top">
          <strong>${esc(item.label)}</strong>
          <span class="grade-verdict">${esc(verdictLabel[item.verdict] || item.verdict)}</span>
          ${item.errorTag ? `<span class="grade-tag">${esc(item.errorTag)}</span>` : ''}
        </div>
        ${item.student ? `<p class="grade-line"><span>Bài làm:</span> ${esc(item.student)}</p>` : ''}
        ${item.correction ? `<p class="grade-line"><span>Sửa chuẩn:</span> <b>${esc(item.correction)}</b></p>` : ''}
        <p class="grade-reason">${esc(item.reasonVi)}</p>
      </li>`).join('')}</ul>` : ''}
      <p class="grade-tip">${icon('lightbulb')}<b>Mẹo lần sau:</b> ${esc(result.nextTip)}</p>
    </div>`;
  }

  async function runFreeGrade(force = false) {
    if (busy) return;
    const data = collect();
    if (!hasData(data)) {
      return notify('Hãy điền câu trả lời vào ô Nháp (hoặc nộp bài trắc nghiệm có câu sai) trước khi chấm.');
    }
    const saved = store.get(gradeKey);
    if (!force && saved && saved.fingerprint === data.fingerprint) {
      return notify('Bài làm chưa thay đổi — đang hiển thị kết quả đã lưu (0 token).');
    }
    busy = true;
    draw();
    try {
      const { result, model } = await store.remote('grade', {
        docId: data.docId,
        stepId: data.stepId,
        title: data.title,
        subject: data.subject,
        questionsText: data.questionsText,
        referenceKey: data.referenceKey,
        writtenAnswer: data.writtenAnswer,
        mcqWrong: data.mcqWrong,
        consent: true
      }, signal);
      store.set(gradeKey, { mode: 'free-api', model, fingerprint: data.fingerprint, gradedAt: Date.now(), result });
      notify(`Đã chấm xong bằng ${model}.`);
    } catch (error) {
      if (error.name !== 'AbortError') notify(error.message || 'Chưa chấm được bằng model free. Hãy dùng nút Export.');
    } finally {
      busy = false;
      draw();
    }
  }

  function openProModal() {
    const data = collect();
    if (!hasData(data)) {
      return notify('Hãy điền câu trả lời vào ô Nháp (hoặc nộp bài trắc nghiệm có câu sai) trước khi Export.');
    }
    const prompt = buildProGradePrompt(data);
    const exportJson = JSON.stringify({
      format: 'bum-study-hub-grade-export',
      version: 1,
      exportedAt: new Date().toISOString(),
      submission: data,
      prompt
    }, null, 2);

    const dialog = modal('Export chấm bằng Gemini Pro $20', `
      <p class="grade-modal-meta">Đã trích xuất: <b>${data.mcqWrong.length}</b> câu trắc nghiệm cần giải thích · <b>${data.writtenAnswer.length}</b> ký tự bài tự luận.</p>
      <div class="grade-modal-step">
        <h3>Bước 1 · Gửi sang Gemini Pro ($0 tiền API)</h3>
        <div class="actions">
          <button type="button" class="primary" id="grade-copy-prompt">${icon('files')}Copy Prompt</button>
          <button type="button" class="secondary" id="grade-download-json">${icon('download')}Tải file JSON</button>
          <a class="secondary" href="https://gemini.google.com/app" target="_blank" rel="noopener noreferrer">${icon('external-link')}Mở Gemini Pro</a>
        </div>
        <details class="grade-preview"><summary>Xem trước Prompt sẽ gửi (${prompt.length} ký tự)</summary><pre>${esc(prompt)}</pre></details>
      </div>
      <div class="grade-modal-step">
        <h3>Bước 2 · Dán kết quả JSON từ Gemini Pro trả về</h3>
        <textarea id="grade-import-input" rows="7" placeholder="Dán khối \`\`\`json ... \`\`\` mà Gemini Pro vừa trả lời vào đây…"></textarea>
        <p id="grade-import-error" class="grade-error" hidden></p>
        <div class="actions">
          <button type="button" class="primary" id="grade-import-save">${icon('check')}Nhập & Lưu kết quả chấm</button>
        </div>
      </div>
    `);

    $('#grade-copy-prompt', dialog).onclick = async () => {
      try {
        await navigator.clipboard.writeText(prompt);
        notify('Đã copy Prompt — dán vào gemini.google.com để chấm ngay!');
      } catch {
        notify('Trình duyệt chặn copy tự động. Hãy mở mục Xem trước hoặc Tải file JSON.');
      }
    };
    $('#grade-download-json', dialog).onclick = () => {
      const link = document.createElement('a');
      link.href = URL.createObjectURL(new Blob([exportJson], { type: 'application/json' }));
      link.download = `grade-export-${doc.id}-${step.id}.json`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 1000);
      notify('Đã tải file JSON bài làm.');
    };
    $('#grade-import-save', dialog).onclick = () => {
      const raw = $('#grade-import-input', dialog).value;
      const parsed = parseImportedGrade(raw);
      const errEl = $('#grade-import-error', dialog);
      if (!parsed.ok) {
        errEl.textContent = parsed.error;
        errEl.hidden = false;
        return;
      }
      store.set(gradeKey, {
        mode: 'pro-import',
        model: 'gemini-pro-web',
        fingerprint: data.fingerprint,
        gradedAt: Date.now(),
        result: parsed.result
      });
      dialog.close();
      draw();
      notify('Đã nhập & lưu kết quả chấm từ Gemini Pro!');
    };
  }

  function draw() {
    const saved = store.get(gradeKey);
    const currentFp = collect().fingerprint;
    host.innerHTML = `<div class="grade-box">
      <div class="grade-head">
        <div>
          <h3>${icon('sparkles')}Chấm bài bằng Gemini</h3>
          <p>Trích tự động câu hỏi, bài tự luận trong ô Nháp và câu trắc nghiệm sai.</p>
        </div>
        <div class="grade-actions">
          <button type="button" class="primary small" id="grade-free" ${busy ? 'disabled' : ''}>
            ${icon(busy ? 'refresh-cw' : 'sparkles')}${busy ? 'Đang chấm…' : saved ? 'Chấm lại (Model Free)' : 'Chấm nhanh (Model Free)'}
          </button>
          <button type="button" class="secondary small" id="grade-pro-export">
            ${icon('file-down')}Export chấm Gemini Pro $20
          </button>
        </div>
      </div>
      ${renderResult(saved, currentFp)}
    </div>`;
    $('#grade-free', host).onclick = () => runFreeGrade(false);
    $('#grade-pro-export', host).onclick = openProModal;
    const clearBtn = $('#grade-clear', host);
    if (clearBtn) clearBtn.onclick = () => {
      store.set(gradeKey, null);
      draw();
      notify('Đã xóa kết quả chấm.');
    };
  }

  draw();
  const unsub = store.subscribe(changed => {
    if (changed === gradeKey || changed === `draft:${key}` || changed.startsWith(`quiz:${doc.id}:`)) draw();
  });
  signal?.addEventListener('abort', unsub, { once: true });
}
