// Compatibility coverage uses historical compiled content without keeping old
// lessons in the active course. This helper is never imported by production.
import fs from 'node:fs';
import { catalog } from '../../src/content/catalog.js';

export function legacyCatalog(options = {}) {
  if (options.root) return catalog(options);
  const fixture = JSON.parse(fs.readFileSync(new URL('../fixtures/legacy-course.json', import.meta.url), 'utf8'));
  const output = new Map();
  const result = catalog({ ...options, output: (file, value) => output.set(file, value) });
  const retired = d => d.subject === 'english' &&
    (d.path.startsWith('english/lessons/') || /english\/assessments\/test-week-\d+\.md$/.test(d.path));
  const replaced = new Set(result.manifest.docs.filter(retired).map(d => d.id));
  result.manifest.docs = [...result.manifest.docs.filter(d => !retired(d)), ...fixture.docs].sort((a, b) => a.path.localeCompare(b.path));
  result.manifest.vocabulary = fixture.vocabulary;
  result.manifest.aliases = fixture.aliases;
  result.manifest.quizKeys = { ...Object.fromEntries(Object.entries(result.manifest.quizKeys)
    .filter(([key]) => !replaced.has(key.split(':')[0]))), ...fixture.quizKeys };
  delete result.manifest.course;
  delete result.manifest.retiredDocs;
  delete result.manifest.retiredVocabulary;
  result.words = fixture.vocabulary.filter(c => fixture.docs.find(d => d.id === c.docId)?.day).length;
  for (const [file, value] of output) {
    if (file.startsWith('docs/') && replaced.has(file.slice(5, -5))) continue;
    options.output?.(file, value);
  }
  for (const [file, value] of Object.entries(fixture.compiled)) options.output?.(file, JSON.stringify(value));
  return result;
}
