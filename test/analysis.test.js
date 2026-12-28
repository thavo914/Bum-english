import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { accountScope, progress } from '../src/domain/progress.js';
import { analysis, analysisAllowed, completeCardMetadata } from '../src/domain/analysis.js';
import { route } from '../src/domain/routes.js';
import { cardErrors, requiredCardFields } from '../public/js/card-validation.js';
import { analysisKey, validLesson } from '../public/js/analysis-model.js';
import { transcriptParts } from '../public/js/language.js';
import { defaultGeminiModel, geminiModels } from '../public/js/gemini-models.js';

const word = { term: 'after school', kind: 'vocab', pos: 'prep phrase', meaningVi: 'sau giờ học',
  plain: 'When classes finish for the day.', level: 'A1', example: 'We play football / after school.', pattern: 'after + noun' };
const sentence = 'We play football after school.';
const response = value => Response.json({ candidates: [{ finishReason: 'STOP', content: { parts: [{ text: JSON.stringify(value) }] } }] });
const lessonFor = lines => ({ lines: lines.map(({ original }) => ({ original, simple: original, chunked: original })),
  terms: lines[0]?.original.includes('after school') ? [{ line: 0, quote: 'after school', word }] : [],
  question: 'When do they play football?' });
function setup(t) {
  const db = new DatabaseSync(':memory:');
  t.after(() => db.close());
  for (const file of ['0001_progress.sql', '0002_study_roles.sql', '0003_study_events.sql']) db.exec(fs.readFileSync(`migrations/${file}`, 'utf8'));
  const query = (sql, ...args) => db.prepare(sql).all(...args);
  const env = { GEMINI_API_KEY: 'mock-only-never-a-real-key', GEMINI_MODEL: 'gemini-test' };
  const run = async (action, body, owner = 'grown', strictCards = true) => progress(action,
    { scope: await accountScope(owner), ...body }, { owner, query, docs: [], strictCards });
  const call = async (action, body, send, owner = 'grown', customQuery = query) => analysis(action,
    { scope: await accountScope(owner), ...body }, { owner, email: `${owner}@test.invalid`, query: customQuery,
      manifest: { docs: [], daily: [] }, env, send });
  const transcript = async (text = sentence) => {
    const id = crypto.randomUUID(), key = `transcript:${id}`;
    assert.equal((await run('sync', { key, value: { text, source: '', part: 0 }, baseRevision: 0, mutationId: crypto.randomUUID() })).status, 200);
    return { id, index: 0, parentRevision: 1, baseRevision: 0, mutationId: crypto.randomUUID() };
  };
  return { db, query, env, run, call, transcript };
}

test('Complete card validation reports each required field atomically; edits preserve ID and review logs', async t => {
  const { run, db } = setup(t);
  const id = crypto.randomUUID(), key = `word:personal:${id}`;
  for (const field of requiredCardFields) {
    const incomplete = { ...word }; delete incomplete[field];
    const result = await run('sync', { key: field === 'source' ? `word::${id}` : key,
      value: incomplete, baseRevision: 0, mutationId: crypto.randomUUID() });
    assert.equal(result.status, 400, field);
    assert.ok((await result.json()).fields[field], field);
    assert.equal(db.prepare('SELECT count(*) AS n FROM learning_progress').get().n, 0);
  }
  assert.ok(cardErrors({ ...word, pos: 42, term: 42 }, 'personal').term);
  assert.ok(cardErrors({ ...word, level: 'A1-A2' }, 'personal').level);
  assert.ok(cardErrors({ ...word, kind: 'grammar' }, 'personal').pattern === undefined); // concrete existing rule
  assert.ok(cardErrors({ ...word, kind: 'grammar', pos: 'grammar', pattern: '' }, 'personal').pattern);
  assert.equal((await run('sync', { key, value: { ...word, cardId: id }, baseRevision: 0, mutationId: crypto.randomUUID() })).status, 200);
  const review = [[Date.now(), 3]], reviewKey = `review:${id}`;
  assert.equal((await run('sync', { key: reviewKey, value: review, baseRevision: 0, mutationId: crypto.randomUUID() })).status, 200);
  assert.equal((await run('sync', { key, value: { ...word, cardId: id, plain: 'When lessons end.' }, baseRevision: 1, mutationId: crypto.randomUUID() })).status, 200);
  assert.equal((await run('sync', { key, value: { ...word, cardId: crypto.randomUUID() }, baseRevision: 2,
    mutationId: crypto.randomUUID() })).status, 400);
  assert.equal((await run('sync', { key, value: { ...word, cardId: id, term: 'after class',
    example: 'We play football / after class.' }, baseRevision: 2, mutationId: crypto.randomUUID() })).status, 200);
  assert.deepEqual(JSON.parse(db.prepare('SELECT content FROM learning_progress WHERE item=?').get(reviewKey).content), review);
});

