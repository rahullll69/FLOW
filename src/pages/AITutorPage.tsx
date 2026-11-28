import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChatMessage, FlowChatbot } from '../components/FlowChatbot';
import { getLocalUser } from '../lib/flowService';
import {
  AIML_CURRICULUM,
  getSemestersForYear,
  getSubjectsForSemester,
  getYearForSemester,
} from '../data/aimlCurriculum';

const NAV_ITEMS = [
  { label: 'Dashboard', to: '/stats' },
  { label: 'Notes', to: '/library' },
  { label: 'Sample Paper', to: '/sample-paper' },
  { label: 'AI Tutor', to: '/tutor', active: true },
  { label: 'Tests', to: '/quiz' },
  { label: 'Leaderboard', to: '/leaderboard' },
  { label: 'Community', to: '/community' },
  { label: 'Upload', to: '/upload' },
];

export default function AITutorPage() {
  const user = getLocalUser();
  const lockedYear = user?.semester ? getYearForSemester(user.semester) : null;
  const initialSem = user?.semester || 'Sem 1';
  const initialSub = getSubjectsForSemester(initialSem)[0]?.name || 'Engineering Chemistry';

  const [selectedYear, setSelectedYear] = useState<'Year 1' | 'Year 2' | 'Year 3' | 'Year 4'>(lockedYear || 'Year 1');
  const [selectedSemester, setSelectedSemester] = useState(initialSem);
  const [selectedSubject, setSelectedSubject] = useState(initialSub);
  const [selectedUnit, setSelectedUnit] = useState('Unit 1 · Overview');
  const [messagesByTopic, setMessagesByTopic] = useState<Record<string, ChatMessage[]>>({});

  const semesters = getSemestersForYear(selectedYear);
  const subjects = getSubjectsForSemester(selectedSemester);
  const currentSubjectObj = subjects.find((s) => s.name === selectedSubject) || subjects[0];
  const units = ['Unit 1 · Overview', 'Unit 2 · Core Concepts', 'Unit 3 · Algorithms & Design', 'Unit 4 · Applications', 'Unit 5 · Advanced'];
  const topicKey = `${selectedSemester}::${selectedSubject}::${selectedUnit}`;
  const currentMessages = messagesByTopic[topicKey] || [];

  const handleYearChange = (yr: 'Year 1' | 'Year 2' | 'Year 3' | 'Year 4') => {
    setSelectedYear(yr);
    const sems = getSemestersForYear(yr);
    if (sems.length > 0) {
      setSelectedSemester(sems[0].id);
      setSelectedSubject(sems[0].subjects[0]?.name || '');
    }
  };

  const handleSemesterChange = (semId: string) => {
    setSelectedSemester(semId);
    const subs = getSubjectsForSemester(semId);
    if (subs.length > 0) {
      setSelectedSubject(subs[0].name);
    }
  };

  const handleSubjectChange = (sub: string) => {
    setSelectedSubject(sub);
    setSelectedUnit(units[0]);
  };

  return (
    <div className="min-h-screen pt-20 pb-3.5 px-3.5">
      <div className="max-w-[1440px] mx-auto h-[calc(100vh-94px)] grid grid-cols-1 lg:grid-cols-[230px_1fr] gap-3.5">
        {/* Left Sidebar matching .side */}
        <aside className="flow-glass p-4 lg:p-5 flex lg:flex-col gap-1.5 overflow-x-auto lg:overflow-y-auto shrink-0">
          <div className="hidden lg:flex flex-col gap-0.5 mb-2">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={`px-3 py-2 rounded-[12px] text-[14px] transition-colors ${
                  item.active
                    ? 'bg-[#0B0B0B] text-white font-medium'
                    : 'text-[#4B4B4B] hover:bg-white hover:text-[#0A0A0A]'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </div>

          <h4 className="hidden lg:block mt-3 mb-1 text-[13px] font-medium text-[#4B4B4B]">B.Tech AIML Year</h4>
          {lockedYear ? (
            <div className="hidden lg:block px-3 py-1.5 rounded-[10px] bg-[#0B0B0B] text-white text-[12px] font-medium mb-2 text-center">
              {AIML_CURRICULUM.find((y) => y.id === lockedYear)?.label || lockedYear}
            </div>
          ) : (
            <div className="hidden lg:grid grid-cols-2 gap-1 mb-2">
              {AIML_CURRICULUM.map((yr) => (
                <button
                  key={yr.id}
                  type="button"
                  onClick={() => handleYearChange(yr.id)}
                  className={`text-center px-2 py-1.5 rounded-[10px] text-[12px] cursor-pointer transition-colors ${
                    yr.id === selectedYear
                      ? 'bg-[#0B0B0B] text-white font-medium'
                      : 'bg-[#F0F1F6] text-[#4B4B4B] hover:text-[#0A0A0A]'
                  }`}
                >
                  {yr.label}
                </button>
              ))}
            </div>
          )}

          <div className="hidden lg:grid grid-cols-2 gap-1 mb-2">
            {semesters.map((sem) => (
              <button
                key={sem.id}
                type="button"
                onClick={() => handleSemesterChange(sem.id)}
                className={`text-center px-2 py-1.5 rounded-[10px] text-[12px] cursor-pointer transition-colors ${
                  sem.id === selectedSemester
                    ? 'bg-[#0B0B0B] text-white font-medium'
                    : 'bg-[#F0F1F6] text-[#4B4B4B] hover:text-[#0A0A0A]'
                }`}
              >
                {sem.id}
              </button>
            ))}
          </div>

          <h4 className="hidden lg:block mt-2 mb-1 text-[13px] font-medium text-[#4B4B4B]">Subjects ({selectedSemester})</h4>
          <div className="flex lg:flex-col gap-1 shrink-0">
            {subjects.map((sub) => {
              const active = sub.name === selectedSubject;
              return (
                <button
                  key={`${sub.code}-${sub.name}`}
                  type="button"
                  aria-current={active ? 'true' : undefined}
                  onClick={() => handleSubjectChange(sub.name)}
                  className={`text-left px-3 py-2 rounded-[12px] text-[13px] whitespace-nowrap lg:whitespace-normal cursor-pointer transition-colors ${
                    active
                      ? 'bg-[#0B0B0B] text-white font-medium'
                      : 'text-[#4B4B4B] hover:bg-white hover:text-[#0A0A0A]'
                  }`}
                >
                  {sub.name}
                  <span className={`block text-[10.5px] font-mono ${active ? 'text-white/70' : 'text-[#8C8880]'}`}>
                    {sub.code}
                  </span>
                </button>
              );
            })}
          </div>

          <h4 className="hidden lg:block mt-4 mb-1 text-[13px] font-medium text-[#4B4B4B]">Units</h4>
          <div className="hidden lg:flex flex-col gap-1">
            {units.map((u) => {
              const active = u === selectedUnit;
              return (
                <button
                  key={u}
                  type="button"
                  aria-current={active ? 'true' : undefined}
                  onClick={() => setSelectedUnit(u)}
                  className={`text-left px-3 py-2 rounded-[12px] text-[13.5px] cursor-pointer transition-colors ${
                    active
                      ? 'bg-[#0B0B0B] text-white font-medium'
                      : 'text-[#4B4B4B] hover:bg-white hover:text-[#0A0A0A]'
                  }`}
                >
                  {u}
                </button>
              );
            })}
          </div>

          <div className="hidden lg:block mt-auto pt-3 border-t border-black/12 text-[13.5px] text-[#4B4B4B]">
            <b className="block text-[#0A0A0A] font-semibold">
              {user?.name?.split(' ')[0] || 'Student'} · {user?.section || 'CSE-5-A'}
            </b>
            <span>6-day streak</span>
          </div>
        </aside>

        {/* Main Chat Pane matching .main */}
        <main className="flow-glass flex flex-col min-w-0 overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-b border-black/12 shrink-0">
            <h2 className="font-display font-extrabold text-[28px] leading-none tracking-[-0.04em]">
              AI tutor
            </h2>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[13px] px-3 py-1 rounded-full bg-[#F0F1F6] text-[#0A0A0A]">
                {selectedSemester} · {selectedSubject}{currentSubjectObj ? ` (${currentSubjectObj.code})` : ''}
              </span>
              <span className="text-[13px] px-3 py-1 rounded-full flow-hi">
                B.Tech AIML
              </span>
            </div>
          </div>

          <div className="flex-1 min-h-0">
            <FlowChatbot
              contextTitle={`${selectedSubject} · Unit ${selectedUnit}`}
              subjectFilter={selectedSubject}
              unitFilter={selectedUnit}
              messages={currentMessages}
              onMessagesChange={(msgs) =>
                setMessagesByTopic((prev) => ({ ...prev, [topicKey]: msgs }))
              }
              suggestedPrompts={[
                "Explain Banker's Algorithm with safety trace",
                'Compare 3NF vs BCNF',
                'TCP Slow Start vs Congestion Avoidance',
              ]}
            />
          </div>
        </main>
      </div>
    </div>
  );
}
