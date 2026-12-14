import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Layers,
  Lock,
  RotateCcw,
  Search,
  Shuffle,
  Trophy,
  XCircle,
} from 'lucide-react';
import {
  INTERVIEW_QUESTIONS,
  PRACTICE_MCQS,
  type InterviewCategory,
  type PracticeMCQ,
} from '../data/challengesAndPrep';
import { useAuth } from '../context/AuthContext';
import { PythonCodeBlock } from './CodeDisplay';

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// ── Practice Arena (Adaptive MCQs) ───────────────────────────────────────────
export function PracticeArenaView() {
  const { isLoggedIn, account, guest, openAuthModal, recordQuizResult } = useAuth();
  const [difficulty, setDifficulty] = useState<'All' | 'Easy' | 'Medium' | 'Hard'>(
    isLoggedIn ? 'All' : 'Easy'
  );
  const [quizList, setQuizList] = useState<PracticeMCQ[]>(() => {
    const pool = isLoggedIn
      ? PRACTICE_MCQS
      : PRACTICE_MCQS.filter((q) => q.difficulty === 'Easy').slice(0, 5);
    return shuffleArray(pool);
  });
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [finished, setFinished] = useState(false);

  const startQuiz = (nextDiff: 'All' | 'Easy' | 'Medium' | 'Hard') => {
    if (!isLoggedIn && (nextDiff === 'Medium' || nextDiff === 'Hard' || nextDiff === 'All')) {
      openAuthModal(
        'signup',
        'Sign up free to unlock Medium & Hard Python MCQs and track your best Practice Arena score.'
      );
      return;
    }
    setDifficulty(nextDiff);
    const pool = PRACTICE_MCQS.filter((q) =>
      nextDiff === 'All' ? true : q.difficulty === nextDiff
    );
    const limited = isLoggedIn ? pool : pool.slice(0, 5);
    setQuizList(shuffleArray(limited));
    setIndex(0);
    setSelected(null);
    setCorrectCount(0);
    setFinished(false);
  };

  const current = quizList[index];
  const bestScore = isLoggedIn ? account!.progress.best_quiz_score : guest.best_quiz_score;
  const attempts = isLoggedIn ? account!.progress.quiz_attempts : guest.quiz_attempts;

  const handleChoose = (optIdx: number) => {
    if (selected !== null || !current) return;
    setSelected(optIdx);
    if (optIdx === current.correctIndex) {
      setCorrectCount((c) => c + 1);
    }
  };

  const handleNext = async () => {
    if (index + 1 >= quizList.length) {
      setFinished(true);
      await recordQuizResult(correctCount, quizList.length);
    } else {
      setIndex((i) => i + 1);
      setSelected(null);
    }
  };

  const scorePct = quizList.length > 0 ? Math.round((correctCount / quizList.length) * 100) : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)] tracking-[-0.025em]">
            Practice Arena
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            24 curated Python multiple-choice questions randomized per session with instant explanations.
          </p>
        </div>

        <div className="cp-card-light px-3.5 py-2 rounded-lg text-xs font-mono tabular-nums font-semibold">
          Attempts: <span className="font-extrabold">{attempts}</span> · Best:{' '}
          <span className="px-1.5 py-0.5 rounded-xs bg-[var(--accent)] text-[var(--accent-ink)] font-bold">
            {bestScore}%
          </span>
        </div>
      </div>

      {/* Difficulty Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] w-fit">
          {(['All', 'Easy', 'Medium', 'Hard'] as const).map((d) => {
            const locked = !isLoggedIn && d !== 'Easy';
            return (
              <button
                key={d}
                type="button"
                onClick={() => startQuiz(d)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs whitespace-nowrap transition-colors ${
                  difficulty === d
                    ? 'bg-[var(--accent)] text-[var(--accent-ink)] font-bold'
                    : locked
                    ? 'text-[var(--text-dim)] hover:text-[var(--text-muted)] font-medium'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] font-medium'
                }`}
              >
                {locked && <Lock className="w-3 h-3" />}
                <span>{d}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => startQuiz(isLoggedIn ? difficulty : 'Easy')}
          className="cp-btn-light inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs"
        >
          <Shuffle className="w-3.5 h-3.5" />
          <span>New Shuffled Set</span>
        </button>
      </div>

      {/* Quiz Card */}
      <div className="cp-card rounded-xl p-6 max-w-3xl space-y-5">
        {finished ? (
          <div className="py-6 text-center space-y-4">
            <div className="w-12 h-12 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-primary)] mx-auto">
              <Trophy className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h2 className="text-xl font-bold text-[var(--text-primary)]">Practice Report</h2>
              <p className="text-sm text-[var(--text-muted)]">
                Accuracy:{' '}
                <strong className="font-mono tabular-nums text-[var(--text-primary)]">
                  {scorePct}%
                </strong>{' '}
                ({correctCount} of {quizList.length} correct)
              </p>
            </div>
            <p className="text-xs text-[var(--text-muted)] max-w-md mx-auto">
              {scorePct >= 80
                ? 'Strong mastery. Try stepping up to Hard questions or tackling Interview Prep coding problems.'
                : 'Good practice. Review the topics you missed in the Python Roadmap Studio and retake a shuffled set.'}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => startQuiz(isLoggedIn ? difficulty : 'Easy')}
                className="cp-btn-primary inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Retake Quiz</span>
              </button>
              {!isLoggedIn && (
                <button
                  type="button"
                  onClick={() =>
                    openAuthModal('signup', 'Unlock Medium & Hard MCQs and save quiz history permanently.')
                  }
                  className="cp-btn-ghost px-4 py-2 rounded-lg text-xs font-medium"
                >
                  Unlock All 24 Questions
                </button>
              )}
            </div>
          </div>
        ) : current ? (
          <>
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--border-subtle)] text-xs text-[var(--text-muted)]">
              <span className="font-mono tabular-nums">
                Question {index + 1} / {quizList.length} · {current.topic} · {current.difficulty}
              </span>
              <span className="font-mono tabular-nums text-[var(--text-primary)]">
                Correct: {correctCount}
              </span>
            </div>

            <h2 className="text-base font-semibold text-[var(--text-primary)] leading-snug">
              {current.question}
            </h2>

            {current.code && <PythonCodeBlock code={current.code} showCopy={false} />}

            <div className="space-y-2.5">
              {current.options.map((opt, idx) => {
                const isSelected = selected === idx;
                const isCorrect = idx === current.correctIndex;
                let style =
                  'bg-[var(--bg-canvas)] border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-hover)]';
                if (selected !== null) {
                  if (isCorrect) style = 'bg-emerald-500/12 border-emerald-400/50 text-emerald-200';
                  else if (isSelected) style = 'bg-rose-500/12 border-rose-500/50 text-rose-200';
                  else style = 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] text-[var(--text-dim)]';
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={selected !== null}
                    onClick={() => handleChoose(idx)}
                    className={`w-full text-left px-4 py-3 rounded-lg border text-xs transition-colors flex items-center justify-between gap-3 ${style}`}
                  >
                    <span className="font-mono">
                      <span className="text-[var(--text-dim)] mr-2">
                        {String.fromCharCode(65 + idx)}.
                      </span>
                      {opt}
                    </span>
                    {selected !== null && isCorrect && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    )}
                    {selected !== null && isSelected && !isCorrect && (
                      <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            {selected !== null && (
              <div className="p-4 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] space-y-3">
                <p
                  className={`text-xs font-semibold ${
                    selected === current.correctIndex ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {selected === current.correctIndex ? 'Correct' : 'Incorrect'}
                </p>
                <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                  {current.explanation}
                </p>
                <button
                  type="button"
                  onClick={() => void handleNext()}
                  className="cp-btn-primary inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs"
                >
                  <span>{index + 1 >= quizList.length ? 'View Summary' : 'Next Question'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </>
        ) : null}
      </div>
    </div>
  );
}

// ── Python Interview Preparation ─────────────────────────────────────────────
export function InterviewPrepView({
  initialSearch = '',
}: {
  initialSearch?: string;
}) {
  const { isLoggedIn, openAuthModal } = useAuth();
  const [category, setCategory] = useState<'All' | InterviewCategory>('All');
  const [search, setSearch] = useState(initialSearch);
  const [expandedId, setExpandedId] = useState<string | null>(INTERVIEW_QUESTIONS[0].id);

  const [flashcardMode, setFlashcardMode] = useState(false);
  const [cardIdx, setCardIdx] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [knewCount, setKnewCount] = useState(0);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return INTERVIEW_QUESTIONS.filter((item) => {
      if (category !== 'All' && item.category !== category) return false;
      if (
        q &&
        !item.question.toLowerCase().includes(q) &&
        !item.answer.toLowerCase().includes(q) &&
        !item.tags.some((t) => t.toLowerCase().includes(q))
      ) {
        return false;
      }
      return true;
    });
  }, [category, search]);

  if (!isLoggedIn) {
    return (
      <div className="cp-card rounded-xl p-8 max-w-2xl space-y-4">
        <div className="w-11 h-11 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-primary)]">
          <Lock className="w-5 h-5" />
        </div>
        <h1 className="text-xl font-bold text-[var(--text-primary)] tracking-tight">
          Python Interview Preparation &amp; Flashcard Self-Test
        </h1>
        <p className="text-sm text-[var(--text-muted)] leading-relaxed">
          Log in or create a free student account to access all 24 curated technical interview Q&amp;As across Basic Python, Intermediate, Advanced, and Placement Coding Problems—plus the interactive Self-Test Flashcard Quiz Mode.
        </p>
        <div className="flex flex-wrap gap-3 pt-1">
          <button
            type="button"
            onClick={() =>
              openAuthModal('signup', 'Create a free account to unlock Full Interview Prep & Self-Test Flashcards.')
            }
            className="cp-btn-primary px-5 py-2.5 rounded-lg text-xs"
          >
            Sign Up Free
          </button>
          <button
            type="button"
            onClick={() => openAuthModal('login')}
            className="cp-btn-ghost px-4 py-2.5 rounded-lg font-medium text-xs"
          >
            Log In
          </button>
        </div>
      </div>
    );
  }

  const currentCard = filtered[cardIdx] ?? filtered[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)] tracking-[-0.025em]">
            Python Interview Preparation
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            24 placement-ready Python questions with crisp answers, code solutions, and an active recall flashcard mode.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setFlashcardMode((v) => !v);
            setCardIdx(0);
            setRevealed(false);
            setKnewCount(0);
          }}
          className="cp-btn-primary inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs whitespace-nowrap shrink-0"
        >
          <Layers className="w-3.5 h-3.5" />
          <span>{flashcardMode ? 'Back to Study List' : 'Self-Test Flashcard Mode'}</span>
        </button>
      </div>

      {/* Category Filter + Search */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] w-fit">
          {(
            ['All', 'Basic Python', 'Intermediate', 'Advanced', 'Coding Problems'] as const
          ).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setCategory(cat);
                setCardIdx(0);
                setRevealed(false);
              }}
              className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                category === cat
                  ? 'bg-[var(--btn-ghost-bg)] text-[var(--text-primary)] border border-[var(--border-subtle)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] border border-transparent'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="w-4 h-4 text-[var(--text-dim)] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search topic or tag (e.g. GIL, Two Sum)..."
            className="cp-input w-full pl-9 pr-3 py-2 rounded-lg text-xs"
          />
        </div>
      </div>

      {flashcardMode ? (
        currentCard ? (
          <div className="cp-card rounded-xl p-6 max-w-3xl space-y-5">
            <div className="flex items-center justify-between text-xs text-[var(--text-muted)] font-mono tabular-nums pb-3 border-b border-[var(--border-subtle)]">
              <span>
                Flashcard {cardIdx + 1} / {filtered.length} · {currentCard.category}
              </span>
              <span className="text-[var(--text-primary)]">Confident: {knewCount}</span>
            </div>

            <div className="py-4 space-y-4">
              <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                {currentCard.question}
              </h2>
              <p className="text-xs text-[var(--text-dim)]">
                Tags: {currentCard.tags.join(' · ')}
              </p>

              {!revealed ? (
                <button
                  type="button"
                  onClick={() => setRevealed(true)}
                  className="cp-btn-primary px-5 py-2.5 rounded-lg text-xs"
                >
                  Reveal Answer
                </button>
              ) : (
                <div className="space-y-4 pt-3 border-t border-[var(--border-subtle)]">
                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                    {currentCard.answer}
                  </p>
                  {currentCard.codeSnippet && (
                    <PythonCodeBlock code={currentCard.codeSnippet} showLineNumbers={false} />
                  )}
                  <div className="flex flex-wrap items-center gap-2.5 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setKnewCount((k) => k + 1);
                        setRevealed(false);
                        setCardIdx((i) => (i + 1) % filtered.length);
                      }}
                      className="cp-btn-primary px-4 py-2 rounded-lg text-xs"
                    >
                      I Knew This — Next Card
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setRevealed(false);
                        setCardIdx((i) => (i + 1) % filtered.length);
                      }}
                      className="cp-btn-ghost px-4 py-2 rounded-lg text-xs font-medium"
                    >
                      Needs Review — Next Card
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          <p className="text-xs text-[var(--text-muted)]">No questions match this filter.</p>
        )
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => {
            const open = expandedId === item.id;
            return (
              <div key={item.id} className="cp-card rounded-xl overflow-hidden">
                <button
                  type="button"
                  onClick={() => setExpandedId(open ? null : item.id)}
                  className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left hover:bg-[var(--bg-surface-hover)] transition-colors"
                >
                  <div className="space-y-1 min-w-0">
                    <p className="text-xs text-[var(--text-dim)]">
                      {item.category} · {item.tags.join(' · ')}
                    </p>
                    <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                      {item.question}
                    </h3>
                  </div>
                  {open ? (
                    <ChevronUp className="w-4 h-4 text-[var(--text-dim)] shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-[var(--text-dim)] shrink-0" />
                  )}
                </button>

                {open && (
                  <div className="px-5 pb-5 pt-2 border-t border-[var(--border-subtle)] space-y-3">
                    <p className="text-sm text-[var(--text-muted)] leading-relaxed">{item.answer}</p>
                    {item.codeSnippet && (
                      <PythonCodeBlock code={item.codeSnippet} showLineNumbers={false} />
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
