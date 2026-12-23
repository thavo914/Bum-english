import { defineConfig } from 'vite';
import { cloudflare } from '@cloudflare/vite-plugin';
import { buildAssets } from './src/content/assets.js';
import fs from 'node:fs';

export default defineConfig(() => {
  const manifest = buildAssets('.generated/cloud');
  fs.writeFileSync('.generated/manifest.json', JSON.stringify(manifest));
  return { publicDir: '.generated/cloud', plugins: [cloudflare()] };
});
