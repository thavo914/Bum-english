import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { accountScope, progress } from '../src/domain/progress.js';
import { route } from '../src/domain/routes.js';
import {
  buildProGradePrompt,
  defaultFreeGradeModel,
  parseImportedGrade,
  submissionFingerprint,
  validGradeResult,
  validStoredGrade
} from '../public/js/grade-model.js';

const sampleResult = {
  score: '8/10',
  summary: 'Em làm tốt phần ngữ pháp cơ bản, chỉ quên động từ to be trước going to ở câu 6.',
  items: [
    {
      label: 'Câu 6',
      verdict: 'wrong',
      student: 'I going to charge the battery now.',
      correction: 'I am going to charge the battery now.',
      reasonVi: 'Thiếu động từ to be "am" giữa chủ ngữ I và going to.',
      errorTag: 'ERR-10'
    }
  ],
  nextTip: 'Nhớ mẫu I am / He is / We are + going to + V nguyên mẫu.'
};

function setup(t) {
  const db = new DatabaseSync(':memory:');
  t.after(() => db.close());
  for (const file of ['0001_progress.sql', '0002_study_roles.sql', '0003_study_events.sql']) {
    db.exec(fs.readFileSync(`migrations/${file}`, 'utf8'));
  }
  const query = (sql, ...args) => db.prepare(sql).all(...args);
  const docs = [{ id: 'en-w06-d01-ex', subject: 'english', kind: 'exercises', title: 'Day 1', steps: [{ id: 'p2', label: 'Part 2' }] }];
  const manifest = { docs, daily: [], vocabulary: [] };
  return { db, query, docs, manifest };
}

test('Pro $20 export prompt and JSON import parser handle fenced Gemini output and reject malformed data', () => {
  const payload = {
    docId: 'en-w06-d01-ex',
    stepId: 'p2',
    stepLabel: 'Part 2',
    title: 'Day 1',
    subject: 'english',
    questionsText: '6. I ___ ___ ___ the battery now.',
    referenceKey: '6. I am going to charge the battery now.',
    writtenAnswer: '6. I going to charge the battery now.',
    mcqWrong: [{ number: 1, stem: 'It ___ fall!', picked: 'A', correct: 'B' }]
  };
  const prompt = buildProGradePrompt(payload);
  assert.match(prompt, /I going to charge the battery now/);
  assert.match(prompt, /```json/);

  const wrapped = `Dưới đây là kết quả chấm bài cho Bum:\n\`\`\`json\n${JSON.stringify(sampleResult, null, 2)}\n\`\`\`\nChúc em học tốt!`;
  const parsed = parseImportedGrade(wrapped);
  assert.equal(parsed.ok, true);
  assert.deepEqual(parsed.result, sampleResult);
  assert.equal(validGradeResult(parsed.result), true);

  assert.equal(parseImportedGrade('').ok, false);
  assert.equal(parseImportedGrade('no json here').ok, false);
  assert.equal(parseImportedGrade('```json\n{"score":"10/10"}\n```').ok, false);

  const fp1 = submissionFingerprint(payload);
  const fp2 = submissionFingerprint({ ...payload, writtenAnswer: '6. I am going to charge the battery now.' });
  assert.notEqual(fp1, fp2);
});

test('POST /api/analysis/grade uses free model and GEMINI_FREE_API_KEY when configured, and persists grades in learning_progress', async t => {
  const { query, docs, manifest } = setup(t);
  const owner = 'bum-local', email = 'bum@test.invalid';
  const scope = await accountScope(owner);
  const seen = [];
  const sendGemini = async (url, init) => {
    seen.push({ url, key: init.headers['x-goog-api-key'], body: JSON.parse(init.body) });
    return Response.json({
      candidates: [{ finishReason: 'STOP', content: { parts: [{ text: JSON.stringify(sampleResult) }] } }]
    });
  };
  const analysisEnv = {
    GEMINI_API_KEY: 'paid-key-should-not-be-used',
    GEMINI_FREE_API_KEY: 'free-tier-key-only',
    GEMINI_MODEL: 'gemini-4-neon'
  };

  const gradeRes = await route({
    url: new URL('https://test.invalid/api/analysis/grade'),
    method: 'POST',
    json: async () => ({
      scope,
      docId: 'en-w06-d01-ex',
      stepId: 'p2',
      title: 'Day 1',
      subject: 'english',
      questionsText: '6. Fill in the blank',
      referenceKey: '6. I am going to charge the battery now.',
      writtenAnswer: '6. I going to charge the battery now.',
      mcqWrong: [],
      consent: true
    }),
    owner,
    email,
    query,
    manifest,
    analysisEnv,
    sendGemini
  });

  assert.equal(gradeRes.status, 200);
  const graded = await gradeRes.json();
  assert.equal(graded.model, defaultFreeGradeModel);
  assert.deepEqual(graded.result, sampleResult);
  assert.equal(seen.length, 1);
  assert.equal(seen[0].key, 'free-tier-key-only');
  assert.match(seen[0].url, new RegExp(`/models/${defaultFreeGradeModel}:generateContent$`));
  assert.equal(seen[0].body.generationConfig.maxOutputTokens, 2500);

  // Persist imported Pro $20 grade under grade:<docId>:<stepId>
  const stored = {
    mode: 'pro-import',
    model: 'gemini-pro-web',
    fingerprint: submissionFingerprint({ writtenAnswer: '6. I going to charge the battery now.', mcqWrong: [] }),
    gradedAt: Date.now(),
    result: sampleResult
  };
  assert.equal(validStoredGrade(stored), true);

  const syncRes = await progress('sync', {
    scope,
    key: 'grade:en-w06-d01-ex:p2',
    value: stored,
    baseRevision: 0,
    mutationId: crypto.randomUUID()
  }, { owner, query, docs });
  assert.equal(syncRes.status, 200);

  // Clear saved grade
  const clearRes = await progress('sync', {
    scope,
    key: 'grade:en-w06-d01-ex:p2',
    value: null,
    baseRevision: 1,
    mutationId: crypto.randomUUID()
  }, { owner, query, docs });
  assert.equal(clearRes.status, 200);

  // Reject empty submission
  const emptyRes = await route({
    url: new URL('https://test.invalid/api/analysis/grade'),
    method: 'POST',
    json: async () => ({
      scope, docId: 'en-w06-d01-ex', stepId: 'p2', title: 'Day 1', subject: 'english',
      writtenAnswer: '   ', mcqWrong: [], consent: true
    }),
    owner, email, query, manifest, analysisEnv, sendGemini
  });
  assert.equal(emptyRes.status, 400);
});
