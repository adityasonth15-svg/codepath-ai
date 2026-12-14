import React, { useEffect, useState } from 'react';
import {
  BookmarkPlus,
  Bot,
  Check,
  Copy,
  Eye,
  FolderCode,
  Loader2,
  Lock,
  Play,
  RotateCcw,
  Terminal,
  Trash2,
} from 'lucide-react';
import { PLAYGROUND_TEMPLATES } from '../data/playgroundAndVisuals';
import { GUEST_PLAYGROUND_RUN_LIMIT, useAuth } from '../context/AuthContext';
import {
  getPyodideStatus,
  runPythonCode,
  subscribePyodideStatus,
  type PyodideStatus,
} from '../lib/pyodideRunner';
import type { PythonRunResult } from '../types';
import { PythonCodeEditor } from './CodeDisplay';

export function PlaygroundView({
  incomingCode,
  incomingTitle,
  onVisualizeCode,
  onAskTutor,
}: {
  incomingCode?: string | null;
  incomingTitle?: string | null;
  onVisualizeCode: (code: string) => void;
  onAskTutor: (ctx: { code: string; error?: string; topicTitle?: string }) => void;
}) {
  const {
    isLoggedIn,
    account,
    guestRunsRemaining,
    recordCodeRun,
    saveSnippet,
    deleteSnippet,
    openAuthModal,
  } = useAuth();

  const [code, setCode] = useState(PLAYGROUND_TEMPLATES[0].code);
  const [activeTemplateId, setActiveTemplateId] = useState<string>(PLAYGROUND_TEMPLATES[0].id);
  const [output, setOutput] = useState<PythonRunResult | null>(null);
  const [running, setRunning] = useState(false);
  const [pyStatus, setPyStatus] = useState<PyodideStatus>(getPyodideStatus());
  const [copied, setCopied] = useState(false);

  const [showSaveBar, setShowSaveBar] = useState(false);
  const [snippetTitle, setSnippetTitle] = useState('');
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  useEffect(() => subscribePyodideStatus(setPyStatus), []);

  useEffect(() => {
    if (incomingCode) {
      setCode(incomingCode);
      setActiveTemplateId('custom');
      if (incomingTitle) setSnippetTitle(incomingTitle);
      setOutput(null);
    }
  }, [incomingCode, incomingTitle]);

  const handleRun = async () => {
    const allowed = await recordCodeRun('Playground');
    if (!allowed) return;
    setRunning(true);
    const res = await runPythonCode(code);
    setOutput(res);
    setRunning(false);
  };

  const handleSaveSnippet = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!snippetTitle.trim()) return;
    const res = await saveSnippet(snippetTitle.trim(), code);
    if (res.ok) {
      setSaveMessage('Snippet saved to your account.');
      setSnippetTitle('');
      setShowSaveBar(false);
      setTimeout(() => setSaveMessage(null), 3000);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(code).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)] tracking-[-0.025em]">
            Python Code Playground
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            Write and run real Python code with instant console output and saved snippets. Press{' '}
            <kbd className="px-1.5 py-0.5 rounded bg-[var(--btn-ghost-bg)] border border-[var(--border-subtle)] text-[var(--text-primary)] font-mono text-xs">
              Ctrl+Enter
            </kbd>{' '}
            to run anytime.
          </p>
        </div>

        <div className="cp-card-light px-3.5 py-2 rounded-lg text-xs font-mono tabular-nums font-bold">
          {isLoggedIn ? (
            <span>Unlimited Runs · Cloud Snippets Active</span>
          ) : (
            <span className={guestRunsRemaining === 0 ? 'text-rose-600' : 'text-[var(--surface-light-ink)]'}>
              {guestRunsRemaining}/{GUEST_PLAYGROUND_RUN_LIMIT} Guest Runs Left
            </span>
          )}
        </div>
      </div>

      {/* Starter Templates Strip */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-[var(--text-muted)] font-medium mr-1">Templates:</span>
        {PLAYGROUND_TEMPLATES.map((tpl) => (
          <button
            key={tpl.id}
            type="button"
            onClick={() => {
              setActiveTemplateId(tpl.id);
              setCode(tpl.code);
              setOutput(null);
            }}
            className={`px-3 py-1.5 rounded-lg text-xs whitespace-nowrap transition-colors border ${
              activeTemplateId === tpl.id
                ? 'bg-[var(--accent)] border-[var(--accent)] text-[var(--accent-ink)] font-bold'
                : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] font-medium'
            }`}
          >
            {tpl.name}
          </button>
        ))}
      </div>

      {/* Main Editor + Output Split */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        <div className="xl:col-span-8 cp-card rounded-xl overflow-hidden relative">
          {(running || pyStatus === 'loading') && (
            <div aria-hidden="true" className="absolute top-0 inset-x-0 h-[2px] overflow-hidden z-20 bg-[var(--bg-canvas)]">
              <div
                className="cp-running-beam h-full w-1/3"
                style={{ backgroundColor: 'var(--accent)' }}
              />
            </div>
          )}

          {/* Action Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
            <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
              <span className="font-mono text-[var(--text-primary)]">main.py</span>
              {pyStatus === 'loading' && (
                <span className="inline-flex items-center gap-1 text-[var(--text-muted)]">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Loading Python runtime...</span>
                </span>
              )}
              {saveMessage && <span className="text-emerald-400">{saveMessage}</span>}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {/* SINGLE PRIMARY ACTION: RUN CODE */}
              <button
                type="button"
                disabled={running}
                onClick={() => void handleRun()}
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
                      'Sign up free to save your Python scripts to My Snippets.'
                    );
                  } else {
                    setShowSaveBar((v) => !v);
                  }
                }}
                className="cp-btn-ghost inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs whitespace-nowrap"
              >
                {!isLoggedIn ? (
                  <Lock className="w-3.5 h-3.5 text-[var(--text-dim)]" />
                ) : (
                  <BookmarkPlus className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                )}
                <span>Save Snippet</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (!isLoggedIn) {
                    openAuthModal(
                      'signup',
                      'Sign up free to visualize custom Playground code with sys.settrace.'
                    );
                  } else {
                    onVisualizeCode(code);
                  }
                }}
                className="cp-btn-ghost inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs whitespace-nowrap"
              >
                <Eye className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                <span>Visualize</span>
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
                  setCode(PLAYGROUND_TEMPLATES[0].code);
                  setActiveTemplateId(PLAYGROUND_TEMPLATES[0].id);
                  setOutput(null);
                }}
                className="cp-btn-ghost p-1.5 rounded-md text-[var(--text-muted)]"
                title="Reset editor"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {showSaveBar && isLoggedIn && (
            <form
              onSubmit={handleSaveSnippet}
              className="flex items-center gap-2 px-4 py-2.5 bg-[var(--bg-canvas)] border-b border-[var(--border-subtle)]"
            >
              <input
                type="text"
                required
                value={snippetTitle}
                onChange={(e) => setSnippetTitle(e.target.value)}
                placeholder="Snippet title (e.g. Binary Search Lab)"
                className="cp-input flex-1 px-3 py-1.5 rounded-md text-xs"
              />
              <button
                type="submit"
                className="cp-btn-ghost px-3.5 py-1.5 rounded-md font-semibold text-xs whitespace-nowrap"
              >
                Save to Account
              </button>
              <button
                type="button"
                onClick={() => setShowSaveBar(false)}
                className="px-2.5 py-1.5 rounded-md text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                Cancel
              </button>
            </form>
          )}

          <div className="p-4">
            <PythonCodeEditor
              value={code}
              onChange={(next) => {
                setCode(next);
                setActiveTemplateId('custom');
              }}
              onRun={() => void handleRun()}
              minHeight="360px"
            />
          </div>
        </div>

        {/* Right Column: Console Output & Saved Snippets */}
        <div className="xl:col-span-4 space-y-4">
          <div className="cp-card rounded-xl overflow-hidden">
            <div className="flex items-center justify-between px-4 py-2.5 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
              <div className="flex items-center gap-2 text-xs font-medium text-[var(--text-primary)]">
                <Terminal className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                <span>Console Output</span>
              </div>
              <div className="flex items-center gap-2">
                {output && (
                  <span className="text-[11px] font-mono tabular-nums text-[var(--text-dim)]">
                    {output.durationMs} ms
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => setOutput(null)}
                  className="text-[11px] text-[var(--text-dim)] hover:text-[var(--text-primary)]"
                >
                  Clear
                </button>
              </div>
            </div>

            <div className="p-4 bg-[var(--bg-code)] min-h-[220px] max-h-[340px] overflow-y-auto font-mono text-xs space-y-3">
              {!output ? (
                <p className="text-[var(--text-dim)]">
                  Run your Python code to inspect stdout and tracebacks here.
                </p>
              ) : (
                <>
                  {output.stdout && (
                    <pre className="whitespace-pre-wrap text-[var(--text-primary)] leading-relaxed">
                      {output.stdout}
                    </pre>
                  )}
                  {output.stderr && (
                    <div className="space-y-2.5">
                      <pre className="whitespace-pre-wrap text-rose-300 leading-relaxed">
                        {output.stderr}
                      </pre>
                      <button
                        type="button"
                        onClick={() =>
                          onAskTutor({
                            code,
                            error: output.stderr,
                            topicTitle: 'Playground Error',
                          })
                        }
                        className="cp-btn-ghost inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md font-sans font-medium text-xs"
                      >
                        <Bot className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                        <span>Ask Tutor About Error</span>
                      </button>
                    </div>
                  )}
                  {!output.stdout && !output.stderr && (
                    <p className="text-[var(--text-dim)]">(Executed cleanly with no output)</p>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Saved Snippets List */}
          <div className="cp-card rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)]">
                <FolderCode className="w-4 h-4 text-[var(--text-muted)]" />
                <span>My Saved Snippets</span>
              </div>
              <span className="text-xs font-mono tabular-nums text-[var(--text-dim)]">
                {isLoggedIn ? account!.snippets.length : 0}
              </span>
            </div>

            {!isLoggedIn ? (
              <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                Log in or sign up free to save and reload your personal scripts across sessions.
              </p>
            ) : account!.snippets.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)]">
                Click "Save Snippet" above to store any Playground script.
              </p>
            ) : (
              <div className="divide-y divide-[var(--border-subtle)] max-h-56 overflow-y-auto">
                {account!.snippets.map((snip) => (
                  <div
                    key={snip.snippet_id}
                    className="py-2 flex items-center justify-between gap-2"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setCode(snip.code);
                        setActiveTemplateId('custom');
                        setOutput(null);
                      }}
                      className="text-left min-w-0 flex-1 group"
                    >
                      <p className="text-xs font-medium text-[var(--text-secondary)] group-hover:text-[var(--text-primary)] truncate">
                        {snip.title}
                      </p>
                      <p className="text-[11px] text-[var(--text-dim)]">
                        {new Date(snip.updated_at).toLocaleDateString()}
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => void deleteSnippet(snip.snippet_id)}
                      className="p-1 text-[var(--text-dim)] hover:text-rose-400 transition-colors"
                      aria-label={`Delete ${snip.title}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