test('legacy incomplete cards remain readable, removable/restorable without resaving invalid content', async t => {
  const { run } = setup(t), id = crypto.randomUUID();
  const legacy = { term: 'after school', meaningVi: 'sau giờ học' }, key = `word:personal:${id}`;
  const change = { key, value: legacy, baseRevision: 0, mutationId: crypto.randomUUID() };
  assert.equal((await run('sync', change, 'grown', false)).status, 200);
  assert.equal((await run('sync', { ...change, baseRevision: 1, mutationId: crypto.randomUUID() })).status, 400);
  assert.equal((await run('sync', { ...change, key: `archive:${id}`, value: { source: 'personal', word: legacy } })).status, 200);
  assert.equal((await run('sync', { ...change, key: `archive:${id}`, value: null, baseRevision: 1 })).status, 200);
  assert.ok((await (await run('progress', {})).json()).rows.some(row => row.key === key && row.value.term === legacy.term));
});

test('Gemini is available to signed-in users regardless of legacy profile; identity and account scope stay required', async t => {
  const { call, db, query, env } = setup(t);
  let calls = 0;
  const send = async () => { calls++; return response(word); };
  const body = { term: word.term, kind: 'vocab', context: sentence, source: 'personal', consent: true };
  assert.equal((await call('card', body, send, 'regular-user')).status, 200);
  assert.equal((await call('card', { ...body, scope: 'wrong-account' }, send)).status, 403);
  db.prepare("INSERT INTO study_roles VALUES ('bum',?,?)").run('grown@test.invalid', 'grown');
  assert.equal(analysisAllowed('grown', 'grown@test.invalid'), true);
  assert.equal((await call('card', body, send)).status, 200);
  assert.equal(analysisAllowed('', 'grown@test.invalid'), false);
  assert.equal(analysisAllowed('grown', ''), false);
  assert.equal((await analysis('card', body, { owner: null, email: null, query, env, manifest: {docs:[],daily:[]}, send })).status, 403);
  assert.equal(calls, 2);
});

test('Manual metadata policy is independent of Gemini access; unconfigured service is visible but never calls a provider', async t => {
  const {query,env}=setup(t);
  assert.equal(completeCardMetadata({}),false);
  const owner='user',email='user@test.invalid',scope=await accountScope(owner);
  const manifest={docs:[],daily:[],vocabulary:[]};
  const call=(url,body,settings={})=>route({url:new URL(`https://test.invalid${url}`),
    method:body?'POST':'GET',json:async()=>body,owner,email,query,manifest,analysisEnv:settings});
  const cap=await(await call('/api/catalog')).json();
  assert.deepEqual(cap.analysis,{eligible:true,configured:false,strictCards:false,...geminiModels({})});
  const wordKey=`word:personal:${crypto.randomUUID()}`;
  const change={key:wordKey,value:{term:'school',meaningVi:'trường học'},scope,baseRevision:0,mutationId:crypto.randomUUID()};
  assert.equal((await call('/api/study/sync',change)).status,200);
  assert.equal((await call('/api/study/sync',{...change,key:`word:personal:${crypto.randomUUID()}`},
    {...env,REQUIRE_COMPLETE_CARD_METADATA:'true'})).status,400);
  let calls=0;
  const unavailable=await analysis('card',{scope,term:word.term,kind:'vocab',context:sentence,source:'personal',consent:true},
    {owner,email,query,manifest,env:{},send:async()=>{calls++;return response(word);}});
  assert.equal(unavailable.status,503);
  assert.equal(calls,0);
});

