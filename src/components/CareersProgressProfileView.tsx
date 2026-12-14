import React, { useRef, useState } from 'react';
import {
  Award,
  Check,
  CheckCircle2,
  Code2,
  Compass,
  Cpu,
  Download,
  LogOut,
  Lock,
  Palette,
  Rocket,
  RotateCcw,
  Save,
  Shield,
  Terminal,
  Trash2,
  Upload,
} from 'lucide-react';
import { BADGE_DEFINITIONS, CAREER_TRACKS } from '../data/challengesAndPrep';
import { useAuth } from '../context/AuthContext';
import { THEME_PRESETS, useTheme } from '../context/ThemeContext';
import type { AvatarBadge, LearningGoal } from '../types';

const AVATAR_OPTIONS: { id: AvatarBadge; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'terminal', label: 'Terminal', icon: Terminal },
  { id: 'cpu', label: 'Processor', icon: Cpu },
  { id: 'code', label: 'Brackets', icon: Code2 },
  { id: 'rocket', label: 'Rocket', icon: Rocket },
  { id: 'shield', label: 'Shield', icon: Shield },
  { id: 'compass', label: 'Compass', icon: Compass },
];

const GOALS: LearningGoal[] = [
  'College Exam',
  'Placements',
  'AI & ML',
  'Web Dev',
  'Beginner',
];

export function AvatarIcon({
  badge,
  className = 'w-5 h-5',
}: {
  badge?: AvatarBadge;
  className?: string;
}) {
  const match = AVATAR_OPTIONS.find((a) => a.id === badge) ?? AVATAR_OPTIONS[0];
  const Icon = match.icon;
  return <Icon className={className} />;
}

