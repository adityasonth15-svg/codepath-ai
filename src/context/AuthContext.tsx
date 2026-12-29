import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type {
  AccountSnapshot,
  AvatarBadge,
  GuestSessionState,
  LearningGoal,
} from '../types';
import { getLevelInfo } from '../types';
import { parseJsonResponse } from '../lib/safeFetchJson';

const AUTH_TOKEN_STORAGE_KEY = 'codepath_auth_token_v1';

function readStoredToken(): string | null {
  try {
    return window.localStorage.getItem(AUTH_TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

function writeStoredToken(token: string | null) {
  try {
    if (token) {
      window.localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, token);
    } else {
      window.localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage quota or privacy-mode errors
  }
}

export const GUEST_PLAYGROUND_RUN_LIMIT = 5;
export const GUEST_AI_MESSAGE_LIMIT = 3;
export const GUEST_MAX_TOPIC_ID = 5;

export interface AuthModalState {
  open: boolean;
  mode: 'login' | 'signup';
  reason?: string;
}

interface AuthContextValue {
  isLoggedIn: boolean;
  account: AccountSnapshot | null;
  guest: GuestSessionState;
  authToken: string | null;
  authModal: AuthModalState;
  openAuthModal: (mode: 'login' | 'signup', reason?: string) => void;
  closeAuthModal: () => void;
  signup: (payload: {
    full_name: string;
    email: string;
    password: string;
    learning_goal: LearningGoal;
    carryOverGuest?: boolean;
  }) => Promise<{ ok: boolean; error?: string }>;
  login: (payload: { email: string; password: string }) => Promise<{ ok: boolean; error?: string }>;
  demoLogin: () => Promise<{ ok: boolean; error?: string }>;
  logout: () => Promise<void>;
  completeTopic: (topicId: number, topicTitle: string, xpReward: number) => Promise<void>;
  recordCodeRun: (source: string) => Promise<boolean>;
  recordQuizResult: (correctCount: number, totalCount: number) => Promise<void>;
  recordGameResult: (
    gameName: string,
    score: number,
    maxScore: number,
    xpEarned: number
  ) => Promise<void>;
  recordTestResult: (payload: {
    test_id: string;
    test_title: string;
    score_pct: number;
    passed_cases: number;
    total_cases: number;
    time_taken_seconds: number;
    xp_earned: number;
    submitted_codes: Record<string, string>;
  }) => Promise<void>;
  saveSnippet: (title: string, code: string) => Promise<{ ok: boolean; error?: string }>;
  deleteSnippet: (snippetId: string) => Promise<void>;
  updateProfile: (payload: {
    full_name?: string;
    learning_goal?: LearningGoal;
    avatar_badge?: AvatarBadge;
  }) => Promise<{ ok: boolean; error?: string }>;
  exportBackup: () => Promise<Record<string, unknown> | null>;
  importBackup: (data: unknown) => Promise<{ ok: boolean; error?: string }>;
  resetProgress: () => Promise<void>;
  consumeGuestAiMessage: () => boolean;
  guestRunsRemaining: number;
  guestAiRemaining: number;
  activeXp: number;
  activeStreak: number;
  activeLevelInfo: ReturnType<typeof getLevelInfo>;
  completedTopics: number[];
}

const INITIAL_GUEST: GuestSessionState = {
  completed_topics: [],
  total_xp: 0,
  code_runs_used: 0,
  ai_messages_used: 0,
  quiz_attempts: 0,
  best_quiz_score: 0,
  activity_log: [],
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [authToken, setAuthToken] = useState<string | null>(() => readStoredToken());
  const [account, setAccount] = useState<AccountSnapshot | null>(null);
  const [guest, setGuest] = useState<GuestSessionState>(INITIAL_GUEST);
  const [authModal, setAuthModal] = useState<AuthModalState>({
    open: false,
    mode: 'login',
  });

  const isLoggedIn = Boolean(authToken && account);

  // Restore persisted session on page load
  useEffect(() => {
    const stored = readStoredToken();
    if (!stored) return;
    let cancelled = false;

    fetch('/api/auth/me', {
      headers: { Authorization: `Bearer ${stored}` },
    })
      .then((res) =>
        parseJsonResponse<{ account?: AccountSnapshot; error?: string }>(
          res,
          'Session expired.'
        )
      )
      .then((parsed) => {
        if (cancelled) return;
        if (parsed.ok && parsed.data?.account) {
          setAuthToken(stored);
          setAccount(parsed.data.account);
        } else {
          writeStoredToken(null);
          setAuthToken(null);
          setAccount(null);
        }
      })
      .catch(() => {
        // Keep stored token on transient network outage
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const openAuthModal = useCallback((mode: 'login' | 'signup', reason?: string) => {
    setAuthModal({ open: true, mode, reason });
  }, []);

  const closeAuthModal = useCallback(() => {
    setAuthModal((prev) => ({ ...prev, open: false, reason: undefined }));
  }, []);

  const authedFetch = useCallback(
    async (url: string, init?: RequestInit) => {
      const headers = new Headers(init?.headers ?? {});
      if (!headers.has('Content-Type') && init?.body) {
        headers.set('Content-Type', 'application/json');
      }
      if (authToken) {
        headers.set('Authorization', `Bearer ${authToken}`);
      }
      return fetch(url, { ...init, headers });
    },
    [authToken]
  );

  const signup = useCallback(
    async (payload: {
      full_name: string;
      email: string;
      password: string;
      learning_goal: LearningGoal;
      carryOverGuest?: boolean;
    }) => {
      try {
        const res = await fetch('/api/auth/signup', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            full_name: payload.full_name,
            email: payload.email,
            password: payload.password,
            learning_goal: payload.learning_goal,
            guestCarryOver: payload.carryOverGuest
              ? {
                  completed_topics: guest.completed_topics,
                  total_xp: guest.total_xp,
                  code_runs_used: guest.code_runs_used,
                }
              : undefined,
          }),
        });
        const parsed = await parseJsonResponse<{
          token?: string;
          account?: AccountSnapshot;
          error?: string;
        }>(res, 'Unable to sign up.');
        if (!parsed.ok || !parsed.data?.token || !parsed.data?.account) {
          return { ok: false, error: parsed.error || 'Unable to sign up.' };
        }
        writeStoredToken(parsed.data.token);
        setAuthToken(parsed.data.token);
        setAccount(parsed.data.account);
        setGuest(INITIAL_GUEST);
        setAuthModal({ open: false, mode: 'login' });
        return { ok: true };
      } catch {
        return { ok: false, error: 'Network error while creating account.' };
      }
    },
    [guest]
  );

  const login = useCallback(async (payload: { email: string; password: string }) => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const parsed = await parseJsonResponse<{
        token?: string;
        account?: AccountSnapshot;
        error?: string;
      }>(res, 'Invalid credentials.');
      if (!parsed.ok || !parsed.data?.token || !parsed.data?.account) {
        return { ok: false, error: parsed.error || 'Invalid credentials.' };
      }
      writeStoredToken(parsed.data.token);
      setAuthToken(parsed.data.token);
      setAccount(parsed.data.account);
      setAuthModal({ open: false, mode: 'login' });
      return { ok: true };
    } catch {
      return { ok: false, error: 'Network error while logging in.' };
    }
  }, []);

  const demoLogin = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/demo', { method: 'POST' });
      const parsed = await parseJsonResponse<{
        token?: string;
        account?: AccountSnapshot;
        error?: string;
      }>(res, 'Demo login failed.');
      if (!parsed.ok || !parsed.data?.token || !parsed.data?.account) {
        return { ok: false, error: parsed.error || 'Demo login failed.' };
      }
      writeStoredToken(parsed.data.token);
      setAuthToken(parsed.data.token);
      setAccount(parsed.data.account);
      setAuthModal({ open: false, mode: 'login' });
      return { ok: true };
    } catch {
      return { ok: false, error: 'Network error starting demo session.' };
    }
  }, []);

  const logout = useCallback(async () => {
    if (authToken) {
      try {
        await fetch('/api/auth/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${authToken}` },
        });
      } catch {
        // Ignore network errors on logout
      }
    }
    writeStoredToken(null);
    setAuthToken(null);
    setAccount(null);
  }, [authToken]);

  const completeTopic = useCallback(
    async (topicId: number, topicTitle: string, xpReward: number) => {
      if (isLoggedIn) {
        const res = await authedFetch('/api/user/progress/complete-topic', {
          method: 'POST',
          body: JSON.stringify({ topicId, topicTitle, xpReward }),
        });
        if (res.ok) {
          const data = await res.json();
          setAccount(data.account);
        }
      } else {
        setGuest((prev) => {
          if (prev.completed_topics.includes(topicId)) return prev;
          return {
            ...prev,
            completed_topics: [...prev.completed_topics, topicId].sort((a, b) => a - b),
            total_xp: prev.total_xp + xpReward,
            activity_log: [
              {
                id: `guest_${Date.now()}`,
                action: `Completed Topic ${topicId}: ${topicTitle} (Guest session)`,
                xpDelta: xpReward,
                timestamp: new Date().toISOString(),
                category: 'lesson' as const,
              },
              ...prev.activity_log,
            ].slice(0, 20),
          };
        });
      }
    },
    [isLoggedIn, authedFetch]
  );

  const recordCodeRun = useCallback(
    async (source: string): Promise<boolean> => {
      if (isLoggedIn) {
        const res = await authedFetch('/api/user/progress/code-run', {
          method: 'POST',
          body: JSON.stringify({ source }),
        });
        if (res.ok) {
          const data = await res.json();
          setAccount(data.account);
        }
        return true;
      }

      if (source === 'Playground' && guest.code_runs_used >= GUEST_PLAYGROUND_RUN_LIMIT) {
        openAuthModal(
          'signup',
          'You have used all 5 free Guest Playground runs. Sign up free for unlimited Python execution and snippet saving!'
        );
        return false;
      }

      setGuest((prev) => ({
        ...prev,
        code_runs_used: source === 'Playground' ? prev.code_runs_used + 1 : prev.code_runs_used,
        total_xp: prev.total_xp + 5,
      }));
      return true;
    },
    [isLoggedIn, authedFetch, guest.code_runs_used, openAuthModal]
  );

  const recordQuizResult = useCallback(
    async (correctCount: number, totalCount: number) => {
      const scorePct = Math.round((correctCount / Math.max(1, totalCount)) * 100);
      if (isLoggedIn) {
        const res = await authedFetch('/api/user/progress/quiz-result', {
          method: 'POST',
          body: JSON.stringify({ scorePct, correctCount, totalCount }),
        });
        if (res.ok) {
          const data = await res.json();
          setAccount(data.account);
        }
      } else {
        setGuest((prev) => ({
          ...prev,
          quiz_attempts: prev.quiz_attempts + 1,
          best_quiz_score: Math.max(prev.best_quiz_score, scorePct),
          total_xp: prev.total_xp + correctCount * 10,
        }));
      }
    },
    [isLoggedIn, authedFetch]
  );

  const recordGameResult = useCallback(
    async (gameName: string, score: number, maxScore: number, xpEarned: number) => {
      if (isLoggedIn) {
        const res = await authedFetch('/api/user/games', {
          method: 'POST',
          body: JSON.stringify({
            game_name: gameName,
            score,
            max_score: maxScore,
            xp_earned: xpEarned,
          }),
        });
        if (res.ok) {
          const data = await res.json();
          setAccount(data.account);
        }
      } else {
        setGuest((prev) => ({
          ...prev,
          total_xp: prev.total_xp + xpEarned,
        }));
      }
    },
    [isLoggedIn, authedFetch]
  );

  const recordTestResult = useCallback(
    async (payload: {
      test_id: string;
      test_title: string;
      score_pct: number;
      passed_cases: number;
      total_cases: number;
      time_taken_seconds: number;
      xp_earned: number;
      submitted_codes: Record<string, string>;
    }) => {
      if (isLoggedIn) {
        const res = await authedFetch('/api/user/tests', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        if (res.ok) {
          const data = await res.json();
          setAccount(data.account);
        }
      } else {
        setGuest((prev) => ({
          ...prev,
          total_xp: prev.total_xp + payload.xp_earned,
          activity_log: [
            {
              id: `guest_test_${Date.now()}`,
              action: `Completed ${payload.test_title}: ${payload.score_pct}% (Guest session)`,
              xpDelta: payload.xp_earned,
              timestamp: new Date().toISOString(),
              category: 'quiz' as const,
            },
            ...prev.activity_log,
          ].slice(0, 20),
        }));
      }
    },
    [isLoggedIn, authedFetch]
  );

  const saveSnippet = useCallback(
    async (title: string, code: string) => {
      if (!isLoggedIn) {
        openAuthModal('signup', 'Create a free account to save Python snippets permanently.');
        return { ok: false, error: 'Account required.' };
      }
      const res = await authedFetch('/api/user/snippets', {
        method: 'POST',
        body: JSON.stringify({ title, code }),
      });
      const parsed = await parseJsonResponse<{ account?: AccountSnapshot; error?: string }>(
        res,
        'Could not save snippet.'
      );
      if (!parsed.ok || !parsed.data?.account) {
        return { ok: false, error: parsed.error || 'Could not save snippet.' };
      }
      setAccount(parsed.data.account);
      return { ok: true };
    },
    [isLoggedIn, authedFetch, openAuthModal]
  );

  const deleteSnippet = useCallback(
    async (snippetId: string) => {
      if (!isLoggedIn) return;
      const res = await authedFetch(`/api/user/snippets/${encodeURIComponent(snippetId)}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        const data = await res.json();
        setAccount(data.account);
      }
    },
    [isLoggedIn, authedFetch]
  );

  const updateProfile = useCallback(
    async (payload: {
      full_name?: string;
      learning_goal?: LearningGoal;
      avatar_badge?: AvatarBadge;
    }) => {
      if (!isLoggedIn) return { ok: false, error: 'Not signed in.' };
      const res = await authedFetch('/api/user/profile', {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });
      const parsed = await parseJsonResponse<{ account?: AccountSnapshot; error?: string }>(
        res,
        'Could not update profile.'
      );
      if (!parsed.ok || !parsed.data?.account) {
        return { ok: false, error: parsed.error || 'Could not update profile.' };
      }
      setAccount(parsed.data.account);
      return { ok: true };
    },
    [isLoggedIn, authedFetch]
  );

  const exportBackup = useCallback(async () => {
    if (!isLoggedIn) return null;
    const res = await authedFetch('/api/user/export');
    if (!res.ok) return null;
    return (await res.json()) as Record<string, unknown>;
  }, [isLoggedIn, authedFetch]);

  const importBackup = useCallback(
    async (data: unknown) => {
      if (!isLoggedIn) return { ok: false, error: 'Please log in first.' };
      const res = await authedFetch('/api/user/import', {
        method: 'POST',
        body: JSON.stringify(data),
      });
      const parsed = await parseJsonResponse<{ account?: AccountSnapshot; error?: string }>(
        res,
        'Failed to import backup.'
      );
      if (!parsed.ok || !parsed.data?.account) {
        return { ok: false, error: parsed.error || 'Failed to import backup.' };
      }
      setAccount(parsed.data.account);
      return { ok: true };
    },
    [isLoggedIn, authedFetch]
  );

  const resetProgress = useCallback(async () => {
    if (!isLoggedIn) {
      setGuest(INITIAL_GUEST);
      return;
    }
    const res = await authedFetch('/api/user/reset', { method: 'POST' });
    if (res.ok) {
      const data = await res.json();
      setAccount(data.account);
    }
  }, [isLoggedIn, authedFetch]);

  const consumeGuestAiMessage = useCallback(() => {
    if (isLoggedIn) return true;
    if (guest.ai_messages_used >= GUEST_AI_MESSAGE_LIMIT) {
      openAuthModal(
        'signup',
        'You have used all 3 free Guest AI Tutor questions. Sign up free for unlimited AI tutoring and the Debug My Error tool!'
      );
      return false;
    }
    setGuest((prev) => ({
      ...prev,
      ai_messages_used: prev.ai_messages_used + 1,
    }));
    return true;
  }, [isLoggedIn, guest.ai_messages_used, openAuthModal]);

  const activeXp = isLoggedIn ? account!.progress.total_xp : guest.total_xp;
  const activeStreak = isLoggedIn ? account!.progress.daily_streak : 1;
  const completedTopics = isLoggedIn
    ? account!.progress.completed_topics
    : guest.completed_topics;
  const activeLevelInfo = useMemo(() => getLevelInfo(activeXp), [activeXp]);

  const value: AuthContextValue = {
    isLoggedIn,
    account,
    guest,
    authToken,
    authModal,
    openAuthModal,
    closeAuthModal,
    signup,
    login,
    demoLogin,
    logout,
    completeTopic,
    recordCodeRun,
    recordQuizResult,
    recordGameResult,
    recordTestResult,
    saveSnippet,
    deleteSnippet,
    updateProfile,
    exportBackup,
    importBackup,
    resetProgress,
    consumeGuestAiMessage,
    guestRunsRemaining: Math.max(0, GUEST_PLAYGROUND_RUN_LIMIT - guest.code_runs_used),
    guestAiRemaining: Math.max(0, GUEST_AI_MESSAGE_LIMIT - guest.ai_messages_used),
    activeXp,
    activeStreak,
    activeLevelInfo,
    completedTopics,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
