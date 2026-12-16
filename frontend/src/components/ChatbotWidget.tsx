import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Gem, Send, Sparkles, X } from 'lucide-react';
import { formatPKR } from '../api/client';

interface RecommendedCard {
  id: number;
  name: string;
  price_pkr: number;
  weight_carats: number;
  origin: string;
  image?: string | null;
}

interface Message {
  role: 'user' | 'assistant';
  content: string;
  products?: RecommendedCard[];
}

export const ChatbotWidget: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [streaming, setStreaming] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content:
        'Assalam-o-Alaikum. Welcome to Gemora Peshawar. Ask about natural provenance, treatment disclosure, or live vault specimens (e.g., "Show me natural gemstones under PKR 10,000").',
    },
  ]);

  const sendMessage = async (textToSend?: string) => {
    const prompt = (textToSend ?? input).trim();
    if (!prompt || streaming) return;

    const history = messages.map((m) => ({ role: m.role, content: m.content }));
    setMessages((prev) => [...prev, { role: 'user', content: prompt }, { role: 'assistant', content: '' }]);
    setInput('');
    setStreaming(true);

    try {
      const response = await fetch('/api/v1/ai/chat/stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: prompt, history }),
      });

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      if (!reader) throw new Error('Stream unavailable');

      let buffer = '';
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split('\n\n');
        buffer = events.pop() || '';

        for (const ev of events) {
          if (!ev.startsWith('data: ')) continue;
          const payload = JSON.parse(ev.slice(6));
          if (payload.type === 'products') {
            setMessages((prev) => {
              const updated = [...prev];
              updated[updated.length - 1].products = payload.products;
              return updated;
            });
          } else if (payload.type === 'token') {
            setMessages((prev) => {
              const updated = [...prev];
              updated[updated.length - 1].content += payload.content;
              return updated;
            });
          }
        }
      }
    } catch {
      setMessages((prev) => {
        const updated = [...prev];
        updated[updated.length - 1].content =
          'Unable to reach the gemological concierge at this moment. Please try again.';
        return updated;
      });
    } finally {
      setStreaming(false);
    }
  };

  return (
    <>
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label="Open Gemological Concierge"
        className="fixed bottom-6 right-6 z-40 flex items-center gap-2.5 border border-[#B69356] bg-[#0B1F17] px-5 py-3.5 text-[11px] font-bold tracking-[0.2em] text-[#E5C98B] uppercase shadow-2xl transition hover:bg-[#143326]"
      >
        <Sparkles className="h-3.5 w-3.5 text-[#E5C98B]" />
        <span>Concierge</span>
      </button>

      {open && (
        <div className="fixed bottom-20 right-6 z-40 flex h-[520px] w-[380px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden border border-[#B69356] bg-[#FAF8F4] shadow-2xl">
          <div className="flex items-center justify-between bg-[#0B1F17] px-5 py-4 text-[#FAF8F4]">
            <div className="flex items-center gap-2.5">
              <Gem className="h-5 w-5 text-[#E5C98B]" />
              <div>
                <h3 className="font-display text-lg font-semibold leading-tight text-[#FAF8F4]">Gemological Concierge</h3>
                <p className="text-[10px] tracking-[0.16em] text-[#E5C98B] uppercase">Live Peshawar Vault</p>
              </div>
            </div>
            <button onClick={() => setOpen(false)} className="p-1 text-[#C9D2CD] hover:text-white">
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto p-4">
            {messages.map((m, idx) => (
              <div key={idx} className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}>
                <div
                  className={`max-w-[85%] whitespace-pre-line px-4 py-3 text-xs leading-relaxed ${
                    m.role === 'user'
                      ? 'bg-[#0B1F17] text-[#FAF8F4]'
                      : 'border border-[#E5DFD5] bg-white text-[#111513]'
                  }`}
                >
                  {m.content || (streaming && idx === messages.length - 1 ? 'Consulting vault records...' : '')}
                </div>

                {m.products && m.products.length > 0 && (
                  <div className="mt-2 w-[85%] space-y-1.5">
                    {m.products.map((p) => (
                      <Link
                        key={p.id}
                        to={`/product/${p.id}`}
                        onClick={() => setOpen(false)}
                        className="flex items-center gap-2.5 border border-[#DDD5C7] bg-white p-2 transition hover:border-[#0B1F17]"
                      >
                        <img
                          src={p.image || 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=200'}
                          alt={p.name}
                          className="h-10 w-10 object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-semibold text-[#111513]">{p.name}</p>
                          <p className="text-[11px] text-[#6B655C]">
                            {p.weight_carats} ct • {formatPKR(p.price_pkr)}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="border-t border-[#E5DFD5] bg-white p-3">
            <div className="mb-2 flex gap-1.5 overflow-x-auto pb-1">
              {['Under PKR 10,000', 'Swat Emerald?', 'Natural Ruby'].map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => sendMessage(chip)}
                  className="shrink-0 border border-[#DDD5C7] bg-[#FAF8F4] px-2.5 py-1 text-[10px] font-semibold tracking-[0.12em] text-[#4A463F] uppercase hover:border-[#0B1F17]"
                >
                  {chip}
                </button>
              ))}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage();
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Inquire about stones, origin, budget..."
                className="flex-1 border border-[#DDD5C7] bg-[#FAF8F4] px-3.5 py-2 text-xs focus:border-[#0B1F17] focus:bg-white focus:outline-none"
              />
              <button
                type="submit"
                disabled={streaming || !input.trim()}
                className="bg-[#0B1F17] p-2.5 text-[#E5C98B] transition hover:bg-[#163629] disabled:opacity-40"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
