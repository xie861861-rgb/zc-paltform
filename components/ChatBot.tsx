
import React, { useState, useRef, useEffect } from 'react';
import { getAIAssistantResponse } from '../services/gemini';
import { ChatMessage } from '../types';

const ChatBot: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'model', content: '您好！我是智策云 AI 助手，很高兴为您服务。关于企业融资、资产匹配或资质预审，您有什么想了解的吗？' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMsg = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setIsLoading(true);

    try {
      const history = messages.slice(-10); // Keep last 10 for context
      const aiResponse = await getAIAssistantResponse(history, userMsg);
      setMessages(prev => [...prev, { role: 'model', content: aiResponse }]);
    } catch (error) {
      setMessages(prev => [...prev, { role: 'model', content: '抱歉，系统繁忙，请稍后再试。' }]);
    } finally {
      setIsLoading(false);
    }
  };

  const suggestedQuestions = [
    "如何获得15%首付优惠？",
    "资质预审需要哪些材料？",
    "目前南山区有哪些推荐资产？"
  ];

  return (
    <div className="fixed bottom-8 right-8 z-[100] flex flex-col items-end">
      {/* Chat Window */}
      {isOpen && (
        <div className="mb-4 w-[26rem] h-[38rem] bg-[#f8fafc] rounded-[2rem] shadow-2xl border border-slate-200 overflow-hidden flex flex-col animate-in slide-in-from-bottom-6 duration-500">
          {/* Header - Matching Screenshot */}
          <div className="gradient-bg px-6 py-5 text-white flex justify-between items-center shrink-0 shadow-lg">
            <div className="flex items-center gap-4">
              <div className="w-11 h-11 bg-white/20 backdrop-blur-xl rounded-2xl flex items-center justify-center text-2xl shadow-inner border border-white/10">
                <span className="animate-pulse">🤖</span>
              </div>
              <div>
                <div className="font-black text-[15px] tracking-tight">智策云 AI 助手</div>
                <div className="flex items-center gap-2 text-[10px] font-bold opacity-90">
                  <span className="w-2 h-2 bg-green-400 rounded-full border border-white/20"></span>
                  正在为您提供融资建议
                </div>
              </div>
            </div>
            <button 
              onClick={() => setIsOpen(false)} 
              className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-white/10 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Messages Area */}
          <div ref={scrollRef} className="flex-grow overflow-y-auto p-6 space-y-6 scroll-smooth">
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] px-6 py-4 rounded-[1.5rem] text-sm leading-relaxed shadow-sm ${
                  msg.role === 'user' 
                    ? 'bg-blue-600 text-white rounded-tr-none' 
                    : 'bg-white text-slate-700 border border-slate-100 rounded-tl-none font-medium'
                }`}>
                  {msg.content}
                </div>
              </div>
            ))}
            
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-white px-6 py-4 rounded-[1.5rem] rounded-tl-none border border-slate-100">
                  <div className="flex gap-1.5 items-center h-4">
                    <span className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce"></span>
                    <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                    <span className="w-1.5 h-1.5 bg-blue-600 rounded-full animate-bounce [animation-delay:0.4s]"></span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Input & Actions Footer */}
          <div className="p-6 bg-white border-t border-slate-100">
            {/* Suggested Questions Chips - Updated from screenshot */}
            <div className="flex gap-2 mb-4 overflow-x-auto pb-2 scrollbar-hide">
              {suggestedQuestions.map((q, i) => (
                <button 
                  key={i} 
                  onClick={() => { setInput(q); }}
                  className="shrink-0 px-4 py-2 bg-slate-50 border border-slate-100 rounded-full text-[11px] font-bold text-slate-500 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 transition-all active:scale-95"
                >
                  {q}
                </button>
              ))}
            </div>

            <form onSubmit={handleSend} className="relative flex items-center">
              <input 
                type="text" 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="在此输入您的问题..."
                className="w-full pl-6 pr-14 py-4.5 bg-[#f1f5f9] border border-transparent rounded-[1.2rem] text-sm font-medium focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all placeholder:text-slate-400"
              />
              <button 
                type="submit" 
                disabled={!input.trim() || isLoading}
                className="absolute right-2.5 w-10 h-10 bg-blue-600 text-white rounded-[0.9rem] flex items-center justify-center hover:bg-blue-700 transition-all disabled:opacity-50 disabled:grayscale active:scale-90 shadow-md shadow-blue-200"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
                </svg>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Floating Entry Button */}
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className={`w-18 h-18 rounded-full flex items-center justify-center text-3xl shadow-2xl transition-all duration-500 hover:scale-110 active:scale-90 ${
          isOpen ? 'bg-slate-900 text-white rotate-180' : 'gradient-bg text-white'
        }`}
      >
        {isOpen ? (
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
          </svg>
        ) : (
          <div className="relative">
             <span>💬</span>
             <div className="absolute -top-1 -right-1 flex h-4 w-4">
               <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
               <span className="relative inline-flex rounded-full h-4 w-4 bg-red-500 border-2 border-white"></span>
             </div>
          </div>
        )}
      </button>
    </div>
  );
};

export default ChatBot;
