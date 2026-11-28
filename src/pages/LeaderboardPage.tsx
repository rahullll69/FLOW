import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Trophy, Flame, Zap, Medal } from 'lucide-react';
import { api } from '../lib/api';

interface LeaderboardRow {
  userId: string;
  name: string;
  branch: string;
  semester: string;
  section: string;
  xp: number;
  streak: number;
  rank: number;
  xpToNextRank: number;
  isCurrentUser: boolean;
}

export default function LeaderboardPage() {
  const [scope, setScope] = useState<'global' | 'branch' | 'section'>('global');
  const [rows, setRows] = useState<LeaderboardRow[]>([]);

  useEffect(() => {
    api<{ leaderboard: LeaderboardRow[] }>(`/api/leaderboard?scope=${scope}`)
      .then((res) => setRows(res.leaderboard || []))
      .catch(() => {});
  }, [scope]);

  const currentUser = rows.find((r) => r.isCurrentUser);

  return (
    <div className="min-h-screen pt-24 pb-16 px-4 md:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-widest text-[#4B4B4B] mb-1">
              Server-Computed XP · Flagged Attempts Excluded
            </p>
            <h1 className="text-3xl md:text-4xl font-display font-extrabold tracking-[-0.045em] text-[#0A0A0A]">
              Leaderboard
            </h1>
          </div>

          <div className="flex bg-[#F0F1F6] rounded-full p-1 self-start">
            {(['global', 'branch', 'section'] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setScope(s)}
                className={`px-4 py-1.5 rounded-full text-xs font-medium capitalize cursor-pointer transition-colors ${
                  scope === s ? 'bg-[#0B0B0B] text-white' : 'text-[#4B4B4B] hover:text-[#0A0A0A]'
                }`}
              >
                {s === 'global' ? 'Global' : s === 'branch' ? 'My Branch' : 'My Section'}
              </button>
            ))}
          </div>
        </div>

        {currentUser && (
          <div className="flow-glass p-5 mb-6 flex flex-wrap items-center justify-between gap-4 bg-gradient-to-r from-[#DCE6FF]/75 to-[#FFE0F1]/75">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#0B0B0B] text-white flex items-center justify-center font-mono font-bold text-sm">
                #{currentUser.rank}
              </div>
              <div>
                <p className="text-sm font-bold text-[#0A0A0A]">{currentUser.name} (You)</p>
                <p className="text-xs text-[#4B4B4B]">{currentUser.branch} · {currentUser.section}</p>
              </div>
            </div>
            <div className="flex items-center gap-5 text-xs">
              <span className="inline-flex items-center gap-1 font-bold text-[#0A0A0A]">
                <Zap className="w-3.5 h-3.5 text-[#5B8BFF]" /> {currentUser.xp} XP
              </span>
              <span className="inline-flex items-center gap-1 text-[#4B4B4B]">
                <Flame className="w-3.5 h-3.5 text-[#FF7ACB]" /> {currentUser.streak}d streak
              </span>
              {currentUser.xpToNextRank > 0 && (
                <span className="text-[#4B4B4B] font-mono">
                  {currentUser.xpToNextRank} XP to #{currentUser.rank - 1}
                </span>
              )}
            </div>
          </div>
        )}

        <div className="space-y-2.5">
          {rows.map((row, idx) => (
            <motion.div
              key={row.userId}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.04 }}
              className={`flex items-center justify-between gap-4 px-5 py-4 rounded-[18px] ${
                row.isCurrentUser ? 'flow-glass bg-white' : 'bg-[#F0F1F6]'
              }`}
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center font-mono text-xs font-bold text-[#0A0A0A] shrink-0">
                  {row.rank <= 3 ? <Medal className="w-4 h-4 text-[#5B8BFF]" /> : `#${row.rank}`}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#0A0A0A] truncate">
                    {row.name} {row.isCurrentUser && <span className="flow-hi text-[11px] px-2 py-0.5 rounded-full ml-1">You</span>}
                  </p>
                  <p className="text-[11px] text-[#4B4B4B]">
                    {row.branch} · {row.section}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4 shrink-0 text-xs">
                <span className="hidden sm:inline-flex items-center gap-1 text-[#4B4B4B]">
                  <Flame className="w-3.5 h-3.5 text-[#FF7ACB]" /> {row.streak}d
                </span>
                <span className="inline-flex items-center gap-1 font-mono font-bold text-[#0A0A0A] bg-white px-3 py-1 rounded-full">
                  <Trophy className="w-3 h-3 text-[#5B8BFF]" /> {row.xp} XP
                </span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