test('Helium is the default; explicit model choices are bounded, scoped and saved without changing reviews', async t => {
  const { query, run, transcript } = setup(t);
  const env = { GEMINI_API_KEY: 'mock-only' }, owner = 'grown', email = 'grown@test.invalid';
  const scope = await accountScope(owner), models = [];
  const invoke = (action, body) => analysis(action, { scope, ...body }, { owner, email, query, env,
    manifest: { docs: [], daily: [] }, send: async (url, init) => {
      models.push(url.split('/models/')[1].split(':')[0]);
      const input = JSON.parse(JSON.parse(init.body).contents[0].parts[0].text);
      return response(input.lines ? lessonFor(input.lines) : word);
    } });
  const card = { term: word.term, kind: 'vocab', context: sentence, source: 'personal', consent: true };
  assert.equal((await (await invoke('card', card)).json()).model, defaultGeminiModel);
  assert.equal((await (await invoke('card', { ...card, model: 'gemini-4-neon' })).json()).model, 'gemini-4-neon');
  for (const model of ['gemini-unknown', '../../secrets', 'gemini-live-1', '', {}, 42]) {
    assert.equal((await invoke('card', { ...card, model })).status, 400);
  }
  assert.deepEqual(models, ['gemini-helium', 'gemini-4-neon']);
  const change = { key: 'settings:gemini-model', value: 'gemini-4-neon', baseRevision: 0, mutationId: crypto.randomUUID() };
  assert.equal((await run('sync', change)).status, 200);
  assert.equal((await (await run('progress', {}, 'other')).json()).rows.length, 0);
  assert.equal((await run('sync', { ...change, value: 'https://evil.invalid', baseRevision: 1 })).status, 400);
  const base = await transcript(), generated = await (await invoke('transcript', { ...base, model: 'gemini-4-neon', consent: true })).json();
  assert.equal((await invoke('save', { ...base, ...generated })).status, 200);
  const saved = JSON.parse(query('SELECT content FROM learning_progress WHERE item=?', analysisKey(base.id, 0))[0].content);
  assert.equal(saved.model, 'gemini-4-neon');
  assert.equal((await run('sync', { ...change, value: null, baseRevision: 1, mutationId: crypto.randomUUID() })).status, 200);
});

test('Gemini schema, key handling, complete metadata and provider errors never fabricate a result', async t => {
  const { call, db, env } = setup(t), sent = [];
  const body = { term: word.term, kind: 'vocab', context: sentence, source: 'personal', consent: true };
  const send = async (url, init) => {
    sent.push(JSON.parse(init.body));
    assert.equal(url, 'https://generativelanguage.googleapis.com/v1beta/models/gemini-test:generateContent');
    assert.ok(!url.includes(env.GEMINI_API_KEY));
    assert.equal(init.headers['x-goog-api-key'], env.GEMINI_API_KEY);
    return response(word);
  };
  assert.equal((await call('card', { ...body, consent: false }, send)).status, 400);
  assert.equal((await call('card', body, send)).status, 200);
  assert.ok(sent[0].generationConfig.responseJsonSchema.required.includes('level'));
  for (const field of ['level', 'pos', 'example']) {
    const incomplete = { ...word }; delete incomplete[field];
    assert.equal((await call('card', body, async () => response(incomplete))).status, 502);
  }
  for (const invalid of [{ ...word, pos: 'unknown' }, { ...word, level: 'A9' },
    { ...word, example: 'We play football.' }, { ...word, term: 'school' }, { ...word, source: 'other-owner' }]) {
    assert.equal((await call('card', body, async () => response(invalid))).status, 502);
  }
  assert.equal((await call('card', body, async () => new Response('sensitive upstream error', { status: 429 }))).status, 429);
  const failure = await call('card', body, async () => new Response(env.GEMINI_API_KEY, { status: 403 }));
  assert.equal(failure.status, 503); assert.ok(!(await failure.text()).includes(env.GEMINI_API_KEY));
  assert.equal(db.prepare('SELECT count(*) AS n FROM learning_progress').get().n, 0);
});

test('new transcript analysis requires intact quotes and complete metadata, while ordinary reads call no model', async t => {
  const { call, transcript, run, db } = setup(t), base = await transcript();
  const lines = transcriptParts(sentence)[0], lesson = lessonFor(lines);
  let calls = 0;
  const send = async () => { calls++; return response(lesson); };
  assert.equal((await run('progress', {})).status, 200);
  assert.equal(calls, 0);
  assert.equal((await call('transcript', { ...base, consent: true }, send)).status, 200);
  for (const field of ['level', 'pos', 'example']) {
    const broken = structuredClone(lesson); delete broken.terms[0].word[field];
    assert.equal(validLesson(broken, lines), false);
    assert.equal((await call('transcript', { ...base, consent: true }, async () => response(broken))).status, 502);
  }
  const invented = structuredClone(lesson); invented.terms[0].quote = invented.terms[0].word.term = 'a different phrase';
  assert.equal(validLesson(invented, lines), false);
  const injected = structuredClone(lesson); injected.lines[0].chunked = 'omitted words';
  assert.equal(validLesson(injected, lines), false);
  assert.equal(db.prepare("SELECT count(*) AS n FROM learning_progress WHERE item GLOB 'analysis:*'").get().n, 0);
});

