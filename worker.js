import manifest from './.generated/manifest.json';
import { identify } from './src/domain/access.js';
import { route, security } from './src/domain/routes.js';
import { eventCutoff, pruneEvents } from './src/domain/study-events.js';
import { pruneAudio } from './src/domain/audio.js';

async function readBody(request) {
  if (!request.headers.get('content-type')?.startsWith('application/json') || !request.body) return null;
  const decoder = new TextDecoder();
  let size = 0, raw = '';
  for await (const chunk of request.body) {
    size += chunk.byteLength;
    if (size > 65536) return null;
    raw += decoder.decode(chunk, { stream: true });
  }
  return JSON.parse(raw + decoder.decode());
}

export default {
  async scheduled(controller, env) {
    await env.DB.prepare(pruneEvents).bind(eventCutoff()).run();
    const now = new Date(controller.scheduledTime);
    if (now.getUTCHours() === 3 && now.getUTCMinutes() === 0) await pruneAudio(env.AUDIO);
  },

  async fetch(request, env) {
    const url = new URL(request.url);
    const identity = await identify(request, env);
    if (!identity || (!['GET', 'HEAD'].includes(request.method) && request.headers.get('origin') !== url.origin)) {
      return new Response('Cần đăng nhập Cloudflare Access.', { status: 403, headers: security });
    }
    try {
      const result = await route({
        url, method: request.method, ...identity, manifest, json: () => readBody(request),
        request, audioStore: env.AUDIO, speechEnv: env, analysisEnv: env,
        query: async (sql, ...args) => (await env.DB.prepare(sql).bind(...args).all()).results,
        asset: file => env.ASSETS.fetch(new Request(new URL(file, url), request))
      });
      const response = new Response(result.body, result);
      for (const [k, v] of Object.entries(security)) response.headers.set(k, v);
      return response;
    } catch {
      console.error(JSON.stringify({ message: 'Study Hub request failed', method: request.method }));
      return Response.json({ error: 'Không thể xử lý dữ liệu.' }, { status: 500, headers: security });
    }
  }
};
