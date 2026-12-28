// Shared grading schema, validation, Pro-export prompt builder, and JSON import parser.
export const defaultFreeGradeModel = 'gemini-2.5-flash-lite';
export const gradeVerdicts = ['correct', 'partial', 'wrong'];

const text = (v, max) => typeof v === 'string' && v.length <= max;
const nonEmpty = (v, max) => text(v, max) && !!v.trim();
const fields = (obj, keys) => !!obj && typeof obj === 'object' && !Array.isArray(obj)
  && Object.keys(obj).every(k => keys.includes(k));

const schemaStr = (maxLength, minLength = 1) => ({ type: 'string', minLength, maxLength });
const schemaObj = properties => ({ type: 'object', properties, required: Object.keys(properties), additionalProperties: false });

export const gradeSchema = schemaObj({
  score: schemaStr(40),
  summary: schemaStr(600),
  items: {
    type: 'array',
    maxItems: 30,
    items: schemaObj({
      label: schemaStr(60),
      verdict: { type: 'string', enum: gradeVerdicts },
      student: schemaStr(400, 0),
      correction: schemaStr(400, 0),
      reasonVi: schemaStr(500),
      errorTag: schemaStr(32, 0)
    })
  },
  nextTip: schemaStr(400)
});

export function validGradeResult(result) {
  if (!fields(result, ['score', 'summary', 'items', 'nextTip'])) return false;
  if (!nonEmpty(result.score, 40) || !nonEmpty(result.summary, 600) || !nonEmpty(result.nextTip, 400)) return false;
  if (!Array.isArray(result.items) || result.items.length > 30) return false;
  return result.items.every(item =>
    fields(item, ['label', 'verdict', 'student', 'correction', 'reasonVi', 'errorTag'])
    && nonEmpty(item.label, 60)
    && gradeVerdicts.includes(item.verdict)
    && text(item.student, 400)
    && text(item.correction, 400)
    && nonEmpty(item.reasonVi, 500)
    && text(item.errorTag, 32)
  );
}

export function validStoredGrade(value) {
  if (!fields(value, ['mode', 'model', 'fingerprint', 'gradedAt', 'result'])) return false;
  if (!['free-api', 'pro-import'].includes(value.mode)) return false;
  if (!nonEmpty(value.model, 80) || !nonEmpty(value.fingerprint, 64)) return false;
  if (!Number.isSafeInteger(value.gradedAt) || value.gradedAt <= 0 || value.gradedAt > 8640000000000000) return false;
  if (!validGradeResult(value.result)) return false;
  return new TextEncoder().encode(JSON.stringify(value)).length <= 16000;
}

export function validMcqWrong(items) {
  return Array.isArray(items) && items.length <= 30 && items.every(item =>
    fields(item, ['number', 'stem', 'picked', 'correct'])
    && Number.isSafeInteger(item.number) && item.number > 0 && item.number <= 500
    && nonEmpty(item.stem, 500)
    && text(item.picked, 20)
    && nonEmpty(item.correct, 20)
  );
}

export function submissionFingerprint({ writtenAnswer = '', mcqWrong = [] }) {
  const source = JSON.stringify({
    w: String(writtenAnswer).trim(),
    m: mcqWrong.map(x => [x.number, x.picked, x.correct])
  });
  let h1 = 0x811c9dc5, h2 = 0x01000193;
  for (let i = 0; i < source.length; i++) {
    const c = source.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 0x01000193) >>> 0;
    h2 = Math.imul(h2 ^ (c + i), 0x85ebca6b) >>> 0;
  }
  return `${h1.toString(16).padStart(8, '0')}${h2.toString(16).padStart(8, '0')}`;
}

export function buildProGradePrompt(payload) {
  const compact = {
    title: payload.title,
    subject: payload.subject,
    step: payload.stepLabel || payload.stepId,
    mcqWrong: payload.mcqWrong,
    writtenAnswer: payload.writtenAnswer,
    questionsText: payload.questionsText,
    referenceKey: payload.referenceKey
  };
  return [
    'Bạn là giáo viên chấm bài cho học sinh lớp 9 (ôn thi vào lớp 10).',
    'Hãy chấm phần bài làm tự luận (writtenAnswer) và giải thích ngắn gọn các câu trắc nghiệm làm sai/bỏ trống (mcqWrong) dựa trên đề bài (questionsText) và đáp án chuẩn (referenceKey).',
    'QUAN TRỌNG: Chỉ trả về DUY NHẤT 1 khối JSON hợp lệ bọc trong ```json ... ``` đúng cấu trúc sau để tôi nhập ngược lại vào web Study Hub:',
    '```json',
    JSON.stringify({
      score: '7/10',
      summary: 'Nhận xét tổng quan ngắn gọn (<= 2 câu tiếng Việt).',
      items: [
        {
          label: 'Câu 6',
          verdict: 'correct | partial | wrong',
          student: 'Câu học sinh đã làm',
          correction: 'Đáp án đúng chuẩn (để rỗng nếu đã đúng hoàn toàn)',
          reasonVi: 'Giải thích ngắn gọn bằng tiếng Việt vì sao đúng/sai và cách nhớ nhanh.',
          errorTag: 'ERR-10 hoặc TRAP-01 (để rỗng nếu không có)'
        }
      ],
      nextTip: '1 mẹo ngắn gọn cần chú ý cho buổi học sau.'
    }, null, 2),
    '```',
    '',
    'Dữ liệu bài làm (JSON):',
    '```json',
    JSON.stringify(compact, null, 2),
    '```'
  ].join('\n');
}

export function parseImportedGrade(rawText) {
  if (typeof rawText !== 'string' || !rawText.trim()) {
    return { ok: false, error: 'Chưa có nội dung JSON để nhập.' };
  }
  const fenced = rawText.match(/```(?:json)?\s*([\s\S]*?)```/i);
  let candidate = (fenced ? fenced[1] : rawText).trim();
  const start = candidate.indexOf('{');
  const end = candidate.lastIndexOf('}');
  if (start < 0 || end <= start) {
    return { ok: false, error: 'Không tìm thấy khối JSON hợp lệ ({ ... }) trong nội dung đã dán.' };
  }
  candidate = candidate.slice(start, end + 1);
  let parsed;
  try { parsed = JSON.parse(candidate); }
  catch { return { ok: false, error: 'JSON bị lỗi cú pháp. Hãy copy trọn vẹn khối ```json ... ``` từ Gemini.' }; }
  const result = parsed?.result && typeof parsed.result === 'object' ? parsed.result : parsed;
  if (!validGradeResult(result)) {
    return { ok: false, error: 'JSON thiếu trường bắt buộc (score, summary, items[{label, verdict, student, correction, reasonVi, errorTag}], nextTip).' };
  }
  return { ok: true, result };
}
