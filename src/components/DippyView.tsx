import React, { useState, useEffect, useRef } from 'react';
import { Send } from 'lucide-react';
import { ChatMessage } from '../types';
import { dippyChat } from '../services/geminiService';

export default function DippyView() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'assistant', content: "Yo! I'm Dippy 🤖 — your AI music producer inside DIPP PRO. Vocals live via Chatterbox TTS (free!). For AI music gen, add your HF token in ⚙️. What are we building today? 🔥" }
  ]);
  const [input, setInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const suggestions = [
    'Best 808 layering tips',
    'Write a trap hook 🎵',
    'How to mix vocals?',
    'Chord ideas for Am',
    'Magic Wand explained'
  ];

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isThinking) return;
    const userMsg = input;
    setInput('');
    const newMessages: ChatMessage[] = [...messages, { role: 'user', content: userMsg }];
    setMessages(newMessages);
    setIsThinking(true);

    try {
      const reply = await dippyChat(newMessages);
      setMessages(prev => [...prev, { role: 'assistant', content: reply || 'Lost signal! 📡' }]);
    } catch (e) {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Connection dropped! 📡' }]);
    } finally {
      setIsThinking(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col p-3 gap-2 bg-[#110f17] overflow-hidden">
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto bg-[#1a1625] border border-[#2d2640] rounded-xl p-3 no-scrollbar"
      >
        {messages.map((m, i) => (
          <div key={i} className={`flex flex-col mb-3 ${m.role === 'user' ? 'items-end' : 'items-start'}`}>
            {m.role === 'assistant' && (
              <div className="text-[8px] text-[#ff9933] font-extrabold mb-1 tracking-[1px] uppercase">🤖 DIPPY</div>
            )}
            <div className={`max-w-[85%] px-3.5 py-2.5 text-[13px] leading-relaxed ${
              m.role === 'user' 
                ? 'rounded-[14px_14px_4px_14px] bg-[#a855f7]/20 border border-[#a855f7]/40' 
                : 'rounded-[4px_14px_14px_14px] bg-[#2a2c3d] border border-white/5'
            }`}>
              {m.content}
            </div>
          </div>
        ))}
        {isThinking && (
          <div className="flex flex-col items-start mb-3">
            <div className="text-[8px] text-[#ff9933] font-extrabold mb-1 tracking-[1px] uppercase">🤖 DIPPY</div>
            <div className="max-w-[85%] px-3.5 py-2.5 text-[13px] leading-relaxed rounded-[4px_14px_14px_14px] bg-[#2a2c3d] border border-white/5 italic text-gray-400">
              Dippy is thinking...
            </div>
          </div>
        )}
      </div>

      <div className="flex gap-1.5 flex-wrap shrink-0">
        {suggestions.map(s => (
          <button 
            key={s} 
            onClick={() => setInput(s)}
            className="px-2.5 py-1.5 rounded-full bg-[#1a1625] border border-[#2d2640] text-gray-500 text-[9px] hover:border-[#ff9933] hover:text-[#ff9933] transition-all"
          >
            {s}
          </button>
        ))}
      </div>

      <div className="flex gap-2 shrink-0">
        <input
          className="flex-1 bg-[#1a1625] border border-[#2d2640] rounded-xl text-white px-3.5 py-3 text-[13px] focus:outline-none"
          placeholder="Ask Dippy anything..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
        />
        <button 
          onClick={handleSend}
          disabled={isThinking}
          className="px-4.5 py-3 rounded-xl bg-gradient-to-r from-[#a855f7] to-[#3b82f6] text-white font-bold text-[12px] disabled:opacity-50"
        >
          Send
        </button>
      </div>
    </div>
  );
}
