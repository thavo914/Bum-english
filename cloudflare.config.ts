import { bindings, defineConfig, triggers } from 'cf/config';

// Before `npm run deploy`:
// 1. Ensure Worker name below matches your Cloudflare Worker name.
// 2. Apply SQL migrations in `migrations/` to D1 database `studyhub-progress` (id below).
// 3. Ensure R2 bucket `bum-study-audio` exists with a 90-day lifecycle rule on `audio/`.
// 4. Add Worker Secrets in Dashboard: GEMINI_API_KEY (Phase 1+), AZURE_SPEECH_KEY & AZURE_SPEECH_REGION (Phase 2+).
export default defineConfig({
  worker: {
    name: 'studyhub',
    entrypoint: './worker.js',
    compatibilityDate: '2026-12-23',
    compatibilityFlags: ['nodejs_compat'],
    workersDev: true,
    previewUrls: false,
    assets: { runWorkerFirst: ['/api/*', '/_library/*'] },
    // Keep Worker pinned to Singapore so Vietnam traffic never hits unsupported Gemini regions.
    placement: { mode: 'targeted', region: 'gcp:asia-southeast1' },
    triggers: [triggers.scheduled({ schedule: '0 3 * * *' })],
    env: {
      ASSETS: bindings.assets(),
      EDITS: bindings.d1({ id: '047914de-e870-462d-8645-25b108b429b5' }),
      AUDIO: bindings.r2({ name: 'bum-study-audio' }),
      GEMINI_API_KEY: bindings.secret(),
      ACCESS_AUD: bindings.text('ec9d6d6f01cf19f2482ae005e54caa1cb6bb9e45041ce419bd586def10ac9b93'),
      ACCESS_ISSUER: bindings.text('https://snowy-glitter-ec89.cloudflareaccess.com')
    }
  }
});
