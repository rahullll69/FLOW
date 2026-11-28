import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Zap, Trophy, Flame, Target, Sparkles, BookOpen } from 'lucide-react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';

interface StatsData {
  xp: number;
  rank: number;
  streak: number;
  testsTaken: number;
  avgAccuracy: number;
  subjectReadiness: { subject: string; readiness: number; attempts: number }[];
  recentAttempts: {
    id: string;
    subject: string;
    testType: string;
    score: number;
    totalQuestions: number;
    xpEarned: number;
    submittedAt: number;
  }[];
  studyTonight: {
    subject: string;
    unit: string;
    topic: string;
    probability: string;
    years: string[];
  }[];
}

export default function StatsPage() {
  const [stats, setStats] = useState<StatsData | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadStats = () => {
    setError(null);
    api<StatsData>('/api/stats')
      .then(setStats)
      .catch((err: any) => setError(err?.message || 'Failed to load stats'));
  };

  useEffect(() => {
    loadStats();
  }, []);

  if (error) {
    return (
      <div className="min-h-screen bg-[#FAF9F5] pt-28 px-4 text-center">
        <p className="text-xs text-red-600 mb-3">{error}</p>
        <button
          type="button"
          onClick={loadStats}
          className="px-4 py-2 rounded-xl bg-[#181818] text-white text-xs font-semibold cursor-pointer"
        >
          Retry
        </button>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="min-h-screen bg-[#FAF9F5] pt-28 px-4 text-center text-xs text-[#8C8880]">
        Loading your performance analytics...
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-16 px-4 md:px-8">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-widest text-[#4B4B4B] mb-1">
              Live Attempt Telemetry · G5 Readiness Predictor
            </p>
            <h1 className="text-3xl md:text-4xl font-display font-extrabold tracking-[-0.045em] text-[#0A0A0A]">
              Personal Exam Readiness
            </h1>
          </div>
          <span className="flow-hi text-xs px-3.5 py-1.5 rounded-full">
            Readiness {stats.testsTaken > 0 ? stats.avgAccuracy : 0}%
          </span>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          {[
            { label: 'total XP', value: stats.xp, icon: Zap },
            { label: 'global rank', value: `#${stats.rank}`, icon: Trophy },
            { label: 'day streak', value: `${stats.streak}`, icon: Flame },
            { label: 'avg accuracy', value: stats.testsTaken ? `${stats.avgAccuracy}%` : '—', icon: Target },
          ].map((kpi) => (
            <div
              key={kpi.label}
              className="p-5 rounded-[20px] bg-[#F0F1F6] text-[#4B4B4B]"
            >
              <div className="flex items-center justify-between mb-2">
                <kpi.icon className="w-4 h-4 text-[#0A0A0A]" />
              </div>
              <b className="block text-[#0A0A0A] font-display font-extrabold text-[40px] leading-none tracking-[-0.04em] mb-1">
                {kpi.value}
              </b>
              <span className="text-xs">{kpi.label}</span>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Subject Readiness */}
          <div className="lg:col-span-6 flow-glass p-6">
            <h2 className="text-xl font-display font-extrabold mb-4">Readiness by subject</h2>
            <div className="space-y-4">
              {stats.subjectReadiness.length === 0 ? (
                <p className="text-xs text-[#4B4B4B]">
                  No test attempts yet. Take a quiz or daily challenge to see your subject readiness.
                </p>
              ) : (
                stats.subjectReadiness.map((s) => (
                  <div key={s.subject}>
                    <div className="flex justify-between text-xs font-medium mb-1.5">
                      <span className="text-[#0A0A0A]">{s.subject}</span>
                      <span className="font-mono text-[#4B4B4B]">{s.readiness}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-[#DFE2EC] overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${s.readiness}%` }}
                        transition={{ duration: 0.6 }}
                        className="h-full flow-bar rounded-full"
                      />
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* What to Study Tonight */}
          <div className="lg:col-span-6 flow-glass p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-display font-extrabold flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-[#5B8BFF]" /> What to study tonight
              </h2>
              <Link to="/tutor" className="flow-pill-glass text-xs py-1.5 px-3.5">
                Open tutor
              </Link>
            </div>
            <div className="space-y-2.5">
              {stats.studyTonight.length === 0 ? (
                <p className="text-xs text-[#4B4B4B]">
                  Upload your PYQs and notes to get personalized high-probability topic recommendations.
                </p>
              ) : (
                stats.studyTonight.map((item) => (
                  <div key={item.topic} className="p-3.5 rounded-[18px] bg-[#F0F1F6]">
                    <div className="flex items-center justify-between text-[11px] font-mono text-[#4B4B4B] mb-1">
                      <span>{item.subject} · {item.unit}</span>
                      <span className="flow-hi px-2 py-0.5 rounded-full text-[10px]">
                        {item.probability} · {item.years.join(', ')}
                      </span>
                    </div>
                    <p className="text-xs font-medium text-[#0A0A0A] line-clamp-2">{item.topic}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Recent Attempts */}
        <div className="flow-glass p-6">
          <h2 className="text-xl font-display font-extrabold mb-4 flex items-center gap-1.5">
            <BookOpen className="w-4 h-4" /> Recent timed attempts ({stats.testsTaken})
          </h2>
          {stats.recentAttempts.length === 0 ? (
            <p className="text-xs text-[#4B4B4B]">
              No completed tests yet. <Link to="/quiz" className="underline text-[#0A0A0A] font-semibold">Take a test</Link> to populate your real stats.
            </p>
          ) : (
            <div className="space-y-2">
              {stats.recentAttempts.map((a) => (
                <div key={a.id} className="flex items-center justify-between px-4 py-3 rounded-[18px] bg-[#F0F1F6] text-xs">
                  <div>
                    <span className="font-semibold text-[#0A0A0A] capitalize">{a.testType}</span>
                    <span className="text-[#4B4B4B] ml-2">({a.subject})</span>
                  </div>
                  <div className="flex items-center gap-3 font-mono">
                    <span className="font-bold text-[#0A0A0A]">{a.score}/{a.totalQuestions}</span>
                    <span className="flow-hi px-2.5 py-0.5 rounded-full">+{a.xpEarned} XP</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
