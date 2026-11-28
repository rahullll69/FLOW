import { useState } from 'react';
import { motion } from 'motion/react';
import { BarChart3, FileText, Folder, Layers, MoreHorizontal } from 'lucide-react';
import { SUBJECT_FILES, SubjectFile } from '../data/flowData';

const OS_PILLARS = [
  {
    id: 'ingestion',
    title: 'PyMuPDF & OCR Ingestion',
    description:
      'Upload scanned UTU past papers or scattered handwritten notes. PyMuPDF parses digital layers first and falls back to Tesseract OCR before chunking into Supabase pgvector.',
  },
  {
    id: 'clustering',
    title: 'PYQ Clustering & Ranking',
    description:
      'Every past question is embedded and clustered by cosine similarity (>0.85) with year tags, marks weightage, and topic importance scores.',
  },
  {
    id: 'ml-layer',
    title: 'Custom ML Layer (G1–G6)',
    description:
      'Gemini explains; our own CPU-ready models decide. Gradient-boosted G1 predicts what appears next while G2 maps questions directly to syllabus units.',
  },
];

export function BrandOSSection() {
  const [selectedFile, setSelectedFile] = useState<SubjectFile>(SUBJECT_FILES[0]);
  const [activePillar, setActivePillar] = useState(0);

  const renderIcon = (type: SubjectFile['type']) => {
    switch (type) {
      case 'pyq':
        return <Folder className="w-5 h-5 text-[#FF4B2B] shrink-0" />;
      case 'notes':
        return <FileText className="w-5 h-5 text-[#8A2387] shrink-0" />;
      case 'syllabus':
        return <Layers className="w-5 h-5 text-[#E94057] shrink-0" />;
      case 'analytics':
        return <BarChart3 className="w-5 h-5 text-[#F27121] shrink-0" />;
    }
  };

  return (
    <section id="modules" className="py-24 md:py-[120px] px-6 md:px-10 max-w-[1728px] mx-auto bg-[#FAF9F5]">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-[100px] items-center">
        {/* Left Interactive Vault Panel */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="bg-gradient-to-br from-[#F4F3EF]/90 via-[#FFE9EE]/45 to-[#E0EAFC]/55 backdrop-blur-xl rounded-[32px] md:rounded-[40px] p-5 md:p-10 min-h-[520px] lg:h-[700px] flex flex-col items-center justify-center relative overflow-hidden shadow-sm"
        >
          <div className="w-full max-w-md bg-white/75 backdrop-blur-2xl rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.06)] p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <span className="text-sm font-bold text-[#1B1B1B] block">UTU Subject Vault</span>
                <span className="text-xs text-[#8C8880]">B.Tech CSE · Sem 5 · pgvector</span>
              </div>
              <MoreHorizontal className="w-5 h-5 text-[#8C8880]" />
            </div>

            <div className="space-y-2.5">
              {SUBJECT_FILES.map((file) => {
                const isSelected = selectedFile.id === file.id;
                return (
                  <button
                    key={file.id}
                    type="button"
                    onClick={() => setSelectedFile(file)}
                    className={`w-full flex items-center justify-between gap-3 p-3 rounded-xl transition-colors text-left cursor-pointer ${
                      isSelected
                        ? 'bg-[#E9E8E4] text-[#1B1B1B]'
                        : 'hover:bg-[#F4F3EF] text-[#1B1B1B]/85'
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      {renderIcon(file.type)}
                      <span className="text-[14px] font-medium truncate">{file.name}</span>
                    </div>
                    <span className="text-[11px] font-mono tabular-nums text-[#8C8880] shrink-0">
                      {file.semester}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Selected File Telemetry Inspector */}
            <div className="mt-6 pt-4 border-t border-[#D9D7D0]/60">
              <div className="flex items-center justify-between text-xs text-[#8C8880] mb-1.5">
                <span>{selectedFile.questionsCount}</span>
                <span className="font-mono tabular-nums text-[#1B1B1B] font-semibold">
                  {selectedFile.importanceScore}
                </span>
              </div>
              <p className="text-xs text-[#8C8880] leading-relaxed">{selectedFile.summary}</p>
              <p className="text-[11px] text-[#1B1B1B]/70 font-medium mt-2">
                Appeared: {selectedFile.repeatYears}
              </p>
            </div>
          </div>
        </motion.div>

        {/* Right Editorial Pillar List */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col justify-center h-full max-w-lg"
        >
          <h3 className="text-[32px] leading-[1.15] mb-12 font-bold tracking-tight text-[#1B1B1B] text-balance">
            The intelligent foundation
            <br />
            for UTU exams.
          </h3>

          <div className="relative pl-8 border-l-[3px] border-[#D9D7D0] space-y-10">
            {/* Sliding Gradient Indicator */}
            <div
              className="absolute left-[-3px] w-[3px] h-1/3 bg-gradient-to-b from-[#FF416C] to-[#FF4B2B] transition-transform duration-300 ease-out"
              style={{ transform: `translateY(${activePillar * 100}%)` }}
            />

            {OS_PILLARS.map((pillar, idx) => {
              const isActive = activePillar === idx;
              return (
                <button
                  key={pillar.id}
                  type="button"
                  onClick={() => setActivePillar(idx)}
                  onMouseEnter={() => setActivePillar(idx)}
                  className={`block text-left w-full transition-opacity duration-200 cursor-pointer ${
                    isActive ? 'opacity-100' : 'opacity-55 hover:opacity-100'
                  }`}
                >
                  <h4 className="text-xl font-bold mb-2.5 text-[#1B1B1B]">{pillar.title}</h4>
                  <p className="text-[15px] text-[#8C8880] leading-relaxed">{pillar.description}</p>
                </button>
              );
            })}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
