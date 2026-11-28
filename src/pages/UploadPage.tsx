import { useState, useRef, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Upload, FileText, X, CheckCircle2, AlertCircle,
  BookOpen, GraduationCap, Layers, Trash2, Eye,
  Download, Lock, Share2, ShieldCheck, ExternalLink
} from 'lucide-react';
import { api } from '../lib/api';
import { getLocalUser } from '../lib/flowService';
import {
  AIML_CURRICULUM,
  getSemestersForYear,
  getSubjectsForSemester,
  getYearForSemester,
} from '../data/aimlCurriculum';

interface ServerNote {
  id: string;
  kind?: 'note' | 'pyq';
  code?: string;
  fileName?: string;
  title: string;
  subject: string;
  unit: string;
  branch: string;
  year?: string;
  semester: string;
  chunksCount: number;
  ocrUsed?: boolean;
  visibility: 'private' | 'pending' | 'approved';
  verified: boolean;
  fileUrl?: string;
  extractedText: string;
  createdAt: string;
}

interface PendingUpload {
  id: string;
  fileName: string;
  subject: string;
  unit: string;
  status: 'processing' | 'failed';
  errorMessage?: string;
}

export default function UploadPage() {
  const localUser = getLocalUser();
  const initialYear = localUser?.semester ? getYearForSemester(localUser.semester) : 'Year 1';
  const initialSem = localUser?.semester || 'Sem 1';

  const [dragActive, setDragActive] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [kind, setKind] = useState<'note' | 'pyq'>('note');
  const [year, setYear] = useState<'Year 1' | 'Year 2' | 'Year 3' | 'Year 4'>(initialYear);
  const [semester, setSemester] = useState(initialSem);
  const [subject, setSubject] = useState('');
  const [unit, setUnit] = useState('');
  const [shareWithSection, setShareWithSection] = useState(false);
  const [filterYear, setFilterYear] = useState<string>('All');
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [notes, setNotes] = useState<ServerNote[]>([]);
  const [pending, setPending] = useState<PendingUpload[]>([]);
  const [viewingNote, setViewingNote] = useState<ServerNote | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const availableSemesters = getSemestersForYear(year);
  const availableSubjects = getSubjectsForSemester(semester);

  const handleYearChange = (nextYear: 'Year 1' | 'Year 2' | 'Year 3' | 'Year 4') => {
    setYear(nextYear);
    const sems = getSemestersForYear(nextYear);
    if (sems.length > 0) {
      setSemester(sems[0].id);
    }
    setSubject('');
  };

  const handleSemesterChange = (nextSem: string) => {
    setSemester(nextSem);
    setSubject('');
  };

  const loadNotes = useCallback(async () => {
    try {
      const data = await api<{ notes: ServerNote[] }>('/api/notes');
      setNotes(data.notes || []);
    } catch {
      // ignore if server offline
    }
  }, []);

  useEffect(() => {
    loadNotes();
  }, [loadNotes]);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') setDragActive(true);
    else if (e.type === 'dragleave') setDragActive(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    const dropped = Array.from(e.dataTransfer.files).filter(
      (f) => f.type === 'application/pdf' || f.type === 'text/plain' || f.name.endsWith('.md') || f.type.startsWith('image/')
    );
    if (dropped.length) setFiles((prev) => [...prev, ...dropped]);
  }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFiles((prev) => [...prev, ...Array.from(e.target.files!)]);
    }
  };

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleUpload = async () => {
    if (files.length === 0 || !subject) return;
    setUploading(true);
    setUploadProgress(0);

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const tempId = `pending-${Date.now()}-${i}`;
      setPending((prev) => [
        { id: tempId, fileName: file.name, subject, unit: unit || 'General', status: 'processing' },
        ...prev,
      ]);

      try {
        const selectedSub = availableSubjects.find((s) => s.name === subject);
        const formData = new FormData();
        formData.append('file', file);
        formData.append('kind', kind);
        formData.append('branch', 'B.Tech AIML');
        formData.append('year', year);
        formData.append('semester', semester);
        formData.append('subject', subject);
        if (selectedSub?.code) formData.append('code', selectedSub.code);
        formData.append('unit', unit || (kind === 'pyq' ? 'Full Paper' : 'General'));
        formData.append('visibility', shareWithSection ? 'pending' : 'private');

        const data = await api<{ note: ServerNote }>('/api/upload-notes', {
          method: 'POST',
          body: formData,
        });

        setPending((prev) => prev.filter((p) => p.id !== tempId));
        if (data.note) {
          setNotes((prev) => [data.note, ...prev]);
        }
      } catch (err: any) {
        setPending((prev) =>
          prev.map((p) =>
            p.id === tempId ? { ...p, status: 'failed', errorMessage: err.message || 'Upload failed' } : p
          )
        );
      }

      setUploadProgress(Math.round(((i + 1) / files.length) * 100));
    }

    setFiles([]);
    setUploading(false);
    setUploadProgress(0);
  };

  const handleToggleVisibility = async (note: ServerNote) => {
    const nextVis = note.visibility === 'private' ? 'pending' : 'private';
    try {
      const data = await api<{ note: ServerNote }>(`/api/notes/${note.id}/visibility`, {
        method: 'PATCH',
        body: JSON.stringify({ visibility: nextVis }),
      });
      setNotes((prev) => prev.map((n) => (n.id === note.id ? data.note : n)));
    } catch {
      // ignore
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await api(`/api/notes/${id}`, { method: 'DELETE' });
      setNotes((prev) => prev.filter((n) => n.id !== id));
      if (viewingNote?.id === id) setViewingNote(null);
    } catch {
      // ignore
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1048576).toFixed(1)} MB`;
  };

  return (
    <div className="min-h-screen pt-24 pb-16 px-4 sm:px-6">
      <div className="max-w-3xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-[#181818] text-[#FAF9F5] flex items-center justify-center">
              <Upload className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-[#1B1B1B] tracking-tight">Upload Notes</h1>
              <p className="text-sm text-[#8C8880]">
                Upload PDFs, images, or text notes — access them directly and search with FLOW AI
              </p>
            </div>
          </div>
        </motion.div>

        {/* Upload Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="bg-white/75 backdrop-blur-2xl rounded-2xl shadow-[0_8px_32px_rgba(0,0,0,0.06)] p-6 sm:p-8 mb-6"
        >
          <div
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`relative border-2 border-dashed rounded-2xl p-8 sm:p-10 text-center transition-all cursor-pointer group ${
              dragActive
                ? 'border-[#181818] bg-[#181818]/5 scale-[1.01]'
                : 'border-[#D9D7D0] hover:border-[#8C8880] hover:bg-[#FAF9F5]'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept=".pdf,.txt,.md,.png,.jpg,.jpeg,.webp,.bmp"
              onChange={handleFileSelect}
              className="hidden"
            />
            <div className={`w-12 h-12 rounded-2xl mx-auto mb-3 flex items-center justify-center transition-colors ${
              dragActive ? 'bg-[#181818] text-[#FAF9F5]' : 'bg-[#F0EFEB] text-[#8C8880] group-hover:bg-[#181818] group-hover:text-[#FAF9F5]'
            }`}>
              <Upload className="w-5 h-5" />
            </div>
            <p className="text-sm font-semibold text-[#1B1B1B] mb-1">
              {dragActive ? 'Drop your files here' : 'Drag & drop your notes here'}
            </p>
            <p className="text-xs text-[#8C8880]">
              Supports PDF, TXT, Markdown, and images (PNG, JPG) · Scanned PDFs auto-OCR'd via AI
            </p>
          </div>

          <AnimatePresence>
            {files.length > 0 && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-5 space-y-2"
              >
                <p className="text-xs font-semibold text-[#8C8880] uppercase tracking-wider mb-2">
                  Selected Files ({files.length})
                </p>
                {files.map((file, idx) => (
                  <div key={`${file.name}-${idx}`} className="flex items-center gap-3 px-4 py-3 rounded-xl bg-[#FAF9F5]">
                    <FileText className="w-4 h-4 text-[#8C8880] shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-[#1B1B1B] truncate">{file.name}</p>
                      <p className="text-[10px] text-[#8C8880]">{formatFileSize(file.size)}</p>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); removeFile(idx); }}
                      className="p-1 rounded-lg text-[#8C8880] hover:text-red-500 hover:bg-red-50 transition-colors cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 bg-[#F0F1F6] p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setKind('note')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                  kind === 'note' ? 'bg-[#181818] text-white' : 'text-[#4B4B4B] hover:text-[#1B1B1B]'
                }`}
              >
                Notes
              </button>
              <button
                type="button"
                onClick={() => setKind('pyq')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                  kind === 'pyq' ? 'bg-[#181818] text-white' : 'text-[#4B4B4B] hover:text-[#1B1B1B]'
                }`}
              >
                Past Year Paper (PYQ)
              </button>
            </div>
            <span className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-[#F0F1F6] text-[#4B4B4B]">
              Target: B.Tech AIML (VMSBUTU)
            </span>
          </div>

          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label className="text-[11px] font-semibold text-[#8C8880] uppercase tracking-wider mb-1.5 block">
                <GraduationCap className="w-3 h-3 inline mr-1" />Year *
              </label>
              <select
                value={year}
                onChange={(e) => handleYearChange(e.target.value as 'Year 1' | 'Year 2' | 'Year 3' | 'Year 4')}
                className="w-full px-3 py-2.5 rounded-xl bg-[#FAF9F5] text-xs text-[#1B1B1B] focus:outline-none focus:ring-2 focus:ring-[#181818]/20 transition-all cursor-pointer"
              >
                {AIML_CURRICULUM.map((y) => (
                  <option key={y.id} value={y.id}>{y.label} ({y.id})</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[11px] font-semibold text-[#8C8880] uppercase tracking-wider mb-1.5 block">
                <GraduationCap className="w-3 h-3 inline mr-1" />Semester *
              </label>
              <select
                value={semester}
                onChange={(e) => handleSemesterChange(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-[#FAF9F5] text-xs text-[#1B1B1B] focus:outline-none focus:ring-2 focus:ring-[#181818]/20 transition-all cursor-pointer"
              >
                {availableSemesters.map((s) => (
                  <option key={s.id} value={s.id}>{s.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[11px] font-semibold text-[#8C8880] uppercase tracking-wider mb-1.5 block">
                <BookOpen className="w-3 h-3 inline mr-1" />Subject *
              </label>
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-[#FAF9F5] text-xs text-[#1B1B1B] focus:outline-none focus:ring-2 focus:ring-[#181818]/20 transition-all cursor-pointer"
              >
                <option value="">Select AIML subject</option>
                {availableSubjects.map((s) => (
                  <option key={`${s.code}-${s.name}`} value={s.name}>
                    {s.name} ({s.code})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[11px] font-semibold text-[#8C8880] uppercase tracking-wider mb-1.5 block">
                <Layers className="w-3 h-3 inline mr-1" />{kind === 'pyq' ? 'Exam Year / Session' : 'Unit'}
              </label>
              <input
                type="text"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                placeholder={kind === 'pyq' ? 'e.g., Odd Sem 2024-25' : 'e.g., Unit 3 · Deadlocks'}
                className="w-full px-3 py-2.5 rounded-xl bg-[#FAF9F5] text-xs text-[#1B1B1B] placeholder:text-[#8C8880] focus:outline-none focus:ring-2 focus:ring-[#181818]/20 transition-all"
              />
            </div>
          </div>

          <label className="mt-4 flex items-center gap-2.5 text-xs text-[#8C8880] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={shareWithSection}
              onChange={(e) => setShareWithSection(e.target.checked)}
              className="rounded accent-[#181818]"
            />
            <span>Share with my section/branch (goes to pending CR approval; private by default)</span>
          </label>

          <div className="mt-5">
            {uploading ? (
              <div className="space-y-2">
                <div className="h-2 rounded-full bg-[#F0EFEB] overflow-hidden">
                  <motion.div
                    className="h-full bg-[#181818] rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${uploadProgress}%` }}
                    transition={{ duration: 0.3 }}
                  />
                </div>
                <p className="text-xs text-[#8C8880] text-center">Processing & indexing... {uploadProgress}%</p>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleUpload}
                disabled={files.length === 0 || !subject}
                className="w-full py-3 rounded-xl bg-[#181818] text-[#FAF9F5] text-sm font-semibold hover:bg-[#181818]/90 disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <Upload className="w-4 h-4" />
                Upload {files.length > 0 ? `${files.length} file${files.length > 1 ? 's' : ''}` : 'Notes'}
              </button>
            )}
          </div>
        </motion.div>

        {/* Pending / Failed Queue */}
        {pending.length > 0 && (
          <div className="space-y-2 mb-5">
            {pending.map((p) => (
              <div key={p.id} className="flex items-center gap-3 px-4 py-3 rounded-xl bg-white/75 backdrop-blur-xl">
                {p.status === 'processing' ? (
                  <Eye className="w-4 h-4 text-[#8C8880] animate-pulse shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-[#1B1B1B] truncate">{p.fileName}</p>
                  <p className="text-[10px] text-[#8C8880]">
                    {p.status === 'processing' ? 'Extracting text & indexing...' : `Failed: ${p.errorMessage}`}
                  </p>
                </div>
                {p.status === 'failed' && (
                  <button
                    type="button"
                    onClick={() => setPending((prev) => prev.filter((item) => item.id !== p.id))}
                    className="text-xs text-[#8C8880] hover:text-[#1B1B1B] cursor-pointer"
                  >
                    Dismiss
                  </button>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Uploaded Notes — Direct Access */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <h2 className="text-lg font-bold text-[#1B1B1B] tracking-tight">Your Notes &amp; PYQs (Direct Access)</h2>
            <div className="flex flex-wrap items-center gap-1.5">
              {['All', 'Year 1', 'Year 2', 'Year 3', 'Year 4'].map((yr) => (
                <button
                  key={yr}
                  type="button"
                  onClick={() => setFilterYear(yr)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-medium cursor-pointer transition-colors ${
                    filterYear === yr
                      ? 'bg-[#181818] text-white'
                      : 'bg-[#F0EFEB] text-[#8C8880] hover:text-[#1B1B1B]'
                  }`}
                >
                  {yr === 'All' ? `All (${notes.length})` : yr}
                </button>
              ))}
            </div>
          </div>

          {notes.filter((n) => filterYear === 'All' || n.year === filterYear).length === 0 ? (
            <div className="bg-white/50 backdrop-blur-xl rounded-2xl p-12 text-center">
              <div className="w-12 h-12 rounded-xl bg-[#F0EFEB] flex items-center justify-center mx-auto mb-3">
                <FileText className="w-5 h-5 text-[#8C8880]" />
              </div>
              <p className="text-sm font-medium text-[#1B1B1B] mb-1">
                {notes.length === 0 ? 'No uploaded notes or PYQs yet' : `No uploads in ${filterYear}`}
              </p>
              <p className="text-xs text-[#8C8880]">
                Upload your B.Tech AIML PDFs above to read, download, and search them with FLOW AI
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {notes
                .filter((n) => filterYear === 'All' || n.year === filterYear)
                .map((note) => (
                <div
                  key={note.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3.5 rounded-2xl bg-white/75 backdrop-blur-xl shadow-[0_4px_16px_rgba(0,0,0,0.04)]"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 mt-0.5">
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <p className="text-xs font-semibold text-[#1B1B1B] truncate">{note.fileName || note.title}</p>
                        <span
                          className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${
                            note.kind === 'pyq'
                              ? 'bg-rose-50 text-[#FF416C]'
                              : 'bg-blue-50 text-blue-700'
                          }`}
                        >
                          {note.kind === 'pyq' ? 'PYQ' : 'NOTE'}
                        </span>
                        {note.code && (
                          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#F0EFEB] text-[#1B1B1B]">
                            {note.code}
                          </span>
                        )}
                        {note.ocrUsed && (
                          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700">OCR</span>
                        )}
                        {note.verified ? (
                          <span className="inline-flex items-center gap-0.5 text-[10px] px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700">
                            <ShieldCheck className="w-2.5 h-2.5" /> Verified
                          </span>
                        ) : note.visibility === 'pending' ? (
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-50 text-amber-700">Pending Approval</span>
                        ) : (
                          <span className="inline-flex items-center gap-0.5 text-[10px] px-1.5 py-0.5 rounded bg-[#F0EFEB] text-[#8C8880]">
                            <Lock className="w-2.5 h-2.5" /> Private
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-[#8C8880] mt-0.5">
                        {note.year || 'Year 1–4'} · {note.semester} · {note.subject} · {note.unit} · {note.chunksCount} chunks
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
                    <button
                      type="button"
                      onClick={() => setViewingNote(note)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#181818] text-[#FAF9F5] text-[11px] font-medium hover:bg-[#181818]/85 cursor-pointer"
                    >
                      <Eye className="w-3 h-3" /> Read
                    </button>

                    {note.fileUrl && (
                      <a
                        href={note.fileUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#F0EFEB] text-[#1B1B1B] text-[11px] font-medium hover:bg-[#E5E3DD]"
                      >
                        <ExternalLink className="w-3 h-3" /> Open File
                      </a>
                    )}

                    {note.fileUrl && (
                      <a
                        href={note.fileUrl}
                        download={note.fileName || `${note.title}.pdf`}
                        className="p-1.5 rounded-lg bg-[#F0EFEB] text-[#1B1B1B] hover:bg-[#E5E3DD]"
                        title="Download original file"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </a>
                    )}

                    <button
                      type="button"
                      onClick={() => handleToggleVisibility(note)}
                      className="p-1.5 rounded-lg text-[#8C8880] hover:text-[#1B1B1B] hover:bg-[#F0EFEB] cursor-pointer"
                      title={note.visibility === 'private' ? 'Share to section' : 'Make private'}
                    >
                      <Share2 className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(note.id)}
                      className="p-1.5 rounded-lg text-[#8C8880] hover:text-red-500 hover:bg-red-50 cursor-pointer"
                      title="Delete note"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </motion.div>

        {/* Direct Note Reader Modal */}
        <AnimatePresence>
          {viewingNote && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4"
              onClick={() => setViewingNote(null)}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.96, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: 12 }}
                onClick={(e) => e.stopPropagation()}
                className="bg-[#FAF9F5] rounded-2xl max-w-2xl w-full max-h-[80vh] flex flex-col shadow-2xl overflow-hidden"
              >
                <div className="px-6 py-4 bg-white/80 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-[#1B1B1B] truncate">
                      {viewingNote.fileName || viewingNote.title}
                    </h3>
                    <p className="text-[11px] text-[#8C8880]">
                      {viewingNote.subject} · {viewingNote.unit} · {viewingNote.semester}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {viewingNote.fileUrl && (
                      <a
                        href={viewingNote.fileUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#181818] text-[#FAF9F5] text-xs font-semibold"
                      >
                        <ExternalLink className="w-3 h-3" /> Open Original
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => setViewingNote(null)}
                      className="p-1.5 rounded-lg hover:bg-[#F0EFEB] text-[#8C8880] cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <div className="p-6 overflow-y-auto text-xs text-[#1B1B1B]/90 leading-relaxed whitespace-pre-wrap font-sans">
                  {viewingNote.extractedText}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
