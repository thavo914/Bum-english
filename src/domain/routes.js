import { newCardLimit, progress } from './progress.js';
import { adminProgress, studyRole } from './admin.js';
import { recordEvent } from './study-events.js';

export const security = {
  'Cache-Control': 'private, no-store',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'Content-Security-Policy': "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-src https://dailydictation.com; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'"
};

function legacy(pathname) {
  try {
    const name = decodeURIComponent(pathname).normalize('NFC');
    if (name.startsWith('/view/')) return name.slice(6);
    const m = name.match(/^\/lessons\/(?:(english|math)\/)?(.+)$/);
    if (m) return `${m[1] || 'english'}/lessons/${m[2]}`;
  } catch { /* No match */ }
}

// The same path gate is used for the filesystem and the Worker asset binding.
export async function route({ url, method, json, owner, email, query, manifest, asset }) {
  const { docs, version, media, assets, aliases, daily, vocabulary } = manifest;
  const { pathname, searchParams } = url;
  if (pathname === '/api/admin/progress' || pathname === '/api/admin/events') {
    if (method !== 'GET') return new Response(null, { status: 405, headers: { Allow: 'GET' } });
    if (!owner || !email) return new Response(null, { status: 403 });
    const events = pathname === '/api/admin/events';
    if (!events && url.search) return new Response(null, { status: 400 });
    return adminProgress(query, owner, email, manifest, events ? searchParams : null);
  }
  if (method === 'POST' && ['/api/study/progress', '/api/study/sync'].includes(pathname)) {
    const data = await json().catch(() => null);
    const onSave = async saved => {
      // A secondary journal failure must not make an already committed lesson look unsaved.
      try { await recordEvent(query, owner, email, manifest, saved); }
      catch { console.error(JSON.stringify({ message: 'Study milestone could not be saved' })); }
    };
    return progress(pathname.split('/').at(-1), data, { owner, query, docs, daily, vocabulary, onSave });
  }
  if (method !== 'GET' && method !== 'HEAD') return new Response(null, { status: 405 });
  if (pathname === '/api/catalog') {
    const role = await studyRole(query, owner, email);
    return Response.json({ version, docs, daily, newCardLimit, role });
  }
  if (pathname === '/api/vocabulary') return Response.json(vocabulary);
  const id = searchParams.get('id');
  if (pathname === '/api/document' && docs.some(doc => doc.id === id)) return asset(`/_library/docs/${id}.json`);
  if (pathname === '/api/media') {
    const entry = media.find(m => m.id === id);
    if (entry) return asset(`/_library/media/${id}${entry.ext}`);
  }
  const file = legacy(pathname);
  if (file) {
    const entry = [...docs, ...media].find(d => d.path === file || d.id === aliases[file]);
    if (entry) {
      const location = entry.ext ? `/api/media?id=${entry.id}` : `/#read/${entry.id}`;
      return new Response(null, { status: 302, headers: { Location: location } });
    }
  }
  if (pathname === '/') return asset('/index.html');
  if (assets.includes(pathname)) return asset(pathname);
  return new Response('Không tìm thấy tài liệu.', { status: 404 });
}
