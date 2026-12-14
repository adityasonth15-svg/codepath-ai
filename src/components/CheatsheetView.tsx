import React, { useMemo, useState } from 'react';
import { Lock, Play, Search } from 'lucide-react';
import {
  CHEATSHEET_ENTRIES,
  type CheatsheetCategory,
} from '../data/playgroundAndVisuals';
import { useAuth } from '../context/AuthContext';

const CATEGORIES: ('All' | CheatsheetCategory)[] = [
  'All',
  'Built-ins',
  'String Methods',
  'List Methods',
  'Dict Methods',
  'Keywords',
];

const GUEST_CATEGORIES = new Set<CheatsheetCategory>(['Built-ins', 'String Methods']);

export function CheatsheetView({
  initialSearch = '',
  onTryInPlayground,
}: {
  initialSearch?: string;
  onTryInPlayground: (code: string, title?: string) => void;
}) {
  const { isLoggedIn, openAuthModal } = useAuth();
  const [category, setCategory] = useState<'All' | CheatsheetCategory>('All');
  const [query, setQuery] = useState(initialSearch);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CHEATSHEET_ENTRIES.filter((row) => {
      if (!isLoggedIn && !GUEST_CATEGORIES.has(row.category)) return false;
      if (category !== 'All' && row.category !== category) return false;
      if (
        q &&
        !row.syntax.toLowerCase().includes(q) &&
        !row.description.toLowerCase().includes(q) &&
        !row.category.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [category, query, isLoggedIn]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[var(--text-primary)] tracking-[-0.025em]">
          Quick Reference Cheatsheet
        </h1>
        <p className="text-sm text-[var(--text-muted)] mt-1">
          Essential Python built-ins, collection methods, and keywords. Click{' '}
          <strong className="text-[var(--text-primary)]">Try</strong> on any row to open a runnable example directly in the Playground.
        </p>
      </div>

      {/* Category Filter + Search */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] w-fit">
          {CATEGORIES.map((cat) => {
            const locked = !isLoggedIn && cat !== 'All' && !GUEST_CATEGORIES.has(cat);
            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  if (locked) {
                    openAuthModal(
                      'signup',
                      `Sign up free to unlock ${cat} and the complete Python Quick Reference cheatsheet.`
                    );
                  } else {
                    setCategory(cat);
                  }
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs whitespace-nowrap transition-colors ${
                  category === cat
                    ? 'bg-[var(--accent)] text-[var(--accent-ink)] font-bold'
                    : locked
                    ? 'text-[var(--text-dim)] hover:text-[var(--text-muted)] font-medium'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] font-medium'
                }`}
              >
                {locked && <Lock className="w-3 h-3" />}
                <span>{cat}</span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="w-4 h-4 text-[var(--text-dim)] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search syntax (e.g. enumerate, split)..."
            className="cp-input w-full pl-9 pr-3 py-2 rounded-lg text-xs"
          />
        </div>
      </div>

      {/* Crisp Pure White Reference Table with Black Header & Yellow Try Buttons */}
      <div className="cp-card-light rounded-xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs font-bold text-[var(--text-primary)]">
                <th className="py-3.5 px-4">Syntax</th>
                <th className="py-3.5 px-4">Group</th>
                <th className="py-3.5 px-4">What It Does</th>
                <th className="py-3.5 px-4">Example Output</th>
                <th className="py-3.5 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--surface-light-border)] text-xs">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-[var(--surface-light-muted)]">
                    No matching Python syntax entries found.
                  </td>
                </tr>
              ) : (
                filtered.map((row) => (
                  <tr
                    key={row.id}
                    className="hover:bg-[var(--surface-light-hover)] transition-colors"
                  >
                    <td className="py-3.5 px-4 font-mono text-[var(--surface-light-ink)] font-bold whitespace-nowrap">
                      {row.syntax}
                    </td>
                    <td className="py-3.5 px-4 text-[var(--surface-light-muted)] font-medium whitespace-nowrap">
                      {row.category}
                    </td>
                    <td className="py-3.5 px-4 text-[var(--surface-light-secondary)] leading-relaxed min-w-[240px]">
                      {row.description}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-[var(--surface-light-muted)] whitespace-nowrap">
                      {row.exampleOutput}
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onTryInPlayground(row.tryCode, row.syntax)}
                        className="cp-btn-primary inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md font-bold"
                      >
                        <Play className="w-3 h-3 fill-current" />
                        <span>Try</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {!isLoggedIn && (
          <div className="px-4 py-3 border-t border-[var(--accent-surface-border)] bg-[var(--accent)] text-[var(--accent-ink)] flex flex-wrap items-center justify-between gap-3 text-xs">
            <span className="font-medium">
              Guest preview includes Built-ins &amp; String Methods. Unlock List Methods, Dict Methods, and Keywords free.
            </span>
            <button
              type="button"
              onClick={() =>
                openAuthModal('signup', 'Unlock all 5 Python Quick Reference categories with a free account.')
              }
              className="cp-btn-dark px-3 py-1.5 rounded-md font-bold whitespace-nowrap"
            >
              Unlock Full Cheatsheet
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
