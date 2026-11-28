import { FormEvent, useEffect, useState } from 'react';
import { Award, CheckCircle2, Clock, ShieldAlert, Trophy, X } from 'lucide-react';
import { PRACTICE_QUESTIONS, SAMPLE_LEADERBOARD } from '../data/flowData';

interface OnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onStartQuiz: () => void;
}

export function OnboardingModal({ isOpen, onClose, onStartQuiz }: OnboardingModalProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [branch, setBranch] = useState('B.Tech CSE');
  const [semester, setSemester] = useState('Sem 5');
  const [section, setSection] = useState('A');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter your name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid student or personal email.');
      return;
    }
    setError('');
    setSubmitted(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-[#FAF9F5] border border-[#D9D7D0] rounded-[32px] max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 md:p-10 shadow-2xl relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close onboarding modal"
          className="absolute top-6 right-6 w-9 h-9 rounded-full bg-[#E9E8E4] flex items-center justify-center text-[#1B1B1B] hover:bg-[#D9D7D0] transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {!submitted ? (
          <>
            <p className="text-xs font-semibold text-[#8C8880] mb-2">
              UTU Workspace · Auto-Join Branch & Section
            </p>
            <h3 className="text-2xl md:text-3xl font-bold text-[#1B1B1B] mb-2">
              Enter your UTU study flow
            </h3>
            <p className="text-sm text-[#8C8880] mb-6 leading-relaxed">
              Pick your branch, semester, and section to unlock ranked PYQ clusters, grounded notes, and your section leaderboard.
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#1B1B1B] mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Aarav Negi"
                  className="w-full px-4 py-3 rounded-xl bg-[#FFFDF8] border border-[#D9D7D0] text-sm text-[#1B1B1B] focus:outline-none focus:border-[#181818]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1B1B1B] mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@utu.ac.in"
                  className="w-full px-4 py-3 rounded-xl bg-[#FFFDF8] border border-[#D9D7D0] text-sm text-[#1B1B1B] focus:outline-none focus:border-[#181818]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#1B1B1B] mb-1.5">
                    Branch
                  </label>
                  <select
                    value={branch}
                    onChange={(e) => setBranch(e.target.value)}
                    className="w-full px-3 py-3 rounded-xl bg-[#FFFDF8] border border-[#D9D7D0] text-sm text-[#1B1B1B] focus:outline-none focus:border-[#181818]"
                  >
                    <option>B.Tech CSE</option>
                    <option>B.Tech ECE</option>
                    <option>B.Tech ME</option>
                    <option>B.Tech Civil</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#1B1B1B] mb-1.5">
                    Semester
                  </label>
                  <select
                    value={semester}
                    onChange={(e) => setSemester(e.target.value)}
                    className="w-full px-3 py-3 rounded-xl bg-[#FFFDF8] border border-[#D9D7D0] text-sm text-[#1B1B1B] focus:outline-none focus:border-[#181818]"
                  >
                    <option>Sem 3</option>
                    <option>Sem 4</option>
                    <option>Sem 5</option>
                    <option>Sem 6</option>
                    <option>Sem 7</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#1B1B1B] mb-1.5">
                    Section
                  </label>
                  <select
                    value={section}
                    onChange={(e) => setSection(e.target.value)}
                    className="w-full px-3 py-3 rounded-xl bg-[#FFFDF8] border border-[#D9D7D0] text-sm text-[#1B1B1B] focus:outline-none focus:border-[#181818]"
                  >
                    <option>A</option>
                    <option>B</option>
                    <option>C</option>
                  </select>
                </div>
              </div>

              {error && <p className="text-xs font-medium text-[#FF416C]">{error}</p>}

              <button
                type="submit"
                className="w-full h-11 rounded-full bg-[#181818] text-[#FAF9F5] text-xs font-bold uppercase tracking-wider hover:bg-[#181818]/90 transition-colors cursor-pointer"
              >
                Join {branch} · {semester} · Sec {section}
              </button>
            </form>
          </>
        ) : (
          <div>
            <div className="flex items-center gap-3 mb-4">
              <CheckCircle2 className="w-7 h-7 text-[#181818]" />
              <div>
                <h3 className="text-xl font-bold text-[#1B1B1B]">
                  Welcome, {name}
                </h3>
                <p className="text-xs text-[#8C8880]">
                  Auto-joined {branch} · {semester} · Section {section}
                </p>
              </div>
            </div>

            <div className="bg-[#F0EFEB] rounded-2xl p-4 mb-5">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold text-[#1B1B1B] flex items-center gap-1.5">
                  <Trophy className="w-4 h-4 text-[#FF416C]" /> Section Leaderboard Preview
                </span>
                <span className="text-[11px] font-mono text-[#8C8880]">Weekly Board</span>
              </div>
              <div className="space-y-2">
                {SAMPLE_LEADERBOARD.map((row) => (
                  <div
                    key={row.rank}
                    className="flex items-center justify-between text-xs py-1.5 border-b border-[#D9D7D0]/60 last:border-0"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono font-bold w-5 tabular-nums">#{row.rank}</span>
                      <span className="font-semibold text-[#1B1B1B]">{row.name}</span>
                      <span className="text-[#8C8880]">{row.badge}</span>
                    </div>
                    <span className="font-mono font-bold tabular-nums text-[#1B1B1B]">
                      {row.xp} XP
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onStartQuiz();
                }}
                className="flex-1 h-11 rounded-full bg-[#181818] text-[#FAF9F5] text-xs font-bold uppercase tracking-wider hover:bg-[#181818]/90 transition-colors cursor-pointer"
              >
                Take Daily 3-Q Sprint
              </button>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  onClose();
                }}
                className="px-6 h-11 rounded-full border border-[#D9D7D0] text-[#1B1B1B] text-xs font-bold uppercase tracking-wider hover:bg-[#E9E8E4] transition-colors cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

interface QuickPracticeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function QuickPracticeModal({ isOpen, onClose }: QuickPracticeModalProps) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(180);
  const [tabSwitches, setTabSwitches] = useState(0);

  useEffect(() => {
    if (!isOpen || submitted) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setSubmitted(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isOpen, submitted]);

  useEffect(() => {
    if (!isOpen || submitted) return;
    const onVisChange = () => {
      if (document.hidden) {
        setTabSwitches((prev) => prev + 1);
      }
    };
    document.addEventListener('visibilitychange', onVisChange);
    return () => document.removeEventListener('visibilitychange', onVisChange);
  }, [isOpen, submitted]);

  if (!isOpen) return null;

  const q = PRACTICE_QUESTIONS[currentIdx];
  const score = PRACTICE_QUESTIONS.reduce(
    (acc, item) => acc + (answers[item.id] === item.correctIndex ? 1 : 0),
    0
  );
  const mins = Math.floor(secondsLeft / 60);
  const secs = String(secondsLeft % 60).padStart(2, '0');

  const handleReset = () => {
    setCurrentIdx(0);
    setAnswers({});
    setSubmitted(false);
    setSecondsLeft(180);
    setTabSwitches(0);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-[#FAF9F5] border border-[#D9D7D0] rounded-[32px] max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 md:p-10 shadow-2xl relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close practice quiz"
          className="absolute top-6 right-6 w-9 h-9 rounded-full bg-[#E9E8E4] flex items-center justify-center text-[#1B1B1B] hover:bg-[#D9D7D0] transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {!submitted ? (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-6 pr-10">
              <div>
                <p className="text-xs font-semibold text-[#8C8880]">
                  {q.subject} · {q.unit}
                </p>
                <p className="text-[11px] font-mono text-[#FF416C]">{q.source}</p>
              </div>
              <div className="flex items-center gap-3 text-xs font-mono tabular-nums">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F0EFEB] text-[#1B1B1B] font-semibold">
                  <Clock className="w-3.5 h-3.5" /> {mins}:{secs}
                </span>
                <span className="text-[#8C8880]">
                  {currentIdx + 1}/{PRACTICE_QUESTIONS.length}
                </span>
              </div>
            </div>

            {tabSwitches > 0 && (
              <div className="mb-4 p-3 rounded-xl bg-[#FF416C]/10 border border-[#FF416C]/30 flex items-center gap-2 text-xs text-[#1B1B1B]">
                <ShieldAlert className="w-4 h-4 text-[#FF416C] shrink-0" />
                <span>
                  Protocol notice: {tabSwitches} tab switch{tabSwitches > 1 ? 'es' : ''} logged to attempts.flags (5+ flags exclude leaderboard XP).
                </span>
              </div>
            )}

            <h3 className="text-lg md:text-xl font-bold text-[#1B1B1B] mb-5 leading-snug">
              {q.question}
            </h3>

            <div className="space-y-2.5 mb-6">
              {q.options.map((opt, idx) => {
                const selected = answers[q.id] === idx;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: idx }))}
                    className={`w-full text-left px-4 py-3.5 rounded-2xl border text-sm transition-all cursor-pointer ${
                      selected
                        ? 'bg-[#181818] text-[#FAF9F5] border-[#181818] font-medium'
                        : 'bg-[#FFFDF8] text-[#1B1B1B] border-[#D9D7D0] hover:bg-[#F0EFEB]'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                className="px-5 h-10 rounded-full border border-[#D9D7D0] text-xs font-semibold text-[#1B1B1B] disabled:opacity-40 cursor-pointer"
              >
                Previous
              </button>
              {currentIdx < PRACTICE_QUESTIONS.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setCurrentIdx((i) => i + 1)}
                  className="px-6 h-10 rounded-full bg-[#181818] text-[#FAF9F5] text-xs font-bold uppercase tracking-wider cursor-pointer"
                >
                  Next Question
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setSubmitted(true)}
                  className="px-6 h-10 rounded-full bg-gradient-to-r from-[#FF416C] to-[#FF4B2B] text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
                >
                  Submit Test
                </button>
              )}
            </div>
          </>
        ) : (
          <div>
            <div className="flex items-center gap-3 mb-4">
              <Award className="w-7 h-7 text-[#FF416C]" />
              <div>
                <h3 className="text-2xl font-bold text-[#1B1B1B] tabular-nums">
                  Score: {score}/{PRACTICE_QUESTIONS.length} · +{20 + score * 10} XP
                </h3>
                <p className="text-xs text-[#8C8880]">
                  Integrity Flags: {tabSwitches} tab switches · Status:{' '}
                  {tabSwitches >= 5 ? 'Flagged' : 'Verified for Leaderboard'}
                </p>
              </div>
            </div>

            <div className="space-y-3 mb-6">
              {PRACTICE_QUESTIONS.map((item) => {
                const picked = answers[item.id];
                const isCorrect = picked === item.correctIndex;
                return (
                  <div
                    key={item.id}
                    className="p-4 rounded-2xl bg-[#FFFDF8] border border-[#D9D7D0]/80"
                  >
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-semibold text-[#8C8880]">{item.subject}</span>
                      <span
                        className={`font-bold ${
                          isCorrect ? 'text-emerald-700' : 'text-[#FF416C]'
                        }`}
                      >
                        {isCorrect ? 'Correct' : 'Revise Topic'}
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-[#1B1B1B] mb-1.5">{item.question}</p>
                    <p className="text-xs text-[#8C8880] leading-relaxed mb-1">{item.explanation}</p>
                    <p className="text-[11px] font-mono text-[#1B1B1B]/70">
                      Source: [{item.citation}]
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={handleReset}
                className="flex-1 h-11 rounded-full bg-[#181818] text-[#FAF9F5] text-xs font-bold uppercase tracking-wider cursor-pointer"
              >
                Retake Unscored
              </button>
              <button
                type="button"
                onClick={onClose}
                className="px-6 h-11 rounded-full border border-[#D9D7D0] text-xs font-bold uppercase tracking-wider text-[#1B1B1B] cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

interface InfoModalProps {
  title: string;
  body: string;
  onClose: () => void;
}

export function InfoModal({ title, body, onClose }: InfoModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-[#FAF9F5] border border-[#D9D7D0] rounded-[32px] max-w-md w-full p-8 shadow-2xl relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-6 right-6 w-9 h-9 rounded-full bg-[#E9E8E4] flex items-center justify-center text-[#1B1B1B] hover:bg-[#D9D7D0] transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
        <h3 className="text-xl font-bold text-[#1B1B1B] mb-3 pr-8">{title}</h3>
        <p className="text-sm text-[#8C8880] leading-relaxed">{body}</p>
      </div>
    </div>
  );
}
