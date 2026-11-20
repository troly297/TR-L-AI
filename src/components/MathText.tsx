import React from 'react';
import katex from 'katex';

interface MathTextProps {
  children?: string;
  text?: string;
  className?: string;
  inline?: boolean;
}

function normalizePhysicsMath(raw: string): string {
  if (!raw) return '';
  return raw
    .replace(/\\cdot/g, '\\cdot ')
    .replace(/\\times/g, '\\times ');
}

export const MathText: React.FC<MathTextProps> = ({
  children,
  text,
  className = '',
  inline = false,
}) => {
  const raw = text ?? children ?? '';
  const normalized = normalizePhysicsMath(raw);

  const regex = /(\$\$[\s\S]*?\$\$|\$[^\$]+?\$)/g;
  const parts = normalized.split(regex);

  const renderedElements = parts.map((part, index) => {
    if (!part) return null;
    if (part.startsWith('$$') && part.endsWith('$$') && part.length >= 4) {
      const tex = part.slice(2, -2).trim();
      try {
        const html = katex.renderToString(tex, {
          displayMode: true,
          throwOnError: false,
        });
        return (
          <span
            key={index}
            className="my-2 block overflow-x-auto text-center"
            dangerouslySetInnerHTML={{ __html: html }}
          />
        );
      } catch {
        return <span key={index}>{part}</span>;
      }
    }
    if (part.startsWith('$') && part.endsWith('$') && part.length >= 2) {
      const tex = part.slice(1, -1).trim();
      try {
        const html = katex.renderToString(tex, {
          displayMode: false,
          throwOnError: false,
        });
        return (
          <span
            key={index}
            className="inline-math px-0.5"
            dangerouslySetInnerHTML={{ __html: html }}
          />
        );
      } catch {
        return <span key={index}>{part}</span>;
      }
    }
    return <span key={index}>{part}</span>;
  });

  if (inline) {
    return <span className={className}>{renderedElements}</span>;
  }
  return <div className={className}>{renderedElements}</div>;
};
