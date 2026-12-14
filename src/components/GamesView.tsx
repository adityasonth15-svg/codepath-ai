import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Gamepad2,
  Lock,
  RotateCcw,
  Trophy,
  XCircle,
} from 'lucide-react';
import { CODE_GAMES, type GameModeId } from '../data/challengesAndPrep';
import { useAuth } from '../context/AuthContext';
import { PythonCodeBlock } from './CodeDisplay';

export function GamesView() {
  const { isLoggedIn, openAuthModal, recordGameResult } = useAuth();
  const [selectedModeId, setSelectedModeId] = useState<GameModeId>('predict_output');
  const [qIndex, setQIndex] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [xpEarned, setXpEarned] = useState(0);
  const [finished, setFinished] = useState(false);

  const mode = CODE_GAMES.find((m) => m.id === selectedModeId) ?? CODE_GAMES[0];
  const activeQuestions = isLoggedIn
    ? mode.questions
    : mode.questions.slice(0, mode.guestQuestionLimit);
  const currentQ = activeQuestions[qIndex];

  const switchMode = (id: GameModeId) => {
    const target = CODE_GAMES.find((m) => m.id === id);
    if (!target) return;
    if (!isLoggedIn && !target.guestAllowed) {
      openAuthModal(
        'signup',
        `Sign up free to play "${target.name}" and unlock all 6 Code Game modes!`
      );
      return;
    }
    setSelectedModeId(id);
    setQIndex(0);
    setSelectedOpt(null);
    setScore(0);
    setXpEarned(0);
    setFinished(false);
  };

  const handleSelectOption = (optIdx: number) => {
    if (selectedOpt !== null || !currentQ) return;
    setSelectedOpt(optIdx);
    if (optIdx === currentQ.correctIndex) {
      setScore((s) => s + 1);
      setXpEarned((x) => x + currentQ.xp);
    }
  };

  const handleNext = async () => {
    if (qIndex + 1 >= activeQuestions.length) {
      setFinished(true);
      await recordGameResult(mode.name, score, activeQuestions.length, xpEarned);
    } else {
      setQIndex((i) => i + 1);
      setSelectedOpt(null);
    }
  };

  const handleRestart = () => {
    setQIndex(0);
    setSelectedOpt(null);
    setScore(0);
    setXpEarned(0);
    setFinished(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)] tracking-[-0.025em]">
            Code Games
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            6 rapid-fire Python challenges to sharpen mental tracing, bug spotting, and syntax recall.
          </p>
        </div>
        <div className="cp-card-light px-3.5 py-2 rounded-lg text-xs font-mono tabular-nums font-semibold">
          Score:{' '}
          <span className="font-extrabold">
            {score}/{activeQuestions.length}
          </span>{' '}
          ·{' '}
          <span className="px-1.5 py-0.5 rounded-xs bg-[var(--accent)] text-[var(--accent-ink)] font-bold">
            +{xpEarned} XP
          </span>
        </div>
      </div>

      {/* Mode Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {CODE_GAMES.map((g) => {
          const locked = !isLoggedIn && !g.guestAllowed;
          const active = g.id === selectedModeId;
          return (
            <button
              key={g.id}
              type="button"
              onClick={() => switchMode(g.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs whitespace-nowrap transition-colors border ${
                active
                  ? 'bg-[var(--accent)] border-[var(--accent)] text-[var(--accent-ink)] font-bold'
                  : locked
                  ? 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-dim)] font-medium'
                  : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] font-medium'
              }`}
            >
              {locked && <Lock className="w-3 h-3" />}
              <span>{g.name}</span>
            </button>
          );
        })}
      </div>

      {/* Active Challenge Stage */}
      <div className="cp-card rounded-xl p-6 max-w-3xl space-y-5">
        {finished ? (
          <div className="py-6 text-center space-y-4">
            <div className="w-12 h-12 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-primary)] mx-auto">
              <Trophy className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h2 className="text-xl font-bold text-[var(--text-primary)]">
                {mode.name} Complete
              </h2>
              <p className="text-sm text-[var(--text-muted)]">
                You scored{' '}
                <strong className="font-mono tabular-nums text-[var(--text-primary)]">
                  {score} / {activeQuestions.length}
                </strong>{' '}
                and earned{' '}
                <strong className="font-mono tabular-nums text-[var(--text-primary)]">
                  +{xpEarned} XP
                </strong>
                .
              </p>
            </div>

            {!isLoggedIn && (
              <div className="p-3.5 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs text-[var(--text-secondary)] max-w-md mx-auto">
                Guest preview is limited to 2 questions in the first 2 modes. Sign up free to unlock all 30 questions across 6 game modes and save your game history.
              </div>
            )}

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={handleRestart}
                className="cp-btn-ghost inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Play Again</span>
              </button>
              {!isLoggedIn && (
                <button
                  type="button"
                  onClick={() =>
                    openAuthModal('signup', 'Unlock all 6 Code Games and save scores to your profile.')
                  }
                  className="cp-btn-primary px-4 py-2 rounded-lg text-xs"
                >
                  Sign Up Free
                </button>
              )}
            </div>
          </div>
        ) : currentQ ? (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border-subtle)] text-xs">
              <div className="flex items-center gap-2 text-[var(--text-muted)]">
                <Gamepad2 className="w-4 h-4 text-[var(--text-dim)]" />
                <span className="font-semibold text-[var(--text-primary)]">{mode.name}</span>
                <span>·</span>
                <span className="font-mono tabular-nums">
                  Question {qIndex + 1} of {activeQuestions.length}
                </span>
              </div>
              <div className="text-[var(--text-dim)] font-mono tabular-nums">
                {currentQ.difficulty} · <span className="text-[var(--text-secondary)]">+{currentQ.xp} XP</span>
              </div>
            </div>

            <h2 className="text-base font-semibold text-[var(--text-primary)]">{currentQ.prompt}</h2>

            <PythonCodeBlock code={currentQ.code} showCopy={false} />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {currentQ.options.map((opt, idx) => {
                const isSelected = selectedOpt === idx;
                const isCorrect = idx === currentQ.correctIndex;
                let style =
                  'bg-[var(--bg-canvas)] border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-hover)]';

                if (selectedOpt !== null) {
                  if (isCorrect) {
                    style = 'bg-emerald-500/12 border-emerald-400/50 text-emerald-200';
                  } else if (isSelected) {
                    style = 'bg-rose-500/12 border-rose-500/50 text-rose-200';
                  } else {
                    style = 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] text-[var(--text-dim)]';
                  }
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={selectedOpt !== null}
                    onClick={() => handleSelectOption(idx)}
                    className={`text-left px-4 py-3 rounded-lg border text-xs font-mono transition-colors flex items-center justify-between gap-2 ${style}`}
                  >
                    <span>
                      <span className="text-[var(--text-dim)] mr-2">
                        {String.fromCharCode(65 + idx)}.
                      </span>
                      {opt}
                    </span>
                    {selectedOpt !== null && isCorrect && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    )}
                    {selectedOpt !== null && isSelected && !isCorrect && (
                      <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            {selectedOpt !== null && (
              <div className="p-4 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] space-y-3">
                <p
                  className={`text-xs font-semibold ${
                    selectedOpt === currentQ.correctIndex ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {selectedOpt === currentQ.correctIndex
                    ? `Correct! +${currentQ.xp} XP`
                    : 'Not quite right — review the explanation below'}
                </p>
                <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                  {currentQ.explanation}
                </p>
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => void handleNext()}
                    className="cp-btn-primary inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs"
                  >
                    <span>
                      {qIndex + 1 >= activeQuestions.length ? 'Finish & Save Score' : 'Next Question'}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </>
        ) : null}
      </div>
    </div>
  );
}
