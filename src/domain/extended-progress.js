import { rewrites, speakingTopics, workoutSteps } from '../../public/js/practice-data.js';
import { validGeminiModel } from '../../public/js/gemini-models.js';

const text = (v, max) => typeof v === 'string' && v.length <= max;
const uid = v => typeof v === 'string' && /^[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}$/i.test(v);
const fields = (v, names) => v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).every(k => names.includes(k));
const int = (n, max) => Number.isSafeInteger(n) && n >= 0 && n <= max;
const score = v => v === null || (Number.isFinite(v) && v >= 0 && v <= 100);
export const validDay = v => typeof v === 'string' && /^\d{4}-\d\d-\d\d$/.test(v)
  && Number.isFinite(Date.parse(v)) && new Date(v).toISOString().slice(0, 10) === v;
export const validClock = v => fields(v, ['until', 'remaining']) &&
  (v.until === null || int(v.until, 8640000000000000)) && int(v.remaining, 7200);

// Additional v2 tools share main's account scope, revisions and conflict handling.
// No existing progress key or table is renamed.
export function validExtended(key, value) {
  const [type, id, step, index, extra] = key.split(':');
  if (extra !== undefined) return false;
  if (key === 'settings:transcript-playlist') return fields(value, ['mode', 'ids']) &&
    ['custom', 'review'].includes(value.mode) && Array.isArray(value.ids) && value.ids.length <= 200 &&
    value.ids.every(uid) && new Set(value.ids).size === value.ids.length;
  if (type === 'settings') return id === 'gemini-model' && step === undefined && (value === null || validGeminiModel(value));
  if (type === 'workout') {
    if (!validDay(id)) return false;
    if (step === 'done') return index === undefined && Array.isArray(value)
      && value.length <= 5 && new Set(value).size === value.length && value.every(n => int(n, 4));
    if (step === 'step') return index === undefined && int(value, 4);
    if (step === 'notes') return index === undefined && text(value, 4000);
    if (step === 'rewrite') return rewrites.some(d => d.id === index) && text(value, 1200);
    if (step === 'speech') return speakingTopics.some(t => t.id === index) && text(value, 3000);
    if (step === 'topic') return index === undefined && speakingTopics.some(t => t.id === value);
    if (step === 'clock') return /^\d$/.test(index) && Number(index) < workoutSteps.length && validClock(value);
    if (step === 'sprint') return /^[1-9]\d{0,3}$/.test(index) && fields(value, ['index', 'ratings']) && int(value.index, 11)
      && Array.isArray(value.ratings) && value.ratings.length <= 12 && value.ratings.every(r => r === null || ['fast', 'slow'].includes(r));
    return false;
  }
  if (type === 'pron') return validDay(id) && uid(step) && index === undefined &&
    fields(value, ['text', 'overall', 'accuracy', 'fluency', 'completeness', 'prosody'])
    && text(value.text, 1500) && ['overall', 'accuracy', 'fluency', 'completeness', 'prosody'].every(k => score(value[k]));
  if (type === 'speech') return id === 'reference' && step === undefined && text(value, 1500);
  if (type === 'transcript-meta') return uid(id) && step === undefined && (value === null ||
    (fields(value, ['title', 'category', 'lesson', 'steps', 'retell', 'audio'])
      && text(value.title, 160) && ['exam', 'other'].includes(value.category) && text(value.lesson, 60)
      && Array.isArray(value.steps) && value.steps.length === 4 && value.steps.every(v => typeof v === 'boolean')
      && text(value.retell, 3000) && (value.audio === '' || uid(value.audio))));
  if (type === 'listen-plan') return id === 'current' && step === undefined && fields(value, ['index', 'checked'])
    && int(value.index, 199) && Array.isArray(value.checked) && value.checked.length <= 6
    && value.checked.every(n => int(n, 199)) && new Set(value.checked).size === value.checked.length;
  if (type === 'focus') return id === 'clock' && step === undefined && fields(value, ['mode', 'minutes', 'subject', 'until', 'remaining'])
    && ['focus', 'short', 'long'].includes(value.mode) && [15, 25, 40].includes(value.minutes)
    && ['english', 'math'].includes(value.subject) && validClock({ until: value.until, remaining: value.remaining });
  return false;
}
