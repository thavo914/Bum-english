// Shared identifiers only; API keys and provider calls stay on the server.
export const defaultGeminiModel = 'gemini-helium';
export const geminiModelChoices = [
  'gemini-helium', 'gemini-3.5-flash-lite', 'gemini-4-neon', 'gemini-4-carbon'
];
export const validGeminiModel = value => typeof value === 'string' && /^gemini-[a-z\d.-]{1,80}$/.test(value);
export function geminiModels(env) {
  const defaultModel = env?.GEMINI_MODEL || defaultGeminiModel;
  return { defaultModel, models: [...new Set([...geminiModelChoices, ...(validGeminiModel(defaultModel) ? [defaultModel] : [])])] };
}
export function selectedGeminiModel(store) {
  const selected = store.get('settings:gemini-model');
  return store.analysis?.models?.includes(selected) ? selected : store.analysis?.defaultModel || defaultGeminiModel;
}
