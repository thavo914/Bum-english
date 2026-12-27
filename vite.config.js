import { defineConfig } from 'vite';
import { cloudflare } from '@cloudflare/vite-plugin';
import { buildAssets } from './build-assets.js';

export default defineConfig(async () => ({
  publicDir: await buildAssets(),
  plugins: [cloudflare()]
}));
