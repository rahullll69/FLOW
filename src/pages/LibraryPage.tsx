import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Search, FileText, Folder, CheckCircle2, Sparkles,
  BookOpen, ArrowUpRight, MessageSquare, ExternalLink,
  Download, Eye, X, Flame, Upload
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { LibraryItem } from '../data/flowData';
import {
  AIML_CURRICULUM,
  getAllAimlSubjects,
  getSemestersForYear,
  getSubjectsForSemester,
  getYearForSemester,
} from '../data/aimlCurriculum';
import { FlowChatbot } from '../components/FlowChatbot';
import { fetchLibraryItems, getLocalUser } from '../lib/flowService';
import { api } from '../lib/api';

type FilterKind = 'all' | 'pyq' | 'note' | 'expected';

interface ExtendedLibraryItem extends LibraryItem {
  fileUrl?: string;
  extractedText?: string;
  branch?: string;
  year?: string;
  semester?: string;
}

interface ExpectedQuestion {
  id: string;
  subject: string;
  unit: string;
  section: string;
  marks: number;
  year: string;
  text: string;
  yearsAppeared: string[];
  probability: 'High' | 'Medium' | 'Low';
  probabilityScore: number;
  citation: string;
}

export default function LibraryPage() {
  const localUser = getLocalUser();
  const lockedYear = localUser?.semester ? getYearForSemester(localUser.semester) : null;

  const [items, setItems] = useState<ExtendedLibraryItem[]>([]);
  const [expectedQs, setExpectedQs] = useState<ExpectedQuestion[]>([]);
  const [kindFilter, setKindFilter] = useState<FilterKind>('all');
  const [yearFilter, setYearFilter] = useState<string>(lockedYear || 'All');
  const [subjectFilter, setSubjectFilter] = useState<string>('All');
  const [semesterFilter, setSemesterFilter] = useState<string>('All');
  const [search, setSearch] = useState('');
  const [selectedItem, setSelectedItem] = useState<ExtendedLibraryItem | null>(null);
  const [queuedPrompt, setQueuedPrompt] = useState<string | null>(null);
  const [mobileChatOpen, setMobileChatOpen] = useState(false);
  const [readerOpen, setReaderOpen] = useState(false);

  useEffect(() => {
    Promise.all([
      fetchLibraryItems(),
      api<{ notes: any[] }>('/api/notes').catch(() => ({ notes: [] })),
      api<{ questions: ExpectedQuestion[] }>('/api/pyqs').catch(() => ({ questions: [] })),
    ]).then(([baseItems, uploadedRes, pyqRes]) => {
      const uploadedMapped: ExtendedLibraryItem[] = (uploadedRes.notes || []).map((n) => ({
        id: n.id,
        kind: n.kind === 'pyq' ? 'pyq' : 'note',
        code: n.code || 'NOTE',
        subject: n.subject,
        unit: n.unit,
        branch: n.branch || 'B.Tech AIML',
        year: n.year || getYearForSemester(n.semester || ''),
        semester: n.semester,
        title: n.title || n.fileName,
        author: n.author || 'You',
        pages: n.pages || 1,
        verified: Boolean(n.verified),
        excerpt: n.excerpt,
        keyPoints: n.keyPoints || [],
        citation: n.citation,
        fileUrl: n.fileUrl,
        extractedText: n.extractedText,
      }));
      const merged = [...uploadedMapped, ...baseItems];
      if (merged.length > 0) {
        setItems(merged);
        setSelectedItem(merged[0]);
      }
      setExpectedQs(pyqRes.questions || []);
    });
  }, []);

  const semesters = useMemo(() => {
    if (yearFilter === 'All') {
      return ['All', 'Sem 1', 'Sem 2', 'Sem 3', 'Sem 4', 'Sem 5', 'Sem 6', 'Sem 7', 'Sem 8'];
    }
    return ['All', ...getSemestersForYear(yearFilter).map((s) => s.id)];
  }, [yearFilter]);

  const subjects = useMemo(() => {
    const set = new Set<string>(['All']);
    if (semesterFilter !== 'All') {
      getSubjectsForSemester(semesterFilter).forEach((s) => set.add(s.name));
    } else if (yearFilter !== 'All') {
      getSemestersForYear(yearFilter).forEach((sem) =>
        sem.subjects.forEach((s) => set.add(s.name))
      );
    } else {
      getAllAimlSubjects().forEach((s) => set.add(s.name));
    }
    return Array.from(set);
  }, [yearFilter, semesterFilter]);

  const handleYearFilterChange = (nextYear: string) => {
    setYearFilter(nextYear);
    setSemesterFilter('All');
    setSubjectFilter('All');
  };

  const handleSemesterFilterChange = (nextSem: string) => {
    setSemesterFilter(nextSem);
    setSubjectFilter('All');
  };

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (kindFilter === 'pyq' && item.kind !== 'pyq') return false;
      if (kindFilter === 'note' && item.kind !== 'note') return false;
      if (yearFilter !== 'All') {
        const itemYear = item.year || (item.semester ? getYearForSemester(item.semester) : '');
        if (itemYear !== yearFilter) return false;
      }
      if (semesterFilter !== 'All' && item.semester && item.semester !== semesterFilter) return false;
      if (subjectFilter !== 'All' && item.subject !== subjectFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          item.title.toLowerCase().includes(q) ||
          item.subject.toLowerCase().includes(q) ||
          item.unit.toLowerCase().includes(q) ||
          item.code.toLowerCase().includes(q) ||
          (item.extractedText && item.extractedText.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [items, kindFilter, yearFilter, subjectFilter, semesterFilter, search]);

  const filteredExpected = useMemo(() => {
    return expectedQs.filter((q) => {
      if (subjectFilter !== 'All' && q.subject !== subjectFilter) return false;
      if (search.trim()) {
        const s = search.toLowerCase();
        return (
          q.text.toLowerCase().includes(s) ||
          q.subject.toLowerCase().includes(s) ||
          q.unit.toLowerCase().includes(s)
        );
      }
      return true;
    });
  }, [expectedQs, subjectFilter, search]);

  const handleAskAI = (prompt: string) => {
    setQueuedPrompt(prompt);
    setMobileChatOpen(true);
  };

  return (
    <div className="min-h-screen pt-24 pb-8 px-4 md:px-8">
      <div className="max-w-[1440px] mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6 pb-5"
        >
          <div>
            <p className="text-[11px] font-mono uppercase tracking-widest text-[#8C8880] mb-1">
              UTU Corpus · PYQs, Uploaded Notes &amp; Expected Questions
            </p>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-[#1B1B1B]">
              Study Vault &amp; AI Assistant
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#8C8880] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search notes, PYQs, topics..."
                className="pl-8 pr-3 py-2 rounded-xl bg-white/80 text-xs text-[#1B1B1B] placeholder:text-[#8C8880] focus:outline-none w-52 shadow-[0_2px_10px_rgba(0,0,0,0.03)]"
              />
            </div>

            <div className="flex bg-[#F0EFEB] rounded-xl p-0.5">
              {([
                { id: 'all', label: 'All' },
                { id: 'note', label: 'Notes' },
                { id: 'pyq', label: 'PYQs' },
                { id: 'expected', label: 'Top Expected' },
              ] as { id: FilterKind; label: string }[]).map((k) => (
                <button
                  key={k.id}
                  type="button"
                  onClick={() => setKindFilter(k.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    kindFilter === k.id ? 'bg-[#181818] text-[#FAF9F5]' : 'text-[#8C8880] hover:text-[#1B1B1B]'
                  }`}
                >
                  {k.label}
                </button>
              ))}
            </div>

            <Link
              to="/upload"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/80 text-[#1B1B1B] text-xs font-semibold hover:bg-white shadow-[0_2px_10px_rgba(0,0,0,0.03)]"
            >
              <Upload className="w-3.5 h-3.5" /> Upload Notes
            </Link>

            <button
              type="button"
              onClick={() => setMobileChatOpen((v) => !v)}
              className="lg:hidden inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#181818] text-[#FAF9F5] text-xs font-semibold cursor-pointer"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              {mobileChatOpen ? 'View Library' : 'AI Chatbot'}
            </button>
          </div>
        </motion.div>

        {/* Year 1–4, Semester & Subject Chips */}
        <div className="space-y-3 mb-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 flex-wrap">
              {lockedYear ? (
                <span className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#181818] text-white">
                  {AIML_CURRICULUM.find((y) => y.id === lockedYear)?.label || lockedYear} · B.Tech AIML
                </span>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => handleYearFilterChange('All')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
                      yearFilter === 'All'
                        ? 'bg-[#181818] text-white'
                        : 'bg-white/75 text-[#4B4B4B] hover:text-[#1B1B1B]'
                    }`}
                  >
                    All Years (B.Tech AIML)
                  </button>
                  {AIML_CURRICULUM.map((yr) => (
                    <button
                      key={yr.id}
                      type="button"
                      onClick={() => handleYearFilterChange(yr.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
                        yearFilter === yr.id
                          ? 'bg-[#181818] text-white'
                          : 'bg-white/75 text-[#4B4B4B] hover:text-[#1B1B1B]'
                      }`}
                    >
                      {yr.label}
                    </button>
                  ))}
                </>
              )}
            </div>

            <div className="flex items-center gap-1.5 flex-wrap">
              {semesters.map((sem) => (
                <button
                  key={sem}
                  type="button"
                  onClick={() => handleSemesterFilterChange(sem)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-medium cursor-pointer transition-colors ${
                    semesterFilter === sem
                      ? 'bg-[#181818] text-[#FAF9F5]'
                      : 'bg-[#F0EFEB] text-[#8C8880] hover:text-[#1B1B1B]'
                  }`}
                >
                  {sem}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {subjects.map((sub) => (
              <button
                key={sub}
                type="button"
                onClick={() => setSubjectFilter(sub)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  subjectFilter === sub
                    ? 'bg-[#181818] text-[#FAF9F5]'
                    : 'bg-white/75 backdrop-blur-xl text-[#8C8880] hover:text-[#1B1B1B]'
                }`}
              >
                {sub}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Reader & List */}
          <div className={`lg:col-span-7 space-y-4 ${mobileChatOpen ? 'hidden lg:block' : 'block'}`}>
            {kindFilter === 'expected' ? (
              <div className="space-y-3">
                <div className="bg-white/75 backdrop-blur-xl rounded-2xl p-5 shadow-[0_8px_24px_rgba(0,0,0,0.04)]">
                  <div className="flex items-center gap-2 mb-1">
                    <Flame className="w-4 h-4 text-[#FF416C]" />
                    <h2 className="text-sm font-bold text-[#1B1B1B]">Top Expected Questions (G1 ML Forecast)</h2>
                  </div>
                  <p className="text-xs text-[#8C8880]">
                    Ranked by repeat frequency across UTU PYQs, marks weight, and recency.
                  </p>
                </div>

                {filteredExpected.map((q) => (
                  <div
                    key={q.id}
                    className="bg-white/75 backdrop-blur-xl rounded-2xl p-4 shadow-[0_4px_16px_rgba(0,0,0,0.03)]"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2 text-[11px] font-mono text-[#8C8880]">
                        <span className="px-2 py-0.5 rounded bg-[#F0EFEB] text-[#1B1B1B] font-semibold">
                          Sec {q.section} · {q.marks}M
                        </span>
                        <span>{q.subject}</span>
                        <span>·</span>
                        <span>{q.unit}</span>
                      </div>
                      <span
                        className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                          q.probability === 'High'
                            ? 'bg-rose-50 text-[#FF416C]'
                            : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {q.probability} ({Math.round(q.probabilityScore * 100)}%) · {q.yearsAppeared.join(', ')}
                      </span>
                    </div>
                    <p className="text-sm font-medium text-[#1B1B1B] mb-3 leading-snug">{q.text}</p>
                    <div className="flex items-center justify-between text-[11px] text-[#8C8880]">
                      <span className="font-mono">[{q.citation}]</span>
                      <button
                        type="button"
                        onClick={() => handleAskAI(`Give a ${q.marks}-mark exam answer for: ${q.text}`)}
                        className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-[#181818] text-[#FAF9F5] font-semibold cursor-pointer"
                      >
                        <Sparkles className="w-3 h-3" /> Solve with AI
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <>
                {selectedItem ? (
                  <motion.div
                    key={selectedItem.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25 }}
                    className="bg-white/75 backdrop-blur-xl rounded-2xl p-5 sm:p-6 shadow-[0_12px_36px_rgba(0,0,0,0.04)]"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                      <div className="flex items-center gap-2 text-xs text-[#8C8880]">
                        <span className="font-mono font-semibold text-[#1B1B1B] bg-[#F0EFEB] px-2 py-0.5 rounded">
                          {selectedItem.code}
                        </span>
                        <span>{selectedItem.subject}</span>
                        <span>·</span>
                        <span>{selectedItem.unit}</span>
                      </div>
                      {selectedItem.verified && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                          <CheckCircle2 className="w-3 h-3" /> Verified
                        </span>
                      )}
                    </div>

                    <h2 className="text-lg font-bold text-[#1B1B1B] leading-snug mb-2">{selectedItem.title}</h2>
                    <p className="text-xs text-[#8C8880] leading-relaxed mb-4">{selectedItem.excerpt}</p>

                    {selectedItem.keyPoints.length > 0 && (
                      <div className="bg-[#FAF9F5] rounded-xl p-4 mb-4">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8C8880] mb-2">
                          Key Exam Takeaways
                        </p>
                        <ul className="space-y-1.5">
                          {selectedItem.keyPoints.map((pt) => (
                            <li key={pt} className="text-xs text-[#1B1B1B]/85 flex gap-2 leading-relaxed">
                              <span className="text-[#FF416C] font-bold">•</span>
                              <span>{pt}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-3">
                      <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-[#8C8880]">
                        <span>[{selectedItem.citation}]</span>
                        {selectedItem.marks && <span>· {selectedItem.marks}</span>}
                        {selectedItem.probability && (
                          <span className="text-[#FF416C] font-semibold">· {selectedItem.probability}</span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {selectedItem.extractedText && (
                          <button
                            type="button"
                            onClick={() => setReaderOpen(true)}
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#F0EFEB] text-[#1B1B1B] text-xs font-semibold hover:bg-[#E5E3DD] cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" /> Read Full Note
                          </button>
                        )}
                        {selectedItem.fileUrl && (
                          <a
                            href={selectedItem.fileUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#F0EFEB] text-[#1B1B1B] text-xs font-semibold hover:bg-[#E5E3DD]"
                          >
                            <ExternalLink className="w-3.5 h-3.5" /> Open File
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => handleAskAI(`Explain "${selectedItem.title}" with exam-ready points.`)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#181818] text-[#FAF9F5] text-xs font-semibold hover:bg-[#181818]/85 transition-colors cursor-pointer"
                        >
                          <Sparkles className="w-3.5 h-3.5" /> Ask AI Chatbot
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ) : (
                  <div className="bg-white/75 backdrop-blur-xl rounded-2xl p-8 text-center shadow-[0_12px_36px_rgba(0,0,0,0.04)]">
                    <div className="w-11 h-11 rounded-2xl bg-[#F0F1F6] flex items-center justify-center mx-auto mb-3">
                      <BookOpen className="w-5 h-5 text-[#1B1B1B]" />
                    </div>
                    <h2 className="text-base font-bold text-[#1B1B1B] mb-1">No notes or PYQs yet</h2>
                    <p className="text-xs text-[#8C8880] max-w-sm mx-auto mb-4">
                      Upload your actual PDFs, handwritten notes, or past question papers to start building your study library.
                    </p>
                    <Link
                      to="/upload"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#181818] text-white text-xs font-semibold"
                    >
                      <Upload className="w-3.5 h-3.5" /> Upload Notes &amp; PDFs
                    </Link>
                  </div>
                )}

                <div className="space-y-2">
                  {filteredItems.map((item) => {
                    const isSelected = selectedItem ? item.id === selectedItem.id : false;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSelectedItem(item)}
                        className={`w-full text-left p-4 rounded-2xl transition-all cursor-pointer flex items-start justify-between gap-4 ${
                          isSelected
                            ? 'bg-white shadow-sm ring-1 ring-[#181818]/15'
                            : 'bg-white/60 hover:bg-white'
                        }`}
                      >
                        <div className="flex items-start gap-3 min-w-0">
                          <div className="w-8 h-8 rounded-xl bg-[#F0EFEB] flex items-center justify-center shrink-0 mt-0.5">
                            {item.kind === 'pyq' ? (
                              <Folder className="w-4 h-4 text-[#FF416C]" />
                            ) : (
                              <FileText className="w-4 h-4 text-[#1B1B1B]" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 mb-0.5">
                              <span className="text-[11px] font-mono text-[#8C8880]">
                                {item.code} · {item.kind === 'pyq' ? 'PYQ' : 'Note'}
                              </span>
                              {item.fileUrl && (
                                <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 font-medium">
                                  Direct File
                                </span>
                              )}
                            </div>
                            <p className="text-sm font-semibold text-[#1B1B1B] line-clamp-1">{item.title}</p>
                            <p className="text-xs text-[#8C8880] mt-0.5">{item.unit} · {item.pages}p</p>
                          </div>
                        </div>
                        <ArrowUpRight className="w-4 h-4 text-[#8C8880] shrink-0 mt-1" />
                      </button>
                    );
                  })}

                  {filteredItems.length === 0 && (
                    <div className="text-center py-12 bg-white/75 rounded-2xl">
                      <BookOpen className="w-6 h-6 text-[#8C8880] mx-auto mb-2" />
                      <p className="text-sm font-medium text-[#1B1B1B]">No matching PYQs or notes</p>
                      <p className="text-xs text-[#8C8880] mt-1">Try clearing your search or subject filter.</p>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>

          {/* Right: Embedded AI Chatbot */}
          <div
            className={`lg:col-span-5 lg:sticky lg:top-24 h-[calc(100vh-140px)] min-h-[500px] max-h-[680px] rounded-2xl overflow-hidden bg-white/55 backdrop-blur-2xl shadow-[0_16px_48px_rgba(0,0,0,0.06)] ${
              mobileChatOpen ? 'block' : 'hidden lg:block'
            }`}
          >
            <FlowChatbot
              compact
              contextTitle={selectedItem ? `${selectedItem.code} · ${selectedItem.unit}` : undefined}
              contextCitation={selectedItem?.citation}
              externalPrompt={queuedPrompt}
              onExternalPromptHandled={() => setQueuedPrompt(null)}
              suggestedPrompts={
                selectedItem
                  ? [
                      `Summarize "${selectedItem.title.slice(0, 38)}..."`,
                      `Give a 10-mark answer for ${selectedItem.unit}`,
                      `What exam tip matters most for ${selectedItem.code}?`,
                    ]
                  : [
                      'How should I organize my UTU notes?',
                      'Explain Banker\'s Algorithm',
                      'Compare 3NF vs BCNF',
                    ]
              }
            />
          </div>
        </div>
      </div>

      {/* Full Note Reader Modal */}
      <AnimatePresence>
        {readerOpen && selectedItem?.extractedText && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setReaderOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-[#FAF9F5] rounded-2xl max-w-2xl w-full max-h-[82vh] flex flex-col shadow-2xl overflow-hidden"
            >
              <div className="px-6 py-4 bg-white/80 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-[#1B1B1B] truncate">{selectedItem.title}</h3>
                  <p className="text-[11px] text-[#8C8880]">
                    {selectedItem.subject} · {selectedItem.unit}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {selectedItem.fileUrl && (
                    <a
                      href={selectedItem.fileUrl}
                      download
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#181818] text-[#FAF9F5] text-xs font-semibold"
                    >
                      <Download className="w-3 h-3" /> Download
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => setReaderOpen(false)}
                    className="p-1.5 rounded-lg hover:bg-[#F0EFEB] text-[#8C8880] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className="p-6 overflow-y-auto text-xs text-[#1B1B1B]/90 leading-relaxed whitespace-pre-wrap">
                {selectedItem.extractedText}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
