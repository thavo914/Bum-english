// Preserve the current course and IDs before changing its visible week numbers.
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync, backup } from 'node:sqlite';
import { catalog } from '../src/content/catalog.js';

const target = '.data/backups/pre-week-renumber-2026-12-28';
if (fs.existsSync(target)) throw Error('Snapshot exists; refusing to overwrite');
const {manifest} = catalog();
fs.mkdirSync(target,{recursive:true});
for(const file of ['english/lessons','config/english-exam-course.json','config/leo.json',
  'public/js/app.js','public/js/pages.js','public/index.html','public/styles/time.css']) {
  fs.mkdirSync(path.dirname(`${target}/${file}`),{recursive:true});
  fs.cpSync(file,`${target}/${file}`,{recursive:true});
}
fs.mkdirSync(`${target}/english/assessments`,{recursive:true});
for(const doc of manifest.docs.filter(d=>/english\/assessments\/test-week-/.test(d.path))) fs.copyFileSync(doc.path,`${target}/${doc.path}`);
fs.writeFileSync(`${target}/manifest.json`,JSON.stringify(manifest,null,2));
const db = new DatabaseSync('.data/study.sqlite',{readOnly:true});
await backup(db,`${target}/study.sqlite`);
db.close();
console.log('Saved current course, UI sources, stable IDs and local progress before week renumbering.');
