import { useEffect, useState } from "react";
import { MessageSquare, Send, X, Phone } from "lucide-react";
import { getSiteData } from "@/lib/siteData";
import { TradeMark } from "./TradeMark";

interface ChatMsg {
  from: "bot" | "user";
  text: string;
}

export function DemoChatWidget() {
  const data = getSiteData();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      from: "bot",
      text: `Hi! Thanks for visiting ${data.businessName}. Looking for a free ${data.tradeLower} estimate in ${data.city}? Ask a quick question below.`,
    },
  ]);

  useEffect(() => {
    const onOpen = () => setOpen(true);
    window.addEventListener("open-demo-chat", onOpen);
    return () => window.removeEventListener("open-demo-chat", onOpen);
  }, []);

  const replyFor = (msg: string) => {
    const lower = msg.toLowerCase();
    if (lower.includes("hour") || lower.includes("open")) {
      return `Our hours are ${data.hours}. You can also call or text us anytime at ${data.phone}.`;
    }
    if (lower.includes("service")) {
      const names = data.services.slice(0, 4).map((s) => s.title).join(", ");
      return `We specialize in ${names} across ${data.location}. Want a free quote?`;
    }
    if (lower.includes("call") || lower.includes("phone")) {
      return `You can reach ${data.businessName} directly at ${data.phone}. If we are on a job and miss your call, our system texts you back right away!`;
    }
    return `Got it! On your live Lovoson site, this message drops straight into your phone app and triggers an instant SMS reply to the homeowner. Call ${data.phone} or tap Get Free Quote to test the full flow.`;
  };

  const sendMessage = (text: string) => {
    const clean = text.trim();
    if (!clean) return;
    setMessages((prev) => [...prev, { from: "user", text: clean }]);
    setInput("");
    setTimeout(() => {
      setMessages((prev) => [...prev, { from: "bot", text: replyFor(clean) }]);
    }, 350);
  };

  return (
    <>
      {/* Desktop floating chat button */}
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={`Chat with ${data.businessName}`}
          className="hidden lg:flex fixed bottom-5 right-5 z-40 items-center gap-2.5 bg-primary hover:bg-primary-deep text-primary-foreground px-4 py-3 rounded-[4px] border border-black/10 shadow-lg transition-colors"
        >
          <MessageSquare size={18} strokeWidth={2.2} />
          <span className="font-display text-sm font-bold uppercase tracking-wide">Text Us</span>
        </button>
      )}

      {open && (
        <div className="fixed bottom-20 lg:bottom-6 right-4 z-[95] w-[calc(100vw-2rem)] max-w-[360px] bg-white rounded-[4px] border border-slate-300 shadow-2xl overflow-hidden flex flex-col">
          <div className="bg-primary text-primary-foreground px-4 py-3.5 flex items-center justify-between border-b border-black/10">
            <div className="flex items-center gap-2.5 min-w-0">
              <TradeMark
                tradeKey={data.tradeKey}
                tradeDisplay={data.tradeDisplay}
                initials={data.initials}
                size="sm"
              />
              <div className="min-w-0">
                <div className="font-display font-bold text-sm truncate leading-tight">
                  {data.businessName}
                </div>
                <div className="text-[11px] text-primary-foreground/85 flex items-center gap-1.5 mt-0.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />
                  Replies instantly via SMS
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="p-1.5 rounded-[4px] hover:bg-black/10 transition-colors"
              aria-label="Close chat"
            >
              <X size={18} />
            </button>
          </div>

          <div className="p-4 space-y-3 max-h-[280px] overflow-y-auto bg-slate-50">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex ${m.from === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] rounded-[4px] px-3.5 py-2.5 text-sm leading-relaxed ${
                    m.from === "user"
                      ? "bg-primary text-primary-foreground font-medium"
                      : "bg-white text-slate-800 border border-slate-200 shadow-sm"
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}
          </div>

          <div className="px-3 pt-2.5 pb-1.5 bg-white border-t border-slate-200 flex flex-wrap gap-1.5">
            {["Free Estimate", "Our Services", "Business Hours"].map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => sendMessage(chip)}
                className="text-xs font-semibold px-2.5 py-1 rounded-[3px] bg-slate-100 text-slate-800 border border-slate-200 hover:bg-primary hover:text-primary-foreground hover:border-primary transition-colors"
              >
                {chip}
              </button>
            ))}
            <a
              href={`tel:${data.phoneRaw}`}
              className="text-xs font-semibold px-2.5 py-1 rounded-[3px] bg-slate-900 text-white hover:bg-slate-800 inline-flex items-center gap-1 transition-colors"
            >
              <Phone size={11} /> Call
            </a>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="p-3 bg-white flex items-center gap-2 border-t border-slate-100"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask a question..."
              className="flex-1 rounded-[4px] border border-slate-300 bg-slate-50 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
            />
            <button
              type="submit"
              className="w-9 h-9 rounded-[4px] bg-primary text-primary-foreground flex items-center justify-center hover:bg-primary-deep transition-colors shrink-0"
              aria-label="Send message"
            >
              <Send size={15} />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
