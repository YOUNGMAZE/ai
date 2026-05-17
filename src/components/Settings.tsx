import { X, Settings as SettingsIcon, Info } from 'lucide-react';
import { AIConfig, Provider } from '../lib/ai';

interface SettingsProps {
  config: AIConfig;
  setConfig: (config: AIConfig) => void;
  isOpen: boolean;
  onClose: () => void;
}

export function Settings({ config, setConfig, isOpen, onClose }: SettingsProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="flex items-center justify-between p-6 border-b">
          <div className="flex items-center gap-2 font-semibold text-lg text-slate-800">
            <SettingsIcon size={20} className="text-blue-600" />
            Настройки AI
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
            <X size={20} className="text-slate-500" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">Провайдер</label>
            <div className="grid grid-cols-2 gap-2">
              {(['groq', 'huggingface'] as Provider[]).map((p) => (
                <button
                  key={p}
                  onClick={() => setConfig({ ...config, provider: p, apiKey: '', model: '' })}
                  className={`px-4 py-2 text-sm font-medium rounded-lg border transition-all ${
                    config.provider === p
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white text-slate-600 border-slate-200 hover:border-blue-300'
                  }`}
                >
                  {p.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">API Ключ</label>
            <input
              type="password"
              value={config.apiKey}
              onChange={(e) => setConfig({ ...config, apiKey: e.target.value })}
              placeholder={`Введите ваш ${config.provider} API ключ`}
              className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
            />
            <div className="flex items-start gap-2 p-3 bg-blue-50 rounded-lg">
              <Info size={16} className="text-blue-600 mt-0.5 shrink-0" />
              <p className="text-xs text-blue-800 leading-relaxed">
                {config.provider === 'groq' ? (
                  <>Получите бесплатный ключ на <a href="https://console.groq.com/keys" target="_blank" rel="noopener" className="underline font-bold">Groq Cloud</a>. Это самый быстрый и мощный вариант.</>
                ) : (
                  <>Ключи доступны на <a href="https://huggingface.co/settings/tokens" target="_blank" rel="noopener" className="underline font-bold">Hugging Face</a>. Позволяет использовать тысячи моделей.</>
                )}
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">Модель (необязательно)</label>
            <input
              type="text"
              value={config.model}
              onChange={(e) => setConfig({ ...config, model: e.target.value })}
              placeholder="Оставьте пустым для модели по умолчанию"
              className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-sm"
            />
          </div>
        </div>

        <div className="p-6 bg-slate-50 border-t flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200"
          >
            Сохранить и закрыть
          </button>
        </div>
      </div>
    </div>
  );
}
