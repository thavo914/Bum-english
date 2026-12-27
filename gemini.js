import { analyzeTranscript } from './transcript-lesson.js';

const models = [
  { id: 'gemini-3.1-flash-lite', name: 'Gemini 3.1 Flash-Lite', role: 'Quick analysis' },
  { id: 'gemini-3.8-flash', name: 'Gemini 3.8 Flash', role: 'Detailed analysis' }
];

// 1. Transcript analysis (Plain English + B1/B2/Idiom + Sound Blocks)
export function transcriptLesson(ai, body) {
  return analyzeTranscript(ai, body, [models[1], models[0]]);
}

function bytesToBase64(bytes) {
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

// 2. Audio STT for Storytelling retell & structured speaking exercises
export async function transcribeAudio(ai, buffer, mimeType = 'audio/webm') {
  const bytes = new Uint8Array(buffer);
  if (!bytes.length) {
    return Response.json({ success: false, error: 'Đoạn ghi âm trống.' }, { status: 400 });
  }
  const cleanMime = String(mimeType || 'audio/webm').split(';')[0].trim().toLowerCase();
  const base64 = bytesToBase64(bytes);
  const prompt = 'Transcribe the spoken audio verbatim into clean text with natural punctuation (preserve the exact language spoken, whether English or Vietnamese). Keep the speaker\'s exact words (do NOT fix grammar mistakes and do NOT add any notes or labels). If there is no clear speech, reply with an empty string.';
  const contents = [{
    role: 'user',
    parts: [
      { inlineData: { mimeType: cleanMime, data: base64 } },
      { text: prompt }
    ]
  }];

  let lastStatus;
  let lastMsg = '';
  for (const m of [models[0], models[1]]) {
    try {
      const result = await ai.models.generateContent({
        model: m.id,
        contents,
        config: { temperature: 0, httpOptions: { timeout: 30000 } }
      });
      const text = (result.text || '').trim();
      return Response.json({ success: true, text, model: m.id });
    } catch (err) {
      lastStatus = err?.status;
      lastMsg = err?.message || '';
      console.warn('Gemini transcribe failed', m.id, lastStatus, lastMsg);
    }
  }
  const error = lastStatus === 429
    ? 'Gemini đã chạm giới hạn lượt gọi. Hãy thử lại sau ít phút.'
    : `Không thể chuyển giọng nói thành văn bản (${lastStatus || 'lỗi mạng'}).`;
  return Response.json({ success: false, error }, { status: lastStatus === 429 ? 429 : 502 });
}

// 3. Structured Storytelling Retell / Guided Review (non-chat single-turn task)
export async function retellReview(ai, { mode, source, attempt }) {
  const cleanSource = typeof source === 'string' ? source.trim() : '';
  const cleanAttempt = typeof attempt === 'string' ? attempt.trim() : '';
  if (!cleanSource || cleanSource.length > 6000) {
    return Response.json({ success: false, error: 'Thiếu nội dung đoạn hội thoại gốc.' }, { status: 400 });
  }
  if (mode !== 'sample' && (!cleanAttempt || cleanAttempt.length > 2500)) {
    return Response.json({ success: false, error: 'Hãy nhập hoặc ghi âm bài kể lại trước khi chấm.' }, { status: 400 });
  }

  const systemInstruction = mode === 'sample'
    ? `You teach English to Bum (14 years old, Vietnamese student, CEFR A2 aiming for B1).
Given a dialogue/passage, write a clear, natural 3-4 sentence storytelling retell in A2-B1 Plain English following 4 scenes: (1) Who/Where -> (2) Problem/Event -> (3) Solution/Result -> (4) Short feeling/takeaway.
Format the response cleanly in Vietnamese labels + English sentences segmented into 2-5 word Sound Blocks using /. Keep it concise and teen-friendly.`
    : `You teach English to Bum (14 years old, Vietnamese student, CEFR A2 aiming for B1).
Review Bum's spoken/written storytelling retell against the source passage. Give concise feedback in Vietnamese:
1. Điểm tốt (1 câu khen cụ thể).
2. Sửa 1–2 lỗi ngữ pháp hoặc diễn đạt thật sự quan trọng (không bới móc lỗi vặt).
3. Bản kể lại tự nhiên chuẩn A2–B1 (3–4 câu) có ngắt nhịp Sound-Block (/) để Bum đọc theo.`;

  const userText = mode === 'sample'
    ? `Source passage:\n"""\n${cleanSource}\n"""`
    : `Source passage:\n"""\n${cleanSource}\n"""\n\nBum's retell:\n"""\n${cleanAttempt}\n"""`;

  let status;
  for (const { id } of models) {
    try {
      const result = await ai.models.generateContent({
        model: id,
        contents: [{ role: 'user', parts: [{ text: userText }] }],
        config: { systemInstruction, httpOptions: { timeout: 35000 } }
      });
      if (result.text) return Response.json({ success: true, text: result.text.trim(), model: id });
    } catch (err) {
      status = err?.status;
      console.warn('Gemini retell failed', id, status);
    }
  }
  const error = status === 429
    ? 'Gemini đã chạm giới hạn lượt gọi. Hãy thử lại sau ít phút.'
    : 'Gemini hiện chưa phản hồi. Hãy kiểm tra GEMINI_API_KEY.';
  return Response.json({ success: false, error }, { status: status === 429 ? 429 : 502 });
}

export function geminiStatus(key) {
  return {
    success: true,
    available: Boolean(key?.trim()),
    defaultModel: models[0].id,
    supportedModels: models
  };
}
