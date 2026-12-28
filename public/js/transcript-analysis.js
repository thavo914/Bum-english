import { $, esc } from './common.js';
import { transcriptParts } from './language.js';
import { analysisKey, validLesson } from './analysis-model.js';
import { selectedGeminiModel } from './gemini-models.js';

// Unsaved paid results are retained for retry in this session, keyed by the
// server-issued account scope. Committed parts live in learning_progress/D1.
const jobs = new Map();
export function transcriptAnalysis(ctx, changed, saved) {
  const { store, signal } = ctx;
  let active;
  const jobKey = id => `${store.scope}:${id}`;
  const get = id => jobs.get(jobKey(id));
  const update = job => {
    if (signal.aborted) return;
    const box = $('#transcript-analysis-job');
    if (!box) return;
    box.innerHTML = `<p role="status">${esc(job.message)}</p>
      <ol>${job.parts.map((_, index) => `<li>Phần ${index + 1}: ${index < job.index ? 'Mới · đã lưu' :
        index === job.index && job.running ? 'Đang xử lý' : 'Giữ bản Gemini trước / chưa phân tích'}</li>`).join('')}</ol>
      ${job.running ? '<button class="secondary small" id="analysis-stop">Dừng</button>' :
        !job.done ? '<button class="secondary small" id="analysis-forget">Bỏ lượt chưa xong</button>' : ''}`;
    if ($('#analysis-stop', box)) $('#analysis-stop', box).onclick = () => active?.abort();
    if ($('#analysis-forget', box)) $('#analysis-forget', box).onclick = () => {
      if (!confirm('Bỏ kết quả chưa lưu trong lượt này? Các phần đã lưu trên D1 và thẻ cá nhân không bị xóa.')) return;
      jobs.delete(jobKey(job.id)); box.replaceChildren(); changed();
    };
    changed();
  };
  signal.addEventListener('abort', () => active?.abort(), { once: true });
  async function run(id, { prepare, consentDetails = '' } = {}) {
    if (active || signal.aborted || !store.analysis?.eligible || !store.analysis.configured) return;
    let job = get(id);
    const model = job && !job.done ? job.model : selectedGeminiModel(store);
    if ((!job || job.done || consentDetails) && !confirm(`Gửi từng phần transcript này cho Gemini (${model})? Có thể tính phí API. Chỉ tiếp tục nếu bạn đồng ý gửi nội dung. Bản cũ chỉ thay khi phần mới hợp lệ và lưu thành công; thẻ/lịch ôn và metadata không đổi.${consentDetails}`)) return;
    active = new AbortController();
    changed();
    try {
      await prepare?.();
      active.signal.throwIfAborted();
      if (!job || job.done) {
        if (!await store.flush()) throw Error('Còn dữ liệu chưa lưu. Đồng bộ trước khi phân tích.');
        await store.pull();
        active.signal.throwIfAborted();
        const row = store.row(`transcript:${id}`);
        if (!row?.value) throw Error('Transcript đã bị xóa.');
        job = { id, model, index: 0, parts: transcriptParts(row.value.text), parentRevision: row.revision,
          bases: [], pending: null, message: '', done: false };
        job.bases = job.parts.map((_, i) => store.row(analysisKey(id, i))?.revision ?? 0);
        jobs.set(jobKey(id), job);
      }
      job.running = true;
      update(job);
      while (job.index < job.parts.length) {
        active.signal.throwIfAborted();
        const index = job.index;
        if (!job.pending) {
          job.message = `Gemini đang phân tích phần ${index + 1}/${job.parts.length} · ${job.model}…`; update(job);
          const result = await store.remote('transcript', { id, index, parentRevision: job.parentRevision,
            baseRevision: job.bases[index], model: job.model, consent: true }, active.signal);
          if (!validLesson(result.lesson, job.parts[index])) throw Error('Gemini trả thiếu metadata; chưa thay phần này.');
          if (result.model !== job.model) throw Error('Model kết quả không khớp lượt phân tích; chưa lưu.');
          job.pending = { id, index, model: result.model, parentRevision: job.parentRevision, baseRevision: job.bases[index],
            mutationId: crypto.randomUUID(), lesson: result.lesson };
        }
        active.signal.throwIfAborted();
        job.message = `Đang lưu phần ${index + 1}. Nếu lỗi mạng, thử lại sẽ không gọi model cho phần đã nhận.`; update(job);
        const row = await store.remote('save', job.pending, active.signal);
        store.accept(row);
        job.pending = null; job.index++;
        if (!signal.aborted) saved(id);
        update(job);
      }
      job.done = true;
      job.message = 'Đã phân tích lại và lưu đủ các phần. Thẻ, lịch ôn, tiêu đề, audio và dấu đã học không đổi.';
    } catch (error) {
      if (job) job.message = `${active.signal.aborted ? 'Đã dừng.' : error.message} ${job.pending ?
        'Kết quả đã nhận vẫn được giữ trong phiên này; bấm Tiếp tục để thử lưu, không gọi lại Gemini cho phần đó.' : 'Các phần chưa thay vẫn giữ bản cũ.'}`;
      else if (!signal.aborted && $('#transcript-analysis-job')) $('#transcript-analysis-job').textContent =
        `${error.message} Chưa gọi Gemini; lời thoại vẫn được giữ để thử lại.`;
    } finally {
      active = null;
      if (job) { job.running = false; update(job); }
      else if (!signal.aborted) changed();
    }
    return !!job;
  }
  return { run, restore: id => { const job = get(id); if (job) update(job); }, busy: () => !!active, label: id => {
    const job = get(id);
    return job?.running ? 'Gemini đang phân tích…' : job && !job.done ? 'Tiếp tục · Gemini' : 'Phân tích lại · Gemini';
  } };
}
