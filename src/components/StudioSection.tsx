import { useState } from 'react';
import { motion } from 'motion/react';
import { BookOpen, Sparkles } from 'lucide-react';
import { STUDIO_PRESETS, StudioModePreset } from '../data/flowData';

const STUDIO_PILLARS = [
  {
    id: 'rag',
    title: 'Syllabus-Grounded RAG',
    description:
      'Every explanation is retrieved exclusively from your branch and subject corpus with page-level source chips and zero hallucination.',
  },
  {
    id: 'modes',
    title: 'Targeted Answer Modes',
    description:
      'Switch cleanly between Explain Simply, 2-mark definitions, 10-mark derivations, formula sheets, and last-night cheat sheets.',
  },
  {
    id: 'mocks',
    title: 'UTU-Pattern Mock Exams',
    description:
      'Timed Sections A, B, and C with server-authoritative timers, shuffled options, tab-switch integrity checks, and rubric grading.',
  },
  {
    id: 'readiness',
    title: 'Weak-Topic & Readiness Score',
    description:
      'G5 predicts your subject readiness from 0–100 and surfaces your weakest 3 topics with deep links straight to revision notes.',
  },
];

export function StudioSection() {
  const [activePillar, setActivePillar] = useState(0);
  const [activePreset, setActivePreset] = useState<StudioModePreset>(STUDIO_PRESETS[0]);
  const [customPrompt, setCustomPrompt] = useState(STUDIO_PRESETS[0].prompt);
  const [showOutput, setShowOutput] = useState(true);

  const handleSelectPreset = (preset: StudioModePreset) => {
    setActivePreset(preset);
    setCustomPrompt(preset.prompt);
    setShowOutput(true);
  };

  const handleGenerate = () => {
    setShowOutput(true);
  };

  return (
    <section id="tutor" className="py-24 md:py-[120px] px-6 md:px-10 max-w-[1728px] mx-auto bg-[#FAF9F5]">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-[100px] items-center">
        {/* Left Feature List */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col justify-center h-full max-w-lg order-2 lg:order-1"
        >
          <h3 className="text-[32px] leading-[1.15] mb-12 font-bold tracking-tight text-[#1B1B1B] text-balance">
            Master every syllabus
            <br />
            unit in minutes.
          </h3>

          <div className="relative pl-8 border-l-[3px] border-[#D9D7D0] space-y-9">
            <div
              className="absolute left-[-3px] w-[3px] h-1/4 bg-gradient-to-b from-[#FF416C] to-[#FF4B2B] transition-transform duration-300 ease-out"
              style={{ transform: `translateY(${activePillar * 100}%)` }}
            />

            {STUDIO_PILLARS.map((pillar, idx) => {
              const isActive = activePillar === idx;
              return (
                <button
                  key={pillar.id}
                  type="button"
                  onClick={() => setActivePillar(idx)}
                  onMouseEnter={() => setActivePillar(idx)}
                  className={`block text-left w-full transition-opacity duration-200 cursor-pointer ${
                    isActive ? 'opacity-100' : 'opacity-60 hover:opacity-100'
                  }`}
                >
                  <h4 className="text-xl font-bold mb-2 text-[#1B1B1B]">{pillar.title}</h4>
                  <p className="text-[15px] text-[#8C8880] leading-relaxed">{pillar.description}</p>
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* Right Interactive FLOW AI Tutor Card */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="bg-gradient-to-tr from-[#E0EAFC]/85 via-[#F4F3EF]/75 to-[#FFE5EC]/70 backdrop-blur-xl rounded-[32px] md:rounded-[40px] p-5 md:p-10 min-h-[540px] lg:h-[700px] flex items-center justify-center relative overflow-hidden shadow-inner order-1 lg:order-2"
        >
          <div className="w-full max-w-lg bg-white/75 backdrop-blur-2xl rounded-3xl shadow-[0_24px_60px_rgba(0,0,0,0.07)] p-6 md:p-8">
            <div className="flex items-center justify-between gap-3 mb-5">
              <div className="flex items-center gap-2.5">
                <div className="w-[24px] h-[24px] rounded-full border border-[#181818] flex items-center justify-center shrink-0">
                  <span className="text-[#181818] font-bold text-[10px] leading-none">F</span>
                </div>
                <span className="text-xs font-bold text-[#8C8880] tracking-wider uppercase">
                  FLOW AI TUTOR
                </span>
              </div>
              <span className="text-[11px] text-[#8C8880] font-medium">Grounded RAG</span>
            </div>

            {/* Interactive Answer Mode Tabs */}
            <div className="flex flex-wrap gap-1.5 mb-4">
              {STUDIO_PRESETS.map((preset) => {
                const selected = preset.id === activePreset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleSelectPreset(preset)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      selected
                        ? 'bg-[#181818] text-[#FAF9F5]'
                        : 'bg-white/70 text-[#1B1B1B] hover:bg-white'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>

            {/* Editable Prompt Box */}
            <div className="bg-white/75 backdrop-blur-md rounded-2xl p-3.5 mb-4 border border-white/60 shadow-sm">
              <textarea
                rows={2}
                value={customPrompt}
                onChange={(e) => setCustomPrompt(e.target.value)}
                aria-label="Ask FLOW Tutor from your UTU notes"
                className="w-full bg-transparent text-[14px] text-[#1B1B1B] leading-snug resize-none focus:outline-none"
              />
            </div>

            {/* Cited Output Preview */}
            {showOutput && (
              <div className="bg-[#FAF9F5]/95 rounded-2xl p-4 border border-[#D9D7D0]/60 mb-4 text-left">
                <p className="text-xs font-bold text-[#1B1B1B] mb-2">{activePreset.answerTitle}</p>
                <ul className="space-y-1.5 mb-3">
                  {activePreset.keyPoints.map((pt, i) => (
                    <li key={i} className="text-xs text-[#1B1B1B]/85 leading-relaxed flex gap-2">
                      <span className="text-[#FF416C] font-bold shrink-0">•</span>
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
                <p className="text-[11px] text-[#8C8880] mb-2.5">
                  <strong className="text-[#1B1B1B]">Exam Tip:</strong> {activePreset.examTip}
                </p>
                <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#8C8880] pt-2 border-t border-[#D9D7D0]/50">
                  <span className="inline-flex items-center gap-1 font-semibold text-[#1B1B1B]">
                    <BookOpen className="w-3 h-3" /> Sources:
                  </span>
                  {activePreset.citations.map((cite, idx) => (
                    <span key={cite} className="font-mono text-[10px]">
                      [{cite}]{idx < activePreset.citations.length - 1 ? ' ·' : ''}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="flex items-center justify-between">
              <span className="text-[11px] text-[#8C8880]">
                Low confidence triggers strict fallback
              </span>
              <button
                type="button"
                onClick={handleGenerate}
                aria-label="Generate cited answer"
                className="inline-flex items-center gap-2 px-4 h-9 rounded-full bg-gradient-to-r from-[#FF416C] to-[#FF4B2B] text-white text-xs font-semibold shadow-md hover:opacity-95 transition-opacity cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Cite & Explain</span>
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
