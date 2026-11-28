import { useState } from 'react';
import { motion } from 'motion/react';
import { BookOpen, RefreshCw, ShieldCheck, Sparkles } from 'lucide-react';
import { IMAGES } from '../data/flowData';
import { ResilientImage } from './ResilientImage';

const INGESTION_STAGES = [
  { label: 'PyMuPDF Text Layer', pct: 78 },
  { label: 'Tesseract OCR Fallback', pct: 92 },
  { label: 'Clustered (>0.85)', pct: 100 },
];

const PREDICTED_QUESTIONS = [
  "Explain Banker's Algorithm with safety trace · 91% chance (2019, 2021, 2023)",
  'Compare 3NF vs BCNF with lossless join · 88% chance (2020, 2022, 2023)',
  'TCP Congestion Control Slow Start · 84% chance (2018, 2021, 2023)',
];

export function CollageSection() {
  const [autoSync, setAutoSync] = useState(true);
  const [stageIndex, setStageIndex] = useState(0);
  const [predictionIndex, setPredictionIndex] = useState(0);

  const stage = INGESTION_STAGES[stageIndex];

  return (
    <section className="w-full max-w-[1728px] mx-auto relative overflow-hidden bg-[#FAF9F5] py-24 md:py-32 px-6 md:px-10">
      {/* Subtle Ambient Gradients */}
      <div
        className="absolute top-[15%] left-[20%] w-[460px] h-[460px] rounded-full pointer-events-none opacity-25 blur-3xl"
        style={{ background: 'radial-gradient(circle, #FFE2E8 0%, transparent 70%)' }}
      />
      <div
        className="absolute bottom-[10%] right-[18%] w-[420px] h-[420px] rounded-full pointer-events-none opacity-30 blur-3xl"
        style={{ background: 'radial-gradient(circle, #E0EAFC 0%, transparent 70%)' }}
      />

      {/* Desktop Floating Collage (lg+) + Responsive Grid (<lg) */}
      <div className="relative lg:min-h-[1080px] flex flex-col items-center justify-center">
        {/* Central Display Anchor */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7 }}
          className="lg:absolute lg:inset-0 flex justify-center items-center pointer-events-none py-10 lg:py-0 z-10"
        >
          <h2 className="text-[52px] sm:text-[84px] lg:text-[120px] font-bold text-[#1B1B1B] tracking-tighter leading-[0.9] text-center text-balance">
            Exam
            <br />
            Intelligence
          </h2>
        </motion.div>

        {/* Responsive Grid Wrapper on mobile/tablet, absolute positions on desktop */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 w-full max-w-4xl lg:max-w-none lg:block">
          {/* 1. Top-left: Gradient Glass Card with Interactive PYQ Ingestion Progress */}
          <button
            type="button"
            onClick={() => setStageIndex((prev) => (prev + 1) % INGESTION_STAGES.length)}
            title="Click to cycle ingestion stage"
            className="animate-float-slow text-left lg:absolute lg:left-[8%] lg:top-[6%] w-full lg:w-[340px] h-[230px] rounded-[32px] overflow-hidden bg-gradient-to-br from-[#FDE2E4]/80 via-[#FFFDF8]/70 to-[#E0EAFC]/70 backdrop-blur-2xl shadow-[0_20px_50px_rgba(0,0,0,0.06)] relative z-[5] group cursor-pointer p-6 flex flex-col justify-between hover-lift"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono uppercase tracking-wider text-[#8C8880]">
                Module A · Ingestion
              </span>
              <span className="text-[11px] font-semibold text-[#1B1B1B]/70">Tap to cycle</span>
            </div>
            <div className="bg-white/75 backdrop-blur-xl rounded-2xl p-4 shadow-sm">
              <div className="flex justify-between items-center mb-2">
                <span className="text-[10px] text-[#1B1B1B] font-bold uppercase tracking-wider">
                  {stage.label}
                </span>
                <span className="text-[11px] text-[#1B1B1B] font-bold font-mono tabular-nums">
                  {stage.pct}%
                </span>
              </div>
              <div className="w-full bg-black/10 rounded-full h-1.5 overflow-hidden">
                <div
                  className="bg-gradient-to-r from-[#FF416C] to-[#FF4B2B] h-1.5 rounded-full transition-all duration-300"
                  style={{ width: `${stage.pct}%` }}
                />
              </div>
            </div>
          </button>

          {/* 2. Top-right: Gradient Glass Card with Interactive Predicted PYQ Sparkle */}
          <div className="animate-float lg:absolute lg:right-[10%] lg:top-[8%] w-full lg:w-[300px] h-[270px] rounded-[32px] overflow-hidden bg-gradient-to-tr from-[#E0EAFC]/80 via-[#F4F3EF]/80 to-[#FFE5EC]/75 backdrop-blur-2xl shadow-[0_20px_50px_rgba(0,0,0,0.06)] relative z-[5] group p-6 flex flex-col justify-between hover-lift">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono uppercase tracking-wider text-[#8C8880]">
                G1 Predictor
              </span>
              <button
                type="button"
                onClick={() => setPredictionIndex((prev) => (prev + 1) % PREDICTED_QUESTIONS.length)}
                aria-label="Cycle predicted high-probability UTU question"
                className="w-9 h-9 rounded-full bg-white/75 backdrop-blur-md flex items-center justify-center shadow-sm hover:bg-white transition-colors cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-[#FF416C]" />
              </button>
            </div>
            <div className="bg-white/75 backdrop-blur-xl rounded-2xl p-4 shadow-sm">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#8C8880] mb-1">
                G1 Next-Exam Forecast
              </p>
              <p className="text-xs font-semibold text-[#1B1B1B] leading-snug">
                {PREDICTED_QUESTIONS[predictionIndex]}
              </p>
            </div>
          </div>

          {/* 3. Mid-left: Interactive UTU Corpus Auto-Sync Toggle (Borderless Glass) */}
          <div className="lg:absolute lg:left-[5%] lg:top-[44%] w-full lg:w-[270px] rounded-[28px] overflow-hidden bg-white/65 backdrop-blur-3xl shadow-[0_12px_40px_rgba(0,0,0,0.07)] flex flex-col p-5 relative z-20">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-semibold text-[#1B1B1B]">UTU Corpus Sync</span>
              <button
                type="button"
                role="switch"
                aria-checked={autoSync}
                aria-label="Toggle UTU Corpus Sync"
                onClick={() => setAutoSync((prev) => !prev)}
                className={`w-11 h-6 rounded-full relative transition-colors duration-200 cursor-pointer ${autoSync ? 'bg-[#181818]' : 'bg-[#BDBAB2]'
                  }`}
              >
                <span
                  className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm transition-transform duration-200 ${autoSync ? 'right-1 translate-x-0' : 'left-1 translate-x-0'
                    }`}
                />
              </button>
            </div>
            <div className="flex items-center gap-3">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center shadow-md transition-colors ${autoSync
                  ? 'bg-gradient-to-tr from-[#FF416C] to-[#FF4B2B]'
                  : 'bg-[#8C8880]'
                  }`}
              >
                <RefreshCw className="w-4 h-4 text-white" />
              </div>
              <div className="flex flex-col">
                <span className="text-[11px] font-bold text-[#1B1B1B]">Supabase pgvector</span>
                <span className="text-[12px] text-[#8C8880] leading-tight">
                  {autoSync ? 'Connected · CSE Sem 5' : 'Sync paused'}
                </span>
              </div>
            </div>
          </div>

          {/* 4. Mid-right: Mock Protocol Glass Card */}
          <div className="lg:absolute lg:right-[7%] lg:top-[51%] w-full lg:w-[320px] h-[200px] rounded-[32px] overflow-hidden bg-gradient-to-br from-[#181818] via-[#262523] to-[#3A282B] text-white backdrop-blur-2xl shadow-2xl relative z-[5] p-6 flex flex-col justify-between">
            <div className="bg-white/15 backdrop-blur-xl px-3.5 py-1.5 rounded-full self-start flex items-center gap-2">
              <ShieldCheck className="w-3.5 h-3.5 text-white" />
              <span className="text-[10px] font-bold text-white uppercase tracking-wider">
                Mock Protocol
              </span>
            </div>
            <div>
              <p className="text-sm font-semibold text-white mb-1">Server-Authoritative Timers</p>
              <p className="text-xs text-white/65">Shuffled options, 5s grace &amp; tab-switch integrity tracking.</p>
            </div>
          </div>

          {/* 5. Bottom-left: Grounded RAG Citations Glass Card */}
          <div className="lg:absolute lg:left-[14%] lg:top-[73%] w-full lg:w-[370px] h-[210px] rounded-[32px] overflow-hidden bg-gradient-to-tr from-[#F0EFEB]/90 via-[#FFFDF8]/80 to-[#FFE8EC]/70 backdrop-blur-2xl shadow-[0_20px_50px_rgba(0,0,0,0.07)] relative z-[5] p-6 flex flex-col justify-between">
            <div className="bg-white/75 backdrop-blur-xl px-4 py-1.5 rounded-full self-start shadow-sm flex items-center gap-2">
              <BookOpen className="w-3.5 h-3.5 text-[#1B1B1B]" />
              <span className="text-[10px] font-bold text-[#1B1B1B] uppercase tracking-wider">
                Syllabus Citations
              </span>
            </div>
            <div>
              <p className="text-sm font-semibold text-[#1B1B1B] mb-1">Zero Hallucination Guarantee</p>
              <p className="text-xs text-[#8C8880]">Every explanation links directly to [CS501_Unit3_Notes.pdf, p. 14].</p>
            </div>
          </div>

          {/* 6. Floating Student Profile Quote (Kept as single crisp avatar) */}
          <div className="sm:col-span-2 lg:col-span-1 lg:absolute lg:left-[44%] lg:top-[82%] w-full lg:w-max bg-white/70 backdrop-blur-3xl rounded-[24px] flex items-center gap-4 p-3.5 shadow-[0_12px_40px_rgba(0,0,0,0.08)] relative z-20">
            <div className="w-10 h-10 rounded-full bg-[#E9E8E4] overflow-hidden shadow-sm shrink-0">
              <ResilientImage
                src={IMAGES.avatarFounder}
                alt="Himani Pathak"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex flex-col pr-4">
              <span className="text-[11px] text-[#1B1B1B] font-bold">
                Himani Pathak · CSE Sem 5
              </span>
              <span className="text-[13px] text-[#1B1B1B]/80 leading-tight">
                Top 10 expected PYQs nailed 80% of our paper!
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
