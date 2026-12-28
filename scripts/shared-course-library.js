// Explicit, additive, retry-safe import. Default only prepares SQL/JSON offline.
// Remote writes require BOTH --remote and --apply; never deploys a Worker.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { catalog } from '../src/content/catalog.js';

export const materialInsert = `INSERT INTO learning_materials
  (course_id,id,kind,level,source_date,content,signature) VALUES (?,?,?,?,?,?,?)
  ON CONFLICT(course_id,id) DO UPDATE SET kind=excluded.kind,level=excluded.level,
  source_date=excluded.source_date,content=excluded.content,signature=excluded.signature
  WHERE learning_materials.signature<>excluded.signature OR learning_materials.content<>excluded.content
  OR learning_materials.kind<>excluded.kind OR learning_materials.level<>excluded.level
  OR learning_materials.source_date<>excluded.source_date`;
export function libraryRows(manifest) {
  if (!manifest.course || manifest.vocabulary.length !== 96) throw Error('Expected the verified 96-card curriculum');
  return manifest.vocabulary.map(card => {
    const content = JSON.stringify(card), signature = createHash('sha256').update(content).digest('hex');
    if (!card.provenance?.ref || !card.word.exampleVi || !card.word.pattern) throw Error(`Incomplete ${card.id}`);
    return [manifest.course.id,card.id,card.word.kind,card.word.level,card.provenance.date,content,signature];
  });
}
if (import.meta.main) {
  const { manifest } = catalog(), rows = libraryRows(manifest);
  const migration = fs.readFileSync('migrations/0004_learning_materials.sql','utf8');
  fs.mkdirSync('.data/authoring/english',{recursive:true});
  fs.writeFileSync('.data/authoring/english/shared-library.json',JSON.stringify(rows.map(row => JSON.parse(row[5])),null,2)+'\n');
  const args = process.argv.slice(2), apply = args.includes('--apply');
  if (args.includes('--local') && apply) {
    const db = new DatabaseSync('.data/study.sqlite');
    db.exec(migration);
    db.exec('BEGIN IMMEDIATE');
    let changes = 0;
    try {
      const statement = db.prepare(materialInsert);
      for (const row of rows) changes += statement.run(...row).changes;
      db.exec('COMMIT');
    } catch (error) { db.exec('ROLLBACK'); throw error; }
    db.close();
    console.log(JSON.stringify({ destination:'local-shared-library', cards:rows.length, changes }));
  } else if (args.includes('--remote')) {
    const database = '047914de-e870-462d-8645-25b108b429b5';
    const call = (flags, dry = false) => JSON.parse(execFileSync(process.execPath,
      ['node_modules/cf/bin/cf','d1','query',database,...flags,...(dry?['--dry-run']:[])],
      { encoding:'utf8',maxBuffer:4*1024*1024,timeout:120000 }));
    const statements = [{ sql:migration }, ...rows.map(params=>({sql:materialInsert,params}))];
    // Bound argv well below Windows' command-line limit. Each six-card chunk
    // is a D1 transaction; incomplete imports are rejected by the read path.
    let changes = 0;
    for (let start=0; start<statements.length; start+=6) {
      const batch = JSON.stringify(statements.slice(start,start+6));
      const result = call(['--batch',batch],!apply);
      if (apply) {
        if (!Array.isArray(result) || result.some(r=>!r.success)) throw Error('D1 batch failed');
        changes += result.reduce((sum,r)=>sum+(r.meta?.changes??0),0);
      }
    }
    if (apply) {
      const result = call(['--sql',`SELECT id,content,signature FROM learning_materials WHERE course_id='${manifest.course.id}' ORDER BY id`]);
      const actual = result[0].results;
      const expected = new Map(rows.map(r=>[r[1],r]));
      if (actual.length !== 96 || actual.some(r=>r.content!==expected.get(r.id)?.[5] || r.signature!==expected.get(r.id)?.[6])) throw Error('Remote verification failed');
      fs.writeFileSync('.data/authoring/english/d1-shared-library-verified.json',JSON.stringify(actual,null,2)+'\n');
      console.log(JSON.stringify({ destination:database, cards:actual.length,changes,verified:true }));
    } else console.log('Dry-run only: migration + 96 bounded, parameterized upserts verified; no writes.');
  } else console.log('Prepared 96 shared cards offline. Add --local --apply or --remote --apply to import.');
}
