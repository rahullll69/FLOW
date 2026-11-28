import React from 'react';

/* ── strip stray LaTeX / dollar-sign math → clean Unicode ── */
function cleanLatex(raw: string): string {
  return raw
    .replace(/\$\$([\s\S]*?)\$\$/g, '$1')
    .replace(/\$([^$\n]+)\$/g, '$1')
    .replace(/\\mathcal\{([A-Za-z])\}/g, '$1')
    .replace(/\\text\{([^}]*)\}/g, '$1')
    .replace(/\\textbf\{([^}]*)\}/g, '**$1**')
    .replace(/\\log/g, 'log')
    .replace(/\\le(q)?/g, '≤')
    .replace(/\\ge(q)?/g, '≥')
    .replace(/\\ne(q)?/g, '≠')
    .replace(/\\times/g, '×')
    .replace(/\\rightarrow|\\to/g, '→')
    .replace(/\\leftarrow/g, '←')
    .replace(/\\cdot/g, '·')
    .replace(/\\infty/g, '∞')
    .replace(/\\alpha/g, 'α')
    .replace(/\\beta/g, 'β')
    .replace(/\\theta/g, 'θ')
    .replace(/\\sum/g, 'Σ')
    .replace(/\\forall/g, '∀')
    .replace(/\\exists/g, '∃')
    .replace(/\\in/g, '∈')
    .replace(/\\notin/g, '∉')
    .replace(/\\subset/g, '⊂')
    .replace(/\\cup/g, '∪')
    .replace(/\\cap/g, '∩')
    .replace(/\\pm/g, '±')
    .replace(/\\sqrt\{([^}]*)\}/g, '√($1)')
    .replace(/\\frac\{([^}]*)\}\{([^}]*)\}/g, '($1)/($2)')
    .replace(/\^{([^}]*)}/g, '^$1')
    .replace(/_{([^}]*)}/g, '_$1');
}

