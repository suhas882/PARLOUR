import React, { useState, useRef, useEffect } from 'react';
import { Send, X, Bot, User, Sparkles } from 'lucide-react';

const ChatWidget = ({ isOpen, onClose }) => {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'Hello! I am your Varshini Beauty Parlour AI Assistant. How can I help you discover your perfect look today?' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMsg = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setLoading(true);

    try {
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMsg,
          history: messages
        })
      });

      if (response.ok) {
        const data = await response.json();
        setMessages(prev => [...prev, { role: 'assistant', content: data.response }]);
        // Track chat query event
        fetch('/api/analytics/track', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ event_type: 'chat_query' })
        });
      } else {
        setMessages(prev => [...prev, { role: 'assistant', content: "I am experiencing temporary connection problems. Please try again in a few moments, or call us directly!" }]);
      }
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, { role: 'assistant', content: "An error occurred connecting to the assistant. Please check your internet connection." }]);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed bottom-24 right-6 w-[360px] h-[480px] bg-[#121214] border border-[#D4A373]/30 rounded-xl shadow-2xl flex flex-col z-50 overflow-hidden font-sans">
      {/* Header */}
      <div className="bg-[#1c1c1f] p-4 border-b border-white/5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-[#D4A373]/20 flex items-center justify-center text-[#D4A373]">
            <Sparkles size={16} />
          </div>
          <div>
            <h4 className="font-serif text-[#D4A373] text-sm font-semibold leading-tight">Salon AI Assistant</h4>
            <span className="text-[10px] text-green-500 font-medium">Online & Ready</span>
          </div>
        </div>
        <button onClick={onClose} className="text-text-muted hover:text-white transition-colors">
          <X size={18} />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-bg-dark/20">
        {messages.map((msg, i) => (
          <div key={i} className={`flex gap-2 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            {msg.role !== 'user' && (
              <div className="w-6 h-6 rounded-full bg-white/5 flex items-center justify-center text-[#D4A373] shrink-0 text-xs">
                ✨
              </div>
            )}
            <div className={`p-3 rounded-lg max-w-[80%] text-xs leading-relaxed ${
              msg.role === 'user'
                ? 'bg-[#D4A373] text-black rounded-tr-none font-medium'
                : 'bg-white/5 text-text-main border border-white/5 rounded-tl-none'
            }`}>
              {msg.content}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex gap-2 justify-start">
            <div className="w-6 h-6 rounded-full bg-white/5 flex items-center justify-center text-[#D4A373] shrink-0 text-xs">
              ✨
            </div>
            <div className="bg-white/5 border border-white/5 text-text-muted p-3 rounded-lg rounded-tl-none text-xs flex gap-1">
              <span className="w-1.5 h-1.5 bg-[#D4A373] rounded-full animate-bounce"></span>
              <span className="w-1.5 h-1.5 bg-[#D4A373] rounded-full animate-bounce [animation-delay:0.2s]"></span>
              <span className="w-1.5 h-1.5 bg-[#D4A373] rounded-full animate-bounce [animation-delay:0.4s]"></span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Form */}
      <form onSubmit={handleSend} className="p-3 bg-[#1c1c1f] border-t border-white/5 flex gap-2">
        <input 
          type="text" 
          placeholder="Ask me about services, booking or timings..."
          value={input}
          onChange={e => setInput(e.target.value)}
          className="flex-1 bg-white/5 border border-white/10 rounded px-3 py-2 text-xs text-white outline-none focus:border-[#D4A373]"
        />
        <button 
          type="submit" 
          disabled={!input.trim() || loading}
          className="bg-[#D4A373] hover:bg-[#b88656] disabled:bg-white/5 disabled:text-text-muted text-black p-2 rounded transition-colors"
        >
          <Send size={14} />
        </button>
      </form>
    </div>
  );
};

export default ChatWidget;
