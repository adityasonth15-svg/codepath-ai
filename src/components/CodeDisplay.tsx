import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';

const PY_KEYWORDS = new Set([
  'False', 'None', 'True', 'and', 'as', 'assert', 'async', 'await', 'break',
  'class', 'continue', 'def', 'del', 'elif', 'else', 'except', 'finally',
  'for', 'from', 'global', 'if', 'import', 'in', 'is', 'lambda', 'nonlocal',
  'not', 'or', 'pass', 'raise', 'return', 'try', 'while', 'with', 'yield',
]);

const PY_BUILTINS = new Set([
  'print', 'len', 'range', 'int', 'float', 'str', 'bool', 'list', 'dict',
  'set', 'tuple', 'type', 'sum', 'min', 'max', 'sorted', 'enumerate', 'zip',
  'open', 'round', 'abs', 'next', 'iter', 'repr', 'super', 'input', 'isinstance',
]);

function highlightPythonLine(line: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  let i = 0;
  let keyIdx = 0;

  while (i < line.length) {
    if (line[i] === '#') {
      nodes.push(
        <span key={keyIdx++} className="text-[var(--text-dim)] italic">
          {line.slice(i)}
        </span>
      );
      break;
    }

    if (
      line[i] === '"' ||
      line[i] === "'" ||
      ((line[i] === 'f' || line[i] === 'r') && (line[i + 1] === '"' || line[i + 1] === "'"))
    ) {
      const start = i;
      if (line[i] === 'f' || line[i] === 'r') i++;
      const quote = line[i];
      i++;
      while (i < line.length) {
        if (line[i] === '\\' && i + 1 < line.length) {
          i += 2;
          continue;
        }
        if (line[i] === quote) {
          i++;
          break;
        }
        i++;
      }
      nodes.push(
        <span key={keyIdx++} className="text-emerald-300/90">
          {line.slice(start, i)}
        </span>
      );
      continue;
    }

    if (line[i] === '@') {
      const start = i;
      i++;
      while (i < line.length && /[A-Za-z0-9_.]/.test(line[i])) i++;
      nodes.push(
        <span key={keyIdx++} className="text-amber-300/90">
          {line.slice(start, i)}
        </span>
      );
      continue;
    }

    if (/[0-9]/.test(line[i]) && (i === 0 || !/[A-Za-z0-9_]/.test(line[i - 1]))) {
      const start = i;
      while (i < line.length && /[0-9._]/.test(line[i])) i++;
      nodes.push(
        <span key={keyIdx++} className="text-amber-200">
          {line.slice(start, i)}
        </span>
      );
      continue;
    }

    if (/[A-Za-z_]/.test(line[i])) {
      const start = i;
      while (i < line.length && /[A-Za-z0-9_]/.test(line[i])) i++;
      const word = line.slice(start, i);
      if (PY_KEYWORDS.has(word)) {
        nodes.push(
          <span key={keyIdx++} className="text-[var(--text-primary)] font-semibold">
            {word}
          </span>
        );
      } else if (PY_BUILTINS.has(word)) {
        nodes.push(
          <span key={keyIdx++} className="text-sky-300/90">
            {word}
          </span>
        );
      } else if (word === 'self') {
        nodes.push(
          <span key={keyIdx++} className="text-zinc-300 italic">
            {word}
          </span>
        );
      } else {
        nodes.push(
          <span key={keyIdx++} className="text-[var(--text-secondary)]">
            {word}
          </span>
        );
      }
      continue;
    }

    const start = i;
    i++;
    nodes.push(
      <span key={keyIdx++} className="text-[var(--text-muted)]">
        {line.slice(start, i)}
      </span>
    );
  }

  return nodes;
}

