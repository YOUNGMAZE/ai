import { useState, useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import { 
  Send, 
  Settings as SettingsIcon, 
  Menu, 
  Bot, 
  User, 
  Loader2, 
  Cpu, 
  Sparkles,
  AlertCircle
} from 'lucide-react';
import { cn, formatTime } from './lib/utils';
import { AIConfig, Message, chatWithAI } from './lib/ai';
import { Settings } from './components/Settings';
import { Sidebar } from './components/Sidebar';
import { FileUpload } from './components/FileUpload';

interface ChatSession {
  id: string;
  title: string;
  messages: Message[];
  lastUpdated: number;
}

const STORAGE_KEY = 'ai_assistant_sessions';
const CONFIG_KEY = 'ai_assistant_config';

const DEFAULT_CONFIG: AIConfig = {
  provider: 'groq',
  apiKey: '',
  model: '',
};

export default function App() {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string>('');
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [config, setConfig] = useState<AIConfig>(DEFAULT_CONFIG);
  const [fileContent, setFileContent] = useState<{ content: string; name: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load data from LocalStorage
  useEffect(() => {
    const savedSessions = localStorage.getItem(STORAGE_KEY);
    const savedConfig = localStorage.getItem(CONFIG_KEY);

    if (savedSessions) {
      const parsed = JSON.parse(savedSessions);
      setSessions(parsed);
      if (parsed.length > 0) setCurrentSessionId(parsed[0].id);
    } else {
      createNewChat();
    }

    if (savedConfig) {
      setConfig(JSON.parse(savedConfig));
    } else {
      setIsSettingsOpen(true);
    }
  }, []);

  // Save data to LocalStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
  }, [sessions]);

  useEffect(() => {
    localStorage.setItem(CONFIG_KEY, JSON.stringify(config));
  }, [config]);

  // Scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [sessions, currentSessionId]);

  const createNewChat = () => {
    const newId = Date.now().toString();
    const newSession: ChatSession = {
      id: newId,
      title: 'Новый чат',
      messages: [
        {
          role: 'assistant',
          content: 'Привет! Я ваш умный AI-помощник. \n\n**Что я умею:**\n1. Отвечать на любые вопросы.\n2. Анализировать ваши документы (.txt, .md, .pdf).\n3. Помогать с программированием и текстами.\n\nДля начала работы перейдите в **настройки** (иконка шестеренки справа вверху) и вставьте ваш бесплатный API ключ от Groq или Hugging Face. Это полностью бесплатно и работает без ограничений!',
          timestamp: Date.now(),
        },
      ],
      lastUpdated: Date.now(),
    };
    setSessions([newSession, ...sessions]);
    setCurrentSessionId(newId);
    setFileContent(null);
  };

  const deleteChat = (id: string) => {
    const updated = sessions.filter(s => s.id !== id);
    setSessions(updated);
    if (currentSessionId === id && updated.length > 0) {
      setCurrentSessionId(updated[0].id);
    } else if (updated.length === 0) {
      createNewChat();
    }
  };

  const currentSession = sessions.find(s => s.id === currentSessionId) || sessions[0];

  const handleSend = async () => {
    if ((!input.trim() && !fileContent) || isLoading) return;

    let messageContent = input.trim();
    if (fileContent) {
      messageContent = `Файл: ${fileContent.name}\n\nСодержимое файла:\n"""\n${fileContent.content}\n"""\n\nЗапрос: ${messageContent || 'Проанализируй этот файл.'}`;
    }

    const userMessage: Message = {
      role: 'user',
      content: messageContent,
      timestamp: Date.now(),
    };

    const updatedSessions = sessions.map(s => {
      if (s.id === currentSessionId) {
        const title = s.title === 'Новый чат' ? (input.slice(0, 30) || fileContent?.name || 'Новый чат') : s.title;
        return {
          ...s,
          title,
          messages: [...s.messages, userMessage],
          lastUpdated: Date.now(),
        };
      }
      return s;
    });

    setSessions(updatedSessions);
    setInput('');
    setFileContent(null);
    setIsLoading(true);
    setError(null);

    try {
      const currentMessages = updatedSessions.find(s => s.id === currentSessionId)?.messages || [];
      const response = await chatWithAI(currentMessages, config);

      const assistantMessage: Message = {
        role: 'assistant',
        content: response,
        timestamp: Date.now(),
      };

      setSessions(prev => prev.map(s => {
        if (s.id === currentSessionId) {
          return {
            ...s,
            messages: [...s.messages, assistantMessage],
            lastUpdated: Date.now(),
          };
        }
        return s;
      }));
    } catch (err: any) {
      setError(err.message || 'Произошла непредвиденная ошибка');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex h-screen bg-slate-50 text-slate-900 overflow-hidden font-sans">
      <Sidebar
        sessions={sessions}
        currentSessionId={currentSessionId}
        onNewChat={createNewChat}
        onSelectChat={setCurrentSessionId}
        onDeleteChat={deleteChat}
        isOpen={isSidebarOpen}
      />

      <main className="flex-1 flex flex-col min-w-0 relative">
        {/* Header */}
        <header className="h-16 flex items-center justify-between px-6 border-b bg-white/80 backdrop-blur-md sticky top-0 z-30">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2 hover:bg-slate-100 rounded-lg lg:hidden"
            >
              <Menu size={20} />
            </button>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white">
                <Sparkles size={18} />
              </div>
              <h1 className="font-bold text-lg hidden sm:block">AI Assistant</h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-slate-100 rounded-full text-xs font-medium text-slate-600">
              <Cpu size={14} />
              {config.provider.toUpperCase()} {config.model || '(Default)'}
            </div>
            <button
              onClick={() => setIsSettingsOpen(true)}
              className="p-2 hover:bg-slate-100 rounded-lg text-slate-600 transition-colors"
              title="Настройки"
            >
              <SettingsIcon size={20} />
            </button>
          </div>
        </header>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6 custom-scrollbar">
          <div className="max-w-4xl mx-auto space-y-8">
            {currentSession?.messages.map((msg, i) => (
              <div
                key={i}
                className={cn(
                  "flex gap-4 animate-in fade-in slide-in-from-bottom-2 duration-300",
                  msg.role === 'user' ? "flex-row-reverse" : "flex-row"
                )}
              >
                <div className={cn(
                  "w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 shadow-sm",
                  msg.role === 'user' ? "bg-slate-800 text-white" : "bg-blue-600 text-white"
                )}>
                  {msg.role === 'user' ? <User size={20} /> : <Bot size={20} />}
                </div>
                <div className={cn(
                  "max-w-[85%] space-y-2",
                  msg.role === 'user' ? "items-end" : "items-start"
                )}>
                  <div className={cn(
                    "px-5 py-3 rounded-2xl text-[15px] leading-relaxed shadow-sm",
                    msg.role === 'user' 
                      ? "bg-white text-slate-800 border border-slate-100" 
                      : "bg-white text-slate-800 border border-slate-100"
                  )}>
                    <div className="prose prose-slate max-w-none prose-p:leading-relaxed prose-pre:bg-slate-900 prose-pre:text-slate-100">
                      <ReactMarkdown>{msg.content}</ReactMarkdown>
                    </div>
                  </div>
                  <span className="text-[10px] text-slate-400 font-medium px-2">
                    {formatTime(msg.timestamp)}
                  </span>
                </div>
              </div>
            ))}
            
            {isLoading && (
              <div className="flex gap-4 animate-pulse">
                <div className="w-10 h-10 rounded-2xl bg-blue-100 flex items-center justify-center text-blue-400">
                  <Loader2 size={20} className="animate-spin" />
                </div>
                <div className="bg-slate-100 rounded-2xl px-5 py-3 w-24 h-10"></div>
              </div>
            )}

            {error && (
              <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-100 text-red-700 rounded-xl">
                <AlertCircle size={20} />
                <p className="text-sm font-medium">{error}</p>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Input Area */}
        <div className="p-4 md:p-8 bg-gradient-to-t from-slate-50 via-slate-50/80 to-transparent">
          <div className="max-w-4xl mx-auto">
            <div className="relative bg-white rounded-2xl shadow-xl border border-slate-200 focus-within:ring-2 focus-within:ring-blue-500/20 transition-all p-2">
              <div className="flex items-center gap-2 mb-2 px-2">
                <FileUpload 
                  onFileContent={(content, name) => setFileContent({ content, name })} 
                  onClear={() => setFileContent(null)}
                  currentFile={fileContent?.name || null}
                />
              </div>
              <div className="flex items-end gap-2 p-1">
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSend();
                    }
                  }}
                  placeholder="Задайте вопрос или прикрепите файл..."
                  className="w-full bg-transparent border-none focus:ring-0 resize-none py-3 px-4 text-slate-800 placeholder:text-slate-400 min-h-[50px] max-h-[200px]"
                  rows={1}
                />
                <button
                  onClick={handleSend}
                  disabled={isLoading || (!input.trim() && !fileContent)}
                  className={cn(
                    "p-3 rounded-xl transition-all shadow-lg",
                    isLoading || (!input.trim() && !fileContent)
                      ? "bg-slate-100 text-slate-400 cursor-not-allowed"
                      : "bg-blue-600 text-white hover:bg-blue-700 shadow-blue-200"
                  )}
                >
                  <Send size={20} />
                </button>
              </div>
            </div>
            <p className="text-center text-[10px] text-slate-400 mt-4">
              Работает на базе бесплатных AI моделей. Требуется собственный API ключ.
            </p>
          </div>
        </div>
      </main>

      <Settings
        config={config}
        setConfig={setConfig}
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
      />
    </div>
  );
}
