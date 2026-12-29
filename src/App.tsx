import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Bot,
  Check,
  Code2,
  Compass,
  Eye,
  FileCode2,
  Flame,
  Gamepad2,
  GraduationCap,
  LayoutDashboard,
  Lock,
  LogOut,
  Menu,
  Palette,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Target,
  Timer,
  TrendingUp,
  Trophy,
  User,
  X,
} from 'lucide-react';
import { AuthProvider, GUEST_MAX_TOPIC_ID, useAuth } from './context/AuthContext';
import { THEME_PRESETS, ThemeProvider, useTheme } from './context/ThemeContext';
import type { NavSection } from './types';
import { ROADMAP_TOPICS } from './data/roadmapTopics';
import { CHEATSHEET_ENTRIES } from './data/playgroundAndVisuals';
import { INTERVIEW_QUESTIONS } from './data/challengesAndPrep';
import { CODING_TEST_TRACKS } from './data/testSeries';
import { PROJECT_INFO } from './data/projectInfo';
import { AuthModal } from './components/AuthModal';
import { InteractiveGridBackground } from './components/InteractiveGridBackground';
import { DashboardView } from './components/DashboardView';
import { RoadmapView } from './components/RoadmapView';
import { VisualizerView } from './components/VisualizerView';
import { PlaygroundView } from './components/PlaygroundView';
import { CheatsheetView } from './components/CheatsheetView';
import { GamesView } from './components/GamesView';
import { TestSeriesView } from './components/TestSeriesView';
import {
  InterviewPrepView,
  PracticeArenaView,
} from './components/PracticeAndInterviewView';
import { TutorView } from './components/TutorView';
import {
  AvatarIcon,
  CareersView,
  ProfileView,
  ProgressView,
} from './components/CareersProgressProfileView';

interface NavItem {
  id: NavSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  guestLocked?: boolean;
}

const NAV_GROUPS: { title: string; items: NavItem[] }[] = [
  {
    title: 'Core Learning',
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { id: 'roadmap', label: 'Python Roadmap', icon: BookOpen },
      { id: 'visualizer', label: 'Visual Learning', icon: Eye },
      { id: 'playground', label: 'Code Playground', icon: Code2 },
      { id: 'cheatsheet', label: 'Quick Reference', icon: FileCode2 },
    ],
  },
  {
    title: 'Practice & Challenges',
    items: [
      { id: 'games', label: 'Code Games', icon: Gamepad2 },
      { id: 'practice', label: 'Practice Arena', icon: Target },
      { id: 'tests', label: 'Test Series', icon: Timer },
      { id: 'interview', label: 'Interview Prep', icon: GraduationCap, guestLocked: true },
    ],
  },
  {
    title: 'Guidance & Analytics',
    items: [
      { id: 'careers', label: 'What After Python?', icon: Compass },
      { id: 'tutor', label: 'AI Python Tutor', icon: Bot },
      { id: 'progress', label: 'My Progress', icon: TrendingUp, guestLocked: true },
      { id: 'profile', label: 'My Profile', icon: User, guestLocked: true },
    ],
  },
];

interface SearchResult {
  id: string;
  kind: 'Topic' | 'Syntax' | 'Interview' | 'Test';
  title: string;
  subtitle: string;
  onSelect: () => void;
}

