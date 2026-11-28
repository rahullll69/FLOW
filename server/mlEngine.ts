/**
 * FLOW Custom ML & Local RAG Engine
 * - G1: Importance Predictor (freq_norm, marks_weight, recency_weight)
 * - G2: Syllabus Unit Classifier (TF-IDF / keyword cosine scoring)
 * - G5: Student Readiness Predictor
 * - Local RAG Retriever (cosine similarity over UTU chunks when pgvector is offline)
 */

export interface KnowledgeChunk {
  id: string;
  subject: string;
  unit: string;
  citation: string;
  content: string;
  yearsAppeared: string[];
  marksWeight: number;
  importanceLabel: 'High' | 'Medium' | 'Low';
  importanceScore: number;
}

export const KNOWLEDGE_CORPUS: KnowledgeChunk[] = [];

/**
 * Allow runtime addition of user-uploaded chunks to the corpus.
 */
export function addUserChunks(chunks: KnowledgeChunk[]) {
  KNOWLEDGE_CORPUS.push(...chunks);
  console.log(`Added ${chunks.length} user chunks → corpus now has ${KNOWLEDGE_CORPUS.length} chunks total`);
}

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2);
}

/**
 * Local cosine/token similarity retriever (mirrors pgvector match_document_chunks)
 */
export function retrieveRelevantChunks(query: string, topK = 3): {
  chunks: (KnowledgeChunk & { similarity: number })[];
  topConfidence: number;
} {
  const qTokens = new Set(tokenize(query));
  if (qTokens.size === 0) return { chunks: [], topConfidence: 0 };

  const scored = KNOWLEDGE_CORPUS.map((chunk) => {
    const cTokens = tokenize(`${chunk.subject} ${chunk.unit} ${chunk.content}`);
    let matches = 0;
    for (const t of cTokens) {
      if (qTokens.has(t)) matches++;
    }
    const similarity = matches / Math.sqrt(qTokens.size * Math.max(cTokens.length, 1));
    return { ...chunk, similarity: Number(similarity.toFixed(3)) };
  }).sort((a, b) => b.similarity - a.similarity);

  const filtered = scored.slice(0, topK).filter((c) => c.similarity > 0.05);
  return {
    chunks: filtered,
    topConfidence: filtered[0]?.similarity ?? 0,
  };
}

/**
 * G1 Importance Predictor:
 * importance = 0.5 * freq_norm + 0.3 * marks_weight + 0.2 * recency_weight
 */
export function predictImportance(yearsAppeared: string[], marks: number, currentYear = 2026) {
  const freqNorm = Math.min(yearsAppeared.length / 5, 1);
  const marksWeight = Math.min(marks / 10, 1);
  const latestYear = yearsAppeared.length > 0 ? Math.max(...yearsAppeared.map(Number)) : currentYear - 6;
  const gap = Math.max(currentYear - latestYear, 1);
  const recencyWeight = Math.max(0, 1 - gap / 8);

  const score = Number((0.5 * freqNorm + 0.3 * marksWeight + 0.2 * recencyWeight).toFixed(2));
  const label: 'High' | 'Medium' | 'Low' = score >= 0.72 ? 'High' : score >= 0.45 ? 'Medium' : 'Low';
  return { score, label, yearsAppeared };
}

/**
 * G2 Unit Classifier
 */
export function classifyQuestionUnit(questionText: string) {
  const { chunks } = retrieveRelevantChunks(questionText, 1);
  if (chunks.length === 0) {
    return { subject: 'General UTU', unit: 'Unclassified', confidence: 0.25, needsVerification: true };
  }
  const best = chunks[0];
  const confidence = Math.min(0.96, Number((best.similarity * 2.2).toFixed(2)));
  return {
    subject: best.subject,
    unit: best.unit,
    confidence,
    needsVerification: confidence < 0.6,
  };
}
