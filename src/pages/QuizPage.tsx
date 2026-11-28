import { useState, useEffect, useCallback } from 'react';
import { motion } from 'motion/react';
import {
  Clock, ShieldAlert, CheckCircle2, XCircle, ArrowRight,
  RotateCcw, Trophy, Zap, Flame, Sparkles, BookOpen
} from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../lib/api';
import { FormattedText } from '../components/FormattedText';

type Phase = 'config' | 'active' | 'result';
type TestType = 'practice' | 'topic' | 'mock' | 'daily';

interface ClientQuestion {
  id: string;
  subject: string;
  unit: string;
  source: string;
  question: string;
  options: string[];
  citation: string;
}

interface RelatedNoteChunk {
  id: string;
  subject: string;
  unit: string;
  citation: string;
  content: string;
}

interface ReviewItem {
  id: string;
  subject: string;
  unit: string;
  question: string;
  isCorrect: boolean;
  userChoice: number;
  correctIdx: number;
  userChoiceText: string;
  correctText: string;
  explanation: string;
  citation: string;
  relatedNotes?: RelatedNoteChunk[];
}

interface TestResult {
  attemptId: string;
  score: number;
  totalQuestions: number;
  accuracy: number;
  xpEarned: number;
  flagged: boolean;
  topicBreakdown: Record<string, { correct: number; total: number }>;
  weakTopics: string[];
  timePerQuestionSec: number;
  review: ReviewItem[];
}

