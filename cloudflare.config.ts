import { bindings, defineConfig } from 'cf/config';

export default defineConfig({
  worker: {
    name: 'studyhub',
    entrypoint: './worker.js',
    compatibilityDate: '2026-12-23',
    workersDev: true,
    previewUrls: false,
    assets: { runWorkerFirst: true, htmlHandling: 'none' },
    env: {
      ASSETS: bindings.assets(),
      DB: bindings.d1({ name: 'studyhub-progress', id: '047914de-e870-462d-8645-25b108b429b5' }),
      ACCESS_ISSUER: bindings.text('https://snowy-glitter-ec89.cloudflareaccess.com'),
      ACCESS_AUD: bindings.text('8c60c9f2b4f34aa9010672c81e6b0b200f0c08c25edf24f9984dc9205520a9ca')
    },
    observability: {
      enabled: true, redactQueryString: true,
      traces: { enabled: true, headSamplingRate: 0.01 }
    }
  }
});
