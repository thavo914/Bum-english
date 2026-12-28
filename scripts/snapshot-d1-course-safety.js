// Backup/compare only existing teaching/personal tables. Captured content is
// written to ignored .data/backups, never printed or included in the build.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';

const tables = {learning_progress:'owner,item',study_cards:'owner,id',study_reviews:'owner,id,rep',
  study_events:'id',edits:'path',study_roles:'role',transcript_parts:'owner,id,part'};
if (process.argv.includes('--include-materials')) tables.learning_materials='course_id,id';
const fileIndex=process.argv.indexOf('--file');
const file = fileIndex>=0 ? process.argv[fileIndex+1] : '.data/backups/pre-exam-course-2026-12-28/d1-personal-rows.json';
if (!file || !file.startsWith('.data/backups/')) throw Error('Use an ignored local backup path');
const batch = Object.entries(tables).map(([name,order])=>({sql:`SELECT * FROM ${name} ORDER BY ${order}`}));
const result = JSON.parse(execFileSync(process.execPath,['node_modules/cf/bin/cf','d1','query',
  '047914de-e870-462d-8645-25b108b429b5','--batch',JSON.stringify(batch)],
{encoding:'utf8',maxBuffer:8*1024*1024,timeout:120000}));
if (result.length!==batch.length || result.some(r=>!r.success)) throw Error('Incomplete safety snapshot');
const snapshot = Object.fromEntries(Object.keys(tables).map((name,i)=>[name,result[i].results]));
const digest = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
if (process.argv.includes('--verify')) {
  const old = JSON.parse(fs.readFileSync(file,'utf8'));
  for (const name of Object.keys(tables)) if (digest(old[name])!==digest(snapshot[name])) throw Error(`Existing table changed: ${name}; do not reset it`);
  console.log(`Verified exact pre/post row equality for ${Object.keys(tables).length} existing D1 tables. No personal data changed.`);
} else {
  if (fs.existsSync(file)) throw Error('Safety snapshot exists; refusing to overwrite');
  fs.writeFileSync(file,JSON.stringify(snapshot,null,2)+'\n');
  console.log(`Backed up ${Object.keys(tables).length} existing D1 tables to ignored local storage before shared-library import.`);
}
