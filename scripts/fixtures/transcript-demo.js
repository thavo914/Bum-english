// Prepared UI examples only, not a local language model or production fallback.
import { transcriptParts } from '../../public/js/language.js';

export const demoTranscriptId = '00000000-0000-4000-8000-000000000d01';
export const demoTranscript = `Nora: The team postponed the match because of the rain.
Leo: We can reschedule it for Friday.
Nora: Great, I will let everyone know.`;
const controller = `Alex: My controller is running out of power, so I can't finish the match.
Leo: If you charge it now, we'll have time for one more game.
Alex: Great! I'll turn off the screen to save energy.`;
const samples = [
  {
    text: demoTranscript,
    simple: [
      'The team moved the match to a later time because of the rain.',
      'We can plan it again for Friday.',
      'Great, I will tell everyone.'
    ],
    words: [
      { term: 'postponed', kind: 'vocab', pos: 'v', meaningVi: 'đã hoãn lại', plain: 'Moved to a later time.',
        level: 'B1', example: 'We postponed the match / because of the rain.', pattern: 'postpone + event' },
      { term: 'reschedule', kind: 'vocab', pos: 'v', meaningVi: 'đổi lịch', plain: 'Plan a new time for something.',
        level: 'B2', example: 'We can reschedule the match / for Friday.', pattern: 'reschedule + event' }
    ],
    question: 'Why did the team move the match to a later time?'
  },
  {
    text: controller,
    simple: [
      "My controller has almost no power left, so I can't finish the match.",
      "If you charge it now, we'll have time for one more game.",
      'Great!',
      "I'll turn off the screen to use less energy."
    ],
    words: [
      { term: 'running out of power', kind: 'vocab', pos: 'verb phrase', meaningVi: 'sắp hết pin',
        plain: 'Having almost no power left.', level: 'A2',
        example: 'My controller is running out of power.', pattern: 'be running out of + noun' }
    ],
    question: 'What should Alex do to have time for one more game?'
  }
].map(sample => ({ ...sample, lines: transcriptParts(sample.text).flat() }));

export const supportedDemoTranscript = text => samples.some(sample => sample.text === text?.trim().replace(/\r\n?/g, '\n'));
export function demoLesson(lines) {
  const sample = samples.find(sample => lines.length === sample.lines.length &&
    lines.every((line, index) => line.original === sample.lines[index].original));
  if (!sample) throw Error('Demo supports only its prepared example transcripts.');
  return {
    lines: lines.map(({ original }, index) => ({ original, simple: sample.simple[index], chunked: original })),
    terms: sample.words.map(word => ({ line: lines.findIndex(line => line.original.includes(word.term)), quote: word.term, word })),
    question: sample.question
  };
}
