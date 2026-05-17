import { Plus, MessageSquare, Trash2, History } from 'lucide-react';
import { cn } from '../lib/utils';

interface ChatSession {
  id: string;
  title: string;
  lastUpdated: number;
}

interface SidebarProps {
  sessions: ChatSession[];
  currentSessionId: string;
  onNewChat: () => void;
  onSelectChat: (id: string) => void;
  onDeleteChat: (id: string) => void;
  isOpen: boolean;
}

export function Sidebar({ sessions, currentSessionId, onNewChat, onSelectChat, onDeleteChat, isOpen }: SidebarProps) {
  return (
    <aside
      className={cn(
        "fixed inset-y-0 left-0 z-40 w-72 bg-slate-900 text-slate-300 transform transition-transform duration-300 ease-in-out lg:relative lg:translate-x-0",
        !isOpen && "-translate-x-full"
      )}
    >
      <div className="flex flex-col h-full p-4">
        <button
          onClick={onNewChat}
          className="flex items-center gap-2 w-full px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium transition-all shadow-lg shadow-blue-900/20 mb-6"
        >
          <Plus size={20} />
          Новый чат
        </button>

        <div className="flex-1 overflow-y-auto space-y-2 pr-2 custom-scrollbar">
          <div className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-500 uppercase tracking-wider">
            <History size={14} />
            История
          </div>
          
          {sessions.length === 0 ? (
            <div className="px-4 py-8 text-center text-sm text-slate-600 italic">
              Нет сохраненных чатов
            </div>
          ) : (
            sessions.map((session) => (
              <div
                key={session.id}
                onClick={() => onSelectChat(session.id)}
                className={cn(
                  "group flex items-center gap-3 px-4 py-3 rounded-xl cursor-pointer transition-all",
                  currentSessionId === session.id
                    ? "bg-slate-800 text-white"
                    : "hover:bg-slate-800/50 text-slate-400 hover:text-slate-200"
                )}
              >
                <MessageSquare size={18} className={cn(
                  currentSessionId === session.id ? "text-blue-400" : "text-slate-600"
                )} />
                <span className="flex-1 truncate text-sm">{session.title}</span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteChat(session.id);
                  }}
                  className="opacity-0 group-hover:opacity-100 p-1 hover:text-red-400 transition-opacity"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))
          )}
        </div>

        <div className="mt-auto pt-4 border-t border-slate-800">
          <div className="px-4 py-2 flex items-center gap-3 text-sm text-slate-500">
            <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold">
              AI
            </div>
            <div>
              <p className="font-medium text-slate-300">Smart Assistant</p>
              <p className="text-xs">v1.0.0</p>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
