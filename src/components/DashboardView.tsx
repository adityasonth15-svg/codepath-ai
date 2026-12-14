import React, { useMemo } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  Code2,
  GraduationCap,
  Lock,
  Play,
  Terminal,
  UserCheck,
  Users,
} from 'lucide-react';
import { useAuth, GUEST_MAX_TOPIC_ID } from '../context/AuthContext';
import { ROADMAP_TOPICS } from '../data/roadmapTopics';
import { CODING_TEST_TRACKS } from '../data/testSeries';
import { PROJECT_INFO } from '../data/projectInfo';
import type { NavSection } from '../types';

type CardSurfaceTone = 'dark' | 'light' | 'accent';

interface WorkspaceModule {
  id: NavSection;
  index: string;
  title: string;
  desc: string;
  metric: string;
  cta: string;
  tone: CardSurfaceTone;
  lockedForGuest?: boolean;
}

export function DashboardView({
  onNavigate,
  onOpenTopic,
  onOpenCodeInPlayground,
}: {
  onNavigate: (section: NavSection) => void;
  onOpenTopic: (topicId: number) => void;
  onOpenCodeInPlayground: (code: string, title?: string) => void;
}) {
  const {
    isLoggedIn,
    account,
    guest,
    completedTopics,
    activeXp,
    activeStreak,
    activeLevelInfo,
    guestRunsRemaining,
    guestAiRemaining,
    openAuthModal,
    demoLogin,
  } = useAuth();

  const totalTopics = ROADMAP_TOPICS.length;
  const completionPct = Math.round((completedTopics.length / totalTopics) * 100);

  const nextTopic = useMemo(() => {
    const firstIncomplete = ROADMAP_TOPICS.find((t) => !completedTopics.includes(t.id));
    return firstIncomplete ?? ROADMAP_TOPICS[0];
  }, [completedTopics]);

  const canOpenNextTopic = isLoggedIn || nextTopic.id <= GUEST_MAX_TOPIC_ID;

  const beginnerDone = completedTopics.filter((id) => id >= 1 && id <= 10).length;
  const intermediateDone = completedTopics.filter((id) => id >= 11 && id <= 16).length;
  const advancedDone = completedTopics.filter((id) => id >= 17 && id <= 22).length;

  const accuracyScore = isLoggedIn
    ? account!.progress.best_quiz_score ||
      (account!.testResults && account!.testResults.length > 0
        ? Math.max(...account!.testResults.map((t) => t.score_pct))
        : 0)
    : guest.best_quiz_score;

  const totalRuns = isLoggedIn ? account!.progress.code_runs_count : guest.code_runs_used;
  const completedTestsCount = isLoggedIn ? (account!.testResults ?? []).length : 0;

  // Deliberate 50% Black (5 cards) · 25% White (2 cards) · 25% Yellow (2 cards) workspace bento rhythm
  const modules: WorkspaceModule[] = [
    {
      id: 'roadmap',
      index: '01',
      title: 'Python Roadmap & Studio',
      desc: 'Split-screen curriculum with 22 structured lessons, common pitfalls, micro-exercises, and a live Python editor.',
      metric: isLoggedIn ? `${completedTopics.length} / ${totalTopics} completed` : 'Topics 1–5 free preview',
      cta: 'Open Roadmap',
      tone: 'accent',
    },
    {
      id: 'playground',
      index: '02',
      title: 'Code Playground',
      desc: 'Write and execute real Python code with instant output, starter templates, and saved cloud snippets.',
      metric: isLoggedIn ? `${totalRuns} runs · Unlimited` : `${guestRunsRemaining} guest runs left`,
      cta: 'Launch Editor',
      tone: 'light',
    },
    {
      id: 'visualizer',
      index: '03',
      title: 'Dynamic Code Visualizer',
      desc: 'Step through real Python execution frames to watch variables, call stacks, and stdout evolve line by line.',
      metric: isLoggedIn ? 'Custom code tracing active' : '2 presets in preview',
      cta: 'Trace Execution',
      tone: 'dark',
    },
    {
      id: 'tests',
      index: '04',
      title: 'Timed Coding Test Series',
      desc: 'Solve algorithmic Python challenges under a live countdown timer with hidden test cases and Gemini code reviews.',
      metric: isLoggedIn
        ? `${completedTestsCount} / ${CODING_TEST_TRACKS.length} tracks taken`
        : '1 warm-up test unlocked',
      cta: 'Start Test Series',
      tone: 'accent',
    },
    {
      id: 'games',
      index: '05',
      title: 'Code Games',
      desc: 'Six rapid-fire mental tracing drills: Predict the Output, Find the Error, Fill in the Blank, and Debugging.',
      metric: isLoggedIn ? `${account!.gameResults.length} sessions recorded` : '2 modes in preview',
      cta: 'Play Challenges',
      tone: 'dark',
    },
    {
      id: 'practice',
      index: '06',
      title: 'Practice Arena',
      desc: 'Shuffled Easy, Medium, and Hard Python MCQs with instant explanations to sharpen exam and interview readiness.',
      metric: isLoggedIn ? `Best accuracy ${account!.progress.best_quiz_score}%` : '5 Easy MCQs preview',
      cta: 'Practice MCQs',
      tone: 'dark',
    },
    {
      id: 'tutor',
      index: '07',
      title: 'AI Python Tutor & Debugger',
      desc: 'Context-aware Gemini mentoring with structured traceback root-cause analysis and 1-click runnable fixes.',
      metric: isLoggedIn ? 'Unlimited mentoring' : `${guestAiRemaining} free questions left`,
      cta: 'Ask AI Tutor',
      tone: 'light',
    },
    {
      id: 'cheatsheet',
      index: '08',
      title: 'Quick Reference Cheatsheet',
      desc: 'Searchable Python built-ins, string, list, and dictionary methods with one-click Playground execution.',
      metric: isLoggedIn ? 'All 5 categories unlocked' : 'Built-ins & Strings preview',
      cta: 'Browse Syntax',
      tone: 'dark',
    },
    {
      id: 'interview',
      index: '09',
      title: 'Interview Prep & Flashcards',
      desc: '24 placement-ready Python interview questions with clean code answers and an active-recall flashcard mode.',
      metric: isLoggedIn ? '24 questions + flashcards' : 'Free account required',
      cta: 'Open Prep',
      tone: 'dark',
      lockedForGuest: !isLoggedIn,
    },
  ];

  const handleOpenModule = (mod: WorkspaceModule) => {
    if (mod.lockedForGuest) {
      openAuthModal(
        'signup',
        `Create a free CodePath AI account to unlock ${mod.title} and permanent cloud tracking.`
      );
      return;
    }
    onNavigate(mod.id);
  };

  return (
    <div className="space-y-8 pb-6">
      {/* 0. INSTITUTIONAL BANNER — College Name & Department Name on First Webpage */}
      <section className="cp-card-light rounded-xl px-5 py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-start sm:items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-lg bg-[var(--accent)] text-[var(--accent-ink)] flex items-center justify-center shrink-0">
            <Building2 className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <p className="text-sm sm:text-base font-extrabold text-[var(--surface-light-ink)] tracking-tight leading-snug">
              {PROJECT_INFO.collegeName}{' '}
              <span className="text-xs font-semibold text-[var(--surface-light-muted)]">
                ({PROJECT_INFO.university})
              </span>
            </p>
            <p className="text-xs font-bold text-[var(--surface-light-secondary)] uppercase tracking-[0.06em]">
              {PROJECT_INFO.departmentName}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0 text-xs">
          <span className="px-2.5 py-1 rounded-md bg-[var(--bg-canvas)] text-[var(--text-primary)] font-bold">
            {PROJECT_INFO.teamName}
          </span>
          <span className="px-2.5 py-1 rounded-md bg-[var(--accent)] text-[var(--accent-ink)] font-bold">
            Guide: {PROJECT_INFO.guideName}
          </span>
        </div>
      </section>

      {/* 1. ARCHITECTURAL 50 / 25 / 25 HERO — 50% Black Canvas, 25% Pure White, 25% Bold Yellow */}
      <section className="pt-1 lg:pt-2">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          {/* Left Hero Copy & Contrasting Yellow + White CTAs (7 cols) */}
          <div className="lg:col-span-7 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="font-display font-extrabold text-sm tracking-tight">
                  <span className="text-[var(--text-primary)]">CodePath </span>
                  <span className="text-[var(--accent)]">AI</span>
                </span>
                <span className="inline-block px-2.5 py-0.5 rounded-sm bg-[var(--accent)] text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--accent-ink)]">
                  {isLoggedIn
                    ? `${account!.user.learning_goal} · Lv.${activeLevelInfo.level}`
                    : 'PYTHON LEARNING'}
                </span>
              </div>

              <h1 className="text-3xl sm:text-5xl lg:text-[3.35rem] font-extrabold text-[var(--text-primary)] tracking-[-0.035em] leading-[1.06]">
                {isLoggedIn ? (
                  <>
                    Welcome back, {account!.user.full_name}.{' '}
                    <span className="text-[var(--accent)]">Master Python.</span>
                  </>
                ) : (
                  <>
                    Master Python from{' '}
                    <span className="text-[var(--accent)]">Beginner to Pro</span>
                  </>
                )}
              </h1>

              <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed max-w-xl">
                {isLoggedIn
                  ? `You have completed ${completedTopics.length} of ${totalTopics} guided studio lessons and earned ${activeXp} XP. Continue your Python track through visual execution, code challenges, hands-on practice, and career roadmaps.`
                  : 'Welcome to CodePath AI, an interactive educational platform engineered to help you understand Python through visual execution, code challenges, hands-on practice, and career roadmaps.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              {/* Primary Yellow CTA */}
              <button
                type="button"
                onClick={() => {
                  if (canOpenNextTopic) {
                    onOpenTopic(nextTopic.id);
                  } else {
                    openAuthModal(
                      'signup',
                      `Topic ${nextTopic.id} (${nextTopic.title}) is unlocked with a free CodePath AI student account.`
                    );
                  }
                }}
                className="cp-btn-primary inline-flex items-center gap-2 px-5 py-3 rounded-lg text-sm whitespace-nowrap shrink-0"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>
                  {completedTopics.length > 0
                    ? `Continue Lesson ${nextTopic.id}`
                    : 'Start Learning'}
                </span>
              </button>

              {/* High-Contrast Pure White Secondary CTA */}
              <button
                type="button"
                onClick={() => onNavigate('playground')}
                className="cp-btn-light inline-flex items-center gap-2 px-4 py-3 rounded-lg text-sm whitespace-nowrap shrink-0"
              >
                <Code2 className="w-4 h-4" />
                <span>Open Playground</span>
              </button>

              {!isLoggedIn ? (
                <button
                  type="button"
                  onClick={() => void demoLogin()}
                  className="cp-btn-outline inline-flex items-center gap-2 px-4 py-3 rounded-lg text-sm font-medium whitespace-nowrap shrink-0"
                >
                  <UserCheck className="w-4 h-4 text-[var(--accent)]" />
                  <span>1-Click Demo Login</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onNavigate('tests')}
                  className="cp-btn-outline inline-flex items-center gap-2 px-4 py-3 rounded-lg text-sm font-medium whitespace-nowrap shrink-0"
                >
                  <span>Take Timed Test</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[var(--accent)]" />
                </button>
              )}
            </div>
          </div>

          {/* Right Hero Studio Preview Card — Yellow Header + Black Terminal + Pure White Footer (5 cols) */}
          <div className="lg:col-span-5 rounded-xl overflow-hidden border border-[var(--border-strong)] flex flex-col justify-between shadow-2xl">
            <div className="px-4 py-3 bg-[var(--accent)] text-[var(--accent-ink)] flex items-center justify-between text-xs font-bold">
              <div className="flex items-center gap-2 font-mono">
                <Terminal className="w-3.5 h-3.5" />
                <span>next_lesson.py</span>
              </div>
              <span className="font-mono tabular-nums">
                Topic {String(nextTopic.id).padStart(2, '0')} / {totalTopics}
              </span>
            </div>

            <div className="p-5 bg-[var(--bg-code)] font-mono text-xs leading-6 flex-1 overflow-x-auto">
              <pre className="text-[var(--text-primary)] whitespace-pre">
                {nextTopic.starterCode.split('\n').slice(0, 8).join('\n')}
              </pre>
            </div>

            <div className="px-5 py-4 bg-[var(--surface-light)] text-[var(--surface-light-ink)] border-t border-[var(--surface-light-border)] flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-bold text-[var(--surface-light-ink)] truncate">
                  {nextTopic.id}. {nextTopic.title}
                </p>
                <p className="text-[11px] text-[var(--surface-light-muted)] font-mono tabular-nums">
                  {nextTopic.tier} · {nextTopic.duration} · +{nextTopic.xpReward} XP
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (canOpenNextTopic) {
                    onOpenTopic(nextTopic.id);
                  } else {
                    openAuthModal('signup', `Unlock Topic ${nextTopic.id} with a free account.`);
                  }
                }}
                className="cp-btn-dark px-3.5 py-2 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 inline-flex items-center gap-1"
              >
                <span>Open Studio</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. 50 / 25 / 25 BENTO METRIC CARDS — 1 Yellow + 2 Pure White + 1 Deep Black */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1: BOLD YELLOW CARD (25% Yellow Pillar) */}
        <div className="cp-card-accent rounded-xl p-6 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between text-xs font-semibold text-[var(--accent-ink)]/80">
            <span>Curriculum Progress</span>
            <span className="font-mono tabular-nums font-bold text-[var(--accent-ink)]">
              {completionPct}%
            </span>
          </div>
          <div className="space-y-1">
            <p className="text-3xl font-extrabold font-mono tabular-nums text-[var(--accent-ink)] tracking-tight">
              {completedTopics.length}
              <span className="text-lg font-semibold text-[var(--accent-ink)]/60"> / {totalTopics}</span>
            </p>
            <p className="text-xs font-medium text-[var(--accent-ink)]/75">Topics completed</p>
          </div>
          <div className="space-y-1.5">
            <div className="h-2 w-full rounded-full bg-black/15 overflow-hidden">
              <div
                className="h-full rounded-full bg-[var(--accent-ink)] transition-all duration-500"
                style={{
                  width: `${Math.max(completionPct, completedTopics.length > 0 ? 6 : 4)}%`,
                }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] font-mono tabular-nums font-semibold text-[var(--accent-ink)]/75">
              <span>Beg {beginnerDone}/10</span>
              <span>Int {intermediateDone}/6</span>
              <span>Adv {advancedDone}/6</span>
            </div>
          </div>
        </div>

        {/* Metric 2: PURE WHITE CARD (25% White Pillar) */}
        <div className="cp-card-light rounded-xl p-6 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between text-xs font-semibold text-[var(--surface-light-muted)]">
            <span className="inline-flex items-center gap-2">
              <span
                aria-hidden="true"
                className="w-2.5 h-2.5 rounded-full bg-[var(--accent)] border border-black/20"
              />
              <span>Experience Points</span>
            </span>
            <span className="font-mono tabular-nums font-bold text-[var(--surface-light-ink)]">
              Lv.{activeLevelInfo.level}
            </span>
          </div>
          <div className="space-y-1">
            <p className="text-3xl font-extrabold font-mono tabular-nums text-[var(--surface-light-ink)] tracking-tight">
              {activeXp}
              <span className="text-base font-semibold text-[var(--surface-light-muted)] ml-1.5">
                XP
              </span>
            </p>
            <p className="text-xs font-medium text-[var(--surface-light-muted)]">
              {activeLevelInfo.title}
            </p>
          </div>
          <div className="space-y-1.5">
            <div className="h-2 w-full rounded-full bg-black/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-[var(--surface-light-ink)] transition-all duration-500"
                style={{ width: `${Math.max(activeLevelInfo.progressPct, 6)}%` }}
              />
            </div>
            <p className="text-[11px] font-mono tabular-nums text-[var(--surface-light-muted)]">
              {Math.max(0, activeLevelInfo.nextLevelXp - activeXp)} XP to Level{' '}
              {activeLevelInfo.level + 1}
            </p>
          </div>
        </div>

        {/* Metric 3: DEEP BLACK CARD (50% Black Pillar) */}
        <div className="cp-card rounded-xl p-6 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span>Best Accuracy</span>
            <span className="font-mono tabular-nums text-[var(--accent)] font-semibold">
              {activeStreak}d streak
            </span>
          </div>
          <div className="space-y-1">
            <p className="text-3xl font-extrabold font-mono tabular-nums text-[var(--text-primary)] tracking-tight">
              {accuracyScore}%
            </p>
            <p className="text-xs text-[var(--text-muted)]">Practice & timed exams</p>
          </div>
          <div className="h-2 w-full rounded-full bg-[var(--bg-canvas)] overflow-hidden">
            <div
              className="h-full rounded-full bg-[var(--accent)] transition-all duration-500"
              style={{ width: `${Math.max(accuracyScore, 4)}%` }}
            />
          </div>
        </div>

        {/* Metric 4: PURE WHITE CARD (25% White Pillar) */}
        <div className="cp-card-light rounded-xl p-6 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between text-xs font-semibold text-[var(--surface-light-muted)]">
            <span>Code Executions</span>
            <span className="font-mono tabular-nums px-1.5 py-0.5 rounded-xs bg-[var(--accent)] text-[var(--accent-ink)] font-bold">
              Python
            </span>
          </div>
          <div className="space-y-1">
            <p className="text-3xl font-extrabold font-mono tabular-nums text-[var(--surface-light-ink)] tracking-tight">
              {totalRuns}
            </p>
            <p className="text-xs font-medium text-[var(--surface-light-muted)]">
              {isLoggedIn
                ? `${account!.snippets.length} saved snippets`
                : `${guestRunsRemaining} guest runs remaining`}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('tests')}
            className="text-left text-xs font-bold text-[var(--surface-light-ink)] hover:underline inline-flex items-center gap-1"
          >
            <span>Open Timed Test Series</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </section>

      {/* 3. WORKSPACE MODULES BENTO GRID — Balanced 50% Black / 25% White / 25% Yellow Cards */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="text-xl font-bold text-[var(--text-primary)] tracking-tight">
              Engineering Workspace
            </h2>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              Every interactive Python learning, debugging, and assessment tool in one unified environment
            </p>
          </div>
          {isLoggedIn && (
            <button
              type="button"
              onClick={() => onNavigate('progress')}
              className="text-xs font-semibold text-[var(--accent)] hover:underline inline-flex items-center gap-1 whitespace-nowrap shrink-0"
            >
              <span>Full Mastery Analytics</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {modules.map((mod) => {
            const isLight = mod.tone === 'light';
            const isAccent = mod.tone === 'accent';

            const cardClass = isAccent
              ? 'cp-card-accent-interactive'
              : isLight
              ? 'cp-card-light-interactive'
              : 'cp-card-interactive';

            const metaColor = isAccent
              ? 'text-[var(--accent-ink)]/75'
              : isLight
              ? 'text-[var(--surface-light-muted)]'
              : 'text-[var(--text-dim)]';

            const titleColor = isAccent
              ? 'text-[var(--accent-ink)]'
              : isLight
              ? 'text-[var(--surface-light-ink)]'
              : 'text-[var(--text-primary)]';

            const descColor = isAccent
              ? 'text-[var(--accent-ink)]/85'
              : isLight
              ? 'text-[var(--surface-light-secondary)]'
              : 'text-[var(--text-muted)]';

            const footerBorder = isAccent
              ? 'border-[var(--accent-surface-border)]'
              : isLight
              ? 'border-[var(--surface-light-border)]'
              : 'border-[var(--border-subtle)]';

            const ctaColor = isAccent
              ? 'text-[var(--accent-ink)] font-bold'
              : isLight
              ? 'text-[var(--surface-light-ink)] font-bold'
              : 'text-[var(--text-secondary)] group-hover:text-[var(--accent)] font-semibold';

            const arrowColor = isAccent
              ? 'text-[var(--accent-ink)]'
              : isLight
              ? 'text-[var(--surface-light-ink)]'
              : 'text-[var(--text-dim)] group-hover:text-[var(--accent)]';

            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => handleOpenModule(mod)}
                className={`group ${cardClass} rounded-xl p-6 text-left flex flex-col justify-between gap-6`}
              >
                <div className="space-y-3">
                  <div className={`flex items-center justify-between gap-2 text-xs font-mono ${metaColor}`}>
                    <span className="tabular-nums font-bold">{mod.index}</span>
                    {mod.lockedForGuest ? (
                      <span className="inline-flex items-center gap-1 font-sans">
                        <Lock className="w-3 h-3" />
                        <span>Account</span>
                      </span>
                    ) : (
                      <span className="truncate font-medium">{mod.metric}</span>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <h3 className={`text-base font-bold tracking-tight ${titleColor}`}>
                      {mod.title}
                    </h3>
                    <p className={`text-xs leading-relaxed ${descColor}`}>{mod.desc}</p>
                  </div>
                </div>

                <div className={`pt-3.5 border-t ${footerBorder} flex items-center justify-between text-xs`}>
                  <span className={`transition-colors ${ctaColor}`}>{mod.cta}</span>
                  <ArrowUpRight
                    className={`w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${arrowColor}`}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 4. SAVED CODE SNIPPETS (PURE WHITE) & RECENT ACTIVITY (DEEP BLACK + YELLOW) */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Saved Code Snippets — Pure White Surface Block */}
        <div className="cp-card-light rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-[var(--surface-light-ink)]">
                Saved Code Snippets
              </h2>
              <p className="text-xs text-[var(--surface-light-muted)]">Your reusable Python scripts</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('playground')}
              className="text-xs font-bold text-[var(--surface-light-ink)] hover:underline whitespace-nowrap"
            >
              Open Playground →
            </button>
          </div>

          {!isLoggedIn ? (
            <div className="py-8 text-center space-y-3 border-t border-[var(--surface-light-border)]">
              <p className="text-xs text-[var(--surface-light-muted)] max-w-xs mx-auto leading-relaxed">
                Log in or sign up free to save your Playground scripts and reopen them anytime.
              </p>
              <button
                type="button"
                onClick={() =>
                  openAuthModal('signup', 'Save unlimited Python snippets with a free account.')
                }
                className="cp-btn-dark px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap"
              >
                Unlock Snippet Saving
              </button>
            </div>
          ) : account!.snippets.length === 0 ? (
            <div className="py-8 text-center space-y-3 border-t border-[var(--surface-light-border)]">
              <p className="text-xs text-[var(--surface-light-muted)]">
                No saved snippets yet. Save a script in the Code Playground to see it here.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('playground')}
                className="cp-btn-dark px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap"
              >
                Write First Snippet
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[var(--surface-light-border)] border-t border-[var(--surface-light-border)]">
              {account!.snippets.slice(0, 4).map((snip) => (
                <div
                  key={snip.snippet_id}
                  className="py-3 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[var(--surface-light-ink)] truncate">
                      {snip.title}
                    </p>
                    <p className="text-xs text-[var(--surface-light-muted)] font-mono truncate">
                      {snip.code.split('\n')[0]}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenCodeInPlayground(snip.code, snip.title)}
                    className="cp-btn-dark px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap shrink-0"
                  >
                    Open
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Game & Test Results — Deep Black Surface with Yellow Metrics */}
        <div className="cp-card rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-[var(--text-primary)]">
                Recent Challenge Results
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Code Games & Timed Assessment scores
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('games')}
              className="text-xs font-semibold text-[var(--accent)] hover:underline whitespace-nowrap"
            >
              Play Games →
            </button>
          </div>

          {!isLoggedIn ? (
            <div className="py-8 text-center space-y-3 border-t border-[var(--border-subtle)]">
              <p className="text-xs text-[var(--text-muted)] max-w-xs mx-auto leading-relaxed">
                Sign in to record your Code Games and Timed Test Series history across sessions.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('games')}
                className="cp-btn-primary px-4 py-2 rounded-lg text-xs whitespace-nowrap"
              >
                Try Preview Games
              </button>
            </div>
          ) : account!.gameResults.length === 0 && (account!.testResults ?? []).length === 0 ? (
            <div className="py-8 text-center space-y-3 border-t border-[var(--border-subtle)]">
              <p className="text-xs text-[var(--text-muted)]">
                No sessions completed yet. Try Predict the Output or take a timed Python assessment.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('tests')}
                className="cp-btn-primary px-4 py-2 rounded-lg text-xs whitespace-nowrap"
              >
                Launch Test Series
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[var(--border-subtle)] border-t border-[var(--border-subtle)]">
              {(account!.testResults ?? []).slice(0, 2).map((tr) => (
                <div
                  key={tr.result_id}
                  className="py-3 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[var(--text-primary)] truncate">
                      {tr.test_title}
                    </p>
                    <p className="text-[var(--text-dim)]">
                      Timed Test · {new Date(tr.completed_at).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-4 shrink-0 font-mono tabular-nums">
                    <span className="text-[var(--accent)] font-bold">
                      {tr.score_pct}%
                    </span>
                    <span className="text-[var(--text-secondary)]">+{tr.xp_earned} XP</span>
                  </div>
                </div>
              ))}
              {account!.gameResults.slice(0, 3).map((g) => (
                <div
                  key={g.result_id}
                  className="py-3 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[var(--text-primary)] truncate">
                      {g.game_name}
                    </p>
                    <p className="text-[var(--text-dim)]">
                      Code Game · {new Date(g.completed_at).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-4 shrink-0 font-mono tabular-nums">
                    <span className="text-[var(--accent)] font-bold">
                      {g.score}/{g.max_score}
                    </span>
                    <span className="text-[var(--text-secondary)]">+{g.xp_earned} XP</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 5. PROJECT TEAM, USN, GUIDE & INSTITUTION DETAILS */}
      <section className="cp-card rounded-xl p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[var(--border-subtle)]">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-sm bg-[var(--accent)] text-[var(--accent-ink)] text-[11px] font-bold uppercase tracking-[0.08em]">
                <Users className="w-3.5 h-3.5" />
                <span>{PROJECT_INFO.teamName}</span>
              </span>
              <span className="text-xs font-mono text-[var(--text-muted)]">
                {PROJECT_INFO.projectType}
              </span>
            </div>
            <h2 className="text-lg font-bold text-[var(--text-primary)] tracking-tight">
              {PROJECT_INFO.departmentName}
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              {PROJECT_INFO.collegeName} ({PROJECT_INFO.university})
            </p>
          </div>

          <div className="cp-card-light px-4 py-3 rounded-lg flex items-center gap-3 shrink-0">
            <div className="w-8 h-8 rounded-md bg-[var(--accent)] text-[var(--accent-ink)] flex items-center justify-center shrink-0">
              <GraduationCap className="w-4 h-4" />
            </div>
            <div>
              <p className="text-[10px] font-mono font-bold uppercase tracking-[0.1em] text-[var(--surface-light-muted)]">
                Project Guide
              </p>
              <p className="text-sm font-extrabold text-[var(--surface-light-ink)]">
                {PROJECT_INFO.guideName}
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {PROJECT_INFO.members.map((member, index) => (
            <div
              key={member.usn}
              className="rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] px-4 py-3.5 flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <p className="text-[10px] font-mono uppercase tracking-[0.1em] text-[var(--text-dim)]">
                  Member 0{index + 1}
                </p>
                <p className="text-sm font-bold text-[var(--text-primary)] truncate">
                  {member.name}
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-md bg-[var(--accent)] text-[var(--accent-ink)] font-mono text-xs font-bold tabular-nums shrink-0">
                {member.usn}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