function CodePathShell() {
  const {
    isLoggedIn,
    account,
    activeXp,
    activeStreak,
    activeLevelInfo,
    openAuthModal,
    logout,
  } = useAuth();
  const { theme, setTheme, activePreset } = useTheme();

  const [section, setSection] = useState<NavSection>('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [themeMenuOpen, setThemeMenuOpen] = useState(false);
  const themeMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  useEffect(() => {
    if (!themeMenuOpen) return;
    const onOutside = (e: MouseEvent) => {
      if (themeMenuRef.current && !themeMenuRef.current.contains(e.target as Node)) {
        setThemeMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, [themeMenuOpen]);

  // Cross-module handoff state
  const [activeTopicId, setActiveTopicId] = useState<number | null>(null);
  const [visualizerCode, setVisualizerCode] = useState<string | null>(null);
  const [playgroundIncoming, setPlaygroundIncoming] = useState<{
    code: string;
    title?: string;
    nonce: number;
  } | null>(null);
  const [tutorPrefill, setTutorPrefill] = useState<{
    code: string;
    error?: string;
    topicTitle?: string;
  } | null>(null);
  const [cheatsheetSearch, setCheatsheetSearch] = useState('');
  const [interviewSearch, setInterviewSearch] = useState('');

  // Global search
  const [globalQuery, setGlobalQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const searchWrapRef = useRef<HTMLDivElement>(null);

  const navigateTo = (target: NavSection) => {
    if (target === 'profile' && !isLoggedIn) {
      openAuthModal('login', 'Log in to access My Profile & Account Settings.');
      setMobileMenuOpen(false);
      return;
    }
    setSection(target);
    if (target !== 'roadmap') setActiveTopicId(null);
    setMobileMenuOpen(false);
  };

  const handleOpenTopic = (topicId: number) => {
    if (!isLoggedIn && topicId > GUEST_MAX_TOPIC_ID) {
      openAuthModal(
        'signup',
        `Topic ${topicId} is unlocked with a free CodePath AI student account.`
      );
      return;
    }
    setActiveTopicId(topicId);
    setSection('roadmap');
    setMobileMenuOpen(false);
  };

  const handleOpenInPlayground = (code: string, title?: string) => {
    setPlaygroundIncoming({ code, title, nonce: Date.now() });
    setSection('playground');
    setMobileMenuOpen(false);
  };

  const handleVisualizeCode = (code: string) => {
    setVisualizerCode(code);
    setSection('visualizer');
    setMobileMenuOpen(false);
  };

  const handleAskTutor = (ctx: { code: string; error?: string; topicTitle?: string }) => {
    setTutorPrefill(ctx);
    setSection('tutor');
    setMobileMenuOpen(false);
  };

  const searchResults = useMemo<SearchResult[]>(() => {
    const q = globalQuery.trim().toLowerCase();
    if (q.length < 2) return [];
    const results: SearchResult[] = [];

    for (const t of ROADMAP_TOPICS) {
      if (t.title.toLowerCase().includes(q) || t.summary.toLowerCase().includes(q)) {
        results.push({
          id: `t_${t.id}`,
          kind: 'Topic',
          title: `${t.id}. ${t.title}`,
          subtitle: `${t.tier} · ${t.duration}`,
          onSelect: () => {
            setGlobalQuery('');
            setSearchFocused(false);
            handleOpenTopic(t.id);
          },
        });
      }
      if (results.length >= 4) break;
    }

    for (const c of CHEATSHEET_ENTRIES) {
      if (c.syntax.toLowerCase().includes(q) || c.description.toLowerCase().includes(q)) {
        results.push({
          id: `c_${c.id}`,
          kind: 'Syntax',
          title: c.syntax,
          subtitle: c.category,
          onSelect: () => {
            setGlobalQuery('');
            setSearchFocused(false);
            setCheatsheetSearch(c.syntax.split('(')[0]);
            setSection('cheatsheet');
          },
        });
      }
      if (results.length >= 8) break;
    }

    for (const iq of INTERVIEW_QUESTIONS) {
      if (
        iq.question.toLowerCase().includes(q) ||
        iq.tags.some((tag) => tag.toLowerCase().includes(q))
      ) {
        results.push({
          id: `iq_${iq.id}`,
          kind: 'Interview',
          title: iq.question,
          subtitle: iq.category,
          onSelect: () => {
            setGlobalQuery('');
            setSearchFocused(false);
            if (!isLoggedIn) {
              openAuthModal('signup', 'Sign up free to view full Python Interview Prep answers.');
            } else {
              setInterviewSearch(q);
              setSection('interview');
            }
          },
        });
      }
      if (results.length >= 11) break;
    }

    for (const track of CODING_TEST_TRACKS) {
      if (
        track.title.toLowerCase().includes(q) ||
        track.problems.some((p) => p.title.toLowerCase().includes(q))
      ) {
        results.push({
          id: `tst_${track.id}`,
          kind: 'Test',
          title: track.title,
          subtitle: `${track.tier} · ${track.durationMinutes} min · ${track.problems.length} problems`,
          onSelect: () => {
            setGlobalQuery('');
            setSearchFocused(false);
            setSection('tests');
          },
        });
      }
      if (results.length >= 14) break;
    }

    return results;
  }, [globalQuery, isLoggedIn]);

  return (
    <div className="relative min-h-screen bg-transparent text-[var(--text-primary)] flex flex-col">
      {/* Interactive Living Square Grid Background */}
      <InteractiveGridBackground />

      {/* Mobile Sidebar Backdrop (z-40 — strictly below z-50 sidebar drawer) */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-xs md:hidden"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      <div className="relative flex flex-1 min-w-0">
        {/* Left Navigation Sidebar */}
        <aside
          aria-label="Primary navigation"
          className={`fixed top-0 left-0 z-50 md:sticky md:top-0 md:z-30 h-dvh md:h-screen shrink-0 bg-[var(--bg-sidebar)] border-r border-[var(--border-subtle)] shadow-2xl md:shadow-none flex flex-col transition-transform md:transition-[width] duration-200 ${
            mobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
          } ${sidebarCollapsed ? 'w-64 md:w-[72px]' : 'w-64 max-w-[82vw] md:w-60 xl:w-64'}`}
        >
          {/* Brand Lockup matching CodePath AI + PYTHON LEARNING */}
          <div className="px-4 py-3.5 flex items-center justify-between border-b border-[var(--border-subtle)] shrink-0">
            <button
              type="button"
              onClick={() => navigateTo('dashboard')}
              className="flex items-center gap-2.5 min-w-0 text-left"
            >
              {sidebarCollapsed && (
                <div className="hidden md:flex w-8 h-8 rounded-lg bg-[var(--accent)] items-center justify-center text-[var(--accent-ink)] shrink-0">
                  <Code2 className="w-4 h-4" />
                </div>
              )}
              <div className={`min-w-0 ${sidebarCollapsed ? 'md:hidden' : ''}`}>
                <div className="font-display font-extrabold text-[1.15rem] leading-tight tracking-tight whitespace-nowrap">
                  <span className="text-[var(--text-primary)]">CodePath </span>
                  <span className="text-[var(--accent)]">AI</span>
                </div>
                <span className="mt-1 inline-block px-2 py-0.5 rounded-sm bg-[var(--accent)] text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--accent-ink)] whitespace-nowrap">
                  PYTHON LEARNING
                </span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setSidebarCollapsed((v) => !v)}
              className="hidden md:inline-flex p-1.5 rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--btn-ghost-bg)] transition-colors shrink-0"
              aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {sidebarCollapsed ? (
                <PanelLeftOpen className="w-4 h-4" />
              ) : (
                <PanelLeftClose className="w-4 h-4" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="md:hidden p-1.5 rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--btn-ghost-bg)] transition-colors shrink-0"
              aria-label="Close navigation menu"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Nav Groups */}
          <nav className="flex-1 overflow-y-auto py-4 px-2.5 space-y-5">
            {NAV_GROUPS.map((group) => (
              <div key={group.title} className="space-y-0.5">
                <p
                  className={`px-3 pb-1.5 text-[10px] font-mono uppercase tracking-[0.12em] text-[var(--text-dim)] ${
                    sidebarCollapsed ? 'md:hidden' : ''
                  }`}
                >
                  {group.title}
                </p>
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = section === item.id;
                  const showLock = !isLoggedIn && item.guestLocked;

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => navigateTo(item.id)}
                      title={sidebarCollapsed ? item.label : undefined}
                      className={`w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-lg text-xs transition-colors border ${
                        active
                          ? 'bg-[var(--accent)] text-[var(--accent-ink)] border-[var(--accent)] font-bold'
                          : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--btn-ghost-bg)] border-transparent font-medium'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <Icon
                          className={`w-4 h-4 shrink-0 ${
                            active ? 'text-[var(--accent-ink)]' : 'text-[var(--text-dim)]'
                          }`}
                        />
                        <span
                          className={`whitespace-nowrap truncate ${
                            sidebarCollapsed ? 'md:hidden' : ''
                          }`}
                        >
                          {item.label}
                        </span>
                      </span>
                      <span className={`flex items-center gap-1.5 shrink-0 ${sidebarCollapsed ? 'md:hidden' : ''}`}>
                        {showLock && (
                          <Lock
                            className={`w-3 h-3 ${
                              active ? 'text-[var(--accent-ink)]' : 'text-[var(--text-dim)]'
                            }`}
                          />
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            ))}
          </nav>

          {/* Bottom User Summary in Sidebar */}
          <div
            className={`p-3 border-t border-[var(--border-subtle)] shrink-0 ${
              sidebarCollapsed ? 'md:hidden' : ''
            }`}
          >
            {isLoggedIn && account ? (
              <button
                type="button"
                onClick={() => navigateTo('profile')}
                className="w-full flex items-center gap-2.5 p-2 rounded-lg hover:bg-[var(--btn-ghost-bg)] transition-colors text-left"
              >
                <div className="w-8 h-8 rounded-lg bg-[var(--surface-light)] text-[var(--surface-light-ink)] flex items-center justify-center shrink-0">
                  <AvatarIcon badge={account.user.avatar_badge} className="w-4 h-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-[var(--text-primary)] truncate">
                    {account.user.full_name}
                  </p>
                  <p className="text-[11px] text-[var(--accent)] truncate font-mono tabular-nums">
                    Lv.{activeLevelInfo.level} · {activeLevelInfo.title}
                  </p>
                </div>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  openAuthModal('signup');
                }}
                className="cp-btn-light w-full py-2.5 px-3 rounded-lg text-xs font-bold"
              >
                Sign Up Free — Unlock All
              </button>
            )}
          </div>
        </aside>

        {/* Main Viewport Column */}
        <div className="relative z-10 flex-1 min-w-0 flex flex-col">
          {/* Sticky Topbar */}
          <header className="sticky top-0 z-30 h-15 bg-[var(--bg-topbar)] backdrop-blur-md border-b border-[var(--border-subtle)] px-3 sm:px-4 lg:px-6 flex items-center justify-between gap-3">
            {/* Left: Mobile menu + Global Search */}
            <div className="flex items-center gap-2.5 flex-1 min-w-0 max-w-md">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="md:hidden inline-flex items-center justify-center p-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-strong)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] transition-colors shrink-0"
                aria-label="Open navigation menu"
                aria-expanded={mobileMenuOpen}
              >
                <Menu className="w-5 h-5" />
              </button>

              <div ref={searchWrapRef} className="relative flex-1 min-w-0">
                <Search className="w-4 h-4 text-[var(--text-dim)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={globalQuery}
                  onFocus={() => setSearchFocused(true)}
                  onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
                  onChange={(e) => setGlobalQuery(e.target.value)}
                  placeholder="Search topics, syntax, or interview questions..."
                  className="cp-input w-full pl-9 pr-3 py-1.5 rounded-lg text-xs placeholder:text-[var(--text-dim)]"
                />

                {searchFocused && globalQuery.trim().length >= 2 && (
                  <div className="absolute left-0 right-0 top-full mt-1.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-strong)] shadow-2xl overflow-hidden z-50">
                    {searchResults.length === 0 ? (
                      <div className="p-4 text-xs text-[var(--text-muted)] text-center">
                        No matching topics, syntax, or questions found.
                      </div>
                    ) : (
                      <div className="divide-y divide-[var(--border-subtle)] max-h-80 overflow-y-auto">
                        {searchResults.map((res) => (
                          <button
                            key={res.id}
                            type="button"
                            onMouseDown={(e) => {
                              e.preventDefault();
                              res.onSelect();
                            }}
                            className="w-full px-3.5 py-2.5 text-left hover:bg-[var(--bg-surface-hover)] transition-colors flex items-center justify-between gap-3"
                          >
                            <div className="min-w-0">
                              <p className="text-xs font-medium text-[var(--text-primary)] truncate">
                                {res.title}
                              </p>
                              <p className="text-[11px] text-[var(--text-muted)] truncate">
                                {res.subtitle}
                              </p>
                            </div>
                            <span className="text-[11px] font-mono text-[var(--text-dim)] shrink-0">
                              {res.kind}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Right: Live Gamification Readout + Theme Switcher + Auth Controls */}
            <div className="flex items-center gap-2.5 lg:gap-3.5 shrink-0">
              <div className="hidden lg:flex items-center gap-3 text-xs font-mono tabular-nums text-[var(--text-muted)]">
                <span className="inline-flex items-center gap-1" title="Daily Streak">
                  <Flame className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                  <span className="text-[var(--text-primary)]">{activeStreak}d</span>
                </span>
                <span className="text-[var(--border-strong)]">/</span>
                <span className="inline-flex items-center gap-1.5" title="Total XP">
                  <span
                    className="w-1.5 h-1.5 rounded-full bg-[var(--accent)]"
                    aria-hidden="true"
                  />
                  <span className="text-[var(--text-primary)]">{activeXp} XP</span>
                </span>
                <span className="text-[var(--border-strong)]">/</span>
                <span className="inline-flex items-center gap-1" title="Current Level">
                  <Trophy className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                  <span className="text-[var(--text-primary)]">Lv.{activeLevelInfo.level}</span>
                </span>
              </div>

              {/* 50/25/25 Theme Preset Switcher */}
              <div ref={themeMenuRef} className="relative">
                <button
                  type="button"
                  onClick={() => setThemeMenuOpen((v) => !v)}
                  className="cp-btn-ghost inline-flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs whitespace-nowrap"
                  title="Switch 50/25/25 workspace color theme"
                  aria-expanded={themeMenuOpen}
                >
                  <Palette className="w-3.5 h-3.5 text-[var(--accent)]" />
                  <span className="hidden sm:inline text-[var(--text-primary)] font-medium">
                    {activePreset.shortName}
                  </span>
                </button>

                {themeMenuOpen && (
                  <div className="absolute right-0 top-full mt-1.5 w-56 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-strong)] shadow-2xl p-1.5 z-50">
                    <p className="px-2.5 py-1.5 text-[10px] font-mono uppercase tracking-[0.12em] text-[var(--text-dim)]">
                      50 / 25 / 25 Ratio Theme
                    </p>
                    {THEME_PRESETS.map((preset) => {
                      const selected = theme === preset.id;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => {
                            setTheme(preset.id);
                            setThemeMenuOpen(false);
                          }}
                          className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-xs transition-colors ${
                            selected
                              ? 'bg-[var(--btn-ghost-hover)] text-[var(--text-primary)] font-semibold'
                              : 'text-[var(--text-secondary)] hover:bg-[var(--btn-ghost-bg)]'
                          }`}
                        >
                          <span className="flex items-center gap-2 min-w-0">
                            <span
                              className="flex items-center overflow-hidden rounded-xs border border-white/20 shrink-0 w-8 h-3"
                              title="50% / 25% / 25% color proportion"
                            >
                              <span className="w-1/2 h-full" style={{ backgroundColor: preset.canvas }} />
                              <span className="w-1/4 h-full" style={{ backgroundColor: preset.light }} />
                              <span className="w-1/4 h-full" style={{ backgroundColor: preset.accent }} />
                            </span>
                            <span className="truncate">{preset.name}</span>
                          </span>
                          {selected && <Check className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {isLoggedIn && account ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => navigateTo('profile')}
                    className="cp-btn-ghost inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap"
                  >
                    <AvatarIcon badge={account.user.avatar_badge} className="w-3.5 h-3.5" />
                    <span className="max-w-[90px] sm:max-w-[120px] truncate">
                      {account.user.full_name}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void logout()}
                    title="Log Out"
                    className="cp-btn-ghost p-2 rounded-lg hover:bg-rose-500/15 hover:text-rose-300"
                    aria-label="Log Out"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <button
                    type="button"
                    onClick={() => openAuthModal('login')}
                    className="px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--btn-ghost-bg)] whitespace-nowrap transition-colors"
                  >
                    Log In
                  </button>
                  <button
                    type="button"
                    onClick={() => openAuthModal('signup')}
                    className="cp-btn-primary px-3 sm:px-4 py-1.5 rounded-lg font-semibold text-xs whitespace-nowrap"
                  >
                    Sign Up Free
                  </button>
                </div>
              )}
            </div>
          </header>

          {/* High-Contrast Yellow Guest Preview Banner (25% Yellow Ribbon) */}
          {!isLoggedIn && (
            <div className="bg-[var(--accent)] text-[var(--accent-ink)] border-b border-[var(--accent-surface-border)] px-4 lg:px-6 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
              <p className="text-[var(--accent-ink)]/90 font-medium">
                <strong className="font-bold text-[var(--accent-ink)]">Guest Mode: Limited Preview</strong> — Log In or Sign Up (Free) to unlock all 22 lessons, unlimited runs, AI Tutor, and permanent progress saving.
              </p>
              <div className="flex items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => openAuthModal('login')}
                  className="text-[var(--accent-ink)] hover:underline font-semibold whitespace-nowrap"
                >
                  Log In
                </button>
                <button
                  type="button"
                  onClick={() => openAuthModal('signup')}
                  className="cp-btn-dark px-3 py-1 rounded-md text-xs font-bold whitespace-nowrap"
                >
                  Sign Up Free
                </button>
              </div>
            </div>
          )}

          {/* Active Learning Module Content */}
          <main className="flex-1 w-full max-w-[1320px] mx-auto px-4 lg:px-8 py-6 lg:py-8">
            {section === 'dashboard' && (
              <DashboardView
                onNavigate={navigateTo}
                onOpenTopic={handleOpenTopic}
                onOpenCodeInPlayground={handleOpenInPlayground}
              />
            )}

            {section === 'roadmap' && (
              <RoadmapView
                activeTopicId={activeTopicId}
                onSelectTopic={setActiveTopicId}
                onVisualizeCode={handleVisualizeCode}
                onAskTutor={handleAskTutor}
              />
            )}

            {section === 'visualizer' && <VisualizerView initialCode={visualizerCode} />}

            {section === 'playground' && (
              <PlaygroundView
                key={playgroundIncoming?.nonce ?? 'default'}
                incomingCode={playgroundIncoming?.code}
                incomingTitle={playgroundIncoming?.title}
                onVisualizeCode={handleVisualizeCode}
                onAskTutor={handleAskTutor}
              />
            )}

            {section === 'cheatsheet' && (
              <CheatsheetView
                initialSearch={cheatsheetSearch}
                onTryInPlayground={handleOpenInPlayground}
              />
            )}

            {section === 'games' && <GamesView />}

            {section === 'practice' && <PracticeArenaView />}

            {section === 'tests' && <TestSeriesView />}

            {section === 'interview' && (
              <InterviewPrepView initialSearch={interviewSearch} />
            )}

            {section === 'careers' && <CareersView />}

            {section === 'tutor' && (
              <TutorView
                contextPrefill={tutorPrefill}
                onClearPrefill={() => setTutorPrefill(null)}
                onTryCodeInPlayground={handleOpenInPlayground}
              />
            )}

            {section === 'progress' && <ProgressView />}

            {section === 'profile' && (
              <ProfileView onOpenCodeInPlayground={handleOpenInPlayground} />
            )}
          </main>

          {/* Project Attribution Footer */}
          <footer className="border-t border-[var(--border-subtle)] px-4 lg:px-8 py-5 text-xs text-[var(--text-muted)]">
            <div className="max-w-[1320px] mx-auto flex flex-col gap-2">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <p className="text-[var(--text-primary)] font-semibold">
                  {PROJECT_INFO.departmentName} — {PROJECT_INFO.collegeName} ({PROJECT_INFO.university})
                </p>
                <p className="text-[var(--accent)] font-semibold">
                  {PROJECT_INFO.groupNumber} · {PROJECT_INFO.teamName} · Guide: {PROJECT_INFO.guideName}
                </p>
              </div>
              <p className="text-[var(--text-dim)] font-mono text-[11px]">
                Members &amp; USNs:{' '}
                {PROJECT_INFO.members.map((m) => `${m.name} (${m.usn})`).join(' · ')}
              </p>
            </div>
          </footer>
        </div>
      </div>

      <AuthModal />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <CodePathShell />
      </AuthProvider>
    </ThemeProvider>
  );
}
