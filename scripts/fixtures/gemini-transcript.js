// Deterministic provider fixture for browser UI tests; never sends a request.
export function transcriptFixture(lines) {
  const quote = 'running out of power', line = lines.findIndex(row => row.original.includes(quote));
  return {
    lines: lines.map(({ original }) => ({
      original, simple: original.replace("can't", 'cannot'), chunked: original.replaceAll(', ', ', / ')
    })),
    terms: line < 0 ? [] : [{ line, quote, word: {
      term: quote, kind: 'vocab', pos: 'verb phrase', meaningVi: 'sắp hết pin',
      plain: 'Having almost no power left.', level: 'A2',
      example: lines[line].original.replace("can't", 'cannot'), pattern: ''
    } }],
    question: 'What is this conversation about?'
  };
}
export const mockTranscriptGemini = {
  analysisEnv: { GEMINI_API_KEY: 'browser-fixture-no-real-key' },
  sendGemini: async (url, init) => {
    if (url !== 'https://generativelanguage.googleapis.com/v1beta/models/gemini-helium:generateContent') {
      throw Error('Unexpected fixture provider/model');
    }
    const payload = JSON.parse(JSON.parse(init.body).contents[0].parts[0].text);
    return Response.json({ candidates: [{ finishReason: 'STOP', content: {
      parts: [{ text: JSON.stringify(transcriptFixture(payload.lines)) }]
    } }] });
  }
};
