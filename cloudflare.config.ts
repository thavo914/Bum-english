import { bindings, defineConfig, triggers } from 'cf/config';

export default defineConfig({
  worker: {
    name: 'studyhub',
    entrypoint: './worker.js',
    compatibilityDate: '2026-12-23',
    workersDev: true,
    previewUrls: false,
    // Pin Worker to Singapore so Vietnam requests never hit unsupported Gemini regions (e.g. Hong Kong).
    placement: { mode: 'targeted', region: 'gcp:asia-southeast1' },
    triggers: [triggers.scheduled({ schedule: '* * * * *' })],
    assets: { runWorkerFirst: true, htmlHandling: 'none' },
    env: {
      ASSETS: bindings.assets(),
      DB: bindings.d1({ name: 'studyhub-progress', id: '047914de-e870-462d-8645-25b108b429b5' }),
      AUDIO: bindings.r2({ name: 'bum-study-audio' }),
      GEMINI_MODEL: bindings.text('gemini-helium'),
      ACCESS_ISSUER: bindings.text('https://snowy-glitter-ec89.cloudflareaccess.com'),
      // The hostname-specific Study Hub application issues its own Access tokens.
      ACCESS_AUD: bindings.text('ec9d6d6f01cf19f2482ae005e54caa1cb6bb9e45041ce419bd586def10ac9b93')
    },
    observability: {
      enabled: true, redactQueryString: true,
      traces: { enabled: true, headSamplingRate: 0.01 }
    }
  }
});
