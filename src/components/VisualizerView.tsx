import React, { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Cpu,
  Edit3,
  Layers,
  Loader2,
  Lock,
  Pause,
  Play,
  RotateCcw,
  Terminal,
  Zap,
} from 'lucide-react';
import { VISUALIZER_PRESETS } from '../data/playgroundAndVisuals';
import { useAuth } from '../context/AuthContext';
import {
  getPyodideStatus,
  subscribePyodideStatus,
  tracePythonCode,
  type PyodideStatus,
} from '../lib/pyodideRunner';
import type { TraceResult } from '../types';
import { PythonCodeBlock, PythonCodeEditor } from './CodeDisplay';

export function VisualizerView({ initialCode }: { initialCode?: string | null }) {
  const { isLoggedIn, openAuthModal } = useAuth();
  const [selectedPresetId, setSelectedPresetId] = useState<string>(VISUALIZER_PRESETS[0].id);
  const [customMode, setCustomMode] = useState(false);
  const [sourceCode, setSourceCode] = useState(VISUALIZER_PRESETS[0].code);
  const [trace, setTrace] = useState<TraceResult | null>(null);
  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(800);
  const [loadingTrace, setLoadingTrace] = useState(false);
  const [pyStatus, setPyStatus] = useState<PyodideStatus>(getPyodideStatus());

  useEffect(() => subscribePyodideStatus(setPyStatus), []);

  const runTrace = async (codeToTrace: string) => {
    setIsPlaying(false);
    setLoadingTrace(true);
    const res = await tracePythonCode(codeToTrace, 250);
    setTrace(res);
    setStepIdx(0);
    setLoadingTrace(false);
  };

  useEffect(() => {
    if (initialCode && isLoggedIn) {
      setCustomMode(true);
      setSourceCode(initialCode);
      void runTrace(initialCode);
    } else {
      void runTrace(VISUALIZER_PRESETS[0].code);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialCode]);

  useEffect(() => {
    if (!isPlaying || !trace || trace.steps.length === 0) return;
    if (stepIdx >= trace.steps.length - 1) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setStepIdx((prev) => Math.min(prev + 1, trace.steps.length - 1));
    }, speedMs);
    return () => window.clearTimeout(timer);
  }, [isPlaying, stepIdx, speedMs, trace]);

  const activeStep =
    trace && trace.steps.length > 0 ? trace.steps[Math.min(stepIdx, trace.steps.length - 1)] : null;

  const handleSelectPreset = (presetId: string) => {
    const preset = VISUALIZER_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    if (!isLoggedIn && !preset.guestAllowed) {
      openAuthModal(
        'signup',
        `Sign up free to unlock "${preset.title}" and custom sys.settrace Python code visualization.`
      );
      return;
    }
    setCustomMode(false);
    setSelectedPresetId(preset.id);
    setSourceCode(preset.code);
    void runTrace(preset.code);
  };

  const handleToggleCustom = () => {
    if (!isLoggedIn) {
      openAuthModal(
        'signup',
        'Custom code tracing with Python sys.settrace is unlocked with a free student account.'
      );
      return;
    }
    setCustomMode((v) => !v);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)] tracking-[-0.025em]">
            Visual Learning — Step-by-Step Python Tracer
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            Powered by real Python <code className="text-[var(--text-primary)]">sys.settrace</code> inside Pyodide. Inspect active lines, live memory variables, call stack frames, and console output at every step.
          </p>
        </div>

        <button
          type="button"
          onClick={handleToggleCustom}
          className="cp-btn-ghost inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0"
        >
          {!isLoggedIn ? (
            <Lock className="w-3.5 h-3.5 text-[var(--text-dim)]" />
          ) : (
            <Edit3 className="w-3.5 h-3.5 text-[var(--text-muted)]" />
          )}
          <span>{customMode ? 'Viewing Custom Code' : 'Visualize My Own Code'}</span>
        </button>
      </div>

      {/* Preset Selector Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {VISUALIZER_PRESETS.map((preset) => {
          const locked = !isLoggedIn && !preset.guestAllowed;
          const active = !customMode && selectedPresetId === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => handleSelectPreset(preset.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors border ${
                active
                  ? 'bg-[var(--accent)] border-[var(--accent)] text-[var(--accent-ink)] font-bold'
                  : locked
                  ? 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-dim)] font-medium'
                  : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] font-medium'
              }`}
            >
              {locked && <Lock className="w-3 h-3" />}
              <span>{preset.title}</span>
            </button>
          );
        })}
      </div>

      {/* Custom Code Editor Box */}
      {customMode && isLoggedIn && (
        <div className="cp-card rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-[var(--text-secondary)]">
              Edit any Python script below and click Trace Execution
            </p>
            <button
              type="button"
              disabled={loadingTrace}
              onClick={() => void runTrace(sourceCode)}
              className="cp-btn-primary inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg disabled:opacity-50 text-xs whitespace-nowrap"
            >
              {loadingTrace ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Zap className="w-3.5 h-3.5" />
              )}
              <span>Trace Execution</span>
            </button>
          </div>
          <PythonCodeEditor
            value={sourceCode}
            onChange={setSourceCode}
            onRun={() => void runTrace(sourceCode)}
            minHeight="180px"
          />
        </div>
      )}

      {/* Playback Controls Bar */}
      <div className="cp-card rounded-xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={!trace || stepIdx <= 0}
              onClick={() => {
                setIsPlaying(false);
                setStepIdx((p) => Math.max(0, p - 1));
              }}
              className="cp-btn-ghost inline-flex items-center gap-1 px-3 py-1.5 rounded-lg disabled:opacity-40 text-xs font-medium"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Prev</span>
            </button>

            <button
              type="button"
              disabled={!trace || trace.steps.length === 0}
              onClick={() => {
                if (trace && stepIdx >= trace.steps.length - 1) {
                  setStepIdx(0);
                  setIsPlaying(true);
                } else {
                  setIsPlaying((p) => !p);
                }
              }}
              className="cp-btn-primary inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg disabled:opacity-40 text-xs"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
              <span>{isPlaying ? 'Pause' : 'Auto-Play'}</span>
            </button>

            <button
              type="button"
              disabled={!trace || stepIdx >= trace.steps.length - 1}
              onClick={() => {
                setIsPlaying(false);
                setStepIdx((p) => Math.min((trace?.steps.length ?? 1) - 1, p + 1));
              }}
              className="cp-btn-ghost inline-flex items-center gap-1 px-3 py-1.5 rounded-lg disabled:opacity-40 text-xs font-medium"
            >
              <span>Next</span>
              <ChevronRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              disabled={!trace}
              onClick={() => {
                setIsPlaying(false);
                setStepIdx(0);
              }}
              className="cp-btn-ghost inline-flex items-center gap-1 px-3 py-1.5 rounded-lg disabled:opacity-40 text-xs font-medium text-[var(--text-muted)]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>

          <div className="flex items-center gap-4 text-xs">
            <label className="flex items-center gap-2 text-[var(--text-muted)]">
              <span>Speed:</span>
              <input
                type="range"
                min={200}
                max={1600}
                step={100}
                value={1800 - speedMs}
                onChange={(e) => setSpeedMs(1800 - Number(e.target.value))}
                className="w-24 accent-[var(--accent)]"
              />
              <span className="font-mono tabular-nums text-[var(--text-dim)] w-16 text-right">
                {speedMs} ms
              </span>
            </label>

            <span className="font-mono tabular-nums text-[var(--text-muted)]">
              Step{' '}
              <strong className="text-[var(--text-primary)]">
                {trace && trace.steps.length > 0 ? stepIdx + 1 : 0}
              </strong>{' '}
              / {trace?.steps.length ?? 0}
            </span>
          </div>
        </div>

        {/* Step Scrubber */}
        {trace && trace.steps.length > 1 && (
          <input
            type="range"
            min={0}
            max={trace.steps.length - 1}
            value={stepIdx}
            onChange={(e) => {
              setIsPlaying(false);
              setStepIdx(Number(e.target.value));
            }}
            aria-label="Execution step scrubber"
            className="w-full accent-[var(--accent)]"
          />
        )}

        {activeStep && (
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
            <span className="text-[var(--text-primary)] font-medium">{activeStep.explanation}</span>
            {activeStep.returnValue !== null && activeStep.returnValue !== undefined && (
              <span className="font-mono text-[var(--accent)]">
                return → {activeStep.returnValue}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Main Two-Zone Visualizer Stage */}
      {loadingTrace || pyStatus === 'loading' ? (
        <div className="cp-card rounded-xl p-12 flex flex-col items-center justify-center gap-3 text-center">
          <Loader2 className="w-7 h-7 text-[var(--accent)] animate-spin" />
          <p className="text-sm font-medium text-[var(--text-primary)]">
            {pyStatus === 'loading'
              ? 'Initializing Python execution runtime...'
              : 'Tracing Python execution frames...'}
          </p>
          <p className="text-xs text-[var(--text-muted)]">
            First load takes a few seconds and stays cached for instant runs afterward.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
          {/* Left Stage: Highlighted Source Code (7 cols) */}
          <div className="xl:col-span-7 space-y-4">
            <div className="cp-card rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between text-xs text-[var(--text-dim)]">
                <span className="font-medium text-[var(--text-primary)]">Execution Trace View</span>
                <span className="font-mono">
                  <span className="text-[var(--accent)]">▶ Active</span> ·{' '}
                  <span className="text-[var(--text-secondary)]">· Previous</span>
                </span>
              </div>
              <PythonCodeBlock
                code={sourceCode}
                highlightLine={activeStep?.line ?? null}
                prevHighlightLine={activeStep?.prevLine ?? null}
                showCopy={false}
              />
              {trace?.truncated && (
                <p className="text-xs text-amber-300">
                  Trace stopped at 250 steps to prevent infinite loop freezing.
                </p>
              )}
              {trace?.error && (
                <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs font-mono text-rose-200">
                  {trace.error}
                </div>
              )}
            </div>

            {/* Step-by-Step Stdout Console */}
            <div className="cp-card rounded-xl p-4 space-y-2">
              <div className="flex items-center gap-2 text-xs font-medium text-[var(--text-primary)]">
                <Terminal className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                <span>Console Output at Step {activeStep ? activeStep.stepNumber : 0}</span>
              </div>
              <pre className="rounded-lg bg-[var(--bg-code)] border border-[var(--border-subtle)] p-3 min-h-[84px] font-mono text-xs text-[var(--text-primary)] whitespace-pre-wrap">
                {activeStep?.stdout || '(No output printed yet at this step)'}
              </pre>
            </div>
          </div>

          {/* Right Deck: Call Stack & Live Memory Inspector (5 cols) */}
          <div className="xl:col-span-5 space-y-4">
            <div className="cp-card rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)]">
                  <Layers className="w-4 h-4 text-[var(--text-muted)]" />
                  <span>Call Stack Frames</span>
                </div>
                <span className="text-xs font-mono tabular-nums text-[var(--text-dim)]">
                  Depth: {activeStep?.frames.length ?? 0}
                </span>
              </div>

              {!activeStep || activeStep.frames.length === 0 ? (
                <p className="text-xs text-[var(--text-dim)]">No active frames.</p>
              ) : (
                <div className="space-y-3">
                  {activeStep.frames.map((frame, fIdx) => {
                    const isTop = fIdx === activeStep.frames.length - 1;
                    return (
                      <div
                        key={`${frame.functionName}-${fIdx}`}
                        className={`rounded-lg p-3 border ${
                          isTop
                            ? 'bg-[var(--bg-canvas)] border-[var(--border-strong)]'
                            : 'bg-[var(--bg-code)] border-[var(--border-subtle)]'
                        }`}
                      >
                        <div className="flex items-center justify-between text-xs pb-2 mb-2 border-b border-[var(--border-subtle)]">
                          <span className="font-mono font-semibold text-[var(--text-primary)]">
                            {frame.functionName}
                            {frame.functionName !== '<module>' ? '()' : ''}
                          </span>
                          <span className="text-[11px] font-mono text-[var(--text-dim)] tabular-nums">
                            line {frame.line}
                            {isTop ? ' · active' : ''}
                          </span>
                        </div>

                        {frame.locals.length === 0 ? (
                          <p className="text-[11px] text-[var(--text-dim)] italic">
                            No local variables assigned yet
                          </p>
                        ) : (
                          <div className="divide-y divide-[var(--border-subtle)]">
                            {frame.locals.map((v) => (
                              <div
                                key={v.name}
                                className={`py-1.5 flex items-center justify-between gap-2 text-xs font-mono ${
                                  v.changed
                                    ? 'text-[var(--text-primary)]'
                                    : 'text-[var(--text-muted)]'
                                }`}
                              >
                                <div className="flex items-center gap-2 min-w-0">
                                  <span className="font-semibold text-[var(--text-primary)] truncate">
                                    {v.name}
                                  </span>
                                  <span className="text-[11px] text-[var(--text-dim)]">{v.type}</span>
                                </div>
                                <div className="flex items-center gap-2 min-w-0">
                                  <span className="truncate text-right">{v.value}</span>
                                  {v.changed && (
                                    <span className="text-[10px] text-[var(--accent)] font-sans font-semibold shrink-0">
                                      Updated
                                    </span>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="cp-card rounded-xl p-4 flex items-start gap-2.5 text-xs text-[var(--text-muted)]">
              <Cpu className="w-4 h-4 text-[var(--text-dim)] shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                Variables marked <span className="text-[var(--text-primary)] font-medium">Updated</span> changed value or were newly bound on the current step. Try the <strong className="text-[var(--text-primary)]">Functions &amp; Default Args</strong> preset to inspect multiple stack frames.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