export function PythonCodeBlock({
  code,
  highlightLine,
  prevHighlightLine,
  showLineNumbers = true,
  showCopy = true,
  className = '',
}: {
  code: string;
  highlightLine?: number | null;
  prevHighlightLine?: number | null;
  showLineNumbers?: boolean;
  showCopy?: boolean;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);
  const lines = code.replace(/\n$/, '').split('\n');

  const handleCopy = () => {
    navigator.clipboard.writeText(code).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    });
  };

  return (
    <div
      className={`relative rounded-lg bg-[var(--bg-code)] border border-[var(--border-subtle)] overflow-hidden ${className}`}
    >
      {showCopy && (
        <button
          type="button"
          onClick={handleCopy}
          className="absolute top-2 right-2 z-10 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium cp-btn-ghost whitespace-nowrap shrink-0"
          title="Copy Python code"
        >
          {copied ? (
            <Check className="w-3.5 h-3.5 text-[var(--accent)]" />
          ) : (
            <Copy className="w-3.5 h-3.5 text-[var(--text-muted)]" />
          )}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      )}
      <div className="overflow-x-auto py-3 text-[13px] leading-6 font-mono">
        {lines.map((line, idx) => {
          const lineNo = idx + 1;
          const isCurrent = highlightLine === lineNo;
          const isPrev = !isCurrent && prevHighlightLine === lineNo;

          return (
            <div
              key={lineNo}
              className={`flex px-3 transition-colors ${
                isCurrent
                  ? 'bg-[var(--accent-soft)] text-[var(--text-primary)]'
                  : isPrev
                  ? 'bg-[var(--btn-ghost-bg)]'
                  : 'hover:bg-[var(--btn-ghost-bg)]'
              }`}
            >
              {showLineNumbers && (
                <span
                  className={`w-9 shrink-0 select-none text-right pr-3 tabular-nums text-xs leading-6 ${
                    isCurrent
                      ? 'text-[var(--accent)] font-semibold'
                      : isPrev
                      ? 'text-[var(--text-primary)]'
                      : 'text-[var(--text-dim)]'
                  }`}
                >
                  {isCurrent ? '▶ ' : isPrev ? '· ' : ''}
                  {lineNo}
                </span>
              )}
              <span className="whitespace-pre flex-1">
                {line.length > 0 ? highlightPythonLine(line) : ' '}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function PythonCodeEditor({
  value,
  onChange,
  onRun,
  minHeight = '260px',
  readOnly = false,
  placeholder = '# Write Python code here...',
}: {
  value: string;
  onChange: (next: string) => void;
  onRun?: () => void;
  minHeight?: string;
  readOnly?: boolean;
  placeholder?: string;
}) {
  const lineCount = Math.max(12, value.split('\n').length);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && onRun) {
      e.preventDefault();
      onRun();
      return;
    }
    if (e.key === 'Tab' && !readOnly) {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const next = value.substring(0, start) + '    ' + value.substring(end);
      onChange(next);
      requestAnimationFrame(() => {
        target.selectionStart = target.selectionEnd = start + 4;
      });
    }
  };

  return (
    <div
      className="flex rounded-lg bg-[var(--bg-code)] border border-[var(--border-subtle)] overflow-hidden focus-within:border-[var(--border-strong)] transition-colors"
      style={{ minHeight }}
    >
      <div
        aria-hidden="true"
        className="w-11 shrink-0 py-3 pr-2.5 text-right font-mono text-xs leading-6 text-[var(--text-dim)] bg-[var(--bg-gutter)] border-r border-[var(--border-subtle)] select-none tabular-nums"
      >
        {Array.from({ length: lineCount }, (_, i) => (
          <div key={i + 1}>{i + 1}</div>
        ))}
      </div>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        readOnly={readOnly}
        spellCheck={false}
        autoCapitalize="off"
        autoCorrect="off"
        placeholder={placeholder}
        className="flex-1 w-full bg-transparent text-[var(--text-primary)] font-mono text-[13px] leading-6 p-3 resize-y focus:outline-none placeholder:text-[var(--text-dim)]"
        style={{ minHeight }}
      />
    </div>
  );
}
