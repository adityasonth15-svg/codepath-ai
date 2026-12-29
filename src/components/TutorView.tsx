import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Bot,
  Bug,
  HelpCircle,
  Loader2,
  Lock,
  Play,
  Send,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { GUEST_AI_MESSAGE_LIMIT, useAuth } from '../context/AuthContext';
import type { ChatMessage, DebugAnalysis } from '../types';
import { MarkdownRenderer } from './MarkdownRenderer';
import { PythonCodeBlock, PythonCodeEditor } from './CodeDisplay';
import { parseJsonResponse } from '../lib/safeFetchJson';

const QUICK_PROMPTS = [
  'Explain list vs tuple',
  'How does recursion work?',
  'Why indentation matters?',
  'Explain OOP simply',
];

const BUILTIN_OFFLINE_TIPS: Record<string, string> = {
  list: 'Lists (`[]`) are mutable and great for dynamic sequences; tuples (`()`) are immutable, lighter, and usable as dictionary keys.',
  recursion: 'Every recursive function needs a **base case** (stops recursion) and a **recursive step** (shrinks the problem toward the base case).',
  indentation: 'Python uses 4-space indentation instead of `{}` braces to define blocks inside `if`, `for`, `while`, `def`, and `class`.',
  oop: 'A `class` is a blueprint; `__init__(self, ...)` initializes each object instance, and methods operate on `self`.',
  default: 'Check the exact line number in the traceback, inspect variable types with `type(x)`, and test small pieces inside the Code Playground.',
};

function getQuickReferenceTip(query: string): string {
  const lower = query.toLowerCase();
  if (lower.includes('list') || lower.includes('tuple')) return BUILTIN_OFFLINE_TIPS.list;
  if (lower.includes('recurs')) return BUILTIN_OFFLINE_TIPS.recursion;
  if (lower.includes('indent')) return BUILTIN_OFFLINE_TIPS.indentation;
  if (lower.includes('oop') || lower.includes('class')) return BUILTIN_OFFLINE_TIPS.oop;
  return BUILTIN_OFFLINE_TIPS.default;
}

