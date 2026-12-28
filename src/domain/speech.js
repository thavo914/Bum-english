import { speechVoices } from '../../public/js/practice-data.js';

const fail = (status, error) => Response.json({ error }, { status });
export const speechReady = env => !!(env?.AZURE_SPEECH_KEY && /^[a-z0-9-]{1,40}$/.test(env?.AZURE_SPEECH_REGION ?? ''));
export const xml = value => String(value).replace(/[<>&"']/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;' }[c]));

export async function boundedBody(request, max) {
  const declared = Number(request.headers.get('content-length'));
  if (declared > max) throw new RangeError('Body too large');
  if (!request.body) return new Uint8Array();
  const reader = request.body.getReader(), chunks = [];
  let size = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > max) { await reader.cancel(); throw new RangeError('Body too large'); }
      chunks.push(value);
    }
  } finally { reader.releaseLock(); }
  const body = new Uint8Array(size);
  let at = 0;
  for (const part of chunks) { body.set(part, at); at += part.length; }
  return body;
}

export function validWav(bytes) {
  if (bytes.length < 46) return false;
  const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const str = (start, end) => String.fromCharCode(...bytes.subarray(start, end));
  return str(0, 4) === 'RIFF' && str(8, 12) === 'WAVE' && str(12, 16) === 'fmt ' &&
    v.getUint32(4, true) === bytes.length - 8 && (bytes.length - 44) % 2 === 0 &&
    v.getUint32(16, true) === 16 && v.getUint16(20, true) === 1 && v.getUint16(22, true) === 1 &&
    v.getUint32(24, true) === 16000 && v.getUint32(28, true) === 32000 &&
    v.getUint16(32, true) === 2 && v.getUint16(34, true) === 16 && str(36, 40) === 'data' &&
    v.getUint32(40, true) === bytes.length - 44;
}

export async function speech(request, env = {}, send = fetch) {
  if (!speechReady(env)) return fail(503, 'Chưa bật Azure Speech. Em vẫn nghe bằng giọng máy và ghi âm để tự nghe lại được.');
  const region = env.AZURE_SPEECH_REGION;
  const headers = { 'Ocp-Apim-Subscription-Key': env.AZURE_SPEECH_KEY };
  const pronunciation = new URL(request.url).pathname.endsWith('/pronunciation');
  let response;
  try {
    if (!pronunciation) {
      const bytes = await boundedBody(request, 16000);
      let data;
      try { data = JSON.parse(new TextDecoder().decode(bytes)); } catch { return fail(400, 'Cần dữ liệu JSON hợp lệ.'); }
      const text = typeof data?.text === 'string' ? data.text.trim() : '';
      if (!text || text.length > 1500 || !speechVoices.some(([id]) => id === data.voice) ||
          !Number.isFinite(data.rate) || data.rate < .7 || data.rate > 1.3) return fail(400, 'Kiểm tra câu, giọng đọc và tốc độ.');
      response = await send(`https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`, {
        method: 'POST', signal: AbortSignal.timeout(25000), headers: { ...headers,
          'Content-Type': 'application/ssml+xml', 'X-Microsoft-OutputFormat': 'audio-24khz-48kbitrate-mono-mp3' },
        body: `<speak version="1.0" xml:lang="${data.voice.slice(0, 5)}"><voice name="${data.voice}"><prosody rate="${Math.round((data.rate - 1) * 100)}%">${xml(text)}</prosody></voice></speak>`
      });
      if (!response.ok) { await response.body?.cancel(); return fail(502, 'Không lấy được giọng Azure. Kiểm tra cấu hình hoặc thử giọng máy.'); }
      return new Response(response.body, { headers: { 'Content-Type': 'audio/mpeg', 'Cache-Control': 'private, no-store' } });
    }
    let text;
    try { text = decodeURIComponent(request.headers.get('X-Reference-Text') ?? '').trim(); }
    catch { return fail(400, 'Câu mẫu không hợp lệ.'); }
    if (!text || text.length > 1500 || request.headers.get('content-type') !== 'audio/wav') return fail(400, 'Cần câu mẫu và WAV PCM 16 kHz.');
    const body = await boundedBody(request, 16000 * 2 * 45 + 44);
    if (!validWav(body)) return fail(400, 'Cần WAV PCM mono 16-bit, 16 kHz, không quá 45 giây.');
    const settings = JSON.stringify({ ReferenceText: text, GradingSystem: 'HundredMark', Granularity: 'Phoneme',
      Dimension: 'Comprehensive', PhonemeAlphabet: 'IPA', EnableMiscue: true, EnableProsodyAssessment: true });
    const encoded = btoa(Array.from(new TextEncoder().encode(settings), c => String.fromCharCode(c)).join(''));
    response = await send(`https://${region}.stt.speech.microsoft.com/speech/recognition/conversation/cognitiveservices/v1?language=en-US&format=detailed`, {
      method: 'POST', body, signal: AbortSignal.timeout(30000), headers: { ...headers,
        'Content-Type': 'audio/wav; codecs=audio/pcm; samplerate=16000', 'Pronunciation-Assessment': encoded }
    });
    if (!response.ok) { await response.body?.cancel(); return fail(502, 'Chưa chấm được phát âm. Kiểm tra cấu hình Azure hoặc thử lại.'); }
    const result = JSON.parse(new TextDecoder().decode(await boundedBody(response, 1024 * 1024)));
    const best = result?.NBest?.[0];
    if (!best) return fail(422, 'Không nghe rõ tiếng Anh. Hãy đọc một câu ngắn, gần micro hơn.');
    const pa = best.PronunciationAssessment ?? best;
    const score = v => typeof v === 'number' && Number.isFinite(v) ? Math.round(Math.min(100, Math.max(0, v))) : null;
    return Response.json({ overall: score(pa.PronScore), accuracy: score(pa.AccuracyScore), fluency: score(pa.FluencyScore),
      completeness: score(pa.CompletenessScore), prosody: score(pa.ProsodyScore),
      recognized: String(best.Display ?? '').slice(0, 2000),
      words: (Array.isArray(best.Words) ? best.Words : []).slice(0, 300).map(w => ({
        word: String(w.Word ?? '').slice(0, 80), score: score((w.PronunciationAssessment ?? w).AccuracyScore),
        error: String((w.PronunciationAssessment ?? w).ErrorType ?? 'None').slice(0, 40),
        phonemes: (Array.isArray(w.Phonemes) ? w.Phonemes : []).slice(0, 40).map(p => ({
          phoneme: String(p.Phoneme ?? '').slice(0, 20), score: score((p.PronunciationAssessment ?? p).AccuracyScore)
        }))
      }))
    });
  } catch (e) {
    return fail(e instanceof RangeError ? 413 : 502, e instanceof RangeError ? 'Dữ liệu quá lớn.' : 'Dịch vụ giọng nói chưa phản hồi. Hãy thử lại.');
  }
}
