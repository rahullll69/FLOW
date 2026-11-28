import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, Check, X } from 'lucide-react';
import { USE_CASES_BY_TAB, USE_CASE_TABS, UseCaseCard } from '../data/flowData';

const CARD_GRADIENTS = [
  'bg-gradient-to-br from-[#181818] via-[#282423] to-[#4A252D] text-white',
  'bg-gradient-to-br from-[#F4F3EF] via-[#FFE9EE] to-[#E0EAFC] text-[#1B1B1B]',
  'bg-gradient-to-br from-[#E9E8E4] via-[#FAF9F5] to-[#FDE2E4] text-[#1B1B1B]',
  'bg-gradient-to-br from-[#1B1B1B] via-[#222733] to-[#2F3B52] text-white',
];

export function UseCasesSection() {
  const [activeTab, setActiveTab] = useState<(typeof USE_CASE_TABS)[number]>('PYQ Engine');
  const [selectedCard, setSelectedCard] = useState<UseCaseCard | null>(null);

  const cards = USE_CASES_BY_TAB[activeTab];

  return (
    <section id="study-modes" className="py-24 md:py-[160px] px-6 md:px-10 max-w-[1728px] mx-auto flex flex-col items-center bg-[#FAF9F5] relative overflow-hidden">
      {/* Subtle Ambient Gradient */}
      <div
        className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[560px] h-[360px] rounded-full pointer-events-none opacity-25 blur-3xl"
        style={{ background: 'radial-gradient(circle, #FFE5EC 0%, transparent 70%)' }}
      />

      <h2 className="text-[32px] md:text-[44px] mb-10 font-bold tracking-tight text-center text-[#1B1B1B] text-balance relative z-10">
        Built for every study mode.
      </h2>

      {/* Interactive Filter Tabs */}
      <div className="flex flex-wrap justify-center gap-3 mb-14 relative z-10" role="tablist" aria-label="FLOW Feature Modules">
        {USE_CASE_TABS.map((tab) => {
          const isActive = activeTab === tab;
          return (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-2.5 rounded-full text-sm font-semibold transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
                isActive
                  ? 'bg-[#181818] text-[#FAF9F5] shadow-md'
                  : 'bg-white/70 backdrop-blur-xl text-[#1B1B1B] hover:bg-[#F0EFEB]'
              }`}
            >
              {tab}
            </button>
          );
        })}
      </div>

      {/* 4-Card Grid (Gradient & Glass, No Images, No Hard Borders) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 w-full relative z-10">
        {cards.map((card, idx) => {
          const isDark = idx === 0 || idx === 3;
          return (
            <motion.button
              key={card.id}
              type="button"
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.45, delay: idx * 0.06, ease: [0.22, 1, 0.36, 1] }}
              whileHover={{ y: -4 }}
              onClick={() => setSelectedCard(card)}
              className={`relative h-[300px] md:h-[340px] rounded-[28px] md:rounded-[32px] p-7 md:p-9 flex flex-col justify-between text-left group overflow-hidden shadow-[0_12px_40px_rgba(0,0,0,0.05)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#181818] ${CARD_GRADIENTS[idx % CARD_GRADIENTS.length]}`}
            >
              <div className="flex items-center justify-between w-full">
                <span
                  className={`text-[11px] font-mono px-3 py-1 rounded-full backdrop-blur-md ${
                    isDark ? 'bg-white/10 text-white/80' : 'bg-white/70 text-[#1B1B1B]/75'
                  }`}
                >
                  {card.moduleTag}
                </span>
                <span
                  className={`w-10 h-10 rounded-full backdrop-blur-md flex items-center justify-center shrink-0 transition-colors ${
                    isDark
                      ? 'bg-white/15 text-white group-hover:bg-white group-hover:text-[#181818]'
                      : 'bg-white/75 text-[#1B1B1B] group-hover:bg-[#181818] group-hover:text-white'
                  }`}
                >
                  <ArrowUpRight className="w-4 h-4" />
                </span>
              </div>

              <div>
                <h4 className={`text-xl md:text-2xl font-bold mb-2 ${isDark ? 'text-white' : 'text-[#1B1B1B]'}`}>
                  {card.title}
                </h4>
                <p className={`text-[15px] max-w-md leading-relaxed ${isDark ? 'text-white/75' : 'text-[#8C8880]'}`}>
                  {card.description}
                </p>
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Card Detail Modal */}
      {selectedCard && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelectedCard(null)}
        >
          <div
            className="bg-[#FAF9F5] border border-[#D9D7D0] rounded-[32px] max-w-lg w-full p-8 shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedCard(null)}
              aria-label="Close module details"
              className="absolute top-6 right-6 w-9 h-9 rounded-full bg-[#E9E8E4] flex items-center justify-center text-[#1B1B1B] hover:bg-[#D9D7D0] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <p className="text-xs font-semibold text-[#8C8880] mb-2">{selectedCard.moduleTag}</p>
            <h3 className="text-2xl font-bold text-[#1B1B1B] mb-4">{selectedCard.title}</h3>
            <p className="text-[15px] text-[#1B1B1B]/80 leading-relaxed mb-6">
              {selectedCard.details}
            </p>
            <div className="space-y-2.5 pt-4 border-t border-[#D9D7D0]">
              {selectedCard.highlights.map((item) => (
                <div key={item} className="flex items-center gap-2.5 text-sm text-[#1B1B1B]">
                  <Check className="w-4 h-4 text-[#FF416C] shrink-0" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