test('Transcript prompt targets a complete A2-B1 rewrite with easier words while preserving source and logic', async t => {
  const { call, transcript } = setup(t);
  const text = 'Mia: We may postpone the match unless the rain stops.', base = await transcript(text);
  const lines = transcriptParts(text)[0], lesson = { ...lessonFor(lines), lines: lines.map(({ original }) => ({
    original, simple: 'If the rain does not stop, we may play the match later.', chunked: original
  })) };
  const result = await call('transcript', { ...base, consent: true }, async (url, init) => {
    const request = JSON.parse(init.body), prompt = request.systemInstruction.parts[0].text;
    assert.match(prompt, /natural spoken A2-B1 English/);
    assert.match(prompt, /replace difficult words and idioms with familiar everyday words/);
    assert.match(prompt, /Never summarize, translate, answer, add or omit facts/);
    assert.match(prompt, /Keep every condition connected to its result/);
    assert.deepEqual(JSON.parse(request.contents[0].parts[0].text).lines, lines);
    return response(lesson);
  });
  assert.equal(result.status, 200);
  assert.deepEqual((await result.json()).lesson, lesson);
});

test('part replacement is idempotent, scoped, version-checked and never revives edited/deleted transcripts', async t => {
  const { call, transcript, run, query } = setup(t), base = await transcript();
  const lesson = lessonFor(transcriptParts(sentence)[0]), payload = { ...base, lesson };
  const first = await call('save', payload);
  assert.equal(first.status, 200);
  assert.equal((await first.json()).revision, 1);
  assert.equal((await call('save', payload)).status, 200); // Lost-response retry.
  assert.equal((await (await call('save', payload)).json()).revision, 1);
  assert.equal((await call('save', payload, undefined, 'other')).status, 409);
  assert.equal((await (await run('progress', {}, 'other')).json()).rows.length, 0);
  const newer = { ...payload, baseRevision: 1, mutationId: crypto.randomUUID(), lesson: { ...lesson, question: 'What do they do?' } };
  assert.equal((await call('save', newer)).status, 200);
  assert.equal((await call('save', payload)).status, 409);
  const edit = { key: `transcript:${base.id}`, value: { text: sentence + ' We go home.', source: '', part: 0 },
    baseRevision: 1, mutationId: crypto.randomUUID() };
  assert.equal((await run('sync', edit)).status, 200);
  assert.equal((await call('save', { ...newer, baseRevision: 2 })).status, 409);
  assert.equal((await run('sync', { ...edit, value: null, baseRevision: 2, mutationId: crypto.randomUUID() })).status, 200);
  assert.equal((await call('save', { ...payload, parentRevision: 3, baseRevision: 2 })).status, 409);
  assert.equal(JSON.parse(query('SELECT content FROM learning_progress WHERE item=?', edit.key)[0].content), null);
});

test('partial failure keeps previous versions; atomic parent CAS catches changes during a save', async t => {
  const { call, transcript, db, query } = setup(t);
  const text = Array(31).fill(sentence).join('\n'), base = await transcript(text);
  const parts = transcriptParts(text);
  for (let index = 0; index < 2; index++) assert.equal((await call('save', { ...base, index,
    mutationId: crypto.randomUUID(), lesson: lessonFor(parts[index]) })).status, 200);
  const before = query("SELECT * FROM learning_progress WHERE item GLOB 'analysis:*' ORDER BY item");
  assert.equal((await call('save', { ...base, baseRevision: 1, mutationId: crypto.randomUUID(),
    lesson: { ...lessonFor(parts[0]), question: 'A new question?' } })).status, 200);
  assert.equal((await call('save', { ...base, index: 1, baseRevision: 1, lesson: {} })).status, 400);
  assert.deepEqual(query('SELECT * FROM learning_progress WHERE item=?', analysisKey(base.id, 1))[0], before[1]);
  const racy = (sql, ...args) => {
    if (sql.startsWith('INSERT INTO learning_progress(owner,item,content')) {
      db.prepare('UPDATE learning_progress SET revision=revision+1 WHERE item=?').run(`transcript:${base.id}`);
    }
    return query(sql, ...args);
  };
  assert.equal((await call('save', { ...base, index: 1, baseRevision: 1, lesson: lessonFor(parts[1]) }, undefined, 'grown', racy)).status, 409);
  assert.deepEqual(query('SELECT * FROM learning_progress WHERE item=?', analysisKey(base.id, 1))[0], before[1]);
});