export function TutorView({
  contextPrefill,
  onClearPrefill,
  onTryCodeInPlayground,
}: {
  contextPrefill?: { code: string; error?: string; topicTitle?: string } | null;
  onClearPrefill: () => void;
  onTryCodeInPlayground: (code: string, title?: string) => void;
}) {
  const {
    isLoggedIn,
    authToken,
    guestAiRemaining,
    consumeGuestAiMessage,
    openAuthModal,
  } = useAuth();

  const [activeTab, setActiveTab] = useState<'chat' | 'debug'>('chat');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content:
        'Hello! I am your **CodePath AI Python Tutor**. Ask me anything about Python syntax, data structures, OOP, recursion, or paste a snippet to understand how it works.',
      timestamp: new Date().toISOString(),
    },
  ]);
  const [input, setInput] = useState('');
  const [attachedCode, setAttachedCode] = useState<string | null>(null);
  const [attachedError, setAttachedError] = useState<string | null>(null);
  const [attachedTopic, setAttachedTopic] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  const [debugCode, setDebugCode] = useState(
    `scores = [85, 90, 78]\nfor i in range(4):\n    print("Score:", scores[i])`
  );
  const [debugErrorText, setDebugErrorText] = useState(
    `Traceback (most recent call last):\n  File "main.py", line 3, in <module>\n    print("Score:", scores[i])\nIndexError: list index out of range`
  );
  const [debugging, setDebugging] = useState(false);
  const [debugResult, setDebugResult] = useState<DebugAnalysis | null>(null);
  const [debugApiError, setDebugApiError] = useState<string | null>(null);
  const [showHintFirst, setShowHintFirst] = useState(true);

  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (contextPrefill) {
      if (contextPrefill.error && isLoggedIn) {
        setDebugCode(contextPrefill.code);
        setDebugErrorText(contextPrefill.error);
      }
      setAttachedCode(contextPrefill.code);
      setAttachedError(contextPrefill.error ?? null);
      setAttachedTopic(contextPrefill.topicTitle ?? null);
      setInput(
        contextPrefill.error
          ? `Can you help me fix this Python error in ${contextPrefill.topicTitle || 'my code'}?`
          : `Can you explain how this Python code from ${contextPrefill.topicTitle || 'the lab'} works?`
      );
      setActiveTab('chat');
      onClearPrefill();
    }
  }, [contextPrefill, isLoggedIn, onClearPrefill]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  const sendMessage = async (textToSend?: string) => {
    const query = (textToSend ?? input).trim();
    if (!query || sending) return;

    if (!consumeGuestAiMessage()) return;

    const userMsg: ChatMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      content: query,
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setSending(true);

    try {
      const res = await fetch('/api/ai/tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: query,
          history: messages.slice(-6).map((m) => ({ role: m.role, content: m.content })),
          codeContext: attachedCode ?? undefined,
          errorContext: attachedError ?? undefined,
          topicContext: attachedTopic ?? undefined,
        }),
      });
      const parsed = await parseJsonResponse<{ reply?: string; error?: string }>(
        res,
        'AI Tutor service returned an error.'
      );
      if (!parsed.ok || !parsed.data?.reply) {
        throw new Error(parsed.error || 'AI Tutor service returned an empty response.');
      }

      setAttachedCode(null);
      setAttachedError(null);
      setAttachedTopic(null);

      setMessages((prev) => [
        ...prev,
        {
          id: `a_${Date.now()}`,
          role: 'assistant',
          content: parsed.data!.reply!,
          timestamp: new Date().toISOString(),
        },
      ]);
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : 'Unable to connect to Gemini AI Tutor.';
      setMessages((prev) => [
        ...prev,
        {
          id: `e_${Date.now()}`,
          role: 'assistant',
          isError: true,
          content: `**AI Tutor unavailable:** ${errMsg}\n\n**Built-in Quick Reference Hint:** ${getQuickReferenceTip(query)}`,
          timestamp: new Date().toISOString(),
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const handleRunDebug = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLoggedIn) {
      openAuthModal(
        'signup',
        'Sign up free to unlock the structured Debug My Error lab powered by Gemini.'
      );
      return;
    }
    setDebugApiError(null);
    setDebugResult(null);
    setDebugging(true);
    setShowHintFirst(true);

    try {
      const res = await fetch('/api/ai/debug', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          code: debugCode,
          errorText: debugErrorText,
        }),
      });
      const parsed = await parseJsonResponse<{ analysis?: DebugAnalysis; error?: string }>(
        res,
        'Could not analyze error.'
      );
      if (!parsed.ok || !parsed.data?.analysis) {
        throw new Error(parsed.error || 'Could not analyze error.');
      }
      setDebugResult(parsed.data.analysis);
    } catch (err) {
      setDebugApiError(err instanceof Error ? err.message : 'Failed to reach AI debugger.');
    } finally {
      setDebugging(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)] tracking-[-0.025em]">
            AI Python Tutor
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            Interactive Gemini-powered Python mentoring and structured traceback debugging.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {!isLoggedIn && (
            <span
              className={`cp-card-light px-3 py-1.5 rounded-lg text-xs font-mono tabular-nums font-bold ${
                guestAiRemaining === 0 ? 'text-rose-600' : 'text-[var(--surface-light-ink)]'
              }`}
            >
              {guestAiRemaining}/{GUEST_AI_MESSAGE_LIMIT} Free Guest Questions Left
            </span>
          )}

          <div className="flex items-center gap-1 p-1 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
            <button
              type="button"
              onClick={() => setActiveTab('chat')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs whitespace-nowrap transition-colors ${
                activeTab === 'chat'
                  ? 'bg-[var(--accent)] text-[var(--accent-ink)] font-bold'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] font-medium'
              }`}
            >
              <Bot className="w-3.5 h-3.5" />
              <span>Tutor Chat</span>
            </button>
            <button
              type="button"
              onClick={() => {
                if (!isLoggedIn) {
                  openAuthModal(
                    'signup',
                    'Sign up free to unlock the Debug My Error root-cause analyzer and 1-click Playground fix.'
                  );
                } else {
                  setActiveTab('debug');
                }
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs whitespace-nowrap transition-colors ${
                activeTab === 'debug'
                  ? 'bg-[var(--accent)] text-[var(--accent-ink)] font-bold'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] font-medium'
              }`}
            >
              {!isLoggedIn ? (
                <Lock className="w-3 h-3 text-[var(--accent)]" />
              ) : (
                <Bug className="w-3.5 h-3.5" />
              )}
              <span>Debug My Error</span>
            </button>
          </div>
        </div>
      </div>

      {activeTab === 'chat' ? (
        <div className="cp-card rounded-xl overflow-hidden flex flex-col h-[640px]">
          {/* Quick Prompts */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
            <div className="flex flex-wrap items-center gap-1.5">
              {QUICK_PROMPTS.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  disabled={sending}
                  onClick={() => void sendMessage(chip)}
                  className="cp-btn-ghost px-2.5 py-1 rounded-md text-xs whitespace-nowrap"
                >
                  {chip}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() =>
                setMessages([
                  {
                    id: 'welcome_reset',
                    role: 'assistant',
                    content: 'Chat cleared. What Python topic would you like to explore next?',
                    timestamp: new Date().toISOString(),
                  },
                ])
              }
              className="inline-flex items-center gap-1 text-xs text-[var(--text-dim)] hover:text-[var(--text-primary)]"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear</span>
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-xl px-4 py-3 text-sm ${
                    msg.role === 'user'
                      ? 'bg-[var(--btn-ghost-hover)] border border-[var(--border-strong)] text-[var(--text-primary)]'
                      : msg.isError
                      ? 'bg-amber-500/10 border border-amber-500/30 text-amber-100'
                      : 'bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-secondary)]'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1.5 text-[11px] text-[var(--text-dim)]">
                    <span className="font-semibold text-[var(--text-muted)]">
                      {msg.role === 'user' ? 'You' : 'CodePath AI Tutor'}
                    </span>
                  </div>
                  <MarkdownRenderer
                    content={msg.content}
                    onTryCode={(c) => onTryCodeInPlayground(c, 'AI Tutor Snippet')}
                  />
                </div>
              </div>
            ))}

            {sending && (
              <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
                <Loader2 className="w-4 h-4 animate-spin text-[var(--accent)]" />
                <span>Thinking through your Python question...</span>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Attached Code Context Banner */}
          {attachedCode && (
            <div className="px-4 py-2 bg-[var(--bg-canvas)] border-t border-[var(--border-subtle)] flex items-center justify-between gap-2 text-xs text-[var(--text-secondary)]">
              <span>
                Attached context: <strong className="text-[var(--text-primary)]">{attachedTopic || 'Python Script'}</strong>
                {attachedError ? ' + error traceback' : ''}
              </span>
              <button
                type="button"
                onClick={() => {
                  setAttachedCode(null);
                  setAttachedError(null);
                  setAttachedTopic(null);
                }}
                className="text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                Remove
              </button>
            </div>
          )}

          {/* Chat Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendMessage();
            }}
            className="p-3 border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)] flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask any Python question (e.g. How do decorators work?)..."
              className="cp-input flex-1 px-3.5 py-2.5 rounded-lg text-sm"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              className="cp-btn-primary inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg disabled:opacity-40 text-xs whitespace-nowrap"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Send</span>
            </button>
          </form>
        </div>
      ) : (
        /* Debug My Error Panel (Logged-In Feature) */
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
          <form
            onSubmit={handleRunDebug}
            className="xl:col-span-6 cp-card rounded-xl p-5 space-y-4"
          >
            <div>
              <h2 className="text-base font-semibold text-[var(--text-primary)]">
                Paste Broken Code &amp; Error
              </h2>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                Get root-cause analysis, a beginner hint first, line-by-line reasoning, and runnable fixed code.
              </p>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[var(--text-secondary)]">
                Broken Python Code
              </label>
              <PythonCodeEditor value={debugCode} onChange={setDebugCode} minHeight="170px" />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[var(--text-secondary)]">
                Error / Traceback
              </label>
              <textarea
                value={debugErrorText}
                onChange={(e) => setDebugErrorText(e.target.value)}
                rows={4}
                className="cp-input w-full p-3 rounded-lg font-mono text-xs text-rose-300"
              />
            </div>

            <button
              type="submit"
              disabled={debugging}
              className="cp-btn-primary inline-flex items-center gap-2 px-5 py-2.5 rounded-lg disabled:opacity-50 text-xs"
            >
              {debugging ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Sparkles className="w-4 h-4" />
              )}
              <span>{debugging ? 'Analyzing Traceback...' : 'Analyze & Debug Error'}</span>
            </button>
          </form>

          {/* Diagnosis Results */}
          <div className="xl:col-span-6 cp-card rounded-xl p-5 space-y-4">
            <h2 className="text-base font-semibold text-[var(--text-primary)]">
              Structured Diagnosis
            </h2>

            {debugApiError && (
              <div className="flex items-start gap-2.5 p-3.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs text-rose-200">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <span>{debugApiError}</span>
              </div>
            )}

            {!debugResult && !debugging && !debugApiError && (
              <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                Click "Analyze &amp; Debug Error" to inspect the root cause, view a conceptual hint first, and get runnable fixed code.
              </p>
            )}

            {debugging && (
              <div className="py-10 flex flex-col items-center justify-center gap-2 text-xs text-[var(--text-muted)]">
                <Loader2 className="w-6 h-6 animate-spin text-[var(--accent)]" />
                <span>Inspecting traceback and generating fix...</span>
              </div>
            )}

            {debugResult && (
              <div className="space-y-4">
                <div className="text-xs text-[var(--text-muted)]">
                  Detected Issue:{' '}
                  <strong className="font-mono text-rose-300">{debugResult.errorType}</strong>
                </div>

                {/* Beginner Hint First */}
                <div className="p-3.5 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] space-y-1.5">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
                    <HelpCircle className="w-4 h-4 text-[var(--text-muted)]" />
                    <span>Beginner Hint (Try spotting it first)</span>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                    {debugResult.beginnerHint}
                  </p>
                </div>

                {showHintFirst ? (
                  <button
                    type="button"
                    onClick={() => setShowHintFirst(false)}
                    className="cp-btn-ghost px-4 py-2 rounded-lg text-xs font-medium"
                  >
                    Reveal Root Cause &amp; Fixed Code
                  </button>
                ) : (
                  <div className="space-y-4 pt-2 border-t border-[var(--border-subtle)]">
                    <div className="space-y-1">
                      <h3 className="text-xs font-semibold text-[var(--text-primary)]">
                        Root Cause Analysis
                      </h3>
                      <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                        {debugResult.rootCause}
                      </p>
                    </div>

                    <div className="space-y-1.5">
                      <h3 className="text-xs font-semibold text-[var(--text-primary)]">
                        Line-by-Line Breakdown
                      </h3>
                      <ul className="list-disc pl-5 space-y-1 text-xs text-[var(--text-muted)]">
                        {debugResult.lineByLine.map((line, i) => (
                          <li key={i}>{line}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-xs font-semibold text-[var(--text-primary)]">
                          Corrected Runnable Python Code
                        </h3>
                        <button
                          type="button"
                          onClick={() =>
                            onTryCodeInPlayground(
                              debugResult.fixedCode,
                              `Fixed: ${debugResult.errorType}`
                            )
                          }
                          className="cp-btn-ghost inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md font-medium text-xs"
                        >
                          <Play className="w-3.5 h-3.5 fill-current" />
                          <span>Open in Playground</span>
                        </button>
                      </div>
                      <PythonCodeBlock code={debugResult.fixedCode} />
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
