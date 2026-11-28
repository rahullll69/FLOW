import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { FileSpreadsheet, Sparkles, Printer, Play, Clock, Award, BookOpen } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { api } from '../lib/api';
import { getLocalUser } from '../lib/flowService';
import {
  AIML_CURRICULUM,
  getSemestersForYear,
  getSubjectsForSemester,
  getYearForSemester,
} from '../data/aimlCurriculum';

interface PaperPart {
  id: string;
  subject: string;
  unit: string;
  section: string;
  marks: number;
  text: string;
  source: 'pyq' | 'ai';
  citation: string;
  probability: string;
}

interface PaperQuestion {
  qNumber: number;
  choiceRule: string;
  marksEach: number;
  totalMarks: number;
  parts: PaperPart[];
}

interface SamplePaper {
  title: string;
  subtitle: string;
  duration: string;
  maxMarks: number;
  pattern: 'A' | 'B';
  generatedAt: string;
  questions: PaperQuestion[];
}

export default function SamplePaperPage() {
  const localUser = getLocalUser();
  const lockedYear = localUser?.semester ? getYearForSemester(localUser.semester) : null;
  const visibleYears = lockedYear
    ? AIML_CURRICULUM.filter((y) => y.id === lockedYear)
    : AIML_CURRICULUM;
  const defaultSub =
    (localUser?.semester && getSubjectsForSemester(localUser.semester)[0]?.name) ||
    visibleYears[0]?.semesters[0]?.subjects[0]?.name ||
    'Engineering Chemistry';

  const [subject, setSubject] = useState(defaultSub);
  const [pattern, setPattern] = useState<'A' | 'B'>('A');
  const [loading, setLoading] = useState(false);
  const [paper, setPaper] = useState<SamplePaper | null>(null);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleGenerate = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api<{ paper: SamplePaper }>('/api/sample-paper', {
        method: 'POST',
        body: JSON.stringify({ subject, pattern }),
      });
      setPaper(data.paper);
    } catch (err: any) {
      setError(err.message || 'Could not generate sample paper.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen pt-24 pb-16 px-4 md:px-8">
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6 print:hidden"
        >
          <div>
            <p className="text-[11px] font-mono uppercase tracking-widest text-[#8C8880] mb-1">
              UTU Exam Pattern · Weighted PYQs + AI Grounded
            </p>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-[#1B1B1B]">
              Sample Paper Generator
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="px-3.5 py-2 rounded-xl bg-white/85 text-xs font-medium text-[#1B1B1B] shadow-[0_2px_10px_rgba(0,0,0,0.04)] cursor-pointer focus:outline-none max-w-[240px]"
            >
              {visibleYears.map((yr) =>
                getSemestersForYear(yr.id).map((sem) => (
                  <optgroup key={sem.id} label={`${yr.label} · ${sem.label}`}>
                    {sem.subjects.map((s) => (
                      <option key={`${sem.id}-${s.code}-${s.name}`} value={s.name}>
                        {s.name} ({s.code})
                      </option>
                    ))}
                  </optgroup>
                ))
              )}
            </select>

            {/* Pattern Selector */}
            <div className="flex rounded-xl overflow-hidden border border-[#E5E3DD]">
              <button
                type="button"
                onClick={() => setPattern('A')}
                className={`px-3 py-2 text-xs font-semibold cursor-pointer transition-colors ${
                  pattern === 'A'
                    ? 'bg-[#181818] text-white'
                    : 'bg-white text-[#8C8880] hover:text-[#1B1B1B]'
                }`}
              >
                Pattern A
              </button>
              <button
                type="button"
                onClick={() => setPattern('B')}
                className={`px-3 py-2 text-xs font-semibold cursor-pointer transition-colors ${
                  pattern === 'B'
                    ? 'bg-[#181818] text-white'
                    : 'bg-white text-[#8C8880] hover:text-[#1B1B1B]'
                }`}
              >
                Pattern B
              </button>
            </div>

            <button
              type="button"
              onClick={handleGenerate}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#181818] text-white text-xs font-semibold hover:bg-[#181818]/85 disabled:opacity-50 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              {loading ? 'Generating...' : 'Generate UTU Paper'}
            </button>
          </div>
        </motion.div>

        {/* Pattern Info */}
        <div className="mb-5 px-4 py-3 rounded-xl bg-white/60 backdrop-blur-xl shadow-[0_2px_10px_rgba(0,0,0,0.03)] text-xs text-[#4B4B4B] print:hidden">
          {pattern === 'A' ? (
            <>
              <span className="font-semibold text-[#1B1B1B]">Even Sem Pattern:</span>{' '}
              Q1-Q2 → 6 parts × 5 marks (attempt any 4) · Q3-Q5 → 3 parts × 10 marks (attempt any 2) · Total: 100 marks
            </>
          ) : (
            <>
              <span className="font-semibold text-[#1B1B1B]">Odd Sem Pattern:</span>{' '}
              Q1-Q5 → 3 parts × 10 marks each (attempt any 2, some split 5+5) · Total: 100 marks
            </>
          )}
        </div>

        {error && (
          <div className="mb-4 px-4 py-3 rounded-xl bg-red-50 text-red-700 text-xs">{error}</div>
        )}

        <AnimatePresence mode="wait">
          {!paper ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="bg-white/70 backdrop-blur-xl rounded-2xl p-12 text-center shadow-[0_8px_32px_rgba(0,0,0,0.04)]"
            >
              <div className="w-12 h-12 rounded-2xl bg-[#F0F1F6] flex items-center justify-center mx-auto mb-3">
                <FileSpreadsheet className="w-5 h-5 text-[#1B1B1B]" />
              </div>
              <h2 className="text-base font-bold text-[#1B1B1B] mb-1">Generate a full UTU-pattern question paper</h2>
              <p className="text-xs text-[#8C8880] max-w-md mx-auto mb-5">
                Combines high-probability Past Year Questions with AI-generated questions grounded in your notes — following the real UTU paper structure.
              </p>
              <button
                type="button"
                onClick={handleGenerate}
                disabled={loading}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#181818] text-white text-xs font-semibold cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" /> Generate {subject} Paper
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="paper"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="space-y-4"
            >
              {/* Action Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 bg-white/75 backdrop-blur-xl rounded-2xl p-4 shadow-[0_4px_16px_rgba(0,0,0,0.04)] print:hidden">
                <div className="flex items-center gap-4 text-xs text-[#8C8880]">
                  <span className="inline-flex items-center gap-1 font-medium text-[#1B1B1B]">
                    <Clock className="w-3.5 h-3.5" /> {paper.duration}
                  </span>
                  <span className="inline-flex items-center gap-1 font-medium text-[#1B1B1B]">
                    <Award className="w-3.5 h-3.5" /> Max Marks: {paper.maxMarks}
                  </span>
                  <span className="px-2 py-0.5 rounded-lg bg-[#F0F1F6] text-[10px] font-semibold text-[#4B4B4B]">
                    {paper.subtitle}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F0F1F6] text-[#1B1B1B] text-xs font-semibold hover:bg-[#E5E3DD] cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" /> Download / Print PDF
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate(`/quiz?mode=mock&subject=${encodeURIComponent(subject)}`)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#181818] text-white text-xs font-semibold hover:bg-[#181818]/85 cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5" /> Attempt This Paper
                  </button>
                </div>
              </div>

              {/* Printable Exam Paper Sheet */}
              <div className="bg-white rounded-2xl p-6 sm:p-10 shadow-[0_8px_32px_rgba(0,0,0,0.04)]">
                <div className="text-center pb-6 mb-6 border-b border-[#E5E3DD]">
                  <p className="text-[11px] font-mono uppercase tracking-widest text-[#8C8880] mb-1">
                    Uttarakhand Technical University · Practice Paper
                  </p>
                  <h2 className="text-xl font-bold text-[#1B1B1B]">{paper.title}</h2>
                  <p className="text-xs text-[#8C8880] mt-0.5">{paper.subtitle}</p>
                  <div className="flex items-center justify-center gap-6 mt-2 text-xs text-[#8C8880]">
                    <span>Time: {paper.duration}</span>
                    <span>Maximum Marks: {paper.maxMarks}</span>
                  </div>
                </div>

                <div className="space-y-8">
                  {paper.questions.map((q) => (
                    <div key={q.qNumber}>
                      <div className="flex items-center justify-between mb-3 pb-1.5 border-b border-[#F0F1F6]">
                        <h3 className="text-sm font-bold text-[#1B1B1B] uppercase tracking-wide">
                          Question {q.qNumber}
                        </h3>
                        <div className="flex items-center gap-3 text-[10px] text-[#8C8880]">
                          <span className="font-semibold text-[#4B4B4B]">{q.choiceRule}</span>
                          <span>{q.parts.length} parts × {q.marksEach}M = {q.totalMarks}M</span>
                        </div>
                      </div>
                      <div className="space-y-3.5">
                        {q.parts.map((part, idx) => (
                          <div key={part.id} className="flex items-start justify-between gap-4">
                            <div className="flex gap-2.5 text-xs text-[#1B1B1B] leading-relaxed">
                              <span className="font-mono font-bold text-[#8C8880]">
                                ({String.fromCharCode(97 + idx)})
                              </span>
                              <div>
                                <p className="font-medium">{part.text}</p>
                                <div className="flex flex-wrap items-center gap-2 mt-1 print:hidden">
                                  <span className="text-[10px] font-mono text-[#8C8880] flex items-center gap-1">
                                    <BookOpen className="w-2.5 h-2.5" /> {part.unit}
                                  </span>
                                  <span
                                    className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${
                                      part.source === 'ai'
                                        ? 'bg-indigo-50 text-indigo-700'
                                        : 'bg-rose-50 text-[#FF416C]'
                                    }`}
                                  >
                                    {part.source === 'ai' ? 'AI · Notes Grounded' : `PYQ · ${part.probability}`}
                                  </span>
                                </div>
                              </div>
                            </div>
                            <span className="text-xs font-mono font-semibold text-[#8C8880] shrink-0">
                              [{part.marks}M]
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