export default function QuizPage() {
  const [searchParams] = useSearchParams();
  const [phase, setPhase] = useState<Phase>('config');
  const [testType, setTestType] = useState<TestType>(
    (searchParams.get('mode') as TestType) || 'practice'
  );
  const [subject, setSubject] = useState(searchParams.get('subject') || 'All');
  const [difficulty, setDifficulty] = useState('medium');
  const [dailyInfo, setDailyInfo] = useState<{ completedToday: boolean; streak: number } | null>(null);

  const [attemptId, setAttemptId] = useState<string | null>(null);
  const [questions, setQuestions] = useState<ClientQuestion[]>([]);
  const [deadlineAt, setDeadlineAt] = useState<number>(0);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [timeLeft, setTimeLeft] = useState(360);
  const [violations, setViolations] = useState(0);
  const [flagged, setFlagged] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<TestResult | null>(null);
  const [aiExplanations, setAiExplanations] = useState<Record<string, string>>({});
  const [explainingIds, setExplainingIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    api<{ completedToday: boolean; streak: number }>('/api/daily-challenge')
      .then((d) => setDailyInfo(d))
      .catch(() => {});
  }, []);

  const fetchMistakeExplanation = useCallback(async (item: ReviewItem) => {
    setExplainingIds((prev) => ({ ...prev, [item.id]: true }));
    try {
      const res = await api<{ explanation: string }>('/api/tests/explain-mistake', {
        method: 'POST',
        body: JSON.stringify({
          question: item.question,
          userChoiceText: item.userChoiceText,
          correctText: item.correctText,
          subject: item.subject,
          unit: item.unit,
          relatedNotes: item.relatedNotes || [],
        }),
      });
      if (res.explanation) {
        setAiExplanations((prev) => ({ ...prev, [item.id]: res.explanation }));
      }
    } catch {
      // keep standard explanation fallback
    } finally {
      setExplainingIds((prev) => ({ ...prev, [item.id]: false }));
    }
  }, []);

  const submitTest = useCallback(
    async (forceTimeout = false) => {
      if (!attemptId || phase !== 'active') return;
      setLoading(true);
      try {
        const data = await api<TestResult>(`/api/tests/${attemptId}/submit`, {
          method: 'POST',
          body: JSON.stringify({ answers, forceTimeout }),
        });
        setResult(data);
        setAiExplanations({});
        setPhase('result');
        if (testType === 'daily') {
          setDailyInfo((prev) => (prev ? { ...prev, completedToday: true, streak: prev.streak + 1 } : prev));
        }
        // Auto-explain all wrong questions using Gemini + surrounding notes
        const wrongItems = data.review.filter((r) => !r.isCorrect);
        wrongItems.forEach((item) => {
          fetchMistakeExplanation(item);
        });
      } catch (err: any) {
        setError(err.message || 'Submission failed.');
      } finally {
        setLoading(false);
      }
    },
    [attemptId, answers, phase, testType, fetchMistakeExplanation]
  );

  // Server-synced countdown timer
  useEffect(() => {
    if (phase !== 'active' || !deadlineAt) return;
    const interval = setInterval(() => {
      const remaining = Math.max(0, Math.ceil((deadlineAt - Date.now()) / 1000));
      setTimeLeft(remaining);
      if (remaining === 0) {
        clearInterval(interval);
        submitTest(true);
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [phase, deadlineAt, submitTest]);

  // Integrity monitoring: tab-switch + fullscreen-exit logged to server
  useEffect(() => {
    if (phase !== 'active' || !attemptId) return;

    const logEvent = async (type: 'tab_switch' | 'fullscreen_exit') => {
      try {
        const res = await api<{ totalViolations: number; flagged: boolean }>(
          `/api/tests/${attemptId}/event`,
          { method: 'POST', body: JSON.stringify({ type }) }
        );
        setViolations(res.totalViolations);
        setFlagged(res.flagged);
      } catch {
        setViolations((v) => v + 1);
      }
    };

    const onVisibility = () => {
      if (document.hidden) logEvent('tab_switch');
    };
    const onFullscreen = () => {
      if (!document.fullscreenElement) logEvent('fullscreen_exit');
    };

    document.addEventListener('visibilitychange', onVisibility);
    document.addEventListener('fullscreenchange', onFullscreen);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      document.removeEventListener('fullscreenchange', onFullscreen);
    };
  }, [phase, attemptId]);

  const startTest = async (chosenType: TestType = testType) => {
    setLoading(true);
    setError(null);
    try {
      const data = await api<{
        attemptId: string;
        deadlineAt: number;
        durationSec: number;
        questions: ClientQuestion[];
      }>('/api/tests/start', {
        method: 'POST',
        body: JSON.stringify({ testType: chosenType, subject, difficulty, count: 6 }),
      });

      setTestType(chosenType);
      setAttemptId(data.attemptId);
      setQuestions(data.questions);
      setDeadlineAt(data.deadlineAt);
      setTimeLeft(data.durationSec);
      setAnswers({});
      setCurrentIdx(0);
      setViolations(0);
      setFlagged(false);
      setResult(null);
      setPhase('active');
    } catch (err: any) {
      setError(err.message || 'Could not start test.');
    } finally {
      setLoading(false);
    }
  };

  const currentQuestion = questions[currentIdx];

  return (
    <div className="min-h-screen pt-28 pb-16 px-4 md:px-8">
      <div className="max-w-4xl mx-auto">
        {error && (
          <div className="mb-4 px-4 py-3 rounded-xl bg-red-50 text-red-700 text-xs">{error}</div>
        )}

        {phase === 'config' && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-5"
          >
            {/* Daily Challenge Card */}
            <div className="bg-gradient-to-r from-[#181818] to-[#2B2B2B] text-[#FAF9F5] rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-lg">
              <div>
                <div className="flex items-center gap-2 text-xs font-mono text-amber-300 mb-1">
                  <Flame className="w-3.5 h-3.5" />
                  <span>DAILY CHALLENGE · 5 QUESTIONS · 10 MIN</span>
                </div>
                <h2 className="text-lg font-bold">Today's UTU High-Yield Sprint</h2>
                <p className="text-xs text-white/70 mt-1">
                  Same 5 questions for everyone · One attempt per day · Current Streak: {dailyInfo?.streak ?? 5} days
                </p>
              </div>
              <button
                type="button"
                disabled={loading || dailyInfo?.completedToday}
                onClick={() => startTest('daily')}
                className="px-5 py-2.5 rounded-xl bg-[#FAF9F5] text-[#181818] text-xs font-bold hover:bg-white disabled:opacity-50 cursor-pointer shrink-0"
              >
                {dailyInfo?.completedToday ? 'Completed Today ✓' : 'Start Daily Challenge'}
              </button>
            </div>

            {/* Standard Test Config */}
            <div className="bg-white/75 backdrop-blur-xl rounded-2xl p-6 sm:p-8 shadow-[0_8px_32px_rgba(0,0,0,0.04)]">
              <p className="text-[11px] font-mono uppercase tracking-widest text-[#8C8880] mb-1">
                Server-Timed Protocol · UTU Integrity Shield
              </p>
              <h1 className="text-2xl font-bold text-[#1B1B1B] mb-6">Configure Assessment</h1>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                <div>
                  <label className="text-[11px] font-semibold uppercase tracking-wider text-[#8C8880] block mb-1.5">
                    Test Type
                  </label>
                  <select
                    value={testType}
                    onChange={(e) => setTestType(e.target.value as TestType)}
                    className="w-full px-3 py-2.5 rounded-xl bg-[#FAF9F5] text-xs font-medium text-[#1B1B1B] cursor-pointer focus:outline-none"
                  >
                    <option value="practice">Practice Quiz</option>
                    <option value="topic">Topic Test</option>
                    <option value="mock">Mock Exam (UTU Pattern)</option>
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-semibold uppercase tracking-wider text-[#8C8880] block mb-1.5">
                    Subject
                  </label>
                  <select
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-[#FAF9F5] text-xs font-medium text-[#1B1B1B] cursor-pointer focus:outline-none"
                  >
                    <option value="All">All Subjects</option>
                    <option value="Operating Systems">Operating Systems</option>
                    <option value="DBMS">DBMS</option>
                    <option value="Computer Networks">Computer Networks</option>
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-semibold uppercase tracking-wider text-[#8C8880] block mb-1.5">
                    Difficulty
                  </label>
                  <select
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-[#FAF9F5] text-xs font-medium text-[#1B1B1B] cursor-pointer focus:outline-none"
                  >
                    <option value="easy">Easy</option>
                    <option value="medium">Medium</option>
                    <option value="hard">Hard</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#F0EFEB]">
                <p className="text-xs text-[#8C8880]">
                  Server enforces deadline, shuffles options, and flags ≥ 5 tab switches.
                </p>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => startTest(testType)}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#181818] text-[#FAF9F5] text-xs font-semibold hover:bg-[#181818]/85 cursor-pointer"
                >
                  {loading ? 'Starting...' : 'Begin Timed Test'} <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {phase === 'active' && currentQuestion && (
          <div className="space-y-4">
            {/* Top Status Bar */}
            <div className="bg-white/80 backdrop-blur-xl rounded-2xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 shadow-[0_4px_16px_rgba(0,0,0,0.04)]">
              <div className="flex items-center gap-3 text-xs">
                <span className="font-mono font-bold text-[#1B1B1B]">
                  Q{currentIdx + 1}/{questions.length}
                </span>
                <span className="text-[#8C8880]">{currentQuestion.subject} · {currentQuestion.unit}</span>
              </div>

              <div className="flex items-center gap-3">
                {violations > 0 && (
                  <span
                    className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-full ${
                      flagged ? 'bg-red-100 text-red-700' : 'bg-amber-50 text-amber-700'
                    }`}
                  >
                    <ShieldAlert className="w-3 h-3" />
                    {flagged ? 'Flagged (5+)' : `Warnings: ${violations}/5`}
                  </span>
                )}
                <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold px-3 py-1 rounded-full bg-[#181818] text-[#FAF9F5]">
                  <Clock className="w-3.5 h-3.5" />
                  {Math.floor(timeLeft / 60)}:{String(timeLeft % 60).padStart(2, '0')}
                </span>
              </div>
            </div>

            {/* Question Card */}
            <div className="bg-white/85 backdrop-blur-xl rounded-2xl p-6 sm:p-8 shadow-[0_8px_32px_rgba(0,0,0,0.05)]">
              <span className="text-[11px] font-mono text-[#8C8880] block mb-2">{currentQuestion.source}</span>
              <h2 className="text-lg font-bold text-[#1B1B1B] mb-6 leading-snug">
                {currentQuestion.question}
              </h2>

              <div className="space-y-2.5">
                {currentQuestion.options.map((opt, idx) => {
                  const chosen = answers[currentQuestion.id] === idx;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setAnswers((prev) => ({ ...prev, [currentQuestion.id]: idx }))}
                      className={`w-full text-left px-4 py-3.5 rounded-xl text-xs font-medium transition-all cursor-pointer flex items-center gap-3 ${
                        chosen
                          ? 'bg-[#181818] text-[#FAF9F5]'
                          : 'bg-[#FAF9F5] text-[#1B1B1B] hover:bg-[#F0EFEB]'
                      }`}
                    >
                      <span className="font-mono font-bold opacity-70">{String.fromCharCode(65 + idx)}.</span>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between mt-8 pt-4 border-t border-[#F0EFEB]">
                <button
                  type="button"
                  disabled={currentIdx === 0}
                  onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                  className="px-4 py-2 rounded-xl bg-[#F0EFEB] text-xs font-semibold text-[#1B1B1B] disabled:opacity-30 cursor-pointer"
                >
                  Previous
                </button>

                {currentIdx < questions.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => setCurrentIdx((i) => i + 1)}
                    className="px-5 py-2 rounded-xl bg-[#181818] text-[#FAF9F5] text-xs font-semibold cursor-pointer"
                  >
                    Next Question
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => submitTest(false)}
                    className="px-6 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 cursor-pointer"
                  >
                    {loading ? 'Grading...' : 'Submit Attempt'}
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {phase === 'result' && result && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-5"
          >
            {/* Summary */}
            <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-6 sm:p-8 shadow-[0_8px_32px_rgba(0,0,0,0.05)]">
              <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                <div>
                  <p className="text-[11px] font-mono uppercase tracking-wider text-[#8C8880]">Server-Verified Result</p>
                  <h1 className="text-2xl font-bold text-[#1B1B1B]">
                    {result.score} / {result.totalQuestions} Correct ({result.accuracy}%)
                  </h1>
                </div>
                <div className="flex items-center gap-3">
                  <div className="px-4 py-2 rounded-xl bg-[#181818] text-[#FAF9F5] text-xs font-bold flex items-center gap-1.5">
                    <Zap className="w-3.5 h-3.5 text-amber-300" /> +{result.xpEarned} XP
                  </div>
                  <div className="px-3 py-2 rounded-xl bg-[#F0EFEB] text-xs font-semibold text-[#1B1B1B]">
                    ~{result.timePerQuestionSec}s / Q
                  </div>
                </div>
              </div>

              {result.flagged && (
                <div className="mb-5 px-4 py-3 rounded-xl bg-red-50 text-red-700 text-xs font-medium">
                  This attempt was flagged due to 5+ integrity violations and excluded from leaderboard XP.
                </div>
              )}

              {/* Topic Breakdown */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
                {Object.entries(result.topicBreakdown).map(([topic, stats]) => {
                  const pct = Math.round((stats.correct / stats.total) * 100);
                  return (
                    <div key={topic} className="p-3.5 rounded-xl bg-[#FAF9F5]">
                      <div className="flex justify-between text-xs font-medium mb-1.5">
                        <span className="text-[#1B1B1B] truncate">{topic}</span>
                        <span className="font-mono text-[#8C8880]">{stats.correct}/{stats.total} ({pct}%)</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-[#E5E3DD] overflow-hidden">
                        <div className="h-full bg-[#181818] rounded-full" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Weak Topics + Revise Links */}
              {result.weakTopics.length > 0 && (
                <div className="p-4 rounded-xl bg-amber-50/70 mb-6 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold text-[#1B1B1B]">Weak Topics Detected</p>
                    <p className="text-[11px] text-[#8C8880]">{result.weakTopics.join(' · ')}</p>
                  </div>
                  <Link
                    to="/tutor"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#181818] text-[#FAF9F5] text-xs font-semibold"
                  >
                    <Sparkles className="w-3.5 h-3.5" /> Revise in AI Tutor
                  </Link>
                </div>
              )}

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setPhase('config')}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#181818] text-[#FAF9F5] text-xs font-semibold cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Take Another Test
                </button>
                <Link
                  to="/leaderboard"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#F0EFEB] text-[#1B1B1B] text-xs font-semibold"
                >
                  <Trophy className="w-3.5 h-3.5" /> View Leaderboard
                </Link>
              </div>
            </div>

            {/* Question Review — Wrong Questions Explained + Surrounding Notes */}
            <div className="space-y-4">
              {result.review.map((r, i) => (
                <div
                  key={r.id}
                  className={`bg-white/80 backdrop-blur-xl rounded-2xl p-5 shadow-[0_4px_16px_rgba(0,0,0,0.03)] ${
                    !r.isCorrect ? 'ring-1 ring-[#FF416C]/25' : ''
                  }`}
                >
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div>
                      <span className="text-[10px] font-mono uppercase tracking-wider text-[#8C8880]">
                        {r.subject} · {r.unit}
                      </span>
                      <p className="text-sm font-bold text-[#1B1B1B] mt-0.5">
                        Q{i + 1}. {r.question}
                      </p>
                    </div>
                    {r.isCorrect ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-1" />
                    ) : (
                      <XCircle className="w-4 h-4 text-[#FF416C] shrink-0 mt-1" />
                    )}
                  </div>

                  {!r.isCorrect && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 my-3 text-xs">
                      <div className="px-3.5 py-2.5 rounded-xl bg-rose-50/80 text-rose-800">
                        <span className="text-[10px] font-bold uppercase tracking-wider block opacity-70">
                          Your Answer
                        </span>
                        <span className="font-medium">{r.userChoiceText}</span>
                      </div>
                      <div className="px-3.5 py-2.5 rounded-xl bg-emerald-50/80 text-emerald-800">
                        <span className="text-[10px] font-bold uppercase tracking-wider block opacity-70">
                          Correct Answer
                        </span>
                        <span className="font-medium">{r.correctText}</span>
                      </div>
                    </div>
                  )}

                  {/* Quick Explanation or AI Mistake Breakdown */}
                  {!r.isCorrect ? (
                    <div className="mt-3 space-y-3">
                      <div className="p-4 rounded-xl bg-[#FAF9F5]">
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#1B1B1B]">
                            <Sparkles className="w-3.5 h-3.5 text-[#FF416C]" />
                            AI Mistake Breakdown
                          </span>
                          {explainingIds[r.id] && (
                            <span className="text-[10px] font-mono text-[#8C8880] animate-pulse">
                              Generating from notes...
                            </span>
                          )}
                        </div>
                        <FormattedText
                          text={aiExplanations[r.id] || r.explanation}
                          className="text-xs text-[#1B1B1B]/85 leading-relaxed"
                        />
                      </div>

                      {/* Notes Around This Topic */}
                      {r.relatedNotes && r.relatedNotes.length > 0 && (
                        <div className="p-4 rounded-xl bg-[#F0EFEB]/70 space-y-2.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#1B1B1B]">
                              <BookOpen className="w-3.5 h-3.5" />
                              Notes Around This Topic
                            </span>
                            <Link
                              to="/library"
                              className="text-[11px] font-semibold text-[#1B1B1B] hover:underline"
                            >
                              Open in Study Vault →
                            </Link>
                          </div>
                          {r.relatedNotes.map((note) => (
                            <div key={note.id} className="p-3 rounded-xl bg-white/80 text-xs">
                              <div className="flex items-center justify-between gap-2 mb-1">
                                <span className="font-semibold text-[#1B1B1B]">
                                  {note.subject} · {note.unit}
                                </span>
                                <span className="text-[10px] font-mono text-[#8C8880]">
                                  [{note.citation}]
                                </span>
                              </div>
                              <p className="text-[#1B1B1B]/80 leading-relaxed">{note.content}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ) : (
                    <>
                      <p className="text-xs text-[#8C8880] leading-relaxed mb-2">{r.explanation}</p>
                      <div className="flex items-center gap-2 text-[10px] font-mono text-[#8C8880]">
                        <BookOpen className="w-3 h-3" /> [{r.citation}]
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
