import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  Bot,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Clock,
  Code2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Play,
  RotateCcw,
  Send,
  ShieldAlert,
  Sparkles,
  Timer,
  Trophy,
  X,
  XCircle,
} from 'lucide-react';
import {
  ALL_CODING_PROBLEMS,
  CODING_TEST_TRACKS,
  type CodingProblem,
  type CodingTestTrack,
} from '../data/testSeries';
import { useAuth } from '../context/AuthContext';
import {
  evaluatePythonTestCases,
  getPyodideStatus,
  subscribePyodideStatus,
  type PyodideStatus,
} from '../lib/pyodideRunner';
import type { CodeReviewAnalysis, TestCaseEvalResult } from '../types';
import { PythonCodeBlock, PythonCodeEditor } from './CodeDisplay';
import { parseJsonResponse } from '../lib/safeFetchJson';

function formatMMSS(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

interface GradedProblemReport {
  problem: CodingProblem;
  submittedCode: string;
  results: TestCaseEvalResult[];
  passedCount: number;
  totalCount: number;
}

interface ExamSummaryReport {
  testId: string;
  testTitle: string;
  isTimed: boolean;
  timedOut: boolean;
  scorePct: number;
  passedCases: number;
  totalCases: number;
  timeTakenSeconds: number;
  xpEarned: number;
  problems: GradedProblemReport[];
}

export function TestSeriesView() {
  const { isLoggedIn, account, authToken, openAuthModal, recordTestResult } = useAuth();

  // Catalog view state
  const [catalogTab, setCatalogTab] = useState<'series' | 'custom'>('series');
  const [examMode, setExamMode] = useState<'timed' | 'untimed'>('timed');
  const [pendingStartTrack, setPendingStartTrack] = useState<CodingTestTrack | null>(null);

  // Active exam state
  const [activeTrack, setActiveTrack] = useState<CodingTestTrack | null>(null);
  const [activeIsTimed, setActiveIsTimed] = useState(true);
  const [problemIdx, setProblemIdx] = useState(0);
  const [codesByProblem, setCodesByProblem] = useState<Record<string, string>>({});
  const [sampleResultsByProblem, setSampleResultsByProblem] = useState<
    Record<string, TestCaseEvalResult[]>
  >({});
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [runningSample, setRunningSample] = useState(false);
  const [gradingFull, setGradingFull] = useState(false);
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);
  const [pyStatus, setPyStatus] = useState<PyodideStatus>(getPyodideStatus());

  // Scorecard state
  const [report, setReport] = useState<ExamSummaryReport | null>(null);
  const [openRefSolutions, setOpenRefSolutions] = useState<Record<string, boolean>>({});
  const [aiReviews, setAiReviews] = useState<Record<string, CodeReviewAnalysis>>({});
  const [aiReviewLoading, setAiReviewLoading] = useState<Record<string, boolean>>({});
  const [aiReviewError, setAiReviewError] = useState<Record<string, string>>({});

  // Refs to ensure auto-submit on timeout always reads latest state cleanly
  const codesRef = useRef(codesByProblem);
  codesRef.current = codesByProblem;
  const elapsedRef = useRef(elapsedSeconds);
  elapsedRef.current = elapsedSeconds;
  const hasSubmittedRef = useRef(false);

  useEffect(() => subscribePyodideStatus(setPyStatus), []);

  const beginTrack = (track: CodingTestTrack, isTimed: boolean) => {
    const initialCodes: Record<string, string> = {};
    for (const p of track.problems) {
      initialCodes[p.id] = p.starterCode;
    }
    hasSubmittedRef.current = false;
    setPendingStartTrack(null);
    setReport(null);
    setOpenRefSolutions({});
    setAiReviews({});
    setAiReviewError({});
    setActiveTrack(track);
    setActiveIsTimed(isTimed);
    setProblemIdx(0);
    setCodesByProblem(initialCodes);
    setSampleResultsByProblem({});
    setSecondsLeft(track.durationMinutes * 60);
    setElapsedSeconds(0);
    setShowSubmitConfirm(false);
  };

  const launchSingleProblemPractice = (problem: CodingProblem) => {
    if (!isLoggedIn) {
      openAuthModal(
        'signup',
        'Sign up free to practice individual coding problems in Timed or Untimed Custom Mode.'
      );
      return;
    }
    const customTrack: CodingTestTrack = {
      id: `custom_${problem.id}`,
      title: `Practice: ${problem.title}`,
      subtitle: 'Single-problem custom coding practice session',
      tier: problem.difficulty,
      durationMinutes: 10,
      xpReward: problem.points,
      guestAllowed: false,
      problems: [problem],
    };
    setPendingStartTrack(customTrack);
  };

  const submitFullTest = useCallback(
    async (triggeredByTimeout: boolean) => {
      if (!activeTrack || hasSubmittedRef.current) return;
      hasSubmittedRef.current = true;
      setShowSubmitConfirm(false);
      setGradingFull(true);

      const snapshotCodes = { ...codesRef.current };
      const problemReports: GradedProblemReport[] = [];
      let totalPassed = 0;
      let totalCases = 0;

      for (const prob of activeTrack.problems) {
        const submittedCode = snapshotCodes[prob.id] ?? prob.starterCode;
        const evalResults = await evaluatePythonTestCases({
          code: submittedCode,
          functionName: prob.functionName,
          cases: prob.testCases,
        });
        const passedCount = evalResults.filter((r) => r.passed).length;
        totalPassed += passedCount;
        totalCases += evalResults.length;
        problemReports.push({
          problem: prob,
          submittedCode,
          results: evalResults,
          passedCount,
          totalCount: evalResults.length,
        });
      }

      const scorePct = totalCases > 0 ? Math.round((totalPassed / totalCases) * 100) : 0;
      const xpEarned = Math.round((scorePct / 100) * activeTrack.xpReward);
      const timeTakenSeconds = Math.max(1, elapsedRef.current);

      const summary: ExamSummaryReport = {
        testId: activeTrack.id,
        testTitle: activeTrack.title,
        isTimed: activeIsTimed,
        timedOut: triggeredByTimeout,
        scorePct,
        passedCases: totalPassed,
        totalCases,
        timeTakenSeconds,
        xpEarned,
        problems: problemReports,
      };

      await recordTestResult({
        test_id: summary.testId,
        test_title: summary.testTitle,
        score_pct: summary.scorePct,
        passed_cases: summary.passedCases,
        total_cases: summary.totalCases,
        time_taken_seconds: summary.timeTakenSeconds,
        xp_earned: summary.xpEarned,
        submitted_codes: snapshotCodes,
      });

      setGradingFull(false);
      setActiveTrack(null);
      setReport(summary);
    },
    [activeTrack, activeIsTimed, recordTestResult]
  );

  // Live countdown / elapsed timer
  useEffect(() => {
    if (!activeTrack || gradingFull) return;

    const interval = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
      if (activeIsTimed) {
        setSecondsLeft((prev) => {
          if (prev <= 1) {
            window.clearInterval(interval);
            void submitFullTest(true);
            return 0;
          }
          return prev - 1;
        });
      }
    }, 1000);

    return () => window.clearInterval(interval);
  }, [activeTrack, activeIsTimed, gradingFull, submitFullTest]);

  const handleRunSampleTests = async () => {
    if (!activeTrack || runningSample || gradingFull) return;
    const prob = activeTrack.problems[problemIdx];
    const currentCode = codesByProblem[prob.id] ?? prob.starterCode;
    const sampleCases = prob.testCases.filter((tc) => tc.isSample);

    setRunningSample(true);
    const results = await evaluatePythonTestCases({
      code: currentCode,
      functionName: prob.functionName,
      cases: sampleCases,
    });
    setSampleResultsByProblem((prev) => ({ ...prev, [prob.id]: results }));
    setRunningSample(false);
  };

  const handleRequestAiReview = async (probReport: GradedProblemReport) => {
    if (!isLoggedIn) {
      openAuthModal(
        'signup',
        'Sign up free to unlock Gemini AI Post-Test Code Reviews with complexity & Pythonic feedback!'
      );
      return;
    }

    const pid = probReport.problem.id;
    setAiReviewLoading((prev) => ({ ...prev, [pid]: true }));
    setAiReviewError((prev) => ({ ...prev, [pid]: '' }));

    const failedCases = probReport.results.filter((r) => !r.passed);
    const failedSummary = failedCases
      .slice(0, 4)
      .map(
        (f) =>
          `Input(${f.inputDisplay}) -> Expected ${f.expectedDisplay}, Got ${f.actualDisplay}${
            f.error ? ` [Error: ${f.error.split('\n').pop()}]` : ''
          }`
      )
      .join('\n');

    try {
      const res = await fetch('/api/ai/code-review', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          problemTitle: probReport.problem.title,
          problemDescription: `${probReport.problem.description} Params: ${probReport.problem.paramSpec}. Returns: ${probReport.problem.returnSpec}.`,
          code: probReport.submittedCode,
          passedCases: probReport.passedCount,
          totalCases: probReport.totalCount,
          failedSummary,
        }),
      });
      const parsed = await parseJsonResponse<{ review?: CodeReviewAnalysis; error?: string }>(
        res,
        'Unable to fetch AI code review.'
      );
      if (!parsed.ok || !parsed.data?.review) {
        throw new Error(parsed.error || 'Unable to fetch AI code review.');
      }
      setAiReviews((prev) => ({ ...prev, [pid]: parsed.data!.review! }));
    } catch (err) {
      setAiReviewError((prev) => ({
        ...prev,
        [pid]: err instanceof Error ? err.message : 'AI Code Review failed.',
      }));
    } finally {
      setAiReviewLoading((prev) => ({ ...prev, [pid]: false }));
    }
  };

  const bestScoreByTrack = useMemo(() => {
    const map: Record<string, number> = {};
    for (const tr of account?.testResults ?? []) {
      map[tr.test_id] = Math.max(map[tr.test_id] ?? 0, tr.score_pct);
    }
    return map;
  }, [account?.testResults]);

  // Identify the single recommended track for the primary 10% accent CTA
  const recommendedTrackId = useMemo(() => {
    const unlocked = CODING_TEST_TRACKS.filter((t) => isLoggedIn || t.guestAllowed);
    const firstUncompleted = unlocked.find((t) => bestScoreByTrack[t.id] === undefined);
    return (firstUncompleted ?? unlocked[0])?.id ?? null;
  }, [isLoggedIn, bestScoreByTrack]);

  // ── 1. SCORECARD & RESULTS VIEW ────────────────────────────────────────────
  if (report) {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[var(--border-subtle)]">
          <div>
            <p className="text-xs font-mono text-[var(--text-muted)]">
              Assessment Report · {report.isTimed ? 'Strict Timed Exam' : 'Untimed Practice'}
              {report.timedOut ? ' · Auto-Submitted on Timeout' : ''}
            </p>
            <h1 className="text-2xl font-bold text-[var(--text-primary)] mt-0.5 tracking-tight">
              {report.testTitle}
            </h1>
          </div>

          <button
            type="button"
            onClick={() => setReport(null)}
            className="cp-btn-ghost inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Test Series</span>
          </button>
        </div>

        {/* Summary KPI Strip — 50/25/25 Black / White / Yellow */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="cp-card-accent rounded-xl p-5 space-y-1">
            <p className="text-xs font-semibold text-[var(--accent-ink)]/75">Total Score</p>
            <p className="text-3xl font-extrabold font-mono tabular-nums text-[var(--accent-ink)]">
              {report.scorePct}%
            </p>
            <p className="text-xs text-[var(--accent-ink)]/80 font-mono tabular-nums font-medium">
              {report.passedCases}/{report.totalCases} Test Cases Passed
            </p>
          </div>

          <div className="cp-card-light rounded-xl p-5 space-y-1">
            <p className="text-xs font-semibold text-[var(--surface-light-muted)]">Time Taken</p>
            <p className="text-3xl font-extrabold font-mono tabular-nums text-[var(--surface-light-ink)]">
              {formatMMSS(report.timeTakenSeconds)}
            </p>
            <p className="text-xs text-[var(--surface-light-secondary)]">
              {report.timedOut ? 'Timer expired — saved automatically' : 'Submitted before timeout'}
            </p>
          </div>

          <div className="cp-card rounded-xl p-5 space-y-1">
            <div className="flex items-center justify-between">
              <p className="text-xs text-[var(--text-muted)]">XP Earned</p>
              <span className="w-2 h-2 rounded-full bg-[var(--accent)]" aria-hidden="true" />
            </div>
            <p className="text-3xl font-extrabold font-mono tabular-nums text-[var(--accent)]">
              +{report.xpEarned} XP
            </p>
            <p className="text-xs text-[var(--text-secondary)]">
              {isLoggedIn ? 'Saved to your student account' : 'Temporary Guest session XP'}
            </p>
          </div>
        </div>

        {!isLoggedIn && (
          <div className="cp-card rounded-xl p-4 flex flex-wrap items-center justify-between gap-3 text-xs border-[var(--border-strong)]">
            <span className="text-[var(--text-secondary)]">
              Want to unlock all full timed test series, Gemini AI Code Reviews, and permanent score tracking?
            </span>
            <button
              type="button"
              onClick={() =>
                openAuthModal(
                  'signup',
                  'Create a free account to carry over your Guest XP and unlock AI Code Reviews & all coding tests!'
                )
              }
              className="cp-btn-primary px-4 py-2 rounded-lg font-semibold whitespace-nowrap shrink-0"
            >
              Sign Up Free
            </button>
          </div>
        )}

        {/* Problem-by-Problem Breakdown */}
        <div className="space-y-5">
          {report.problems.map((pr, idx) => {
            const allPassed = pr.passedCount === pr.totalCount;
            const refOpen = Boolean(openRefSolutions[pr.problem.id]);
            const review = aiReviews[pr.problem.id];
            const reviewBusy = Boolean(aiReviewLoading[pr.problem.id]);
            const reviewErr = aiReviewError[pr.problem.id];

            return (
              <div key={pr.problem.id} className="cp-card rounded-xl overflow-hidden">
                <div className="px-5 py-4 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs text-[var(--text-muted)] font-mono tabular-nums">
                      Problem {idx + 1} · {pr.problem.difficulty} · {pr.problem.points} pts
                    </p>
                    <h2 className="text-base font-semibold text-[var(--text-primary)]">
                      {pr.problem.title}
                    </h2>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-mono font-semibold tabular-nums ${
                        allPassed ? 'text-emerald-400' : 'text-amber-300'
                      }`}
                    >
                      {allPassed ? (
                        <CheckCircle2 className="w-4 h-4" />
                      ) : (
                        <AlertTriangle className="w-4 h-4" />
                      )}
                      <span>
                        {pr.passedCount}/{pr.totalCount} Cases Passed
                      </span>
                    </span>

                    <button
                      type="button"
                      disabled={reviewBusy}
                      onClick={() => void handleRequestAiReview(pr)}
                      className="cp-btn-ghost inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0"
                    >
                      {reviewBusy ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : !isLoggedIn ? (
                        <Lock className="w-3.5 h-3.5 text-amber-300" />
                      ) : (
                        <Bot className="w-3.5 h-3.5" />
                      )}
                      <span>{reviewBusy ? 'Reviewing...' : 'Get AI Code Review'}</span>
                    </button>
                  </div>
                </div>

                <div className="p-5 space-y-5">
                  {/* Visible & Hidden Test Cases Table */}
                  <div className="overflow-x-auto rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="border-b border-[var(--border-subtle)] text-[var(--text-muted)]">
                          <th className="py-2.5 px-3 font-medium">Case</th>
                          <th className="py-2.5 px-3 font-medium">Input</th>
                          <th className="py-2.5 px-3 font-medium">Expected</th>
                          <th className="py-2.5 px-3 font-medium">Your Output</th>
                          <th className="py-2.5 px-3 text-right font-medium">Result</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--border-subtle)] font-mono">
                        {pr.results.map((tc, tIdx) => (
                          <tr key={tc.id} className="align-top">
                            <td className="py-2.5 px-3 font-sans text-[var(--text-secondary)] whitespace-nowrap">
                              <span className="inline-flex items-center gap-1.5">
                                {tc.isSample ? (
                                  <Eye className="w-3 h-3 text-[var(--text-muted)]" />
                                ) : (
                                  <EyeOff className="w-3 h-3 text-[var(--text-dim)]" />
                                )}
                                <span>
                                  {tc.isSample ? `Sample ${tIdx + 1}` : `Hidden ${tIdx + 1}`}
                                </span>
                              </span>
                            </td>
                            <td className="py-2.5 px-3 text-[var(--text-secondary)] max-w-[220px] break-words">
                              {tc.inputDisplay}
                            </td>
                            <td className="py-2.5 px-3 text-[var(--text-primary)] max-w-[180px] break-words">
                              {tc.expectedDisplay}
                            </td>
                            <td className="py-2.5 px-3 max-w-[220px] break-words">
                              <span className={tc.passed ? 'text-emerald-400' : 'text-rose-400'}>
                                {tc.actualDisplay}
                              </span>
                              {tc.error && (
                                <pre className="mt-1 text-[11px] text-rose-400 whitespace-pre-wrap">
                                  {tc.error}
                                </pre>
                              )}
                            </td>
                            <td className="py-2.5 px-3 text-right whitespace-nowrap font-sans">
                              {tc.passed ? (
                                <span className="inline-flex items-center gap-1 text-emerald-400 font-medium">
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  <span>Passed</span>
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 text-rose-400 font-medium">
                                  <XCircle className="w-3.5 h-3.5" />
                                  <span>{tc.timedOut ? 'Timeout' : 'Failed'}</span>
                                </span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Gemini AI Code Review Error */}
                  {reviewErr && (
                    <div className="flex items-start gap-2 p-3 rounded-lg bg-rose-500/12 border border-rose-500/30 text-xs text-rose-300">
                      <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                      <span>{reviewErr}</span>
                    </div>
                  )}

                  {/* Gemini AI Code Review Panel */}
                  {review && (
                    <div className="rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-strong)] p-4 space-y-3.5">
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[var(--border-subtle)]">
                        <span className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)]">
                          <Sparkles className="w-4 h-4 text-[var(--accent)]" />
                          <span>Gemini AI Code Review</span>
                        </span>
                        <span className="text-xs font-semibold text-[var(--text-primary)]">
                          {review.verdict}
                        </span>
                      </div>

                      <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                        {review.correctness}
                      </p>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                        <div className="p-3 rounded-md bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
                          <p className="text-[var(--text-muted)] font-medium mb-1">Time Complexity</p>
                          <p className="text-[var(--text-primary)] font-mono">
                            {review.timeComplexity}
                          </p>
                        </div>
                        <div className="p-3 rounded-md bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
                          <p className="text-[var(--text-muted)] font-medium mb-1">
                            Space Complexity
                          </p>
                          <p className="text-[var(--text-primary)] font-mono">
                            {review.spaceComplexity}
                          </p>
                        </div>
                      </div>

                      {review.edgeCasesMissed.length > 0 && (
                        <div className="space-y-1 text-xs">
                          <p className="font-semibold text-amber-300">Edge Cases to Watch</p>
                          <ul className="list-disc pl-5 space-y-1 text-[var(--text-secondary)]">
                            {review.edgeCasesMissed.map((ec, i) => (
                              <li key={i}>{ec}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {review.pythonicImprovements.length > 0 && (
                        <div className="space-y-1 text-xs">
                          <p className="font-semibold text-[var(--text-primary)]">
                            Pythonic Improvements
                          </p>
                          <ul className="list-disc pl-5 space-y-1 text-[var(--text-secondary)]">
                            {review.pythonicImprovements.map((imp, i) => (
                              <li key={i}>{imp}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {review.improvedCode && (
                        <div className="space-y-1.5">
                          <p className="text-xs font-semibold text-[var(--text-primary)]">
                            Suggested Clean Python Version
                          </p>
                          <PythonCodeBlock code={review.improvedCode} showLineNumbers={false} />
                        </div>
                      )}
                    </div>
                  )}

                  {/* Optimal Reference Solution Accordion */}
                  <div className="border-t border-[var(--border-subtle)] pt-3">
                    <button
                      type="button"
                      onClick={() =>
                        setOpenRefSolutions((prev) => ({
                          ...prev,
                          [pr.problem.id]: !prev[pr.problem.id],
                        }))
                      }
                      className="inline-flex items-center gap-2 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
                    >
                      {refOpen ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                      <span>
                        {refOpen ? 'Hide Optimal Reference Solution' : 'View Optimal Reference Solution'}
                      </span>
                    </button>

                    {refOpen && (
                      <div className="mt-3">
                        <PythonCodeBlock code={pr.problem.referenceSolution} />
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // ── 2. DISTRACTION-FREE TIMED EXAM ARENA (SPLIT IDE) ───────────────────────
  if (activeTrack) {
    const currentProblem = activeTrack.problems[problemIdx];
    const currentCode = codesByProblem[currentProblem.id] ?? currentProblem.starterCode;
    const sampleCases = currentProblem.testCases.filter((tc) => tc.isSample);
    const sampleResults = sampleResultsByProblem[currentProblem.id] ?? null;

    const getProblemStatus = (p: CodingProblem) => {
      const evals = sampleResultsByProblem[p.id];
      if (evals && evals.length > 0 && evals.every((r) => r.passed)) {
        return 'passed' as const;
      }
      const code = (codesByProblem[p.id] ?? '').trim();
      if (code && code !== p.starterCode.trim()) {
        return 'attempted' as const;
      }
      return 'unattempted' as const;
    };

    const unattemptedCount = activeTrack.problems.filter(
      (p) => getProblemStatus(p) === 'unattempted'
    ).length;

    const timerUrgent = activeIsTimed && secondsLeft < 60;
    const timerWarning = activeIsTimed && secondsLeft >= 60 && secondsLeft < 180;

    return (
      <div className="space-y-4">
        {/* Top Exam Bar */}
        <div className="cp-card rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-sm font-bold text-[var(--text-primary)]">{activeTrack.title}</span>
            <span className="text-[var(--border-strong)]">|</span>
            {/* Problem Progress Tabs */}
            <div className="flex flex-wrap items-center gap-1.5">
              {activeTrack.problems.map((p, idx) => {
                const st = getProblemStatus(p);
                const active = idx === problemIdx;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setProblemIdx(idx)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors border ${
                      active
                        ? 'bg-[var(--btn-ghost-hover)] border-[var(--border-strong)] text-[var(--text-primary)] font-semibold'
                        : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)]'
                    }`}
                  >
                    {active && (
                      <span
                        className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] shrink-0"
                        aria-hidden="true"
                      />
                    )}
                    {st === 'passed' ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    ) : st === 'attempted' ? (
                      <Code2 className="w-3.5 h-3.5 text-amber-300" />
                    ) : (
                      <Circle className="w-3 h-3 text-[var(--text-dim)]" />
                    )}
                    <span>Problem {idx + 1}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {/* Countdown Timer */}
            <div
              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border font-mono text-sm font-semibold tabular-nums ${
                !activeIsTimed
                  ? 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] text-[var(--text-secondary)] text-xs'
                  : timerUrgent
                  ? 'bg-rose-500/15 border-rose-400/50 text-rose-300'
                  : timerWarning
                  ? 'bg-amber-500/15 border-amber-400/45 text-amber-300'
                  : 'bg-[var(--bg-canvas)] border-[var(--border-strong)] text-[var(--text-primary)]'
              }`}
            >
              <Clock className="w-4 h-4" />
              <span>
                {activeIsTimed
                  ? formatMMSS(secondsLeft)
                  : `Practice · ${formatMMSS(elapsedSeconds)}`}
              </span>
              {timerUrgent && <span className="text-[11px] font-sans font-semibold">Urgent</span>}
              {timerWarning && <span className="text-[11px] font-sans font-semibold">Low</span>}
            </div>

            <button
              type="button"
              disabled={gradingFull}
              onClick={() => {
                if (unattemptedCount > 0) {
                  setShowSubmitConfirm(true);
                } else {
                  void submitFullTest(false);
                }
              }}
              className="cp-btn-primary inline-flex items-center gap-1.5 px-4 py-2 rounded-lg disabled:opacity-50 font-semibold text-xs whitespace-nowrap shrink-0"
            >
              {gradingFull ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Send className="w-3.5 h-3.5" />
              )}
              <span>{gradingFull ? 'Grading All Cases...' : 'Submit Full Test'}</span>
            </button>
          </div>
        </div>

        {/* Grading Overlay Banner */}
        {gradingFull && (
          <div className="cp-card rounded-xl p-4 flex items-center gap-3 text-xs text-[var(--text-primary)] border-[var(--border-strong)]">
            <Loader2 className="w-4 h-4 animate-spin text-[var(--accent)] shrink-0" />
            <span>
              Evaluating all submitted solutions against visible and hidden grading test cases...
            </span>
          </div>
        )}

        {/* Split IDE Workspace */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
          {/* Left Pane: Problem Specification (5 cols) */}
          <div className="xl:col-span-5 cp-card rounded-xl p-5 space-y-5 xl:max-h-[700px] xl:overflow-y-auto">
            <div className="space-y-1.5 pb-3 border-b border-[var(--border-subtle)]">
              <p className="text-xs text-[var(--text-muted)] font-mono tabular-nums">
                Problem {problemIdx + 1} of {activeTrack.problems.length} ·{' '}
                <span className="text-[var(--text-primary)]">{currentProblem.difficulty}</span> ·{' '}
                <span>{currentProblem.points} Points</span>
              </p>
              <h2 className="text-lg font-bold text-[var(--text-primary)] tracking-tight">
                {currentProblem.title}
              </h2>
            </div>

            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              {currentProblem.description}
            </p>

            <div className="space-y-2 text-xs">
              <div>
                <span className="font-semibold text-[var(--text-primary)]">Function Signature: </span>
                <code className="text-[var(--text-primary)] font-mono bg-[var(--bg-canvas)] px-1.5 py-0.5 rounded border border-[var(--border-subtle)]">
                  {currentProblem.functionName}(...)
                </code>
              </div>
              <div>
                <span className="font-semibold text-[var(--text-primary)]">Parameters: </span>
                <span className="text-[var(--text-secondary)] font-mono">
                  {currentProblem.paramSpec}
                </span>
              </div>
              <div>
                <span className="font-semibold text-[var(--text-primary)]">Returns: </span>
                <span className="text-[var(--text-secondary)] font-mono">
                  {currentProblem.returnSpec}
                </span>
              </div>
            </div>

            <div className="space-y-1.5">
              <h3 className="text-xs font-semibold text-[var(--text-primary)]">Constraints</h3>
              <ul className="list-disc pl-5 space-y-1 text-xs text-[var(--text-muted)] font-mono">
                {currentProblem.constraints.map((c, idx) => (
                  <li key={idx}>{c}</li>
                ))}
              </ul>
            </div>

            <div className="space-y-3 pt-2 border-t border-[var(--border-subtle)]">
              <h3 className="text-xs font-semibold text-[var(--text-primary)]">
                Sample Test Cases ({sampleCases.length} visible ·{' '}
                {currentProblem.testCases.length - sampleCases.length} hidden on submit)
              </h3>
              {sampleCases.map((tc, sIdx) => (
                <div
                  key={tc.id}
                  className="rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] p-3 space-y-1.5 text-xs font-mono"
                >
                  <p className="text-[var(--text-muted)] font-sans font-medium">
                    Example {sIdx + 1}
                  </p>
                  <p className="text-[var(--text-primary)]">
                    <span className="text-[var(--text-dim)]">Input: </span>
                    {tc.inputDisplay}
                  </p>
                  <p className="text-emerald-400">
                    <span className="text-[var(--text-dim)]">Expected: </span>
                    {JSON.stringify(tc.expected)}
                  </p>
                  {tc.explanation && (
                    <p className="text-[var(--text-muted)] font-sans text-[11px] pt-0.5">
                      {tc.explanation}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Right Pane: Code Editor & Sample Test Runner (7 cols) */}
          <div className="xl:col-span-7 space-y-4">
            <div className="cp-card rounded-xl overflow-hidden relative">
              {(runningSample || gradingFull || pyStatus === 'loading') && (
                <div
                  aria-hidden="true"
                  className="absolute top-0 inset-x-0 h-[2px] overflow-hidden z-20 bg-[var(--bg-canvas)]"
                >
                  <div
                    className="cp-running-beam h-full w-1/3"
                    style={{
                      background:
                        'linear-gradient(90deg, transparent, var(--accent), transparent)',
                    }}
                  />
                </div>
              )}
              <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
                <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                  <span className="font-mono text-[var(--text-primary)]">solution.py</span>
                  <span className="text-[var(--border-strong)]">·</span>
                  <span className="text-[var(--text-muted)]">Auto-saved across tabs</span>
                  {pyStatus === 'loading' && (
                    <span className="inline-flex items-center gap-1 text-amber-300">
                      <Loader2 className="w-3 h-3 animate-spin" />
                      <span>Loading Python runtime...</span>
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={gradingFull}
                    onClick={() => {
                      setCodesByProblem((prev) => ({
                        ...prev,
                        [currentProblem.id]: currentProblem.starterCode,
                      }));
                      setSampleResultsByProblem((prev) => {
                        const copy = { ...prev };
                        delete copy[currentProblem.id];
                        return copy;
                      });
                    }}
                    className="cp-btn-ghost inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs whitespace-nowrap shrink-0"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset Stub</span>
                  </button>

                  <button
                    type="button"
                    disabled={runningSample || gradingFull}
                    onClick={() => void handleRunSampleTests()}
                    className="cp-btn-outline inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg disabled:opacity-50 font-semibold text-xs whitespace-nowrap shrink-0"
                  >
                    {runningSample ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Play className="w-3.5 h-3.5 fill-current" />
                    )}
                    <span>{runningSample ? 'Running...' : 'Run Sample Tests'}</span>
                  </button>
                </div>
              </div>

              <div className="p-4">
                <PythonCodeEditor
                  value={currentCode}
                  onChange={(next) =>
                    setCodesByProblem((prev) => ({ ...prev, [currentProblem.id]: next }))
                  }
                  onRun={() => void handleRunSampleTests()}
                  readOnly={gradingFull}
                  minHeight="310px"
                />
              </div>
            </div>

            {/* Sample Test Results Panel */}
            <div className="cp-card rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[var(--text-primary)]">
                  Sample Test Case Results
                </span>
                {sampleResults && (
                  <span className="font-mono tabular-nums text-[var(--text-secondary)]">
                    {sampleResults.filter((r) => r.passed).length}/{sampleResults.length} Passed
                  </span>
                )}
              </div>

              {!sampleResults ? (
                <p className="text-xs text-[var(--text-muted)]">
                  Click <strong className="text-[var(--text-primary)]">Run Sample Tests</strong> (or press{' '}
                  <kbd className="px-1.5 py-0.5 rounded bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-primary)] font-mono">
                    Ctrl+Enter
                  </kbd>
                  ) to validate your function against the {sampleCases.length} visible sample cases.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {sampleResults.map((res, rIdx) => (
                    <div
                      key={res.id}
                      className={`rounded-lg p-3 border text-xs font-mono space-y-1 ${
                        res.passed
                          ? 'bg-emerald-500/10 border-emerald-500/30'
                          : 'bg-rose-500/10 border-rose-500/30'
                      }`}
                    >
                      <div className="flex items-center justify-between font-sans">
                        <span
                          className={`inline-flex items-center gap-1.5 font-semibold ${
                            res.passed ? 'text-emerald-400' : 'text-rose-400'
                          }`}
                        >
                          {res.passed ? (
                            <CheckCircle2 className="w-3.5 h-3.5" />
                          ) : (
                            <XCircle className="w-3.5 h-3.5" />
                          )}
                          <span>
                            Sample Case {rIdx + 1}:{' '}
                            {res.passed ? 'Passed' : res.timedOut ? 'Timed Out' : 'Failed'}
                          </span>
                        </span>
                        <span className="text-[11px] font-mono text-[var(--text-muted)] tabular-nums">
                          {res.durationMs} ms
                        </span>
                      </div>
                      <p className="text-[var(--text-secondary)]">Input: {res.inputDisplay}</p>
                      <p className="text-emerald-400">Expected: {res.expectedDisplay}</p>
                      <p className={res.passed ? 'text-emerald-300' : 'text-rose-300'}>
                        Your Output: {res.actualDisplay}
                      </p>
                      {res.error && (
                        <pre className="pt-1 text-[11px] text-rose-300 whitespace-pre-wrap">
                          {res.error}
                        </pre>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Unattempted Problems Submit Confirmation Modal */}
        {showSubmitConfirm && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4"
            role="dialog"
            aria-modal="true"
          >
            <div className="w-full max-w-md cp-card rounded-xl border-[var(--border-strong)] p-6 space-y-4 shadow-2xl">
              <div className="flex items-start gap-3">
                <ShieldAlert className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h3 className="text-base font-semibold text-[var(--text-primary)]">
                    Submit Assessment Now?
                  </h3>
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                    You still have{' '}
                    <strong className="text-amber-300">
                      {unattemptedCount} unattempted problem{unattemptedCount > 1 ? 's' : ''}
                    </strong>
                    . Submitting will lock the editor and evaluate all solutions against visible and hidden grading cases.
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowSubmitConfirm(false)}
                  className="cp-btn-ghost px-4 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0"
                >
                  Keep Coding
                </button>
                <button
                  type="button"
                  onClick={() => void submitFullTest(false)}
                  className="cp-btn-primary px-4 py-2 rounded-lg font-semibold text-xs whitespace-nowrap shrink-0"
                >
                  Submit Full Test
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ── 3. TEST SERIES CATALOG VIEW ────────────────────────────────────────────
  return (
    <div className="space-y-6">
      {/* High-Contrast Yellow Header (25% Yellow Pillar) */}
      <div className="cp-card-accent rounded-2xl p-6 sm:p-7 flex flex-col lg:flex-row lg:items-end justify-between gap-5">
        <div className="max-w-2xl space-y-2">
          <p className="text-[11px] font-mono font-bold uppercase tracking-[0.14em] text-[var(--accent-ink)]/75">
            Automated Python Grader · Visible & Hidden Cases
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--accent-ink)] tracking-tight leading-tight">
            Coding Test Series — Timed Python Assessments
          </h1>
          <p className="text-sm text-[var(--accent-ink)]/85 leading-relaxed font-medium">
            Solve real Python programming problems under a live countdown timer, auto-graded against hidden test cases with optional Gemini AI code review.
          </p>
        </div>

        {/* Mode Toggle */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="flex items-center gap-1 p-1 rounded-xl bg-[var(--bg-canvas)] border border-black/25">
            <button
              type="button"
              onClick={() => setExamMode('timed')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs whitespace-nowrap shrink-0 transition-colors ${
                examMode === 'timed'
                  ? 'bg-[var(--surface-light)] text-[var(--surface-light-ink)] font-bold'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] font-medium'
              }`}
            >
              <Timer className="w-3.5 h-3.5" />
              <span>Strict Timed Exam</span>
            </button>
            <button
              type="button"
              onClick={() => {
                if (!isLoggedIn) {
                  openAuthModal(
                    'signup',
                    'Sign up free to toggle Untimed Custom Practice Mode and practice individual coding problems.'
                  );
                } else {
                  setExamMode('untimed');
                }
              }}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs whitespace-nowrap shrink-0 transition-colors ${
                examMode === 'untimed'
                  ? 'bg-[var(--surface-light)] text-[var(--surface-light-ink)] font-bold'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] font-medium'
              }`}
            >
              {!isLoggedIn && <Lock className="w-3 h-3 text-[var(--accent)]" />}
              <span>No-Timer Practice</span>
            </button>
          </div>
        </div>
      </div>

      {/* Series vs Custom Single Problem Tabs */}
      <div className="flex items-center gap-1 p-1 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] w-fit">
        <button
          type="button"
          onClick={() => setCatalogTab('series')}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
            catalogTab === 'series'
              ? 'bg-[var(--text-primary)] text-[var(--bg-canvas)] font-semibold'
              : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
          }`}
        >
          Full Timed Test Series ({CODING_TEST_TRACKS.length})
        </button>
        <button
          type="button"
          onClick={() => {
            if (!isLoggedIn) {
              openAuthModal(
                'signup',
                'Sign up free to practice any individual problem from the Coding Test problem bank.'
              );
            } else {
              setCatalogTab('custom');
            }
          }}
          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
            catalogTab === 'custom'
              ? 'bg-[var(--text-primary)] text-[var(--bg-canvas)] font-semibold'
              : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
          }`}
        >
          {!isLoggedIn && <Lock className="w-3 h-3 text-amber-300" />}
          <span>Custom Problem Practice ({ALL_CODING_PROBLEMS.length})</span>
        </button>
      </div>

      {catalogTab === 'series' ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {CODING_TEST_TRACKS.map((track) => {
            const locked = !isLoggedIn && !track.guestAllowed;
            const totalTestCases = track.problems.reduce((sum, p) => sum + p.testCases.length, 0);
            const bestScore = bestScoreByTrack[track.id];
            const isPrimaryTrack = !locked && track.id === recommendedTrackId;

            const isWhiteCard = isPrimaryTrack;

            return (
              <div
                key={track.id}
                className={`${
                  isWhiteCard ? 'cp-card-light-interactive' : 'cp-card-interactive'
                } rounded-xl p-6 h-full flex flex-col justify-between gap-5 ${
                  locked ? 'opacity-85' : ''
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span
                      className={`font-mono tabular-nums ${
                        isWhiteCard ? 'text-[var(--surface-light-muted)]' : 'text-[var(--text-muted)]'
                      }`}
                    >
                      {track.tier} · {track.durationMinutes} mins · {track.problems.length} Problems ·{' '}
                      {totalTestCases} Test Cases
                    </span>
                    <span
                      className={`font-mono tabular-nums font-bold shrink-0 px-2 py-0.5 rounded-xs ${
                        isWhiteCard
                          ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                          : 'text-[var(--accent)]'
                      }`}
                    >
                      +{track.xpReward} XP
                    </span>
                  </div>

                  <div>
                    <h2
                      className={`text-lg font-bold tracking-tight ${
                        isWhiteCard ? 'text-[var(--surface-light-ink)]' : 'text-[var(--text-primary)]'
                      }`}
                    >
                      {track.title}
                    </h2>
                    <p
                      className={`text-xs mt-1 leading-relaxed ${
                        isWhiteCard
                          ? 'text-[var(--surface-light-secondary)]'
                          : 'text-[var(--text-secondary)]'
                      }`}
                    >
                      {track.subtitle}
                    </p>
                  </div>

                  <ul
                    className={`space-y-1.5 pt-2.5 border-t text-xs ${
                      isWhiteCard
                        ? 'border-[var(--surface-light-border)] text-[var(--surface-light-secondary)]'
                        : 'border-[var(--border-subtle)] text-[var(--text-secondary)]'
                    }`}
                  >
                    {track.problems.map((p, idx) => (
                      <li key={p.id} className="flex items-center justify-between gap-2">
                        <span className="truncate font-medium">
                          {idx + 1}. {p.title}
                        </span>
                        <span
                          className={`font-mono text-[11px] shrink-0 tabular-nums ${
                            isWhiteCard ? 'text-[var(--surface-light-muted)]' : 'text-[var(--text-dim)]'
                          }`}
                        >
                          {p.testCases.filter((t) => t.isSample).length} sample /{' '}
                          {p.testCases.filter((t) => !t.isSample).length} hidden
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div
                  className={`flex items-center justify-between gap-3 pt-3.5 border-t ${
                    isWhiteCard ? 'border-[var(--surface-light-border)]' : 'border-[var(--border-subtle)]'
                  }`}
                >
                  <div className="text-xs">
                    {locked ? (
                      <span className="inline-flex items-center gap-1.5 text-[var(--accent)] font-medium">
                        <Lock className="w-3.5 h-3.5" />
                        <span>Account Required</span>
                      </span>
                    ) : bestScore !== undefined ? (
                      <span
                        className={`inline-flex items-center gap-1.5 font-mono tabular-nums font-bold ${
                          isWhiteCard ? 'text-[var(--surface-light-ink)]' : 'text-emerald-400'
                        }`}
                      >
                        <Trophy className="w-3.5 h-3.5" />
                        <span>Best: {bestScore}%</span>
                      </span>
                    ) : track.guestAllowed && !isLoggedIn ? (
                      <span
                        className={`inline-flex items-center gap-1.5 font-bold ${
                          isWhiteCard ? 'text-[var(--surface-light-ink)]' : 'text-[var(--text-primary)]'
                        }`}
                      >
                        <span className="w-2 h-2 rounded-full bg-[var(--accent)] border border-black/20" />
                        <span>Free Guest Preview</span>
                      </span>
                    ) : (
                      <span
                        className={
                          isWhiteCard ? 'text-[var(--surface-light-muted)]' : 'text-[var(--text-muted)]'
                        }
                      >
                        {examMode === 'timed' ? 'Timed Exam Ready' : 'Untimed Practice Ready'}
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (locked) {
                        openAuthModal(
                          'signup',
                          `Sign up free or log in to unlock "${track.title}", hidden test grading, and Gemini AI Code Reviews.`
                        );
                      } else {
                        setPendingStartTrack(track);
                      }
                    }}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 transition-colors ${
                      locked
                        ? 'cp-btn-ghost'
                        : isWhiteCard
                        ? 'cp-btn-dark'
                        : 'cp-btn-primary'
                    }`}
                  >
                    {locked ? (
                      <span>Unlock Free</span>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>Start Test</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Individual Problem Practice Bank (Logged-in) */
        <div className="cp-card rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-[var(--bg-canvas)] border-b border-[var(--border-subtle)] text-[var(--text-muted)]">
                  <th className="py-3 px-4 font-medium">Problem</th>
                  <th className="py-3 px-4 font-medium">Tier</th>
                  <th className="py-3 px-4 font-medium">Test Series</th>
                  <th className="py-3 px-4 text-right font-medium">Cases</th>
                  <th className="py-3 px-4 text-right font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {ALL_CODING_PROBLEMS.map((prob) => (
                  <tr
                    key={prob.id}
                    className="hover:bg-[var(--bg-surface-hover)] transition-colors"
                  >
                    <td className="py-3 px-4 font-medium text-[var(--text-primary)]">
                      {prob.title}
                    </td>
                    <td className="py-3 px-4 text-[var(--text-secondary)]">{prob.difficulty}</td>
                    <td className="py-3 px-4 text-[var(--text-muted)]">{prob.trackTitle}</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-[var(--text-muted)]">
                      {prob.testCases.length}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => launchSingleProblemPractice(prob)}
                        className="cp-btn-ghost inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium whitespace-nowrap shrink-0"
                      >
                        <Play className="w-3 h-3 fill-current" />
                        <span>Practice</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Start Test Rules Confirmation Modal */}
      {pendingStartTrack && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md cp-card rounded-xl border-[var(--border-strong)] overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
              <div>
                <p className="text-xs font-mono text-[var(--text-muted)]">
                  {examMode === 'timed' ? 'Strict Timed Assessment Rules' : 'Untimed Practice Rules'}
                </p>
                <h2 className="text-base font-bold text-[var(--text-primary)] mt-0.5">
                  {pendingStartTrack.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setPendingStartTrack(null)}
                className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--btn-ghost-hover)] transition-colors"
                aria-label="Cancel start"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs text-[var(--text-secondary)] leading-relaxed">
              <div className="grid grid-cols-3 gap-2 text-center font-mono tabular-nums">
                <div className="p-2.5 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)]">
                  <p className="text-[var(--text-primary)] font-semibold">
                    {examMode === 'timed' ? `${pendingStartTrack.durationMinutes} min` : 'No Limit'}
                  </p>
                  <p className="text-[11px] text-[var(--text-muted)] font-sans">Duration</p>
                </div>
                <div className="p-2.5 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)]">
                  <p className="text-[var(--text-primary)] font-semibold">
                    {pendingStartTrack.problems.length}
                  </p>
                  <p className="text-[11px] text-[var(--text-muted)] font-sans">Problems</p>
                </div>
                <div className="p-2.5 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)]">
                  <p className="text-[var(--text-primary)] font-semibold">
                    +{pendingStartTrack.xpReward} XP
                  </p>
                  <p className="text-[11px] text-[var(--text-muted)] font-sans">Max Reward</p>
                </div>
              </div>

              <ul className="space-y-2 list-disc pl-5 text-[var(--text-secondary)]">
                <li>
                  Keep each starter function name unchanged so the automated grader can call it.
                </li>
                <li>
                  Your code auto-saves per problem when switching tabs. Use{' '}
                  <strong className="text-[var(--text-primary)]">Run Sample Tests</strong> to verify visible examples anytime.
                </li>
                {examMode === 'timed' ? (
                  <li>
                    When the countdown hits <strong className="text-rose-400">00:00</strong>, your editor automatically locks and evaluates all solutions against both visible and hidden test cases.
                  </li>
                ) : (
                  <li>
                    Untimed Practice Mode tracks your elapsed time without forcing auto-submission.
                  </li>
                )}
              </ul>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setPendingStartTrack(null)}
                  className="cp-btn-ghost px-4 py-2 rounded-lg font-medium whitespace-nowrap shrink-0"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => beginTrack(pendingStartTrack, examMode === 'timed')}
                  className="cp-btn-primary inline-flex items-center gap-1.5 px-5 py-2 rounded-lg font-semibold whitespace-nowrap shrink-0"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Begin Assessment</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
