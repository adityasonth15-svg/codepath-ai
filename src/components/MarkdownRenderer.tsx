import React from 'react';
import { Play } from 'lucide-react';
import { PythonCodeBlock } from './CodeDisplay';

function renderInline(text: string): React.ReactNode[] {
  const tokens = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return tokens.map((tok, i) => {
    if (tok.startsWith('**') && tok.endsWith('**')) {
      return (
        <strong key={i} className="font-semibold text-[var(--text-primary)]">
          {tok.slice(2, -2)}
        </strong>
      );
    }
    if (tok.startsWith('`') && tok.endsWith('`')) {
      return (
        <code
          key={i}
          className="px-1.5 py-0.5 rounded bg-[var(--btn-ghost-bg)] text-[var(--text-primary)] text-[0.88em] font-mono border border-[var(--border-subtle)]"
        >
          {tok.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={i}>{tok}</React.Fragment>;
  });
}

export function MarkdownRenderer({
  content,
  onTryCode,
}: {
  content: string;
  onTryCode?: (code: string) => void;
}) {
  const segments = content.split(/(```[\w-]*\n[\s\S]*?```)/g);

  return (
    <div className="space-y-3 text-sm leading-relaxed text-[var(--text-muted)]">
      {segments.map((seg, segIdx) => {
        if (seg.startsWith('```') && seg.endsWith('```')) {
          const firstNewline = seg.indexOf('\n');
          const lang = seg.slice(3, firstNewline).trim().toLowerCase();
          const codeBody = seg.slice(firstNewline + 1, -3).trimEnd();
          const isPython = !lang || lang === 'python' || lang === 'py';

          return (
            <div key={segIdx} className="space-y-2">
              <PythonCodeBlock code={codeBody} showLineNumbers={false} />
              {onTryCode && isPython && (
                <button
                  type="button"
                  onClick={() => onTryCode(codeBody)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-primary)] hover:opacity-80 transition-opacity"
                >
                  <Play className="w-3 h-3 fill-current" />
                  <span>Try in Playground</span>
                </button>
              )}
            </div>
          );
        }

        const lines = seg.split('\n');
        const elements: React.ReactNode[] = [];
        let listItems: string[] = [];

        const flushList = (keyBase: string) => {
          if (listItems.length > 0) {
            elements.push(
              <ul key={keyBase} className="list-disc pl-5 space-y-1 text-[var(--text-muted)]">
                {listItems.map((item, idx) => (
                  <li key={idx}>{renderInline(item)}</li>
                ))}
              </ul>
            );
            listItems = [];
          }
        };

        lines.forEach((line, lineIdx) => {
          const trimmed = line.trim();
          if (!trimmed) {
            flushList(`${segIdx}_ul_${lineIdx}`);
            return;
          }
          if (trimmed.startsWith('### ')) {
            flushList(`${segIdx}_ul_${lineIdx}`);
            elements.push(
              <h4
                key={`${segIdx}_h4_${lineIdx}`}
                className="text-sm font-semibold text-[var(--text-primary)] pt-1"
              >
                {renderInline(trimmed.slice(4))}
              </h4>
            );
          } else if (trimmed.startsWith('## ')) {
            flushList(`${segIdx}_ul_${lineIdx}`);
            elements.push(
              <h3
                key={`${segIdx}_h3_${lineIdx}`}
                className="text-base font-semibold text-[var(--text-primary)] pt-1"
              >
                {renderInline(trimmed.slice(3))}
              </h3>
            );
          } else if (/^[-*]\s+/.test(trimmed)) {
            listItems.push(trimmed.replace(/^[-*]\s+/, ''));
          } else if (/^\d+\.\s+/.test(trimmed)) {
            listItems.push(trimmed.replace(/^\d+\.\s+/, ''));
          } else {
            flushList(`${segIdx}_ul_${lineIdx}`);
            elements.push(
              <p key={`${segIdx}_p_${lineIdx}`} className="text-[var(--text-muted)]">
                {renderInline(trimmed)}
              </p>
            );
          }
        });

        flushList(`${segIdx}_ul_end`);

        return <React.Fragment key={segIdx}>{elements}</React.Fragment>;
      })}
    </div>
  );
}
