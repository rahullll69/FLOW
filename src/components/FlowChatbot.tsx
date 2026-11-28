import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trash2 } from 'lucide-react';
import { FormattedText } from './FormattedText';
import { getLocalUser } from '../lib/flowService';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  citations?: string[];
  examTip?: string;
  timestamp: string;
  mode?: string;
}

export type AnswerMode = 'explain' | '5mark' | '10mark' | 'revision' | 'cheatsheet';

export const ANSWER_MODES: { id: AnswerMode; label: string; short: string }[] = [
  { id: 'explain', label: 'Explain simply', short: 'Explain' },
  { id: '5mark', label: '5-mark', short: '5M' },
  { id: '10mark', label: '10-mark', short: '10M' },
  { id: 'revision', label: 'Revision notes', short: 'Notes' },
  { id: 'cheatsheet', label: 'Cheat sheet', short: 'Sheet' },
];

interface FlowChatbotProps {
  contextTitle?: string;
  contextCitation?: string;
  subjectFilter?: string;
  unitFilter?: string;
  externalPrompt?: string | null;
  onExternalPromptHandled?: () => void;
  compact?: boolean;
  suggestedPrompts?: string[];
  messages?: ChatMessage[];
  onMessagesChange?: (msgs: ChatMessage[]) => void;
}

function buildGroundedReply(query: string, mode: AnswerMode, contextTitle?: string, contextCitation?: string) {
  const q = query.toLowerCase();
  const cite = contextCitation ? [contextCitation] : ['CS501_Unit3_Notes.pdf, p. 14', 'UTU_2023_CS501.pdf, Sec C Q4(b)'];

  if (q.includes('bcnf') || q.includes('3nf') || q.includes('normal')) {
    return {
      content:
        mode === '5mark'
          ? '**3NF vs BCNF (5-Mark Answer)**\n\n• **3NF:** For every FD X → Y, X is a superkey OR Y is a prime attribute.\n• **BCNF:** For every FD X → Y, X must strictly be a superkey.\n• **Key Difference:** 3NF preserves all dependencies; BCNF guarantees lossless join.'
          : `**3NF vs BCNF**\n\n• **3NF Condition:** For every FD X → Y, either X is a superkey OR Y is a prime attribute.\n• **BCNF Condition:** For every FD X → Y, X must strictly be a superkey.\n• **Decomposition Trade-off:** BCNF always guarantees a lossless-join decomposition, while 3NF guarantees both lossless join and dependency preservation.`,
      examTip: 'Draw the functional dependency table and highlight the violating determinant X for full marks.',
      citations: contextCitation ? [contextCitation, 'CS502_Unit3_DBMS.pdf, p. 22'] : ['CS502_Unit3_DBMS.pdf, p. 22'],
    };
  }

  if (q.includes('tcp') || q.includes('congestion') || q.includes('slow start')) {
    return {
      content: `**TCP Congestion Control**\n\n1. **Slow Start:** Starts with cwnd = 1 MSS and doubles every RTT until cwnd ≥ ssthresh.\n2. **Congestion Avoidance:** Increments cwnd linearly by 1 MSS per RTT.\n3. **Loss Reaction:** Timeout resets cwnd to 1 MSS; 3 duplicate ACKs trigger Fast Recovery.`,
      examTip: 'Sketch the cwnd vs RTT sawtooth graph for 2–3 direct marks.',
      citations: ['CS503_Unit4_TCP.pdf, p. 17'],
    };
  }

  const prefix = contextTitle ? `Based on **${contextTitle}**:\n\n` : '';
  return {
    content: `${prefix}I'm currently in offline fallback mode. Start the backend server or try asking about Operating Systems (Banker's Algorithm, Belady's Anomaly), DBMS Normalization, or TCP Congestion Control.`,
    examTip: undefined,
    citations: cite.slice(0, 1),
  };
}

const DEFAULT_PROMPTS = [
  "Explain Banker's Algorithm",
  '3NF vs BCNF',
  'TCP Slow Start',
];

