import fs from 'node:fs';
import path from 'node:path';
import { catalog } from './catalog.js';

const iconNames = `house book-open calculator history chart-no-axes-column cloud-check cloud-alert
  search chevron-down chevron-right chevron-left calendar-days arrow-right sliders-horizontal
  book-open-check star flame zap circle-check check play pause rotate-ccw timer list x
  notebook-pen bookmark pen-line files download arrow-left external-link refresh-cw
  languages circle-alert library clock-3 file-text lightbulb target graduation-cap
  plus minus pencil ruler sigma layers eye trash-2 message-circle circle-help
  list-checks wallet-cards file-down sparkles audio-lines headphones volume-2 turtle maximize minimize shield-check user-round`.split(/\s+/);

export function buildAssets(dir = '.generated/assets', { catalogFactory = catalog } = {}) {
  fs.rmSync(dir, { recursive: true, force: true });
  const write = (file, data) => {
    fs.mkdirSync(path.dirname(`${dir}/${file}`), { recursive: true });
    fs.writeFileSync(`${dir}/${file}`, data);
  };
  const { manifest, warnings } = catalogFactory({ output: (file, data) => write(`_library/${file}`, data) });
  const assets = [];
  function asset(file, data) {
    write(file, data);
    assets.push(`/${file}`);
  }
  function copy(folder, target, filter) {
    for (const entry of fs.readdirSync(folder, { withFileTypes: true })) {
      if (entry.name.startsWith('.') || entry.isSymbolicLink()) continue;
      const src = `${folder}/${entry.name}`, dest = target + entry.name;
      if (entry.isDirectory()) copy(src, `${dest}/`, filter);
      else if (filter.test(src)) asset(dest, fs.readFileSync(src));
    }
  }
  copy('public', '', /\.(?:html|js|css|svg|webp)$/);
  asset('js/fsrs.js', fs.readFileSync('node_modules/ts-fsrs/dist/index.mjs'));
  copy('node_modules/katex/dist', 'katex/', /(?:katex\.min\.(?:css|js)|\.woff2)$/);
  copy('node_modules/@fontsource-variable/plus-jakarta-sans', 'font/', /(?:\/wght\.css|-wght-normal\.woff2)$/);
  const icons = iconNames.map(name => {
    const svg = fs.readFileSync(`node_modules/lucide-static/icons/${name}.svg`, 'utf8');
    return `<symbol id="${name}" viewBox="0 0 24 24">${svg.match(/<svg[^>]*>([\s\S]+)<\/svg>/)[1]}</symbol>`;
  });
  asset('icons.svg', `<svg xmlns="http://www.w3.org/2000/svg">${icons.join('')}</svg>`);
  for (const [pkg, file] of [['lucide-static', 'LICENSE'], ['katex', 'LICENSE'], ['ts-fsrs', 'LICENSE'], ['@fontsource-variable/plus-jakarta-sans', 'LICENSE']]) {
    asset(`licenses/${path.basename(pkg)}.txt`, fs.readFileSync(`node_modules/${pkg}/${file}`));
  }
  console.log(`Study Hub: ${manifest.docs.length} tài liệu, ${manifest.media.length} ảnh/PDF, ${warnings.length} cảnh báo (npm run content:check).`);
  return { ...manifest, assets };
}
