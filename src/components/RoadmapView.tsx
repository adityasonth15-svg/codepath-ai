import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bot,
  Check,
  CheckCircle2,
  Copy,
  Eye,
  HelpCircle,
  Loader2,
  Lock,
  Play,
  RotateCcw,
  Search,
  Terminal,
  X,
} from 'lucide-react';
import { ROADMAP_TOPICS } from '../data/roadmapTopics';
import { GUEST_MAX_TOPIC_ID, useAuth } from '../context/AuthContext';
import type { PythonRunResult, RoadmapTopic } from '../types';
import {
  getPyodideStatus,
  runPythonCode,
  subscribePyodideStatus,
  type PyodideStatus,
} from '../lib/pyodideRunner';
import { PythonCodeBlock, PythonCodeEditor } from './CodeDisplay';
import { MarkdownRenderer } from './MarkdownRenderer';

type TierFilter = 'All' | 'Beginner' | 'Intermediate' | 'Advanced' | 'Completed';

export function RoadmapView({
  activeTopicId,
  onSelectTopic,
  onVisualizeCode,
  onAskTutor,
}: {
  activeTopicId: number | null;
  onSelectTopic: (id: number | null) => void;
  onVisualizeCode: (code: string) => void;
  onAskTutor: (ctx: { code: string; error?: string; topicTitle?: string }) => void;
}) {
  const { isLoggedIn, completedTopics, openAuthModal } = useAuth();
  const [filter, setFilter] = useState<TierFilter>('All');
  const [search, setSearch] = useState('');

  const beginnerDone = useMemo(
    () => completedTopics.filter((id) => id >= 1 && id <= 10).length,
    [completedTopics]
  );
  const intermediateDone = useMemo(
    () => completedTopics.filter((id) => id >= 11 && id <= 16).length,
    [completedTopics]
  );

  const intermediateUnlocked = beginnerDone >= 4;
  const advancedUnlocked = intermediateDone >= 3;

  const getTopicStatus = (topic: RoadmapTopic) => {
    const isCompleted = completedTopics.includes(topic.id);
    if (!isLoggedIn && topic.id > GUEST_MAX_TOPIC_ID) {
      return { state: 'guest_locked' as const, label: 'Account Required' };
    }
    if (topic.tier === 'Intermediate' && !intermediateUnlocked && !isCompleted) {
      return {
        state: 'progression_locked' as const,
        label: `Complete ${4 - beginnerDone} more Beginner topic${4 - beginnerDone === 1 ? '' : 's'}`,
      };
    }
    if (topic.tier === 'Advanced' && !advancedUnlocked && !isCompleted) {
      return {
        state: 'progression_locked' as const,
        label: `Complete ${3 - intermediateDone} more Intermediate topic${3 - intermediateDone === 1 ? '' : 's'}`,
      };
    }
    if (isCompleted) return { state: 'completed' as const, label: 'Completed' };
    return { state: 'available' as const, label: 'Available' };
  };

  const nextRecommendedTopic = useMemo(() => {
    return (
      ROADMAP_TOPICS.find((t) => {
        const st = getTopicStatus(t);
        return st.state === 'available';
      }) ?? ROADMAP_TOPICS[0]
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [completedTopics, isLoggedIn]);

  const filteredTopics = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ROADMAP_TOPICS.filter((t) => {
      if (filter === 'Completed' && !completedTopics.includes(t.id)) return false;
      if (filter !== 'All' && filter !== 'Completed' && t.tier !== filter) return false;
      if (q && !t.title.toLowerCase().includes(q) && !t.summary.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [filter, search, completedTopics]);

  const activeTopic = activeTopicId
    ? ROADMAP_TOPICS.find((t) => t.id === activeTopicId) ?? null
    : null;

  if (activeTopic) {
    return (
      <CodePathStudio
        topic={activeTopic}
        onClose={() => onSelectTopic(null)}
        onNavigateTopic={(nextId) => {
          const next = ROADMAP_TOPICS.find((t) => t.id === nextId);
          if (!next) return;
          const st = getTopicStatus(next);
          if (st.state === 'guest_locked') {
            openAuthModal(
              'signup',
              `Sign up free to unlock Topic ${next.id}: ${next.title} and all 22 lessons.`
            );
            return;
          }
          if (st.state === 'progression_locked') {
            onSelectTopic(null);
            return;
          }
          onSelectTopic(next.id);
        }}
        onVisualizeCode={onVisualizeCode}
        onAskTutor={onAskTutor}
      />
    );
  }

  const pct = Math.round((completedTopics.length / ROADMAP_TOPICS.length) * 100);

  return (
    <div className="space-y-6">
      {/* Bold Yellow 50/25/25 Curriculum Header */}
      <section className="cp-card-accent rounded-xl p-6 lg:p-7 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-xs font-mono font-bold text-[var(--accent-ink)]/75">
              CodePath Studio Curriculum · 22 Interactive Lessons
            </p>
            <h1 className="text-2xl lg:text-3xl font-extrabold text-[var(--accent-ink)] tracking-[-0.025em] mt-1">
              Python Learning Roadmap
            </h1>
            <p className="text-sm text-[var(--accent-ink)]/85 mt-1.5 leading-relaxed font-medium">
              Structured mastery across Beginner, Intermediate, and Advanced tiers with a split-screen Python studio, common pitfalls, and live exercises.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onSelectTopic(nextRecommendedTopic.id)}
            className="cp-btn-dark inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs whitespace-nowrap shrink-0 w-fit"
          >
            <Play className="w-3.5 h-3.5 fill-current text-[var(--accent)]" />
            <span>
              Continue: {nextRecommendedTopic.id}. {nextRecommendedTopic.title}
            </span>
          </button>
        </div>

        {/* High-Contrast Dark Progress Track on Yellow */}
        <div className="space-y-2 pt-3 border-t border-[var(--accent-surface-border)]">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono tabular-nums text-[var(--accent-ink)]/80 font-semibold">
            <span>
              Beginner {beginnerDone}/10 · Intermediate {intermediateDone}/6 · Total{' '}
              <strong className="text-[var(--accent-ink)] font-extrabold">{completedTopics.length}/22</strong>
            </span>
            <span className="text-[var(--accent-ink)] font-extrabold">{pct}% complete</span>
          </div>
          <div className="h-2 w-full rounded-full bg-black/15 overflow-hidden">
            <div
              className="h-full rounded-full bg-[var(--accent-ink)] transition-all duration-500"
              style={{
                width: `${Math.max(pct, completedTopics.length > 0 ? 4 : 2)}%`,
              }}
            />
          </div>
        </div>
      </section>

      {/* Filter Tabs + Search */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] w-fit">
          {(
            [
              { id: 'All', label: 'All (22)' },
              { id: 'Beginner', label: 'Beginner (10)' },
              { id: 'Intermediate', label: 'Intermediate (6)' },
              { id: 'Advanced', label: 'Advanced (6)' },
              { id: 'Completed', label: `Completed (${completedTopics.length})` },
            ] as { id: TierFilter; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-3 py-1.5 rounded-md text-xs whitespace-nowrap transition-colors ${
                filter === tab.id
                  ? 'bg-[var(--surface-light)] text-[var(--surface-light-ink)] font-bold border border-[var(--surface-light-border)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] border border-transparent font-medium'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="w-4 h-4 text-[var(--text-dim)] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter topics by keyword..."
            className="cp-input w-full pl-9 pr-3 py-2 rounded-lg text-xs"
          />
        </div>
      </div>

      {/* Pure White Progression Guidance Bar (25% White Surface) */}
      <div className="cp-card-light flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-lg text-xs text-[var(--surface-light-secondary)]">
        <span>
          <strong className="text-[var(--surface-light-ink)] font-bold">Progression Rules:</strong> Intermediate (Topics 11–16) unlocks after 4 Beginner topics ({Math.min(beginnerDone, 4)}/4). Advanced (Topics 17–22) unlocks after 3 Intermediate topics ({Math.min(intermediateDone, 3)}/3).
        </span>
        {!isLoggedIn && (
          <button
            type="button"
            onClick={() =>
              openAuthModal('signup', 'Sign up free to unlock Topics 6–22 and save your roadmap progress.')
            }
            className="cp-btn-dark px-3 py-1.5 rounded-md font-bold whitespace-nowrap"
          >
            Unlock Topics 6–22 Free
          </button>
        )}
      </div>

      {/* Topics Bento Grid — Clean Monochrome Cards */}
      {filteredTopics.length === 0 ? (
        <div className="cp-card rounded-xl p-10 text-center space-y-2">
          <p className="text-sm font-medium text-[var(--text-primary)]">No matching topics found</p>
          <p className="text-xs text-[var(--text-muted)]">
            Try clearing your search filter or switching tabs.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredTopics.map((topic) => {
            const status = getTopicStatus(topic);
            const isLocked =
              status.state === 'guest_locked' || status.state === 'progression_locked';

            return (
              <div
                key={topic.id}
                className={`cp-card rounded-xl p-5 flex flex-col justify-between gap-4 transition-colors ${
                  isLocked
                    ? 'opacity-75'
                    : 'hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-hover)]'
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-xs font-mono tabular-nums text-[var(--text-dim)]">
                    <span>
                      {String(topic.id).padStart(2, '0')} · {topic.tier} · {topic.duration}
                    </span>
                    <span className="text-[var(--text-muted)]">+{topic.xpReward} XP</span>
                  </div>

                  <h3 className="text-base font-semibold text-[var(--text-primary)] tracking-tight">
                    {topic.title}
                  </h3>
                  <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                    {topic.summary}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-2 pt-3 border-t border-[var(--border-subtle)]">
                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                      status.state === 'completed'
                        ? 'text-emerald-400'
                        : isLocked
                        ? 'text-[var(--text-dim)]'
                        : 'text-[var(--text-muted)]'
                    }`}
                  >
                    {status.state === 'completed' ? (
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    ) : isLocked ? (
                      <Lock className="w-3.5 h-3.5" />
                    ) : null}
                    <span className="truncate">{status.label}</span>
                  </span>

                  <button
                    type="button"
                    onClick={() => {
                      if (status.state === 'guest_locked') {
                        openAuthModal(
                          'signup',
                          `Create a free student account to unlock Topic ${topic.id}: ${topic.title}.`
                        );
                      } else if (status.state === 'progression_locked') {
                        return;
                      } else {
                        onSelectTopic(topic.id);
                      }
                    }}
                    disabled={status.state === 'progression_locked'}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                      status.state === 'progression_locked'
                        ? 'bg-[var(--bg-canvas)] text-[var(--text-dim)] cursor-not-allowed'
                        : 'cp-btn-ghost'
                    }`}
                  >
                    {status.state === 'guest_locked'
                      ? 'Unlock Free'
                      : status.state === 'progression_locked'
                      ? 'Locked'
                      : status.state === 'completed'
                      ? 'Review'
                      : 'Open Studio'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function CodePathStudio({
  topic,
  onClose,
  onNavigateTopic,
  onVisualizeCode,
  onAskTutor,
}: {
  topic: RoadmapTopic;
  onClose: () => void;
  onNavigateTopic: (id: number) => void;
  onVisualizeCode: (code: string) => void;
  onAskTutor: (ctx: { code: string; error?: string; topicTitle?: string }) => void;
}) {
  const { completedTopics, completeTopic, recordCodeRun, isLoggedIn, openAuthModal } = useAuth();
  const [leftTab, setLeftTab] = useState<'guide' | 'pitfalls' | 'exercise'>('guide');
  const [code, setCode] = useState(topic.starterCode);
  const [output, setOutput] = useState<PythonRunResult | null>(null);
  const [running, setRunning] = useState(false);
  const [pyStatus, setPyStatus] = useState<PyodideStatus>(getPyodideStatus());
  const [copied, setCopied] = useState(false);

  // Micro-exercise state
  const [answer, setAnswer] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [exerciseStatus, setExerciseStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [markingComplete, setMarkingComplete] = useState(false);

  useEffect(() => {
    return subscribePyodideStatus(setPyStatus);
  }, []);

  useEffect(() => {
    setCode(topic.starterCode);
    setOutput(null);
    setLeftTab('guide');
    setAnswer('');
    setShowHint(false);
    setExerciseStatus('idle');
  }, [topic.id, topic.starterCode]);

  const isCompleted = completedTopics.includes(topic.id);

  const handleRun = async () => {
    setRunning(true);
    const res = await runPythonCode(code);
    setOutput(res);
    setRunning(false);
    await recordCodeRun(`Studio: ${topic.title}`);
  };

  const handleCheckAnswer = () => {
    const normalized = answer.trim().toLowerCase();
    const matched = topic.exercise.acceptedAnswers.some(
      (acc) => acc.trim().toLowerCase() === normalized
    );
    setExerciseStatus(matched ? 'correct' : 'wrong');
  };

  const handleMarkComplete = async () => {
    setMarkingComplete(true);
    await completeTopic(topic.id, topic.title, topic.xpReward);
    setMarkingComplete(false);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(code).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  };

  return (
    <div className="space-y-4">
      {/* Studio Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[var(--border-subtle)]">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onClose}
            className="cp-btn-ghost inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Roadmap</span>
          </button>
          <div className="min-w-0">
            <p className="text-xs font-mono tabular-nums text-[var(--text-dim)]">
              Topic {topic.id} of 22 · {topic.tier} · {topic.duration} · +{topic.xpReward} XP
            </p>
            <h1 className="text-lg font-bold text-[var(--text-primary)] truncate tracking-tight">
              {topic.title}
            </h1>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="p-2 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--btn-ghost-bg)] transition-colors"
          aria-label="Close Studio"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Dual-Pane Split Layout */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 items-start">
        {/* Left Pane: Concept Guide | Common Pitfalls | Test Yourself */}
        <div className="cp-card rounded-xl overflow-hidden flex flex-col">
          <div className="flex items-center gap-1 p-2 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
            {(
              [
                { id: 'guide', label: 'Concept Guide' },
                { id: 'pitfalls', label: `Common Pitfalls (${topic.pitfalls.length})` },
                { id: 'exercise', label: 'Test Yourself' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setLeftTab(tab.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                  leftTab === tab.id
                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-subtle)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] border border-transparent'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="p-5 space-y-5 max-h-[620px] overflow-y-auto">
            {leftTab === 'guide' && (
              <>
                <MarkdownRenderer content={topic.conceptMarkdown} />

                <div className="space-y-2">
                  <h3 className="text-xs font-semibold text-[var(--text-primary)]">Key Takeaways</h3>
                  <ul className="space-y-1.5 text-xs text-[var(--text-muted)]">
                    {topic.keyTakeaways.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[var(--text-secondary)] shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-semibold text-[var(--text-primary)]">
                      Syntax Example
                    </h3>
                    <button
                      type="button"
                      onClick={() => setCode(topic.syntaxExample)}
                      className="text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] font-medium underline underline-offset-4"
                    >
                      Load into Lab
                    </button>
                  </div>
                  <PythonCodeBlock code={topic.syntaxExample} />
                </div>
              </>
            )}

            {leftTab === 'pitfalls' && (
              <div className="space-y-5">
                {topic.pitfalls.map((pitfall, idx) => (
                  <div
                    key={idx}
                    className="space-y-3 pb-5 border-b border-[var(--border-subtle)] last:border-b-0 last:pb-0"
                  >
                    <div className="flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                      <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                        {pitfall.title}
                      </h3>
                    </div>
                    <p className="text-xs text-[var(--text-muted)] leading-relaxed">{pitfall.why}</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <p className="text-[11px] font-medium text-rose-400">Avoid</p>
                        <PythonCodeBlock
                          code={pitfall.wrongCode}
                          showLineNumbers={false}
                          showCopy={false}
                          className="border-rose-500/30"
                        />
                      </div>
                      <div className="space-y-1">
                        <p className="text-[11px] font-medium text-emerald-400">Preferred</p>
                        <PythonCodeBlock
                          code={pitfall.rightCode}
                          showLineNumbers={false}
                          showCopy={false}
                          className="border-emerald-500/30"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {leftTab === 'exercise' && (
              <div className="space-y-4">
                <div className="space-y-1">
                  <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                    Interactive Micro-Exercise
                  </h3>
                  <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                    {topic.exercise.prompt}
                  </p>
                </div>

                <PythonCodeBlock
                  code={topic.exercise.codeTemplate}
                  showLineNumbers={false}
                  showCopy={false}
                />

                <div className="space-y-2">
                  <label className="block text-xs font-medium text-[var(--text-secondary)]">
                    Your Answer (replaces ____)
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={answer}
                      onChange={(e) => {
                        setAnswer(e.target.value);
                        if (exerciseStatus !== 'idle') setExerciseStatus('idle');
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleCheckAnswer();
                      }}
                      placeholder={topic.exercise.blankPlaceholder}
                      className="cp-input flex-1 px-3 py-2 rounded-lg font-mono text-sm"
                    />
                    <button
                      type="button"
                      onClick={handleCheckAnswer}
                      className="cp-btn-ghost px-4 py-2 rounded-lg font-medium text-xs whitespace-nowrap"
                    >
                      Check Answer
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowHint((v) => !v)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  <span>{showHint ? 'Hide Hint' : 'Show Hint'}</span>
                </button>

                {showHint && (
                  <div className="p-3 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs text-[var(--text-secondary)]">
                    Hint: {topic.exercise.hint}
                  </div>
                )}

                {exerciseStatus === 'correct' && (
                  <div className="p-3.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-200 space-y-1">
                    <p className="font-semibold text-emerald-300">Correct</p>
                    <p>{topic.exercise.explanation}</p>
                  </div>
                )}

                {exerciseStatus === 'wrong' && (
                  <div className="p-3.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs text-rose-200">
                    Not quite right. Check the hint or review the Concept Guide and try again.
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right Pane: Live Python 3 Lab */}
        <div className="cp-card rounded-xl overflow-hidden flex flex-col relative">
          {(running || pyStatus === 'loading') && (
            <div aria-hidden="true" className="absolute top-0 inset-x-0 h-[2px] overflow-hidden z-20 bg-[var(--bg-canvas)]">
              <div
                className="cp-running-beam h-full w-1/3"
                style={{ backgroundColor: 'var(--accent)' }}
              />
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
            <div className="flex items-center gap-2 text-xs text-[var(--text-muted)] font-medium">
              <Terminal className="w-3.5 h-3.5 text-[var(--text-secondary)]" />
              <span className="font-mono text-[var(--text-primary)]">lab.py</span>
              {pyStatus === 'loading' && (
                <span className="inline-flex items-center gap-1 text-[var(--text-muted)]">
                  <Loader2 className="w-3 h-3 animate-spin" />
                  <span>Loading Pyodide...</span>
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {/* SINGLE PRIMARY ACTION IN STUDIO: RUN CODE */}
              <button
                type="button"
                onClick={handleRun}
                disabled={running}
                className="cp-btn-primary inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md disabled:opacity-50 text-xs whitespace-nowrap"
              >
                {running ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Play className="w-3.5 h-3.5 fill-current" />
                )}
                <span>{running ? 'Running...' : 'Run Code'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (!isLoggedIn) {
                    openAuthModal(
                      'signup',
                      'Sign up free to visualize custom lesson code with sys.settrace!'
                    );
                  } else {
                    onVisualizeCode(code);
                  }
                }}
                className="cp-btn-ghost inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs whitespace-nowrap"
              >
                <Eye className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                <span>Visualize</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  onAskTutor({
                    code,
                    error: output?.stderr || undefined,
                    topicTitle: topic.title,
                  })
                }
                className="cp-btn-ghost inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs whitespace-nowrap"
              >
                <Bot className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                <span>Ask Tutor</span>
              </button>

              <button
                type="button"
                onClick={handleCopy}
                className="cp-btn-ghost p-1.5 rounded-md text-[var(--text-muted)]"
                title="Copy code"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-[var(--accent)]" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
              <button
                type="button"
                onClick={() => {
                  setCode(topic.starterCode);
                  setOutput(null);
                }}
                className="cp-btn-ghost p-1.5 rounded-md text-[var(--text-muted)]"
                title="Reset starter code"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="p-4 space-y-3">
            <PythonCodeEditor
              value={code}
              onChange={setCode}
              onRun={() => void handleRun()}
              minHeight="280px"
            />
            <p className="text-[11px] text-[var(--text-dim)]">
              Press <kbd className="px-1.5 py-0.5 rounded bg-[var(--btn-ghost-bg)] border border-[var(--border-subtle)] text-[var(--text-primary)]">Ctrl+Enter</kbd> to run Python code.
            </p>

            {/* Console Output */}
            <div className="rounded-lg bg-[var(--bg-code)] border border-[var(--border-subtle)] p-3.5 min-h-[140px] font-mono text-xs space-y-2">
              <div className="flex items-center justify-between text-[11px] text-[var(--text-dim)] pb-1.5 border-b border-[var(--border-subtle)]">
                <span>Console Output</span>
                {output && (
                  <span className="tabular-nums">
                    {output.success ? 'Exit 0' : 'Error'} · {output.durationMs} ms
                  </span>
                )}
              </div>

              {!output ? (
                <p className="text-[var(--text-dim)]">Click "Run Code" to see live Python output here.</p>
              ) : (
                <>
                  {output.stdout && (
                    <pre className="whitespace-pre-wrap text-[var(--text-primary)] leading-relaxed">
                      {output.stdout}
                    </pre>
                  )}
                  {output.stderr && (
                    <pre className="whitespace-pre-wrap text-rose-300 leading-relaxed">
                      {output.stderr}
                    </pre>
                  )}
                  {!output.stdout && !output.stderr && (
                    <p className="text-[var(--text-dim)]">(Program finished with no output)</p>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Studio Footer Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[var(--border-subtle)]">
        <button
          type="button"
          disabled={topic.id <= 1}
          onClick={() => onNavigateTopic(topic.id - 1)}
          className="cp-btn-ghost inline-flex items-center gap-1.5 px-4 py-2 rounded-lg disabled:opacity-40 text-xs font-medium"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Previous Topic</span>
        </button>

        <button
          type="button"
          disabled={isCompleted || markingComplete}
          onClick={() => void handleMarkComplete()}
          className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-xs font-semibold transition-colors ${
            isCompleted
              ? 'bg-[var(--btn-ghost-bg)] border border-[var(--border-subtle)] text-emerald-400'
              : 'cp-btn-ghost border-[var(--border-strong)]'
          }`}
        >
          <CheckCircle2 className="w-4 h-4" />
          <span>
            {isCompleted
              ? 'Topic Completed'
              : markingComplete
              ? 'Saving...'
              : `Mark Complete (+${topic.xpReward} XP)`}
          </span>
        </button>

        <button
          type="button"
          disabled={topic.id >= ROADMAP_TOPICS.length}
          onClick={() => onNavigateTopic(topic.id + 1)}
          className="cp-btn-ghost inline-flex items-center gap-1.5 px-4 py-2 rounded-lg disabled:opacity-40 text-xs font-medium"
        >
          <span>Next Topic</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