export function FlowChatbot({
  contextTitle,
  contextCitation,
  subjectFilter,
  unitFilter,
  externalPrompt,
  onExternalPromptHandled,
  compact = false,
  suggestedPrompts = DEFAULT_PROMPTS,
  messages: controlledMessages,
  onMessagesChange,
}: FlowChatbotProps) {
  const [internalMessages, setInternalMessages] = useState<ChatMessage[]>([]);
  const messages = controlledMessages ?? internalMessages;
  const setMessages = onMessagesChange ?? setInternalMessages;

  const [input, setInput] = useState('');
  const [mode, setMode] = useState<AnswerMode>('10mark');
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const userName = getLocalUser()?.name?.split(' ')[0] || 'Student';

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const sendMessage = useCallback(
    async (text?: string) => {
      const content = (text ?? input).trim();
      if (!content || isTyping) return;

      const modeLabel = ANSWER_MODES.find((m) => m.id === mode)?.label;
      const userMsg: ChatMessage = {
        id: `u-${Date.now()}`,
        role: 'user',
        content,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        mode: modeLabel,
      };

      const nextWithUser = [...messages, userMsg];
      setMessages(nextWithUser);
      if (!text) setInput('');
      setIsTyping(true);

      let aiReply: { content: string; citations: string[]; examTip?: string };

      try {
        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query: content, mode, contextTitle, subjectFilter, unitFilter }),
        });
        if (res.ok) {
          const data = await res.json();
          aiReply = {
            content: data.answer,
            citations: data.citations || [],
            examTip: data.examRelevance || undefined,
          };
        } else {
          aiReply = buildGroundedReply(content, mode, contextTitle, contextCitation);
        }
      } catch {
        aiReply = buildGroundedReply(content, mode, contextTitle, contextCitation);
      }

      const aiMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        content: aiReply.content,
        citations: aiReply.citations,
        examTip: aiReply.examTip,
        mode: modeLabel,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setIsTyping(false);
      setMessages([...nextWithUser, aiMsg]);
    },
    [input, isTyping, mode, messages, setMessages, contextTitle, contextCitation, subjectFilter, unitFilter]
  );

  useEffect(() => {
    if (externalPrompt) {
      sendMessage(externalPrompt);
      onExternalPromptHandled?.();
    }
  }, [externalPrompt, sendMessage, onExternalPromptHandled]);

  return (
    <div className="flex flex-col h-full min-h-0 bg-transparent">
      {/* Feed matching .feed */}
      <div className={`flex-1 overflow-y-auto ${compact ? 'p-4' : 'px-6 py-6'} flex flex-col gap-4`}>
        {messages.length === 0 ? (
          <div className="max-w-[700px] p-6 rounded-[22px] rounded-bl-[4px] bg-white shadow-[0_14px_36px_-18px_rgba(0,0,0,0.3)]">
            <h3 className="font-display font-extrabold text-[26px] leading-tight mb-2">
              What are we covering, {userName}?
            </h3>
            <p className="text-[15px] text-[#4B4B4B] leading-relaxed">
              I answer from your uploaded notes and past papers — and I can help with general concepts too. Pick an answer style, then ask.
            </p>
          </div>
        ) : (
          <AnimatePresence initial={false}>
            {messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className={`max-w-[700px] ${msg.role === 'user' ? 'self-end' : 'self-start w-full'}`}
              >
                {msg.role === 'user' ? (
                  <div className="bg-[#0B0B0B] text-white px-5 py-3 rounded-[20px] rounded-br-[4px] text-[15px] leading-relaxed">
                    {msg.content}
                  </div>
                ) : (
                  <div className="bg-white px-6 py-5 rounded-[22px] rounded-bl-[4px] shadow-[0_14px_36px_-18px_rgba(0,0,0,0.3)]">
                    {/* Mode label as a subtle tag */}
                    {msg.mode && (
                      <div className="mb-3">
                        <span className="text-[11px] font-medium uppercase tracking-wider text-[#8C8880] bg-[#F0F1F6] px-2.5 py-1 rounded-full">
                          {msg.mode}
                        </span>
                      </div>
                    )}

                    {/* AI answer body */}
                    <FormattedText text={msg.content} className="text-[15px] leading-[1.7]" />

                    {/* Exam relevance callout */}
                    {msg.examTip && (
                      <div className="mt-4 pl-4 border-l-[3px] border-[#8FA6FF] py-1">
                        <p className="text-[14px] text-[#4B4B4B] leading-relaxed">
                          <span className="font-semibold text-[#0A0A0A]">Exam tip:</span> {msg.examTip}
                        </p>
                      </div>
                    )}

                    {/* Source citation chips */}
                    {msg.citations && msg.citations.length > 0 && (
                      <div className="flex flex-wrap gap-2 mt-4 pt-3 border-t border-[#F0F1F6]">
                        {msg.citations.map((cite) => (
                          <span
                            key={cite}
                            className="text-[12px] bg-[#F0F1F6] rounded-full px-3 py-1 text-[#4B4B4B]"
                          >
                            <b className="text-[#0A0A0A] font-medium">{cite}</b>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
        )}

        {isTyping && (
          <div className="max-w-[120px] bg-white px-5 py-3.5 rounded-[22px] rounded-bl-[4px] shadow-[0_14px_36px_-18px_rgba(0,0,0,0.3)] inline-flex gap-1.5">
            {[0, 1, 2].map((i) => (
              <motion.span
                key={i}
                className="w-1.5 h-1.5 rounded-full bg-[#4B4B4B]"
                animate={{ opacity: [0.25, 1, 0.25] }}
                transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15 }}
              />
            ))}
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* Composer matching .compose */}
      <div className="px-5 pb-5 pt-2 shrink-0">
        {/* Suggestion Pills matching .sugg */}
        <div className="flex items-center gap-2 flex-wrap mb-2.5">
          {suggestedPrompts.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => sendMessage(prompt)}
              className="border border-dashed border-black/15 rounded-full px-3 py-1 text-[13px] text-[#4B4B4B] hover:text-[#0A0A0A] hover:border-[#0A0A0A] transition-colors cursor-pointer"
            >
              {prompt}
            </button>
          ))}
          {messages.length > 0 && (
            <button
              type="button"
              onClick={() => setMessages([])}
              className="ml-auto p-1.5 rounded-full text-[#4B4B4B] hover:text-[#0A0A0A] cursor-pointer"
              title="Clear chat"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Modes matching .modes */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2.5" role="group" aria-label="Answer style">
          {ANSWER_MODES.map((m) => {
            const active = mode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                aria-pressed={active}
                onClick={() => setMode(m.id)}
                className={`flex-none rounded-full px-3.5 py-1.5 text-[13.5px] cursor-pointer transition-colors ${
                  active
                    ? 'bg-[#0B0B0B] text-white font-medium'
                    : 'bg-[#F0F1F6] text-[#4B4B4B] hover:text-[#0A0A0A]'
                }`}
              >
                {compact ? m.short : m.label}
              </button>
            );
          })}
        </div>

        {/* Pill Input Box matching .box */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage();
          }}
          className="flex items-center gap-2.5 bg-white rounded-full p-1.5 pl-5 shadow-[0_14px_36px_-16px_rgba(0,0,0,0.3)]"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={contextTitle ? `Ask about ${contextTitle.split(' · ')[1] || contextTitle}…` : 'Ask anything…'}
            className="flex-1 bg-transparent border-0 outline-none text-[15px] text-[#0A0A0A] placeholder:text-[#4B4B4B] min-w-0"
          />
          <button
            type="submit"
            disabled={!input.trim() || isTyping}
            className="flow-pill py-2 px-5 text-[14px]"
          >
            Ask
          </button>
        </form>
      </div>
    </div>
  );
}
