import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, X } from 'lucide-react';
import { ML_PIPELINE_MODELS, UPDATES_ARTICLES, UpdateArticle } from '../data/flowData';

const ARTICLE_GRADIENTS = [
  'bg-gradient-to-br from-[#FFE5EC] via-[#FAF9F5] to-[#E0EAFC]',
  'bg-gradient-to-br from-[#181818] via-[#262523] to-[#3B262B] text-white',
  'bg-gradient-to-br from-[#E9E8E4] via-[#F4F3EF] to-[#FDE2E4]',
];

export function UpdatesSection() {
  const [selectedArticle, setSelectedArticle] = useState<UpdateArticle | null>(null);
  const [showAllArchitecture, setShowAllArchitecture] = useState(false);

  return (
    <section id="updates" className="py-24 md:py-[120px] px-6 md:px-10 max-w-[1728px] mx-auto bg-[#FAF9F5]">
      <div className="flex justify-between items-end mb-12 gap-4">
        <h2 className="text-[32px] font-bold tracking-tight text-[#1B1B1B]">Inside FLOW</h2>
        <button
          type="button"
          onClick={() => setShowAllArchitecture(true)}
          className="text-sm font-bold border-b border-[#181818] text-[#1B1B1B] pb-1 hover:text-[#FF416C] hover:border-[#FF416C] transition-colors cursor-pointer whitespace-nowrap"
        >
          View Architecture
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
        {UPDATES_ARTICLES.map((article, idx) => {
          const isDark = idx === 1;
          return (
            <motion.button
              key={article.id}
              type="button"
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: idx * 0.08 }}
              whileHover={{ y: -4 }}
              onClick={() => setSelectedArticle(article)}
              className="group text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#181818] rounded-[32px]"
            >
              <div
                className={`w-full h-[300px] md:h-[340px] rounded-[32px] mb-5 p-7 flex flex-col justify-between overflow-hidden shadow-[0_12px_40px_rgba(0,0,0,0.05)] ${ARTICLE_GRADIENTS[idx % ARTICLE_GRADIENTS.length]}`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`text-[11px] font-mono px-3 py-1 rounded-full backdrop-blur-md ${
                      isDark ? 'bg-white/10 text-white/80' : 'bg-white/75 text-[#1B1B1B]/75'
                    }`}
                  >
                    {article.date}
                  </span>
                  <span
                    className={`w-9 h-9 rounded-full backdrop-blur-md flex items-center justify-center transition-colors ${
                      isDark
                        ? 'bg-white/15 text-white group-hover:bg-white group-hover:text-[#181818]'
                        : 'bg-white/75 text-[#1B1B1B] group-hover:bg-[#181818] group-hover:text-white'
                    }`}
                  >
                    <ArrowUpRight className="w-4 h-4" />
                  </span>
                </div>

                <div className="space-y-2">
                  {article.metrics.slice(0, 2).map((m) => (
                    <div
                      key={m.label}
                      className={`flex items-center justify-between text-xs px-3.5 py-2 rounded-xl backdrop-blur-md ${
                        isDark ? 'bg-white/10 text-white' : 'bg-white/70 text-[#1B1B1B]'
                      }`}
                    >
                      <span className={isDark ? 'text-white/65' : 'text-[#8C8880]'}>{m.label}</span>
                      <span className="font-mono font-semibold">{m.value}</span>
                    </div>
                  ))}
                </div>
              </div>
              <p className="text-xs text-[#8C8880] font-medium mb-2">
                {article.category}
              </p>
              <h4 className="text-xl font-bold text-[#1B1B1B] group-hover:text-[#FF416C] transition-colors">
                {article.title}
              </h4>
            </motion.button>
          );
        })}
      </div>

      {/* Article Reader Modal */}
      {selectedArticle && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelectedArticle(null)}
        >
          <div
            className="bg-[#FAF9F5] border border-[#D9D7D0] rounded-[32px] max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 md:p-10 shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedArticle(null)}
              aria-label="Close article"
              className="absolute top-6 right-6 w-9 h-9 rounded-full bg-[#E9E8E4] flex items-center justify-center text-[#1B1B1B] hover:bg-[#D9D7D0] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <p className="text-xs text-[#8C8880] font-semibold mb-2">
              {selectedArticle.category} · {selectedArticle.date}
            </p>
            <h3 className="text-2xl md:text-3xl font-bold text-[#1B1B1B] mb-4 pr-8">
              {selectedArticle.title}
            </h3>
            <p className="text-base text-[#1B1B1B]/80 font-medium mb-6 leading-relaxed">
              {selectedArticle.summary}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6 p-4 bg-[#F0EFEB] rounded-2xl">
              {selectedArticle.metrics.map((m) => (
                <div key={m.label}>
                  <p className="text-[11px] text-[#8C8880] mb-0.5">{m.label}</p>
                  <p className="text-sm font-bold text-[#1B1B1B] tabular-nums">{m.value}</p>
                </div>
              ))}
            </div>

            <div className="space-y-4">
              {selectedArticle.body.map((para, i) => (
                <p key={i} className="text-[15px] text-[#1B1B1B]/85 leading-relaxed">
                  {para}
                </p>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Full System Architecture & ML Layer Modal */}
      {showAllArchitecture && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowAllArchitecture(false)}
        >
          <div
            className="bg-[#FAF9F5] border border-[#D9D7D0] rounded-[32px] max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6 md:p-10 shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setShowAllArchitecture(false)}
              aria-label="Close architecture overview"
              className="absolute top-6 right-6 w-9 h-9 rounded-full bg-[#E9E8E4] flex items-center justify-center text-[#1B1B1B] hover:bg-[#D9D7D0] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <p className="text-xs font-semibold text-[#8C8880] mb-2">
              OVERCLOCK 26’ · PS: SW-OI-1 · Team Prism
            </p>
            <h3 className="text-2xl md:text-3xl font-bold text-[#1B1B1B] mb-3">
              FLOW System & Custom ML Architecture
            </h3>
            <p className="text-[15px] text-[#8C8880] mb-6 leading-relaxed">
              Next.js & React frontend connected to a FastAPI backend on Render, Supabase Postgres + pgvector, and Google Gemini API. Gemini handles language; our 6 custom CPU models handle exam decisions.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
              {ML_PIPELINE_MODELS.map((model) => (
                <div
                  key={model.code}
                  className="p-4 rounded-2xl bg-[#FFFDF8] border border-[#D9D7D0]/70"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-bold text-[#1B1B1B]">
                      {model.code} · {model.name}
                    </span>
                  </div>
                  <p className="text-xs text-[#1B1B1B]/80 mb-1">{model.task}</p>
                  <p className="text-[11px] font-mono text-[#8C8880]">{model.approach}</p>
                </div>
              ))}
            </div>

            <div className="p-4 rounded-2xl bg-[#181818] text-[#FAF9F5] text-xs font-mono leading-relaxed overflow-x-auto">
              <p className="text-white/60 mb-1">Core FastAPI Endpoints & Data Flow:</p>
              <p>POST /documents/upload · GET /subjects/:id/insights · POST /chat</p>
              <p>POST /quiz/generate · POST /tests/:id/start · GET /leaderboard</p>
              <p>GET /ml/importance · POST /ml/classify-question · GET /ml/readiness/:user_id</p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