/* ── inline: bold, code, italic ── */
function renderInline(text: string): React.ReactNode[] {
  const cleaned = cleanLatex(text);
  const parts = cleaned.split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-[#0A0A0A]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={idx}
          className="px-1.5 py-0.5 rounded-md bg-[#F0F1F6] text-[#0A0A0A] font-mono text-[0.82em]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2 && !part.startsWith('**')) {
      return (
        <em key={idx} className="italic text-[#2B2B2B]">
          {part.slice(1, -1)}
        </em>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

/* ── Block-level renderer ── */
export function FormattedText({ text, className = '' }: { text: string; className?: string }) {
  const lines = cleanLatex(text).split(/\r?\n/);
  const elements: React.ReactNode[] = [];
  let inCodeBlock = false;
  let codeLang = '';
  let codeLines: string[] = [];
  let bulletGroup: React.ReactNode[] = [];
  let numGroup: React.ReactNode[] = [];

  const flushBullets = () => {
    if (bulletGroup.length > 0) {
      elements.push(
        <ul key={`bl-${elements.length}`} className="my-2 space-y-1 pl-0.5">
          {bulletGroup}
        </ul>
      );
      bulletGroup = [];
    }
  };

  const flushNumbers = () => {
    if (numGroup.length > 0) {
      elements.push(
        <ol key={`ol-${elements.length}`} className="my-2 space-y-1 pl-0.5">
          {numGroup}
        </ol>
      );
      numGroup = [];
    }
  };

  const flushAll = () => { flushBullets(); flushNumbers(); };

  lines.forEach((line, idx) => {
    const trimmed = line.trim();

    /* code blocks */
    if (trimmed.startsWith('```')) {
      flushAll();
      if (inCodeBlock) {
        elements.push(
          <div key={`code-${idx}`} className="my-3 rounded-2xl overflow-hidden">
            {codeLang && (
              <div className="bg-[#252525] text-[#8C8880] text-[10px] font-mono px-4 py-1.5 uppercase tracking-wider">
                {codeLang}
              </div>
            )}
            <pre className="p-4 bg-[#1A1A1A] text-[#E8E6E0] font-mono text-[12px] leading-[1.6] overflow-x-auto">
              <code>{codeLines.join('\n')}</code>
            </pre>
          </div>
        );
        codeLines = [];
        codeLang = '';
        inCodeBlock = false;
      } else {
        inCodeBlock = true;
        codeLang = trimmed.slice(3).trim();
      }
      return;
    }
    if (inCodeBlock) { codeLines.push(line); return; }

    /* blank line */
    if (!trimmed) { flushAll(); elements.push(<div key={`sp-${idx}`} className="h-2" />); return; }

    /* horizontal rule */
    if (trimmed === '---' || trimmed === '***' || trimmed === '___') {
      flushAll();
      elements.push(<hr key={`hr-${idx}`} className="my-4 border-[#E5E3DD]" />);
      return;
    }

    /* headings */
    const h1 = trimmed.match(/^#\s+(.*)$/);
    if (h1) {
      flushAll();
      elements.push(
        <h3 key={`h1-${idx}`} className="font-display font-extrabold text-[22px] text-[#0A0A0A] tracking-tight mt-4 mb-2 leading-tight">
          {renderInline(h1[1])}
        </h3>
      );
      return;
    }
    const h2 = trimmed.match(/^##\s+(.*)$/);
    if (h2) {
      flushAll();
      elements.push(
        <h4 key={`h2-${idx}`} className="font-display font-bold text-[17px] text-[#0A0A0A] tracking-tight mt-3 mb-1.5 leading-snug">
          {renderInline(h2[1])}
        </h4>
      );
      return;
    }
    const h3 = trimmed.match(/^###\s+(.*)$/);
    if (h3) {
      flushAll();
      elements.push(
        <h5 key={`h3-${idx}`} className="font-semibold text-[15px] text-[#0A0A0A] mt-2.5 mb-1 leading-snug">
          {renderInline(h3[1])}
        </h5>
      );
      return;
    }
    const h4 = trimmed.match(/^####\s+(.*)$/);
    if (h4) {
      flushAll();
      elements.push(
        <h6 key={`h4-${idx}`} className="font-semibold text-[14px] text-[#2B2B2B] mt-2 mb-1">
          {renderInline(h4[1])}
        </h6>
      );
      return;
    }

    /* blockquote */
    if (trimmed.startsWith('> ')) {
      flushAll();
      elements.push(
        <div
          key={`bq-${idx}`}
          className="pl-4 border-l-[3px] border-[#8FA6FF] text-[#4B4B4B] my-2 py-0.5"
        >
          {renderInline(trimmed.slice(2))}
        </div>
      );
      return;
    }

    /* bullet list (accumulate consecutive lines) */
    const bulletMatch = trimmed.match(/^[-*•]\s+(.*)$/);
    if (bulletMatch) {
      flushNumbers();
      bulletGroup.push(
        <li
          key={`li-${idx}`}
          className="flex items-start gap-2.5 text-[#1B1B1B] leading-relaxed"
        >
          <span className="mt-[7px] w-[5px] h-[5px] rounded-full bg-gradient-to-br from-[#5B8BFF] to-[#FF7ACB] shrink-0" />
          <span className="flex-1">{renderInline(bulletMatch[1])}</span>
        </li>
      );
      return;
    }

    /* numbered list (accumulate consecutive lines) */
    const numMatch = trimmed.match(/^(\d+)\.\s+(.*)$/);
    if (numMatch) {
      flushBullets();
      numGroup.push(
        <li
          key={`ol-${idx}`}
          className="flex items-start gap-2.5 text-[#1B1B1B] leading-relaxed"
        >
          <span className="mt-[1px] w-[22px] h-[22px] rounded-full bg-[#F0F1F6] text-[11px] font-bold text-[#0A0A0A] flex items-center justify-center shrink-0">
            {numMatch[1]}
          </span>
          <span className="flex-1">{renderInline(numMatch[2])}</span>
        </li>
      );
      return;
    }

    /* plain paragraph */
    flushAll();
    elements.push(
      <p key={`p-${idx}`} className="my-1 leading-[1.7] text-[#1B1B1B]">
        {renderInline(line)}
      </p>
    );
  });

  flushAll();

  return <div className={className}>{elements}</div>;
}