test('thinking-model thought parts, thoughtSignature and smart apostrophes parse cleanly without breaking metadata checks', async t => {
  const { call, transcript } = setup(t);
  const text = "Mia: I don't skip breakfast after school.";
  const base = await transcript(text);
  const lines = transcriptParts(text)[0];
  const lessonWithCurly = {
    lines: [{ original: 'Mia: I don’t skip breakfast after school.', simple: "Mia: I always eat breakfast before school.", chunked: "Mia: I don't skip breakfast / after school." }],
    terms: [{ line: 0, quote: 'after school', word }],
    question: 'Does Mia skip breakfast?'
  };
  const thinkingEnvelope = Response.json({
    candidates: [{
      finishReason: 'STOP',
      content: {
        parts: [
          { thought: true, text: 'Let me think carefully about the transcript...' },
          { thoughtSignature: 'opaque-sig-token' },
          { text: '```json\n' + JSON.stringify(lessonWithCurly) + '\n```' }
        ]
      }
    }]
  });
  const ok = await call('transcript', { ...base, consent: true }, async () => thinkingEnvelope);
  assert.equal(ok.status, 200);
  const parsed = await ok.json();
  assert.equal(parsed.lesson.lines[0].original, lines[0].original);

  const notFound = await call('transcript', { ...base, consent: true }, async () =>
    Response.json({ error: { code: 404, status: 'NOT_FOUND', message: 'secret-key-must-never-leak' } }, { status: 404 }));
  assert.equal(notFound.status, 502);
  const notFoundBody = await notFound.text();
  assert.match(notFoundBody, /model không khả dụng/);
  assert.ok(!notFoundBody.includes('secret-key-must-never-leak'));
});

test('abbreviations like Mrs. stay intact in transcriptParts and soft term quirks do not discard a valid transcript', async t => {
  const { call, transcript } = setup(t);
  const dialogue = [
    "Hi, I'm Demi Geard.",
    'Is Mrs. Hayley in?',
    'Mrs. Hayley is traveling abroad until the end of next week.',
    'I just came by to drop off these documents she asked me to sign.'
  ].join('\n');
  const parts = transcriptParts(dialogue);
  assert.equal(parts.length, 1);
  assert.equal(parts[0].length, 4);
  assert.equal(parts[0][1].original, 'Is Mrs. Hayley in?');
  assert.equal(parts[0][2].original, 'Mrs. Hayley is traveling abroad until the end of next week.');

  const base = await transcript(dialogue);
  const quirkyLesson = {
    lines: parts[0].map(({ original }) => ({ original, simple: original, chunked: original })),
    terms: [
      {
        line: 3, quote: 'drop off',
        word: { term: 'drop off', kind: 'vocab', pos: 'phrasal verb', meaningVi: 'để lại / giao',
          plain: 'Leave something for someone.', level: 'B1', example: 'I can drop off / the book today.', pattern: 'drop off + noun' }
      },
      {
        line: 3, quote: 'came by',
        // Example uses base verb "come by" instead of "came by" -> dropped cleanly instead of failing the whole part
        word: { term: 'came by', kind: 'vocab', pos: 'phrasal verb', meaningVi: 'ghé qua',
          plain: 'Visit briefly.', level: 'B1', example: 'My friend will come by / tonight.', pattern: 'come by' }
      }
    ],
    question: 'Why did Demi visit?'
  };
  const ok = await call('transcript', { ...base, consent: true }, async () => response(quirkyLesson));
  assert.equal(ok.status, 200);
  const { lesson } = await ok.json();
  assert.equal(lesson.lines.length, 4);
  assert.equal(lesson.terms.length, 1);
  assert.equal(lesson.terms[0].quote, 'drop off');
});
