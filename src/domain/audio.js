import { boundedBody } from './speech.js';

export const audioLimit = 15 * 1024 * 1024;
export const audioRetention = 90 * 86400000;
const uid = id => /^[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}$/i.test(id ?? '');
const mimeTypes = new Set(['audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/webm', 'audio/ogg', 'audio/mp4', 'audio/x-m4a']);
const fail = (status, error) => Response.json({ error }, { status });
export async function audioPrefix(owner) {
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`studyhub-audio:${owner}`));
  return 'audio/' + Array.from(new Uint8Array(hash), n => n.toString(16).padStart(2, '0')).join('') + '/';
}
export function byteRange(header, size) {
  if (!header) return { offset: 0, length: size };
  const match = /^bytes=(\d*)-(\d*)$/.exec(header);
  if (!match || (!match[1] && !match[2])) return null;
  const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
  const end = match[1] ? (match[2] ? Math.min(size - 1, Number(match[2])) : size - 1) : size - 1;
  if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start >= size || start > end) return null;
  return { offset: start, length: end - start + 1 };
}
export async function pruneAudio(bucket, now = Date.now()) {
  if (!bucket) return;
  let cursor;
  do {
    const page = await bucket.list({ prefix: 'audio/', cursor, limit: 200 });
    const expired = page.objects.filter(o => new Date(o.uploaded).getTime() <= now - audioRetention).map(o => o.key);
    if (expired.length) await bucket.delete(expired);
    cursor = page.truncated ? page.cursor : undefined;
  } while (cursor);
}

export async function audio(request, owner, bucket, now = Date.now()) {
  if (!owner) return fail(403, 'Cần đăng nhập.');
  if (!bucket) return fail(503, 'Chưa bật kho audio. Các bài học và transcript vẫn dùng được.');
  const url = new URL(request.url), id = url.pathname.slice('/api/audio/'.length);
  const prefix = await audioPrefix(owner);
  if (url.pathname === '/api/audio' && request.method === 'GET') {
    const after = url.searchParams.get('after') || undefined;
    if (after?.length > 2048) return fail(400, 'Trang không hợp lệ.');
    const page = await bucket.list({ prefix, limit: 50, cursor: after, include: ['customMetadata'] });
    return Response.json({ items: page.objects.filter(o => new Date(o.uploaded).getTime() > now - audioRetention)
      .map(o => ({ id: o.key.slice(prefix.length), title: o.customMetadata?.title || 'Audio của mình',
        size: o.size, uploaded: new Date(o.uploaded).getTime(), expires: new Date(o.uploaded).getTime() + audioRetention })),
      next: page.truncated ? page.cursor : null });
  }
  if (!uid(id)) return fail(400, 'Mã audio không hợp lệ.');
  const key = prefix + id;
  if (request.method === 'PUT') {
    const contentType = request.headers.get('content-type')?.split(';')[0];
    if (!mimeTypes.has(contentType)) return fail(415, 'Chọn MP3, M4A, WAV, OGG hoặc WEBM.');
    let bytes, title;
    try {
      title = decodeURIComponent(request.headers.get('X-Audio-Title') || 'Audio của mình');
      bytes = await boundedBody(request, audioLimit);
    } catch (e) { return fail(e instanceof RangeError ? 413 : 400, 'Audio tối đa 15 MB; tên tệp phải hợp lệ.'); }
    if (!bytes.length || !title.trim() || title.length > 160) return fail(400, 'Audio trống hoặc tên quá dài.');
    await bucket.put(key, bytes, { httpMetadata: { contentType }, customMetadata: { title: title.trim() } });
    return Response.json({ id, size: bytes.length, expires: now + audioRetention });
  }
  if (request.method === 'DELETE') { await bucket.delete(key); return Response.json({ deleted: true }); }
  if (!['GET', 'HEAD'].includes(request.method)) return fail(405, 'Thao tác không hỗ trợ.');
  const meta = await bucket.head(key);
  if (!meta || new Date(meta.uploaded).getTime() <= now - audioRetention) return fail(404, 'Audio không còn trong kho (hạn 90 ngày).');
  const range = byteRange(request.headers.get('range'), meta.size);
  if (!range) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${meta.size}` } });
  const partial = request.headers.has('range');
  const headers = { 'Content-Type': meta.httpMetadata?.contentType || 'application/octet-stream',
    'Content-Length': String(range.length), 'Accept-Ranges': 'bytes', 'Cache-Control': 'private, no-store' };
  if (partial) headers['Content-Range'] = `bytes ${range.offset}-${range.offset + range.length - 1}/${meta.size}`;
  if (request.method === 'HEAD') return new Response(null, { status: partial ? 206 : 200, headers });
  const object = await bucket.get(key, { range });
  if (!object) return fail(404, 'Audio vừa bị xóa.');
  return new Response(object.body, { status: partial ? 206 : 200, headers });
}