// ── What After Python? Career & Tech Roadmaps ────────────────────────────────
export function CareersView() {
  const { isLoggedIn, openAuthModal } = useAuth();
  const [selectedId, setSelectedId] = useState(CAREER_TRACKS[0].id);

  const track = CAREER_TRACKS.find((t) => t.id === selectedId) ?? CAREER_TRACKS[0];

  return (
    <div className="space-y-6">
      {/* Pure White Architectural Header (25% White Pillar) */}
      <section className="cp-card-light rounded-2xl p-6 lg:p-7">
        <div className="max-w-2xl space-y-2">
          <p className="text-[11px] font-mono font-bold uppercase tracking-[0.14em] text-[var(--surface-light-muted)]">
            Post-Python Specializations
          </p>
          <h1 className="text-2xl lg:text-3xl font-extrabold text-[var(--surface-light-ink)] tracking-tight leading-tight">
            What After Python?{' '}
            <span className="inline-block px-2 py-0.5 rounded-sm bg-[var(--accent)] text-[var(--accent-ink)]">
              Tech & Career Roadmaps
            </span>
          </h1>
          <p className="text-sm text-[var(--surface-light-secondary)] leading-relaxed">
            Explore structured learning sequences, core libraries, and portfolio project ideas across 6 engineering domains where Python thrives.
          </p>
        </div>
      </section>

      {/* Selector Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {CAREER_TRACKS.map((t) => {
          const locked = !isLoggedIn && !t.guestAllowed;
          const active = t.id === selectedId;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                if (locked) {
                  openAuthModal(
                    'signup',
                    `Sign up free to explore the ${t.title} roadmap and all 6 career tracks.`
                  );
                } else {
                  setSelectedId(t.id);
                }
              }}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs whitespace-nowrap transition-colors border ${
                active
                  ? 'bg-[var(--accent)] border-[var(--accent)] text-[var(--accent-ink)] font-bold'
                  : locked
                  ? 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-dim)] hover:border-[var(--border-strong)] font-medium'
                  : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] font-medium'
              }`}
            >
              {locked && <Lock className="w-3 h-3 text-[var(--accent)]" />}
              <span>{t.title}</span>
            </button>
          );
        })}
      </div>

      {/* Selected Track Details */}
      <div className="cp-card rounded-xl p-6 space-y-6">
        <div className="space-y-2 pb-4 border-b border-[var(--border-subtle)]">
          <h2 className="text-xl font-bold text-[var(--text-primary)] tracking-tight">{track.title}</h2>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed max-w-3xl">{track.overview}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Step-by-step sequence */}
          <div className="lg:col-span-7 space-y-3">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              Step-by-Step Learning Sequence
            </h3>
            <div className="divide-y divide-[var(--border-subtle)] border border-[var(--border-subtle)] rounded-lg bg-[var(--bg-canvas)]">
              {track.steps.map((st, idx) => (
                <div key={idx} className="p-4 space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <p className="text-xs font-semibold text-[var(--text-primary)]">{st.phase}</p>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed pl-6">
                    {st.focus}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Tech, Projects, Possible Roles */}
          <div className="lg:col-span-5 space-y-5">
            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                Core Technologies & Libraries
              </h3>
              <p className="text-xs text-[var(--text-secondary)] font-mono leading-relaxed">
                {track.technologies.join(' · ')}
              </p>
            </div>

            <div className="space-y-2 pt-3 border-t border-[var(--border-subtle)]">
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                Beginner Portfolio Project Ideas
              </h3>
              <ul className="space-y-1.5 text-xs text-[var(--text-secondary)]">
                {track.projectIdeas.map((idea, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[var(--text-primary)] shrink-0 mt-0.5" />
                    <span>{idea}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-2 pt-3 border-t border-[var(--border-subtle)]">
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                Possible Career Roles
              </h3>
              <p className="text-xs text-[var(--text-secondary)]">
                {track.possibleRoles.join(' · ')}
              </p>
              <p className="text-[11px] text-[var(--text-dim)] leading-relaxed">
                Note: Career outcomes depend on individual practice, projects, and market conditions; these tracks serve as educational guidance.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── My Progress & Mastery Dashboard ──────────────────────────────────────────
export function ProgressView() {
  const {
    isLoggedIn,
    account,
    activeLevelInfo,
    openAuthModal,
    exportBackup,
    importBackup,
    resetProgress,
  } = useAuth();
  const fileRef = useRef<HTMLInputElement>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  if (!isLoggedIn || !account) {
    return (
      <div className="cp-card rounded-xl p-8 max-w-2xl space-y-4">
        <div className="w-11 h-11 rounded-lg bg-[var(--btn-ghost-bg)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-primary)]">
          <Lock className="w-5 h-5" />
        </div>
        <h1 className="text-xl font-bold text-[var(--text-primary)] tracking-tight">
          My Progress & Mastery Analytics
        </h1>
        <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
          Guest progress is temporary for the current session only. Sign up free or log in to unlock permanent XP tracking, tier analytics, achievement badges, activity logs, and personal JSON export/import.
        </p>
        <div className="flex flex-wrap gap-3 pt-1">
          <button
            type="button"
            onClick={() => openAuthModal('signup', 'Create a free account to save progress permanently and unlock badges.')}
            className="cp-btn-primary px-5 py-2.5 rounded-lg font-semibold text-xs whitespace-nowrap shrink-0"
          >
            Sign Up Free
          </button>
          <button
            type="button"
            onClick={() => openAuthModal('login')}
            className="cp-btn-outline px-4 py-2.5 rounded-lg font-medium text-xs whitespace-nowrap shrink-0"
          >
            Log In
          </button>
        </div>
      </div>
    );
  }

  const p = account.progress;
  const beginnerDone = p.completed_topics.filter((id) => id >= 1 && id <= 10).length;
  const intermediateDone = p.completed_topics.filter((id) => id >= 11 && id <= 16).length;
  const advancedDone = p.completed_topics.filter((id) => id >= 17 && id <= 22).length;
  const testResults = account.testResults ?? [];
  const bestTestScore =
    testResults.length > 0 ? Math.max(...testResults.map((t) => t.score_pct)) : 0;
  const fmtTime = (secs: number) =>
    `${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}`;

  const handleExport = async () => {
    const data = await exportBackup();
    if (!data) return;
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `codepath-backup-${account.user.email.split('@')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMsg('Exported JSON backup successfully.');
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const res = await importBackup(parsed);
      setStatusMsg(res.ok ? 'Progress backup imported!' : res.error || 'Import failed.');
    } catch {
      setStatusMsg('Invalid JSON file.');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)] tracking-tight">
            My Progress & Mastery
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            Level {activeLevelInfo.level} — {activeLevelInfo.title} ·{' '}
            <span className="font-mono tabular-nums text-[var(--text-primary)]">
              {p.learning_percentage}%
            </span>{' '}
            Roadmap Completion
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void handleExport()}
            className="cp-btn-ghost inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export JSON</span>
          </button>

          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="cp-btn-ghost inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs whitespace-nowrap shrink-0"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Import JSON</span>
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            onChange={(e) => void handleImportFile(e)}
            className="hidden"
          />

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="cp-btn-ghost inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg hover:bg-rose-500/15 hover:border-rose-500/30 text-xs text-[var(--text-muted)] hover:text-rose-300 whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          ) : (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={async () => {
                  await resetProgress();
                  setConfirmReset(false);
                  setStatusMsg('Progress has been reset.');
                }}
                className="px-3 py-1.5 rounded-lg bg-rose-500 text-white text-xs font-semibold whitespace-nowrap shrink-0"
              >
                Confirm Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="cp-btn-ghost px-2.5 py-1.5 rounded-lg text-xs whitespace-nowrap shrink-0"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>

      {statusMsg && (
        <div className="px-4 py-2.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-strong)] text-xs text-[var(--text-primary)]">
          {statusMsg}
        </div>
      )}

      {/* 50 / 25 / 25 Bento KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          {
            label: 'Total XP',
            value: `${p.total_xp}`,
            unit: 'XP',
            sub: `Level ${activeLevelInfo.level} · ${activeLevelInfo.title}`,
            tone: 'accent' as const,
          },
          {
            label: 'Topics Completed',
            value: `${p.completed_topics.length}/22`,
            unit: '',
            sub: `${p.learning_percentage}% mastery`,
            tone: 'light' as const,
          },
          {
            label: 'Scripts Executed',
            value: String(p.code_runs_count),
            unit: '',
            sub: `${account.snippets.length} saved snippets`,
            tone: 'dark' as const,
          },
          {
            label: 'Quiz & Games',
            value: `${p.best_quiz_score}%`,
            unit: '',
            sub: `${p.quiz_attempts} quizzes · ${account.gameResults.length} games`,
            tone: 'light' as const,
          },
          {
            label: 'Coding Tests',
            value: `${bestTestScore}%`,
            unit: '',
            sub: `${testResults.length} test${testResults.length === 1 ? '' : 's'} completed`,
            tone: 'dark' as const,
          },
        ].map((kpi) => {
          const isAccent = kpi.tone === 'accent';
          const isLight = kpi.tone === 'light';
          return (
            <div
              key={kpi.label}
              className={`${
                isAccent ? 'cp-card-accent' : isLight ? 'cp-card-light' : 'cp-card'
              } rounded-xl p-5 space-y-1.5`}
            >
              <p
                className={`text-xs font-semibold ${
                  isAccent
                    ? 'text-[var(--accent-ink)]/75'
                    : isLight
                    ? 'text-[var(--surface-light-muted)]'
                    : 'text-[var(--text-muted)]'
                }`}
              >
                {kpi.label}
              </p>
              <p
                className={`text-2xl font-extrabold font-mono tabular-nums ${
                  isAccent
                    ? 'text-[var(--accent-ink)]'
                    : isLight
                    ? 'text-[var(--surface-light-ink)]'
                    : 'text-[var(--text-primary)]'
                }`}
              >
                {kpi.value}
                {kpi.unit && (
                  <span
                    className={`text-sm font-semibold ml-1 ${
                      isAccent
                        ? 'text-[var(--accent-ink)]/70'
                        : isLight
                        ? 'text-[var(--surface-light-muted)]'
                        : 'text-[var(--text-muted)]'
                    }`}
                  >
                    {kpi.unit}
                  </span>
                )}
              </p>
              <p
                className={`text-xs ${
                  isAccent
                    ? 'text-[var(--accent-ink)]/80 font-medium'
                    : isLight
                    ? 'text-[var(--surface-light-secondary)]'
                    : 'text-[var(--text-dim)]'
                }`}
              >
                {kpi.sub}
              </p>
            </div>
          );
        })}
      </div>

      {/* Tier Progress Bars */}
      <div className="cp-card rounded-xl p-5 space-y-4">
        <h2 className="text-base font-semibold text-[var(--text-primary)]">Tier-Wise Progress</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            { name: 'Beginner Tier', done: beginnerDone, total: 10 },
            { name: 'Intermediate Tier', done: intermediateDone, total: 6 },
            { name: 'Advanced Tier', done: advancedDone, total: 6 },
          ].map((tier) => {
            const pct = Math.round((tier.done / tier.total) * 100);
            return (
              <div key={tier.name} className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[var(--text-primary)]">{tier.name}</span>
                  <span className="font-mono tabular-nums text-[var(--text-muted)]">
                    {tier.done}/{tier.total} ({pct}%)
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[var(--accent)] transition-all duration-500"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Achievement Badges Grid & Activity Log */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 cp-card rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-[var(--text-primary)]">Achievement Badges</h2>
            <span className="text-xs font-mono tabular-nums text-[var(--text-muted)]">
              {p.earned_badges.length}/{BADGE_DEFINITIONS.length} Earned
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {BADGE_DEFINITIONS.map((b) => {
              const earned = p.earned_badges.includes(b.id);
              return (
                <div
                  key={b.id}
                  className={`p-3.5 rounded-lg border transition-colors ${
                    earned
                      ? 'bg-[var(--bg-surface-hover)] border-[var(--border-strong)]'
                      : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] opacity-55'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)]">
                      <Award
                        className={`w-4 h-4 ${
                          earned ? 'text-[var(--accent)]' : 'text-[var(--text-dim)]'
                        }`}
                      />
                      <span>{b.name}</span>
                    </span>
                    <span
                      className={`text-[11px] font-medium ${
                        earned ? 'text-emerald-400' : 'text-[var(--text-dim)]'
                      }`}
                    >
                      {earned ? 'Earned' : b.requirement}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--text-muted)] mt-1.5 leading-relaxed">
                    {b.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 cp-card rounded-xl p-5 space-y-4">
          <h2 className="text-base font-semibold text-[var(--text-primary)]">Recent Activity Log</h2>
          {p.activity_log.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)]">
              Complete lessons, run scripts, or play Code Games to see activity here.
            </p>
          ) : (
            <div className="divide-y divide-[var(--border-subtle)] max-h-[380px] overflow-y-auto">
              {p.activity_log.map((entry) => (
                <div key={entry.id} className="py-3 flex items-start justify-between gap-3 text-xs">
                  <div className="min-w-0">
                    <p className="text-[var(--text-primary)]">{entry.action}</p>
                    <p className="text-[11px] text-[var(--text-dim)] mt-0.5 tabular-nums">
                      {new Date(entry.timestamp).toLocaleString()}
                    </p>
                  </div>
                  {entry.xpDelta > 0 && (
                    <span className="font-mono tabular-nums text-[var(--text-primary)] shrink-0">
                      +{entry.xpDelta} XP
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Past Coding Test Series Attempts Table */}
      <div className="cp-card rounded-xl p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-[var(--text-primary)]">
            Coding Test Series History ({testResults.length})
          </h2>
          <span className="text-xs font-mono tabular-nums text-[var(--text-muted)]">
            Best Test Score:{' '}
            <strong className="text-[var(--text-primary)]">{bestTestScore}%</strong>
          </span>
        </div>
        {testResults.length === 0 ? (
          <p className="text-xs text-[var(--text-muted)]">
            No timed coding assessments completed yet. Visit Test Series to take your first timed Python test.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] text-[var(--text-muted)]">
                  <th className="py-2 pr-3 font-medium">Assessment</th>
                  <th className="py-2 px-3 text-right font-medium">Score</th>
                  <th className="py-2 px-3 text-right font-medium">Cases Passed</th>
                  <th className="py-2 px-3 text-right font-medium">Time Taken</th>
                  <th className="py-2 px-3 text-right font-medium">XP</th>
                  <th className="py-2 pl-3 text-right font-medium">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {testResults.map((tr) => (
                  <tr key={tr.result_id}>
                    <td className="py-2.5 pr-3 text-[var(--text-primary)] font-medium">
                      {tr.test_title}
                    </td>
                    <td
                      className={`py-2.5 px-3 text-right font-mono tabular-nums font-semibold ${
                        tr.score_pct >= 80
                          ? 'text-emerald-400'
                          : tr.score_pct >= 50
                          ? 'text-amber-300'
                          : 'text-rose-400'
                      }`}
                    >
                      {tr.score_pct}%
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[var(--text-secondary)]">
                      {tr.passed_cases}/{tr.total_cases}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[var(--text-muted)]">
                      {fmtTime(tr.time_taken_seconds)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[var(--text-primary)]">
                      +{tr.xp_earned} XP
                    </td>
                    <td className="py-2.5 pl-3 text-right text-[var(--text-dim)] tabular-nums">
                      {new Date(tr.completed_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

// ── My Profile & Account Settings (Protected Route) ──────────────────────────
export function ProfileView({
  onOpenCodeInPlayground,
}: {
  onOpenCodeInPlayground: (code: string, title?: string) => void;
}) {
  const {
    isLoggedIn,
    account,
    activeLevelInfo,
    openAuthModal,
    updateProfile,
    deleteSnippet,
    exportBackup,
    importBackup,
    logout,
  } = useAuth();
  const { theme, setTheme } = useTheme();

  const [fullName, setFullName] = useState(account?.user.full_name ?? '');
  const [goal, setGoal] = useState<LearningGoal>(account?.user.learning_goal ?? 'Placements');
  const [avatar, setAvatar] = useState<AvatarBadge>(account?.user.avatar_badge ?? 'terminal');
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  if (!isLoggedIn || !account) {
    return (
      <div className="space-y-6 max-w-xl">
        <div className="cp-card rounded-xl p-8 space-y-4">
          <div className="w-11 h-11 rounded-lg bg-[var(--btn-ghost-bg)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-primary)]">
            <Lock className="w-5 h-5" />
          </div>
          <h1 className="text-xl font-bold text-[var(--text-primary)] tracking-tight">
            Sign In Required — My Profile
          </h1>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            My Profile & Account Settings is a protected area for registered students. Log in or sign up free to manage your display name, learning goal, saved code snippets, game history, and backups.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <button
              type="button"
              onClick={() => openAuthModal('login', 'Log in to view your Profile & Account Settings.')}
              className="cp-btn-primary px-5 py-2.5 rounded-lg font-semibold text-xs whitespace-nowrap shrink-0"
            >
              Log In
            </button>
            <button
              type="button"
              onClick={() => openAuthModal('signup')}
              className="cp-btn-outline px-4 py-2.5 rounded-lg font-medium text-xs whitespace-nowrap shrink-0"
            >
              Create Free Account
            </button>
          </div>
        </div>

        {/* Workspace Theme Selector available even in Guest preview */}
        <div className="cp-card rounded-xl p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
            <Palette className="w-4 h-4 text-[var(--accent)]" />
            <span>Workspace Theme (50 / 25 / 25)</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {THEME_PRESETS.map((preset) => {
              const active = theme === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setTheme(preset.id)}
                  className={`flex items-center justify-between gap-2 p-3 rounded-lg border text-left transition-colors ${
                    active
                      ? 'bg-[var(--bg-surface-hover)] border-[var(--accent)] text-[var(--text-primary)]'
                      : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold truncate">{preset.name}</p>
                    <div
                      className="flex items-center overflow-hidden rounded-xs border border-white/20 w-12 h-3.5 mt-1.5"
                      title="50% / 25% / 25% color proportion"
                    >
                      <span className="w-1/2 h-full" style={{ backgroundColor: preset.canvas }} />
                      <span className="w-1/4 h-full" style={{ backgroundColor: preset.light }} />
                      <span className="w-1/4 h-full" style={{ backgroundColor: preset.accent }} />
                    </div>
                  </div>
                  {active && <Check className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setNotice(null);
    const res = await updateProfile({
      full_name: fullName.trim(),
      learning_goal: goal,
      avatar_badge: avatar,
    });
    setSaving(false);
    setNotice(res.ok ? 'Profile settings saved.' : res.error || 'Could not update profile.');
  };

  const handleExport = async () => {
    const data = await exportBackup();
    if (!data) return;
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `codepath-profile-${account.user.email.split('@')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setNotice('Personal JSON backup downloaded.');
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      const res = await importBackup(parsed);
      setNotice(res.ok ? 'Personal backup restored!' : res.error || 'Restore failed.');
    } catch {
      setNotice('Invalid JSON backup file.');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[var(--border-subtle)]">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-strong)] flex items-center justify-center text-[var(--text-primary)]">
            <AvatarIcon badge={account.user.avatar_badge} className="w-7 h-7" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-[var(--text-primary)] tracking-tight">
              {account.user.full_name}
            </h1>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              {account.user.email} · Joined {new Date(account.user.created_at).toLocaleDateString()} ·{' '}
              <span className="text-[var(--text-primary)] font-medium font-mono tabular-nums">
                Level {activeLevelInfo.level} {activeLevelInfo.title} ({account.progress.total_xp} XP)
              </span>
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void logout()}
          className="cp-btn-ghost inline-flex items-center gap-1.5 px-4 py-2 rounded-lg hover:bg-rose-500/15 hover:text-rose-200 hover:border-rose-500/30 text-xs font-medium whitespace-nowrap shrink-0 w-fit"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Log Out</span>
        </button>
      </div>

      {notice && (
        <div className="px-4 py-2.5 rounded-lg bg-emerald-500/12 border border-emerald-500/30 text-xs text-emerald-300">
          {notice}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Account Settings Form */}
        <form
          onSubmit={handleSaveProfile}
          className="lg:col-span-5 cp-card rounded-xl p-5 space-y-5 h-fit"
        >
          <h2 className="text-base font-semibold text-[var(--text-primary)]">Account Settings</h2>

          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
              Display Name
            </label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="cp-input w-full px-3.5 py-2 rounded-lg text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
              Preferred Learning Track / Goal
            </label>
            <select
              value={goal}
              onChange={(e) => setGoal(e.target.value as LearningGoal)}
              className="cp-input w-full px-3.5 py-2 rounded-lg text-sm"
            >
              {GOALS.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-2">
              Avatar Badge
            </label>
            <div className="grid grid-cols-3 gap-2">
              {AVATAR_OPTIONS.map((opt) => {
                const Icon = opt.icon;
                const active = avatar === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setAvatar(opt.id)}
                    className={`flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-lg border text-xs font-medium transition-colors ${
                      active
                        ? 'bg-[var(--text-primary)] border-[var(--text-primary)] text-[var(--bg-canvas)] font-semibold'
                        : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="cp-btn-primary w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-lg disabled:opacity-50 font-semibold text-xs"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{saving ? 'Saving...' : 'Save Changes'}</span>
          </button>

          {/* 50 / 25 / 25 Theme Selector */}
          <div className="pt-4 border-t border-[var(--border-subtle)] space-y-2.5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-[var(--text-secondary)] inline-flex items-center gap-1.5">
                <Palette className="w-3.5 h-3.5 text-[var(--accent)]" />
                <span>Workspace Theme</span>
              </p>
              <span className="text-[11px] font-mono text-[var(--accent)] font-semibold">50 / 25 / 25</span>
            </div>
            <div className="space-y-2">
              {THEME_PRESETS.map((preset) => {
                const active = theme === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setTheme(preset.id)}
                    className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg border text-left transition-colors ${
                      active
                        ? 'bg-[var(--bg-surface-hover)] border-[var(--accent)] text-[var(--text-primary)]'
                        : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="flex items-center overflow-hidden rounded-xs border border-white/20 shrink-0 w-10 h-3.5"
                        title="50% / 25% / 25% color proportion"
                      >
                        <span className="w-1/2 h-full" style={{ backgroundColor: preset.canvas }} />
                        <span className="w-1/4 h-full" style={{ backgroundColor: preset.light }} />
                        <span className="w-1/4 h-full" style={{ backgroundColor: preset.accent }} />
                      </span>
                      <span className="text-xs font-semibold truncate">{preset.name}</span>
                    </div>
                    {active && <Check className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-4 border-t border-[var(--border-subtle)] space-y-2">
            <p className="text-xs font-medium text-[var(--text-secondary)]">Personal JSON Backup</p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => void handleExport()}
                className="cp-btn-ghost inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export JSON</span>
              </button>
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="cp-btn-ghost inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Import JSON</span>
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="application/json"
                onChange={(e) => void handleImport(e)}
                className="hidden"
              />
            </div>
          </div>
        </form>

        {/* Right Column: Saved Snippets & Game Results Table & Badges */}
        <div className="lg:col-span-7 space-y-6">
          {/* Saved Snippets */}
          <div className="cp-card rounded-xl p-5 space-y-3">
            <h2 className="text-base font-semibold text-[var(--text-primary)]">
              Saved Code Snippets ({account.snippets.length})
            </h2>
            {account.snippets.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)]">
                No saved scripts yet. Save snippets from the Code Playground to access them here.
              </p>
            ) : (
              <div className="divide-y divide-[var(--border-subtle)]">
                {account.snippets.map((snip) => (
                  <div
                    key={snip.snippet_id}
                    className="py-3 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[var(--text-primary)] truncate">
                        {snip.title}
                      </p>
                      <p className="text-xs text-[var(--text-dim)] tabular-nums">
                        Updated {new Date(snip.updated_at).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onOpenCodeInPlayground(snip.code, snip.title)}
                        className="cp-btn-ghost px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0"
                      >
                        Open in Playground
                      </button>
                      <button
                        type="button"
                        onClick={() => void deleteSnippet(snip.snippet_id)}
                        className="p-1.5 text-[var(--text-dim)] hover:text-rose-400 transition-colors"
                        aria-label={`Delete ${snip.title}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Coding Game Results Table */}
          <div className="cp-card rounded-xl p-5 space-y-3">
            <h2 className="text-base font-semibold text-[var(--text-primary)]">
              Recent Coding Game Results
            </h2>
            {account.gameResults.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)]">No coding games recorded yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-[var(--border-subtle)] text-[var(--text-muted)]">
                      <th className="py-2 pr-3 font-medium">Game Mode</th>
                      <th className="py-2 px-3 text-right font-medium">Score</th>
                      <th className="py-2 px-3 text-right font-medium">XP Earned</th>
                      <th className="py-2 pl-3 text-right font-medium">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)]">
                    {account.gameResults.slice(0, 8).map((g) => (
                      <tr key={g.result_id}>
                        <td className="py-2.5 pr-3 text-[var(--text-primary)] font-medium">
                          {g.game_name}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[var(--text-primary)]">
                          {g.score}/{g.max_score}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[var(--text-secondary)]">
                          +{g.xp_earned} XP
                        </td>
                        <td className="py-2.5 pl-3 text-right text-[var(--text-dim)] tabular-nums">
                          {new Date(g.completed_at).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Past Coding Test Series Attempts Table */}
          <div className="cp-card rounded-xl p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-[var(--text-primary)]">
                Coding Test Series Attempts ({(account.testResults ?? []).length})
              </h2>
              <span className="text-xs font-mono tabular-nums text-[var(--text-muted)]">
                Best:{' '}
                <strong className="text-[var(--text-primary)]">
                  {(account.testResults ?? []).length > 0
                    ? Math.max(...(account.testResults ?? []).map((t) => t.score_pct))
                    : 0}
                  %
                </strong>
              </span>
            </div>
            {(account.testResults ?? []).length === 0 ? (
              <p className="text-xs text-[var(--text-muted)]">No timed coding tests recorded yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-[var(--border-subtle)] text-[var(--text-muted)]">
                      <th className="py-2 pr-3 font-medium">Assessment</th>
                      <th className="py-2 px-3 text-right font-medium">Score</th>
                      <th className="py-2 px-3 text-right font-medium">Cases</th>
                      <th className="py-2 px-3 text-right font-medium">XP</th>
                      <th className="py-2 pl-3 text-right font-medium">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)]">
                    {(account.testResults ?? []).slice(0, 8).map((tr) => (
                      <tr key={tr.result_id}>
                        <td className="py-2.5 pr-3 text-[var(--text-primary)] font-medium">
                          {tr.test_title}
                        </td>
                        <td
                          className={`py-2.5 px-3 text-right font-mono tabular-nums font-semibold ${
                            tr.score_pct >= 80
                              ? 'text-emerald-400'
                              : tr.score_pct >= 50
                              ? 'text-amber-300'
                              : 'text-rose-400'
                          }`}
                        >
                          {tr.score_pct}%
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[var(--text-primary)]">
                          {tr.passed_cases}/{tr.total_cases}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[var(--text-secondary)]">
                          +{tr.xp_earned} XP
                        </td>
                        <td className="py-2.5 pl-3 text-right text-[var(--text-dim)] tabular-nums">
                          {new Date(tr.completed_at).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Earned Badges Summary */}
          <div className="cp-card rounded-xl p-5 space-y-3">
            <h2 className="text-base font-semibold text-[var(--text-primary)]">
              Achievement Badges ({account.progress.earned_badges.length}/{BADGE_DEFINITIONS.length})
            </h2>
            <div className="flex flex-wrap gap-3 text-xs">
              {BADGE_DEFINITIONS.filter((b) =>
                account.progress.earned_badges.includes(b.id)
              ).map((b) => (
                <span
                  key={b.id}
                  className="inline-flex items-center gap-1.5 text-[var(--text-primary)] font-medium"
                >
                  <Award className="w-3.5 h-3.5 text-[var(--accent)]" />
                  <span>{b.name}</span>
                </span>
              ))}
              {account.progress.earned_badges.length === 0 && (
                <span className="text-[var(--text-muted)]">
                  Run your first script or complete Topic 1 to earn your first badge.
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
