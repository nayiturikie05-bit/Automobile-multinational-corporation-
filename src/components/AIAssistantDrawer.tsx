import { FormEvent, useEffect, useRef, useState } from 'react';
import { ChatMessage, CorporateRole, CurrencyCode, LanguageCode } from '../types/corp';
import { LANGUAGES } from '../data/corpData';
import { generateId } from '../lib/format';
import { Send, X, AlertCircle, Trash2 } from 'lucide-react';

interface AIAssistantDrawerProps {
  open: boolean;
  onClose: () => void;
  language: LanguageCode;
  activeRole: CorporateRole;
  currency: CurrencyCode;
}

const SUGGESTED_PROMPTS: Record<LanguageCode, string[]> = {
  en: [
    'Summarize our Rwanda-first global expansion plan',
    'Which EV SUV or truck best fits East Africa logistics?',
    'Draft a short investor pitch for Series A EV assembly',
  ],
  fr: [
    'Résumez notre plan d’expansion depuis le Rwanda',
    'Quels modèles électriques recommandez-vous pour l’Afrique de l’Est ?',
    'Rédigez une note exécutive pour les investisseurs',
  ],
  rw: [
    'Sobanura gahunda yo kwaguka duhereye mu Rwanda',
    'Ni iyihe modoka y’amashanyarazi ibereye ubwikorezi muri Afurika y’Iburasirazuba?',
    'Tegura incamake igenewe abashoramari',
  ],
  sw: [
    'Fupisha mpango wetu wa upanuzi tukianzia Rwanda',
    'Ni gari gani la umeme linafaa kwa usafirishaji Afrika Mashariki?',
    'Andaa muhtasari kwa wawekezaji',
  ],
};

export function AIAssistantDrawer({
  open,
  onClose,
  language,
  activeRole,
  currency,
}: AIAssistantDrawerProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, loading]);

  if (!open) return null;

  const langLabel = LANGUAGES.find((l) => l.code === language)?.native || 'English';

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || loading) return;

    setErrorMsg('');
    const userMsg: ChatMessage = {
      id: generateId('MSG'),
      role: 'user',
      text: trimmed,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: nextHistory.map((m) => ({ role: m.role, text: m.text })),
          language,
          activeRole,
          currency,
        }),
      });

      const data = (await res.json()) as { reply?: string; error?: string };

      if (!res.ok || !data.reply) {
        setErrorMsg(data.error || 'Unable to get a response right now. Please try again.');
        return;
      }

      const assistantMsg: ChatMessage = {
        id: generateId('MSG'),
        role: 'assistant',
        text: data.reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch {
      setErrorMsg('Network error reaching the AI Assistant service.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/50 backdrop-blur-xs" onClick={onClose}>
      <aside
        className="w-full max-w-md h-full bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 flex flex-col"
        onClick={(e) => e.stopPropagation()}
        aria-label="Multilingual AI Executive Assistant"
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Corporate AI Assistant
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {langLabel} · {activeRole} context
            </p>
          </div>
          <div className="flex items-center gap-1">
            {messages.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setMessages([]);
                  setErrorMsg('');
                }}
                aria-label="Clear conversation"
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close AI Assistant"
              className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div ref={scrollRef} className="flex-1 overflow-y-auto p-5 space-y-4">
          {messages.length === 0 ? (
            <div className="space-y-4 py-4">
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Ask about vehicle sales, EV fleet transitions, corporate governance, Rwanda-to-global expansion strategy, or customer service support in{' '}
                <span className="font-medium text-slate-900 dark:text-slate-100">{langLabel}</span>.
              </p>
              <div className="space-y-2">
                {SUGGESTED_PROMPTS[language].map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => void sendMessage(prompt)}
                    className="w-full text-left px-3.5 py-2.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[88%] rounded-xl px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${
                    msg.role === 'user'
                      ? 'bg-blue-700 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100'
                  }`}
                >
                  {msg.text}
                </div>
                <span className="text-[11px] text-slate-400 mt-1 px-1">{msg.timestamp}</span>
              </div>
            ))
          )}

          {loading && (
            <div className="text-xs text-slate-500 dark:text-slate-400 px-1">
              Preparing response...
            </div>
          )}

          {errorMsg && (
            <div className="rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 p-3 flex items-start gap-2 text-xs text-red-700 dark:text-red-300">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}
        </div>

        <form
          onSubmit={handleSubmit}
          className="p-4 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={`Ask in ${langLabel}...`}
            disabled={loading}
            className="flex-1 px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            aria-label="Send message"
            className="p-2.5 rounded-lg bg-blue-700 hover:bg-blue-800 disabled:opacity-40 text-white transition-colors cursor-pointer shrink-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </aside>
    </div>
  );
}
