import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { catalog } from '../src/content/catalog.js';
import { examSources } from '../scripts/exam-course-source.js';
import { libraryRows, materialInsert } from '../scripts/shared-course-library.js';
import { learningMaterials, vocabularyFor } from '../src/domain/learning-materials.js';
import { route } from '../src/domain/routes.js';
import { accountScope } from '../src/domain/progress.js';
import { reviewQueue } from '../public/js/review.js';
import { readingPosition, teachingWeek } from '../public/js/common.js';
import identities from './fixtures/exam-course-identities.json' with { type:'json' };

const compiled = new Map();
const { manifest, warnings } = catalog({ output: (file,text) => {
  if(file.startsWith('docs/')) compiled.set(file.slice(5,-5),JSON.parse(text));
} });
const original = examSources();
const course = manifest.course;
const dbWithMaterial = () => {
  const db = new DatabaseSync(':memory:');
  for (const file of ['0001_progress','0002_study_roles','0003_study_events','0004_learning_materials']) {
    db.exec(fs.readFileSync(`migrations/${file}.sql`,'utf8'));
  }
  return db;
};
test('Live curriculum has 20 dated day pairs, 96 complete cards from all nine PDFs and no Friday seeds', () => {
  const docs = manifest.docs.filter(d=>d.subject==='english' && d.path.startsWith('english/lessons/'));
  assert.deepEqual([...new Set(docs.map(d=>d.week))],[1,2,3,4]);
  assert.equal(docs.filter(d=>d.kind==='knowledge').length,20);
  assert.equal(docs.filter(d=>d.kind==='exercises').length,20);
  assert.equal(manifest.vocabulary.length,96);
  assert.equal(new Set(manifest.vocabulary.map(c=>c.id)).size,96);
  assert.deepEqual(['vocab','grammar','structure'].map(kind=>manifest.vocabulary.filter(c=>c.word.kind===kind).length),[64,16,16]);
  assert.equal(new Set(manifest.vocabulary.map(c=>c.provenance.path)).size,9);
  assert.equal(course.starts,'2026-12-28'); assert.equal(course.ends,'2027-01-22');
  for (const day of course.days) {
    const lesson = docs.find(d=>d.path===day.knowledgeFile);
    assert.equal(lesson.date,day.date);
    assert.equal(lesson.weekday,Number(day.session.split('.')[1]));
    const cards = manifest.vocabulary.filter(c=>c.docId===lesson.id);
    assert.equal(cards.length,lesson.day===5 ? 0 : 6);
    for (const card of cards) {
      for(const field of ['term','pos','ipa','meaningVi','example','plain','level','kind','pattern','exampleVi']) assert.ok(card.word[field]?.trim(),`${day.session}: ${field}`);
      assert.match(card.word.level,/^(A2|B1)$/);
      assert.ok([...day.p1,...day.written,...day.p3].includes(card.provenance.ref));
      assert.ok(!manifest.retiredVocabulary.some(old=>old.id===card.id));
    }
  }
  assert.ok(!warnings.some(w=>w.startsWith('english/')),warnings.filter(w=>w.startsWith('english/')).join('\n'));
});
test('Live source map preserves original options, correct keys, passages, signs and 12-question Friday tests', () => {
  for (const day of course.days) {
    const doc = manifest.docs.find(d=>d.path===day.exerciseFile), built = compiled.get(doc.id);
    assert.equal(built.minutes,20);
    const friday = doc.day===5;
    assert.deepEqual(doc.steps.map(s=>s.id),friday?['p1','p2','p3']:['p1','p2','p3','p4']);
    assert.equal(day.p1.length,friday?8:5);
    assert.equal(day.written.length,friday?4:3);
    assert.equal(built.leo.length,3); assert.equal(built.rubric.length,3);
    for (const [step,refs] of [['p1',day.p1],...(!friday?[['p3',day.p3]]:[])]) {
      const quiz = built.fragments[step].quiz;
      assert.equal(quiz.questions.length,refs.length);
      refs.forEach((ref,i)=>{
        const q = original.get(ref), actual = quiz.questions[i];
        assert.equal(actual.correct,q.correct,ref);
        assert.deepEqual(actual.options,original.exams.get(q.exam).bank[q.number-1].options,ref);
        // The compiler output renders underlined sounds, rather than discarding them.
        if (q.options?.some(option=>option.includes('<u>'))) assert.ok(actual.options.some(option=>option.includes('<u>')),ref);
        assert.equal(actual.options.length,'TF'.includes(q.correct)?2:4,ref);
      });
    }
    for (const anchor of [day.anchor1,day.anchor3].filter(Boolean)) assert.ok(original.context(anchor).length>100);
    assert.doesNotMatch(built.html,/Biển luyện tập thay|Thông báo luyện tập thay/);
    if (friday) {
      const assessment = manifest.docs.find(d=>d.subject==='english' && d.assessmentWeek===doc.week);
      assert.equal(compiled.get(assessment.id).fragments.p1.quiz.questions.length,8);
      assert.match(built.fragments.p3.html,/50–60/);
      assert.match(built.html,/\/12/);
    }
  }
});
test('Renumbering starts at week 1, keeps every existing identity and finds bookmarks under original week keys', async t => {
  for (const prior of identities.docs) {
    const current = manifest.docs.find(d=>d.id===prior.id);
    assert.ok(current,prior.id);
    assert.equal(current.sessionId,prior.sessionId);
    assert.equal(current.week,prior.week-6);
    assert.equal(current.originalWeek,prior.week);
  }
  assert.deepEqual(manifest.vocabulary.map(({id,docId,word})=>({id,docId,term:word.term})),identities.cards);
  const doc=manifest.docs.find(d=>d.subject==='english' && d.week===1 && d.kind==='exercises');
  const row={key:'resume:english:7',value:{docId:doc.id,step:'p2',at:''},updated:100};
  const store={get:key=>key==='week:english'?7:undefined,row:()=>undefined,entries:()=>[row]};
  assert.equal(teachingWeek(manifest.docs,'english',store),1);
  assert.deepEqual(readingPosition(store,'english',1,manifest.docs),row);
  const db=dbWithMaterial();t.after(()=>db.close());
  const query=async(sql,...args)=>db.prepare(sql).all(...args);
  const scope=await accountScope('a');
  const save=key=>route({url:new URL('https://test.invalid/api/study/sync'),method:'POST',
    owner:'a',email:'a@test.invalid',query,manifest,
    json:async()=>({key,value:row.value,baseRevision:0,mutationId:crypto.randomUUID(),scope})});
  assert.equal((await save('resume:english:7')).status,200);
  assert.equal((await save('resume:english:undefined')).status,400);
});
test('Shared material import is idempotent, account-independent and cannot alter progress/reviews/events', async t => {
  const db = dbWithMaterial(); t.after(()=>db.close());
  const query = async(sql,...args)=>db.prepare(sql).all(...args);
  const sentinel = 'retained';
  db.prepare('INSERT INTO learning_progress VALUES (?,?,?,?,?,?)').run('a','sentinel',JSON.stringify(sentinel),1,'same',123);
  const before = query('SELECT * FROM learning_progress');
  const statement = db.prepare(materialInsert), rows = libraryRows(manifest);
  assert.equal(rows.reduce((sum,row)=>sum+statement.run(...row).changes,0),96);
  assert.equal(rows.reduce((sum,row)=>sum+statement.run(...row).changes,0),0);
  assert.deepEqual(await query('SELECT * FROM learning_progress'),await before);
  assert.equal((await learningMaterials(query,manifest)).origin,'d1');
  assert.equal((await learningMaterials(query,manifest)).cards.length,96);
  db.prepare('UPDATE learning_materials SET content=? WHERE id=?').run('{}',rows[0][1]);
  const fallback = await learningMaterials(query,manifest);
  assert.equal(fallback.origin,'bundled');
  assert.equal(fallback.cards.length,96);
  assert.equal(fallback.cards[0].id,manifest.vocabulary[0].id);
  for (const table of ['study_events']) assert.equal(db.prepare(`SELECT COUNT(*) n FROM ${table}`).get().n,0);
  const call = method => route({url:new URL('https://test.invalid/api/learning-materials'),method,query,manifest,owner:'a'});
  assert.equal((await call('POST')).status,405);
  assert.equal((await call('DELETE')).status,405);
  assert.equal((await call('GET')).status,200);
});
test('Retired reviewed or saved cards are shown only to their owner and keep their old IDs', async t => {
  const db = dbWithMaterial(); t.after(()=>db.close());
  const query = async(sql,...args)=>db.prepare(sql).all(...args);
  const old = manifest.retiredVocabulary[0], history = [[Date.parse('2026-12-27T10:00:00+07:00'),3]];
  db.prepare('INSERT INTO learning_progress VALUES (?,?,?,?,?,?)').run('a',`review:${old.id}`,JSON.stringify(history),1,crypto.randomUUID(),123);
  const own = await vocabularyFor(query,'a',manifest), other = await vocabularyFor(query,'b',manifest);
  assert.equal(own.length,97); assert.equal(other.length,96);
  assert.equal(own.find(c=>c.retired).id,old.id);
  const response = await route({
    url:new URL('https://test.invalid/api/study/sync'),method:'POST',owner:'a',email:'a@test.invalid',query,manifest,
    json:async()=>({scope:await accountScope('a'),key:`review:${old.id}`,baseRevision:1,mutationId:crypto.randomUUID(),value:[...history,[Date.now(),3]]})
  });
  assert.equal(response.status,200);
  const log = JSON.parse(db.prepare('SELECT content FROM learning_progress WHERE owner=? AND item=?').get('a',`review:${old.id}`).content);
  assert.deepEqual(log[0],history[0]); assert.equal(log.length,2);
  assert.equal((await vocabularyFor(query,'b',manifest)).length,96);
});
test('Scheduled review has no future or Friday new cards, retains due reviews and caps daily new cards', () => {
  const day = '2026-12-28T10:00:00+07:00', now = new Date(day);
  const cards = manifest.vocabulary.map(c=>({...c,origin:{week:7},state:{reps:0,due:new Date(0)}}));
  const queue = reviewQueue(cards,[],7,8,now,'smart');
  assert.equal(queue.remaining,6);
  assert.equal(queue.card.provenance.date,'2026-12-28');
  const friday = new Date('2027-01-01T10:00:00+07:00');
  assert.equal(reviewQueue(cards,[],7,8,friday,'smart').remaining,0);
  cards[0].state.reps=1;
  assert.equal(reviewQueue(cards,[],7,8,friday,'smart').card.id,cards[0].id);
  const logs = Array.from({length:8},()=>[[now.getTime()-1000,3]]);
  assert.equal(reviewQueue(cards.slice(1),logs,7,8,now,'smart').remaining,0);
});
