import React from 'react';
import katex from 'katex';
import { normalizeLatexForKatex, splitMathSegments } from '../utils/mathFormatting';

interface MathTextProps {
  children?: string;
  text?: string;
  className?: string;
  inline?: boolean;
}

function renderInlineSegments(rawLine: string): React.ReactNode {
  const segments = splitMathSegments(rawLine);

  return segments.map((seg, index) => {
    if (seg.kind === 'display-math') {
      try {
        const html = katex.renderToString(normalizeLatexForKatex(seg.tex), {
          displayMode: true,
          throwOnError: false,
          strict: 'ignore',
        });
        return (
          <span
            key={index}
            className="my-2 block overflow-x-auto rounded-xl bg-sky-50/70 border border-sky-200/80 px-3 py-2 text-center"
            dangerouslySetInnerHTML={{ __html: html }}
          />
        );
      } catch {
        return <span key={index}>{`$$${seg.tex}$$`}</span>;
      }
    }

    if (seg.kind === 'inline-math') {
      try {
        const html = katex.renderToString(normalizeLatexForKatex(seg.tex), {
          displayMode: false,
          throwOnError: false,
          strict: 'ignore',
        });
        return (
          <span
            key={index}
            className="inline-math px-0.5 align-baseline"
            dangerouslySetInnerHTML={{ __html: html }}
          />
        );
      } catch {
        return <span key={index}>{`$${seg.tex}$`}</span>;
      }
    }

    return <span key={index}>{seg.value}</span>;
  });
}

function renderLabeledText(lineContent: string): React.ReactNode {
  // Highlight clean Vietnamese pedagogical sub-labels at the start of a line (without splitting inside $...$)
  const labelMatch = lineContent.match(
    /^((?:Câu\s+\d+|Phiếu học tập số\s+\d+(?:\s*·[^:]+)?|Đề bài|Xung lượng của lực|Động lượng|Mối liên hệ[^:]*|Hệ cô lập[^:]*|Định luật bảo toàn động lượng[^:]*|Va chạm mềm|Chuyển động bằng phản lực|Ý nghĩa|Lưu ý|Đáp án(?:\s+đúng)?|Gợi ý trả lời|Giải thích|Ưu điểm|Nhược điểm(?:\s+cần khắc phục)?):)\s*(.*)$/i
  );

  if (labelMatch) {
    const [, label, rest] = labelMatch;
    return (
      <>
        <span className="font-semibold text-slate-950">{label}</span>
        {rest ? (
          <>
            {' '}
            {renderInlineSegments(rest)}
          </>
        ) : null}
      </>
    );
  }

  return renderInlineSegments(lineContent);
}

function splitLinesPreservingDisplayMath(raw: string): string[] {
  // Keep multi-line $$...$$ intact, otherwise split on \n
  const lines: string[] = [];
  let current = '';
  let inDisplayMath = false;

  const rawLines = raw.split('\n');
  for (const rl of rawLines) {
    const trimmed = rl.trim();
    const fenceCount = (trimmed.match(/\$\$/g) || []).length;
    if (!inDisplayMath) {
      if (fenceCount % 2 === 1) {
        inDisplayMath = true;
        current = rl;
      } else {
        lines.push(rl);
      }
    } else {
      current += '\n' + rl;
      if (fenceCount % 2 === 1) {
        inDisplayMath = false;
        lines.push(current);
        current = '';
      }
    }
  }
  if (current) lines.push(current);
  return lines;
}

export const MathText: React.FC<MathTextProps> = ({
  children,
  text,
  className = '',
  inline = false,
}) => {
  const raw = text ?? children ?? '';
  if (!raw) return null;

  const hasNewline = raw.includes('\n');
  const hasDisplayMath = raw.includes('$$');

  // True single-line inline mode
  if (inline && !hasNewline && !hasDisplayMath) {
    return <span className={className}>{renderInlineSegments(raw)}</span>;
  }

  const lines = splitLinesPreservingDisplayMath(raw);

  // If single line without display math and inline requested (even if inline=false was omitted), render cleanly
  if (lines.length === 1 && !hasDisplayMath && inline) {
    return <span className={className}>{renderInlineSegments(lines[0])}</span>;
  }

  return (
    <div className={`space-y-1.5 leading-relaxed ${className}`}>
      {lines.map((rawLine, idx) => {
        const trimmed = rawLine.trim();
        if (!trimmed) {
          return <div key={idx} className="h-1" aria-hidden="true" />;
        }

        // Pure standalone display equation line $$...$$
        if (trimmed.startsWith('$$') && trimmed.endsWith('$$') && trimmed.indexOf('$$', 2) === trimmed.length - 2) {
          const tex = trimmed.slice(2, -2).trim();
          try {
            const html = katex.renderToString(normalizeLatexForKatex(tex), {
              displayMode: true,
              throwOnError: false,
              strict: 'ignore',
            });
            return (
              <div
                key={idx}
                className="my-1.5 py-2 px-3.5 rounded-xl bg-sky-50/75 border border-sky-200/90 text-center overflow-x-auto"
                dangerouslySetInnerHTML={{ __html: html }}
              />
            );
          } catch {
            return (
              <div key={idx} className="text-center font-medium">
                {trimmed}
              </div>
            );
          }
        }

        // Detect leading sub-item / bullet markers for structured hanging indent
        const isIndented = /^\s{2,}/.test(rawLine);
        const subLetterMatch = trimmed.match(/^([a-d][.)])\s+(.*)$/);
        if (subLetterMatch) {
          const [, marker, rest] = subLetterMatch;
          return (
            <div
              key={idx}
              className={`flex items-start gap-2 ${isIndented ? 'pl-5' : 'pl-3'}`}
            >
              <span className="font-semibold text-sky-900 shrink-0 min-w-[1.25rem]">
                {marker}
              </span>
              <div className="flex-1 min-w-0">{renderLabeledText(rest)}</div>
            </div>
          );
        }

        const bulletMatch = trimmed.match(/^([•\-+▪◆])\s+(.*)$/);
        if (bulletMatch) {
          const [, symbol, rest] = bulletMatch;
          const isPlusOrSub = symbol === '+' || isIndented;
          const displaySymbol =
            symbol === '◆' ? '◆' : symbol === '▪' ? '▪' : symbol === '+' ? '+' : '•';
          const symbolColor =
            symbol === '◆'
              ? 'text-amber-700'
              : symbol === '▪'
                ? 'text-sky-700'
                : symbol === '+'
                  ? 'text-teal-700'
                  : 'text-sky-600';
          return (
            <div
              key={idx}
              className={`flex items-start gap-2 ${isPlusOrSub ? 'pl-4' : 'pl-1'}`}
            >
              <span className={`font-bold shrink-0 select-none ${symbolColor}`}>
                {displaySymbol}
              </span>
              <div className="flex-1 min-w-0">{renderLabeledText(rest)}</div>
            </div>
          );
        }

        return (
          <div key={idx} className={isIndented ? 'pl-4' : undefined}>
            {renderLabeledText(trimmed)}
          </div>
        );
      })}
    </div>
  );
};
