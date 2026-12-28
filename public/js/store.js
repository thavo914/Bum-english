import { $, dayKey, esc, icon, modal, notify } from './common.js';

const status = (text, name = 'cloud-check') => {
  $('#save').innerHTML = `${icon(name)}<span>${text}</span>`;
  $('#save').classList.toggle('error', name === 'cloud-alert');
  $('#save').title = `${text} · Bấm để đồng bộ tiến độ`;
  $('#save').setAttribute('aria-label', $('#save').title);
};
async function request(action, data) {
  const body = JSON.stringify(data);
  const res = await fetch(`/api/study/${action}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body, redirect: 'error',
    // A short confirmed-time write can finish during pagehide. The persistent,
    // account-scoped outbox remains the fallback if the browser/network drops it.
    keepalive: action === 'sync' && data.key?.startsWith('active:') && new TextEncoder().encode(body).length <= 60000
  });
  if (!res.ok && res.status !== 409 && !(action === 'sync' && res.status === 400)) throw Error('Không thể lưu. Kiểm tra mạng và đăng nhập.');
  return { body: await res.json(), conflict: res.status === 409, invalid: res.status === 400 };
}

async function snapshot(expected) {
  let after, scope = expected;
  const rows = [];
  do {
    const { body } = await request('progress', { after });
    if (!body.scope || (scope && scope !== body.scope)) throw Error('Hồ sơ đã thay đổi. Hãy tải lại trang.');
    scope = body.scope;
    rows.push(...body.rows);
    after = body.next;
  } while (after);
  return { rows, scope };
}

export async function openStore(version, refresh, analysis = { eligible: false, configured: false, strictCards: false }) {
  const { rows, scope } = await snapshot();
  const prefix = `bum-study-hub:${scope}:`;
  const data = new Map(rows.map(r => [r.key, r]));
  const pending = new Map();
  const listeners = new Set();
  const rejected = new Map(), errorPrefix = `bum-study-hub-errors:${scope}:`;
  for (const name of Object.keys(localStorage).filter(key => key.startsWith(errorPrefix))) {
    try {
      const item = JSON.parse(localStorage.getItem(name));
      rejected.set(item.change.key, item);
      data.set(item.change.key, { ...item.change, revision: item.change.baseRevision });
    } catch { /* Ignore malformed local error envelopes; never send them. */ }
  }
  let timeout, saving, conflict, sending;
  for (const name of Object.keys(localStorage).filter(key => key.startsWith(prefix))) {
    const mutation = JSON.parse(localStorage.getItem(name));
    pending.set(mutation.key, mutation);
    data.set(mutation.key, { ...mutation, revision: mutation.baseRevision });
  }
  const get = key => data.get(key)?.value;
  const entries = type => [...data.values()].filter(row => row.key.startsWith(type + ':') && row.value != null);

  function remember(change) {
    pending.set(change.key, change);
    try { localStorage.setItem(prefix + change.key, JSON.stringify(change)); }
    catch { notify('Bộ nhớ máy đầy. Hãy chờ đồng bộ trước khi rời bài.'); }
  }
  function forget(key, id) {
    pending.delete(key);
    const name = prefix + key;
    if (JSON.parse(localStorage.getItem(name) || 'null')?.mutationId === id) localStorage.removeItem(name);
  }
  function set(key, value, { touch = false } = {}) {
    if (!touch && !rejected.has(key) && JSON.stringify(get(key)) === JSON.stringify(value)) return;
    rejected.delete(key); localStorage.removeItem(errorPrefix + key);
    const revision = data.get(key)?.revision ?? 0;
    const change = { key, value, baseRevision: revision, mutationId: crypto.randomUUID(), updated: Date.now() };
    data.set(key, { ...change, revision });
    remember(change);
    for (const listener of listeners) listener(key);
    if (!conflict) status('Đang lưu', 'refresh-cw');
    clearTimeout(timeout);
    timeout = setTimeout(flush, 350);
  }
  function resolveRejected() {
    const [key, item] = rejected.entries().next().value;
    const editable = key.startsWith('word:') && item.change.value && typeof item.change.value === 'object';
    const dialog = modal('Thẻ chưa lưu được', `<p>${esc(item.error.term || item.change.value?.term || key)}:
      ${esc(Object.values(item.error.fields ?? {}).join(' ') || item.error.error)}</p>
      <p>Bản nhập vẫn được giữ trên máy này. Các mục hợp lệ khác vẫn được đồng bộ.</p>
      <div class="actions">${editable ? '<button id="fix-rejected" class="primary">Sửa thẻ</button>' : ''}
      <button id="drop-rejected" class="secondary">Bỏ bản chưa lưu</button></div>`);
    if (editable) $('#fix-rejected', dialog).onclick = async () => {
      const { saveWord } = await import('./words.js');
      dialog.close();
      saveWord(api, { id: key.split(':')[1], title: 'Thẻ chưa lưu' }, item.change.value, { key });
    };
    $('#drop-rejected', dialog).onclick = async () => {
      if (!confirm('Bỏ bản nhập chưa lưu này? Bản trên máy chủ và lịch ôn không đổi.')) return;
      const fresh = await snapshot(scope), row = fresh.rows.find(r => r.key === key);
      rejected.delete(key); localStorage.removeItem(errorPrefix + key);
      if (row) data.set(key, row); else data.delete(key);
      dialog.close(); refresh(); flush();
    };
  }
  function resolve() {
    const remote = conflict;
    const local = pending.get(remote.key);
    const show = v => esc(typeof v === 'string' ? v : JSON.stringify(v));
    const dialog = modal('Hai bản khác nhau', `<p>Cùng một mục đã được sửa trên thiết bị khác. Chọn bản cần giữ.</p>
      <h3>Máy này</h3><pre>${show(local.value)}</pre><h3>Đã lưu trên máy chủ</h3><pre>${show(remote.value)}</pre>
      <div class="actions"><button id="keep" class="primary">Giữ bản máy này</button><button id="take" class="secondary">Dùng bản máy chủ</button></div>`);
    $('#keep', dialog).onclick = () => {
      dialog.close();
      remember({ ...local, baseRevision: remote.revision, mutationId: crypto.randomUUID() });
      conflict = null;
      flush();
    };
    $('#take', dialog).onclick = () => {
      dialog.close();
      forget(remote.key, local.mutationId);
      data.set(remote.key, remote);
      conflict = null;
      refresh();
      flush();
    };
  }
  async function drain() {
    try {
      while (pending.size && !conflict) {
        const change = pending.values().next().value;
        sending = change;
        const { body, conflict: stale, invalid } = await request('sync', { ...change, scope });
        const { key } = change;
        const next = pending.get(key);
        if (invalid) {
          if (change !== next) { pending.delete(key); pending.set(key, next); continue; }
          const item = { change, error: body };
          // Keep rejected input recoverable, but do not let one invalid card
          // hold the rest of the account's outbox hostage.
          try { localStorage.setItem(errorPrefix + key, JSON.stringify(item)); }
          catch { throw Error('Cannot preserve rejected input'); }
          rejected.set(key, item);
          forget(key, change.mutationId);
          notify(`${body.term || 'Thẻ'} chưa lưu: ${Object.values(body.fields ?? {}).join(' ') || body.error}`);
          continue;
        }
        if (stale && JSON.stringify(body.value) !== JSON.stringify(change.value)) {
          if (key.startsWith('review:')) {
            // Do not rate the same repetition twice, or block other offline
            // edits if another device already used today's last new card.
            const limited = body.error === 'daily-limit';
            const archived = body.error === 'archived';
            const rows = limited || archived ? (await snapshot(scope)).rows : [body];
            forget(key, pending.get(key).mutationId);
            data.delete(key);
            for (const row of rows) if ((row.key.startsWith('review:') || (archived && row.key.startsWith('archive:'))) && !pending.has(row.key)) data.set(row.key, row);
            if ($('#recall-card')) refresh();
            notify(archived ? 'Thẻ đã được xóa trên thiết bị khác. Khôi phục trong Đã xóa nếu muốn ôn tiếp.' :
              limited ? 'Đã đủ thẻ mới hôm nay trên các thiết bị.' : 'Thẻ đã được chấm trên thiết bị khác. Đã cập nhật lịch ôn.');
            continue;
          }
          // A newer reading position supersedes an old cursor; never auto-replace a draft.
          if (key.startsWith('resume:') || key === 'daily:current') {
            remember({ ...next, baseRevision: body.revision });
            continue;
          }
          conflict = body;
          notify('Có hai bản khác nhau. Nhấn “Cần thử lại” để chọn.');
          break;
        }
        if (change === next) {
          forget(key, change.mutationId);
          data.set(key, body);
        } else {
          remember({ ...next, baseRevision: body.revision });
          data.get(key).revision = body.revision;
        }
      }
    } catch { /* local queue survives loss of connectivity */ }
    finally {
      sending = null;
      if (pending.size) status('Cần thử lại', 'cloud-alert');
      else if (rejected.size) status('Cần sửa thẻ', 'cloud-alert');
      else status('Đã lưu');
    }
    return !pending.size && !rejected.size;
  }
  function flush() {
    if (!saving) saving = drain().finally(() => { saving = null; });
    return saving;
  }
  async function sync() {
    if (conflict) return resolve();
    if (rejected.size) return resolveRejected();
    if (!await flush()) return notify('Còn thay đổi chưa lưu. Hãy kiểm tra mạng hoặc đăng nhập lại.');
    try {
      const fresh = await snapshot(scope);
      for (const row of fresh.rows) if (!pending.has(row.key) && row.revision > (data.get(row.key)?.revision ?? 0)) data.set(row.key, row);
      refresh();
      notify('Đã đồng bộ tiến độ.');
    } catch (e) { status('Cần thử lại', 'cloud-alert'); notify(e.message); }
  }
  async function download() {
    if (!await flush()) return notify('Cần lưu xong trước khi xuất dữ liệu.');
    try {
      const fresh = await snapshot(scope);
      const backup = { format: 'bum-study-hub', version: 1, exportedAt: new Date().toISOString(),
        contentVersion: version, progress: fresh.rows };
      const link = document.createElement('a');
      link.href = URL.createObjectURL(new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' }));
      link.download = `bum-study-hub-${dayKey()}.json`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    } catch (e) { notify(e.message); }
  }
  $('#save').onclick = sync;
  window.addEventListener('online', flush);
  document.addEventListener('visibilitychange', () => { if (document.hidden && !sending) flush(); });
  flush();
  const api = { get, row: key => data.get(key), entries, set, flush, sync, download, scope, analysis,
    isSaved(key) { return !pending.has(key) && !rejected.has(key); },
    async pull() {
      const fresh = await snapshot(scope);
      for (const row of fresh.rows) if (!pending.has(row.key) && !rejected.has(row.key)) data.set(row.key, row);
    },
    accept(row) { data.set(row.key, row); for (const listener of listeners) listener(row.key); },
    async remote(action, body, signal) {
      const response = await fetch(`/api/analysis/${action}`, { method: 'POST', redirect: 'error', signal,
        headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...body, scope }) });
      const result = await response.json();
      if (!response.ok) { const error = Error(result.error || 'Chưa lưu được kết quả.'); error.status = response.status; throw error; }
      return result;
    },
    subscribe(listener) { listeners.add(listener); return () => listeners.delete(listener); } };
  return api;
}
