import { esc } from './common.js';

export function geminiModelSelect(store, id) {
  const { defaultModel, models = [] } = store.analysis ?? {};
  const selected = store.get('settings:gemini-model') || '';
  return `<label class="field gemini-model">Model Gemini<select id="${id}">
    <option value="">Mặc định · ${esc(defaultModel || 'gemini-helium')}</option>
    ${models.map(model => `<option value="${esc(model)}"${selected === model ? ' selected' : ''}>${esc(model)}</option>`).join('')}
    </select></label><small>Đổi model không tự gọi API. Chi phí và quota tùy model.</small>`;
}
export function bindGeminiModel(store, select) {
  select.onchange = () => store.set('settings:gemini-model', select.value || null);
}
