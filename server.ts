import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express, { type Request, type Response, type NextFunction } from 'express';
import { createServer as createViteServer } from 'vite';
import {
  db,
  VALID_AVATARS,
  VALID_GOALS,
  computeLevel,
  createSession,
  deleteSession,
  getAccountSnapshot,
  hashPassword,
  resolveSessionUserId,
  verifyPassword,
} from './server/db.ts';
import { askPythonTutor, debugPythonError, reviewSubmittedCode } from './server/ai.ts';

interface AuthedRequest extends Request {
  userId?: string;
  authToken?: string;
}

function extractBearerToken(req: Request): string | undefined {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return undefined;
  return header.slice(7).trim();
}

function requireAuth(req: AuthedRequest, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  const userId = resolveSessionUserId(token);
  if (!userId || !token) {
    res.status(401).json({ error: 'Authentication required. Please log in to continue.' });
    return;
  }
  req.userId = userId;
  req.authToken = token;
  next();
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function validatePasswordStrength(password: string): string | null {
  if (password.length < 6) {
    return 'Password must be at least 6 characters long.';
  }
  if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
    return 'Password must include both letters and numbers.';
  }
  return null;
}

function appendActivity(
  existingJson: string,
  entry: { action: string; xpDelta: number; category: 'lesson' | 'code' | 'game' | 'quiz' | 'account' }
): string {
  let list: unknown[] = [];
  try {
    const parsed = JSON.parse(existingJson || '[]');
    if (Array.isArray(parsed)) list = parsed;
  } catch {
    list = [];
  }
  const next = [
    {
      id: `act_${crypto.randomBytes(6).toString('hex')}`,
      action: entry.action,
      xpDelta: entry.xpDelta,
      timestamp: new Date().toISOString(),
      category: entry.category,
    },
    ...list,
  ].slice(0, 40);
  return JSON.stringify(next);
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // ── Auth Routes ────────────────────────────────────────────────────────────
  app.post('/api/auth/signup', (req: Request, res: Response) => {
    try {
      const fullName = String(req.body?.full_name ?? '').trim();
      const email = String(req.body?.email ?? '').trim().toLowerCase();
      const password = String(req.body?.password ?? '');
      const learningGoal = String(req.body?.learning_goal ?? 'Beginner');
      const carryOver = req.body?.guestCarryOver as
        | { completed_topics?: number[]; total_xp?: number; code_runs_used?: number }
        | undefined;

      if (fullName.length < 2 || fullName.length > 80) {
        res.status(400).json({ error: 'Please enter your full name (2–80 characters).' });
        return;
      }
      if (!isValidEmail(email)) {
        res.status(400).json({ error: 'Please enter a valid email address.' });
        return;
      }
      const pwError = validatePasswordStrength(password);
      if (pwError) {
        res.status(400).json({ error: pwError });
        return;
      }

      const existing = db
        .prepare('SELECT user_id FROM users WHERE email = ?')
        .get(email) as { user_id: string } | undefined;
      if (existing) {
        res.status(409).json({
          error: 'An account with this email already exists. Please log in instead.',
        });
        return;
      }

      const safeGoal = VALID_GOALS.has(learningGoal) ? learningGoal : 'Beginner';
      const userId = `usr_${crypto.randomBytes(8).toString('hex')}`;
      const progressId = `prg_${crypto.randomBytes(8).toString('hex')}`;
      const now = new Date().toISOString();

      const carriedTopics = Array.isArray(carryOver?.completed_topics)
        ? Array.from(
            new Set(
              carryOver.completed_topics.filter(
                (n) => typeof n === 'number' && Number.isInteger(n) && n >= 1 && n <= 22
              )
            )
          )
        : [];
      const carriedXp =
        typeof carryOver?.total_xp === 'number' && Number.isFinite(carryOver.total_xp)
          ? Math.max(0, Math.min(2000, Math.round(carryOver.total_xp)))
          : 0;
      const carriedRuns =
        typeof carryOver?.code_runs_used === 'number' && Number.isFinite(carryOver.code_runs_used)
          ? Math.max(0, Math.min(100, Math.round(carryOver.code_runs_used)))
          : 0;

      const { level } = computeLevel(carriedXp);
      const initialLog = appendActivity('[]', {
        action:
          carriedXp > 0
            ? `Created account & carried over ${carriedXp} Guest XP`
            : 'Created CodePath AI student account',
        xpDelta: carriedXp,
        category: 'account',
      });

      db.prepare(
        `INSERT INTO users (user_id, full_name, email, password_hash, learning_goal, avatar_badge, created_at, last_login)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(userId, fullName, email, hashPassword(password), safeGoal, 'terminal', now, now);

      db.prepare(
        `INSERT INTO user_progress (
          progress_id, user_id, completed_topics, total_xp, current_level,
          daily_streak, quiz_attempts, best_quiz_score, learning_percentage,
          code_runs_count, earned_badges, activity_log
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(
        progressId,
        userId,
        JSON.stringify(carriedTopics),
        carriedXp,
        level,
        1,
        0,
        0,
        Math.round((carriedTopics.length / 22) * 100),
        carriedRuns,
        '[]',
        initialLog
      );

      const token = createSession(userId);
      const snapshot = getAccountSnapshot(userId);
      res.status(201).json({ token, account: snapshot });
    } catch (err) {
      console.error('Signup error:', err);
      res.status(500).json({ error: 'Unable to create account right now. Please try again.' });
    }
  });

  app.post('/api/auth/login', (req: Request, res: Response) => {
    try {
      const email = String(req.body?.email ?? '').trim().toLowerCase();
      const password = String(req.body?.password ?? '');

      if (!email || !password) {
        res.status(400).json({ error: 'Please enter both email and password.' });
        return;
      }

      const row = db
        .prepare('SELECT user_id, password_hash FROM users WHERE email = ?')
        .get(email) as { user_id: string; password_hash: string } | undefined;

      if (!row || !verifyPassword(password, row.password_hash)) {
        res.status(401).json({
          error:
            'Invalid email or password. If your account was created before a server restart or you have not signed up yet, please click "Sign Up Free" or use Demo Login (demo@codepath.ai / CodePath123).',
        });
        return;
      }

      db.prepare('UPDATE users SET last_login = ? WHERE user_id = ?').run(
        new Date().toISOString(),
        row.user_id
      );

      const token = createSession(row.user_id);
      const snapshot = getAccountSnapshot(row.user_id);
      res.json({ token, account: snapshot });
    } catch (err) {
      console.error('Login error:', err);
      res.status(500).json({ error: 'Unable to log in right now. Please try again.' });
    }
  });

  app.post('/api/auth/demo', (_req: Request, res: Response) => {
    try {
      const demo = db
        .prepare('SELECT user_id FROM users WHERE email = ?')
        .get('demo@codepath.ai') as { user_id: string } | undefined;

      if (!demo) {
        res.status(500).json({ error: 'Demo student account is unavailable.' });
        return;
      }

      db.prepare('UPDATE users SET last_login = ? WHERE user_id = ?').run(
        new Date().toISOString(),
        demo.user_id
      );

      const token = createSession(demo.user_id);
      const snapshot = getAccountSnapshot(demo.user_id);
      res.json({ token, account: snapshot });
    } catch (err) {
      console.error('Demo login error:', err);
      res.status(500).json({ error: 'Unable to start demo session.' });
    }
  });

  app.post('/api/auth/logout', requireAuth, (req: AuthedRequest, res: Response) => {
    if (req.authToken) {
      deleteSession(req.authToken);
    }
    res.json({ ok: true });
  });

  app.get('/api/auth/me', requireAuth, (req: AuthedRequest, res: Response) => {
    const snapshot = getAccountSnapshot(req.userId!);
    if (!snapshot) {
      res.status(404).json({ error: 'Account not found.' });
      return;
    }
    res.json({ account: snapshot });
  });

  // ── Profile Routes ─────────────────────────────────────────────────────────
  app.patch('/api/user/profile', requireAuth, (req: AuthedRequest, res: Response) => {
    const fullName = String(req.body?.full_name ?? '').trim();
    const learningGoal = String(req.body?.learning_goal ?? '').trim();
    const avatarBadge = String(req.body?.avatar_badge ?? '').trim();

    if (fullName && (fullName.length < 2 || fullName.length > 80)) {
      res.status(400).json({ error: 'Display name must be between 2 and 80 characters.' });
      return;
    }

    const current = db
      .prepare('SELECT full_name, learning_goal, avatar_badge FROM users WHERE user_id = ?')
      .get(req.userId!) as { full_name: string; learning_goal: string; avatar_badge: string } | undefined;

    if (!current) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }

    const nextName = fullName || current.full_name;
    const nextGoal = VALID_GOALS.has(learningGoal) ? learningGoal : current.learning_goal;
    const nextAvatar = VALID_AVATARS.has(avatarBadge) ? avatarBadge : current.avatar_badge;

    db.prepare(
      'UPDATE users SET full_name = ?, learning_goal = ?, avatar_badge = ? WHERE user_id = ?'
    ).run(nextName, nextGoal, nextAvatar, req.userId!);

    res.json({ account: getAccountSnapshot(req.userId!) });
  });

  // ── Progress Mutations ─────────────────────────────────────────────────────
  app.post('/api/user/progress/complete-topic', requireAuth, (req: AuthedRequest, res: Response) => {
    const topicId = Number(req.body?.topicId);
    const topicTitle = String(req.body?.topicTitle ?? `Topic ${topicId}`).slice(0, 120);
    const xpReward = Math.max(10, Math.min(200, Number(req.body?.xpReward ?? 50)));

    if (!Number.isInteger(topicId) || topicId < 1 || topicId > 22) {
      res.status(400).json({ error: 'Invalid topic ID.' });
      return;
    }

    const row = db
      .prepare('SELECT completed_topics, total_xp, activity_log FROM user_progress WHERE user_id = ?')
      .get(req.userId!) as
      | { completed_topics: string; total_xp: number; activity_log: string }
      | undefined;

    if (!row) {
      res.status(404).json({ error: 'Progress record not found.' });
      return;
    }

    const completed: number[] = JSON.parse(row.completed_topics || '[]');
    if (!completed.includes(topicId)) {
      completed.push(topicId);
      completed.sort((a, b) => a - b);
      const nextXp = Number(row.total_xp) + xpReward;
      const nextLog = appendActivity(row.activity_log, {
        action: `Completed Topic ${topicId}: ${topicTitle}`,
        xpDelta: xpReward,
        category: 'lesson',
      });

      db.prepare(
        'UPDATE user_progress SET completed_topics = ?, total_xp = ?, activity_log = ? WHERE user_id = ?'
      ).run(JSON.stringify(completed), nextXp, nextLog, req.userId!);
    }

    res.json({ account: getAccountSnapshot(req.userId!) });
  });

  app.post('/api/user/progress/code-run', requireAuth, (req: AuthedRequest, res: Response) => {
    const source = String(req.body?.source ?? 'Playground').slice(0, 60);
    const row = db
      .prepare('SELECT code_runs_count, total_xp, activity_log FROM user_progress WHERE user_id = ?')
      .get(req.userId!) as
      | { code_runs_count: number; total_xp: number; activity_log: string }
      | undefined;

    if (!row) {
      res.status(404).json({ error: 'Progress record not found.' });
      return;
    }

    const nextRuns = Number(row.code_runs_count) + 1;
    const xpDelta = nextRuns <= 25 ? 5 : 2;
    const nextXp = Number(row.total_xp) + xpDelta;
    const nextLog = appendActivity(row.activity_log, {
      action: `Executed Python script in ${source}`,
      xpDelta,
      category: 'code',
    });

    db.prepare(
      'UPDATE user_progress SET code_runs_count = ?, total_xp = ?, activity_log = ? WHERE user_id = ?'
    ).run(nextRuns, nextXp, nextLog, req.userId!);

    res.json({ account: getAccountSnapshot(req.userId!) });
  });

  app.post('/api/user/progress/quiz-result', requireAuth, (req: AuthedRequest, res: Response) => {
    const scorePct = Math.max(0, Math.min(100, Math.round(Number(req.body?.scorePct ?? 0))));
    const correctCount = Math.max(0, Math.min(100, Math.round(Number(req.body?.correctCount ?? 0))));
    const totalCount = Math.max(1, Math.min(100, Math.round(Number(req.body?.totalCount ?? 1))));
    const xpEarned = Math.max(10, Math.min(200, correctCount * 15));

    const row = db
      .prepare(
        'SELECT quiz_attempts, best_quiz_score, total_xp, activity_log FROM user_progress WHERE user_id = ?'
      )
      .get(req.userId!) as
      | { quiz_attempts: number; best_quiz_score: number; total_xp: number; activity_log: string }
      | undefined;

    if (!row) {
      res.status(404).json({ error: 'Progress record not found.' });
      return;
    }

    const nextAttempts = Number(row.quiz_attempts) + 1;
    const nextBest = Math.max(Number(row.best_quiz_score), scorePct);
    const nextXp = Number(row.total_xp) + xpEarned;
    const nextLog = appendActivity(row.activity_log, {
      action: `Practice Arena quiz: ${correctCount}/${totalCount} (${scorePct}%)`,
      xpDelta: xpEarned,
      category: 'quiz',
    });

    db.prepare(
      'UPDATE user_progress SET quiz_attempts = ?, best_quiz_score = ?, total_xp = ?, activity_log = ? WHERE user_id = ?'
    ).run(nextAttempts, nextBest, nextXp, nextLog, req.userId!);

    res.json({ account: getAccountSnapshot(req.userId!) });
  });

  // ── Game Results ───────────────────────────────────────────────────────────
  app.post('/api/user/games', requireAuth, (req: AuthedRequest, res: Response) => {
    const gameName = String(req.body?.game_name ?? '').trim().slice(0, 80);
    const score = Math.max(0, Math.min(50, Math.round(Number(req.body?.score ?? 0))));
    const maxScore = Math.max(1, Math.min(50, Math.round(Number(req.body?.max_score ?? 5))));
    const xpEarned = Math.max(0, Math.min(300, Math.round(Number(req.body?.xp_earned ?? score * 15))));

    if (!gameName) {
      res.status(400).json({ error: 'Game name is required.' });
      return;
    }

    const resultId = `gm_${crypto.randomBytes(8).toString('hex')}`;
    const now = new Date().toISOString();

    db.prepare(
      'INSERT INTO game_results (result_id, user_id, game_name, score, max_score, xp_earned, completed_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
    ).run(resultId, req.userId!, gameName, score, maxScore, xpEarned, now);

    const row = db
      .prepare('SELECT total_xp, activity_log FROM user_progress WHERE user_id = ?')
      .get(req.userId!) as { total_xp: number; activity_log: string } | undefined;

    if (row) {
      const nextLog = appendActivity(row.activity_log, {
        action: `Completed ${gameName}: ${score}/${maxScore}`,
        xpDelta: xpEarned,
        category: 'game',
      });
      db.prepare('UPDATE user_progress SET total_xp = ?, activity_log = ? WHERE user_id = ?').run(
        Number(row.total_xp) + xpEarned,
        nextLog,
        req.userId!
      );
    }

    res.status(201).json({ account: getAccountSnapshot(req.userId!) });
  });

  // ── Coding Test Series Results ─────────────────────────────────────────────
  app.post('/api/user/tests', requireAuth, (req: AuthedRequest, res: Response) => {
    const testId = String(req.body?.test_id ?? '').trim().slice(0, 80);
    const testTitle = String(req.body?.test_title ?? '').trim().slice(0, 140);
    const scorePct = Math.max(0, Math.min(100, Math.round(Number(req.body?.score_pct ?? 0))));
    const passedCases = Math.max(0, Math.min(200, Math.round(Number(req.body?.passed_cases ?? 0))));
    const totalCases = Math.max(1, Math.min(200, Math.round(Number(req.body?.total_cases ?? 1))));
    const timeTakenSeconds = Math.max(
      0,
      Math.min(7200, Math.round(Number(req.body?.time_taken_seconds ?? 0)))
    );
    const xpEarned = Math.max(0, Math.min(500, Math.round(Number(req.body?.xp_earned ?? 0))));
    const submittedCodesRaw =
      typeof req.body?.submitted_codes === 'object' && req.body?.submitted_codes !== null
        ? JSON.stringify(req.body.submitted_codes).slice(0, 50000)
        : '{}';

    if (!testId || !testTitle) {
      res.status(400).json({ error: 'Test ID and title are required.' });
      return;
    }

    const resultId = `tst_${crypto.randomBytes(8).toString('hex')}`;
    const now = new Date().toISOString();

    db.prepare(
      `INSERT INTO test_results (
        result_id, user_id, test_id, test_title, score_pct, passed_cases,
        total_cases, time_taken_seconds, xp_earned, submitted_codes_json, completed_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      resultId,
      req.userId!,
      testId,
      testTitle,
      scorePct,
      passedCases,
      totalCases,
      timeTakenSeconds,
      xpEarned,
      submittedCodesRaw,
      now
    );

    const row = db
      .prepare('SELECT total_xp, activity_log FROM user_progress WHERE user_id = ?')
      .get(req.userId!) as { total_xp: number; activity_log: string } | undefined;

    if (row) {
      const nextLog = appendActivity(row.activity_log, {
        action: `Completed ${testTitle}: ${scorePct}% (${passedCases}/${totalCases} cases)`,
        xpDelta: xpEarned,
        category: 'quiz',
      });
      db.prepare('UPDATE user_progress SET total_xp = ?, activity_log = ? WHERE user_id = ?').run(
        Number(row.total_xp) + xpEarned,
        nextLog,
        req.userId!
      );
    }

    res.status(201).json({ account: getAccountSnapshot(req.userId!) });
  });

  // ── Saved Snippets ─────────────────────────────────────────────────────────
  app.post('/api/user/snippets', requireAuth, (req: AuthedRequest, res: Response) => {
    const title = String(req.body?.title ?? '').trim().slice(0, 100);
    const code = String(req.body?.code ?? '').slice(0, 20000);

    if (!title || !code.trim()) {
      res.status(400).json({ error: 'Please provide both a snippet title and Python code.' });
      return;
    }

    const snippetId = `snp_${crypto.randomBytes(8).toString('hex')}`;
    const now = new Date().toISOString();

    db.prepare(
      'INSERT INTO saved_snippets (snippet_id, user_id, title, code, updated_at) VALUES (?, ?, ?, ?, ?)'
    ).run(snippetId, req.userId!, title, code, now);

    const row = db
      .prepare('SELECT total_xp, activity_log FROM user_progress WHERE user_id = ?')
      .get(req.userId!) as { total_xp: number; activity_log: string } | undefined;

    if (row) {
      const nextLog = appendActivity(row.activity_log, {
        action: `Saved snippet "${title}"`,
        xpDelta: 10,
        category: 'code',
      });
      db.prepare('UPDATE user_progress SET total_xp = ?, activity_log = ? WHERE user_id = ?').run(
        Number(row.total_xp) + 10,
        nextLog,
        req.userId!
      );
    }

    res.status(201).json({ account: getAccountSnapshot(req.userId!) });
  });

  app.delete('/api/user/snippets/:id', requireAuth, (req: AuthedRequest, res: Response) => {
    const snippetId = String(req.params.id ?? '');
    db.prepare('DELETE FROM saved_snippets WHERE snippet_id = ? AND user_id = ?').run(
      snippetId,
      req.userId!
    );
    res.json({ account: getAccountSnapshot(req.userId!) });
  });

  // ── Backup Export / Import / Reset ─────────────────────────────────────────
  app.get('/api/user/export', requireAuth, (req: AuthedRequest, res: Response) => {
    const snapshot = getAccountSnapshot(req.userId!);
    if (!snapshot) {
      res.status(404).json({ error: 'Account not found.' });
      return;
    }
    res.json({
      exported_at: new Date().toISOString(),
      platform: 'CodePath AI',
      version: 1,
      profile: {
        full_name: snapshot.user.full_name,
        learning_goal: snapshot.user.learning_goal,
        avatar_badge: snapshot.user.avatar_badge,
      },
      progress: snapshot.progress,
      snippets: snapshot.snippets,
      gameResults: snapshot.gameResults,
      testResults: snapshot.testResults,
    });
  });

  app.post('/api/user/import', requireAuth, (req: AuthedRequest, res: Response) => {
    try {
      const backup = req.body;
      if (!backup || typeof backup !== 'object' || !backup.progress) {
        res.status(400).json({ error: 'Invalid CodePath AI backup JSON format.' });
        return;
      }

      const rawTopics: unknown[] = Array.isArray(backup.progress.completed_topics)
        ? backup.progress.completed_topics
        : [];
      const completedTopics = Array.from(
        new Set(
          rawTopics.filter(
            (id): id is number =>
              typeof id === 'number' && Number.isInteger(id) && id >= 1 && id <= 22
          )
        )
      ).sort((a, b) => a - b);

      const totalXp = Math.max(0, Math.min(100000, Math.round(Number(backup.progress.total_xp || 0))));
      const dailyStreak = Math.max(1, Math.min(3650, Math.round(Number(backup.progress.daily_streak || 1))));
      const quizAttempts = Math.max(0, Math.min(10000, Math.round(Number(backup.progress.quiz_attempts || 0))));
      const bestQuizScore = Math.max(0, Math.min(100, Math.round(Number(backup.progress.best_quiz_score || 0))));
      const codeRunsCount = Math.max(0, Math.min(100000, Math.round(Number(backup.progress.code_runs_count || 0))));

      const nextLog = appendActivity('[]', {
        action: 'Imported personal progress backup JSON',
        xpDelta: 0,
        category: 'account',
      });

      db.prepare(
        `UPDATE user_progress
         SET completed_topics = ?, total_xp = ?, daily_streak = ?, quiz_attempts = ?,
             best_quiz_score = ?, code_runs_count = ?, activity_log = ?
         WHERE user_id = ?`
      ).run(
        JSON.stringify(completedTopics),
        totalXp,
        dailyStreak,
        quizAttempts,
        bestQuizScore,
        codeRunsCount,
        nextLog,
        req.userId!
      );

      if (Array.isArray(backup.snippets)) {
        for (const s of backup.snippets.slice(0, 20)) {
          if (s && typeof s.title === 'string' && typeof s.code === 'string') {
            db.prepare(
              'INSERT INTO saved_snippets (snippet_id, user_id, title, code, updated_at) VALUES (?, ?, ?, ?, ?)'
            ).run(
              `snp_${crypto.randomBytes(8).toString('hex')}`,
              req.userId!,
              s.title.slice(0, 100),
              s.code.slice(0, 20000),
              new Date().toISOString()
            );
          }
        }
      }

      res.json({ account: getAccountSnapshot(req.userId!) });
    } catch (err) {
      console.error('Import error:', err);
      res.status(400).json({ error: 'Failed to import backup JSON.' });
    }
  });

  app.post('/api/user/reset', requireAuth, (req: AuthedRequest, res: Response) => {
    const resetLog = appendActivity('[]', {
      action: 'Reset learning progress',
      xpDelta: 0,
      category: 'account',
    });

    db.prepare(
      `UPDATE user_progress
       SET completed_topics = '[]', total_xp = 0, current_level = 1,
           daily_streak = 1, quiz_attempts = 0, best_quiz_score = 0,
           learning_percentage = 0, code_runs_count = 0, earned_badges = '[]',
           activity_log = ?
       WHERE user_id = ?`
    ).run(resetLog, req.userId!);

    db.prepare('DELETE FROM game_results WHERE user_id = ?').run(req.userId!);
    db.prepare('DELETE FROM test_results WHERE user_id = ?').run(req.userId!);

    res.json({ account: getAccountSnapshot(req.userId!) });
  });

  // ── Gemini AI Python Tutor & Debugger Routes ───────────────────────────────
  app.post('/api/ai/tutor', async (req: Request, res: Response) => {
    try {
      const message = String(req.body?.message ?? '').trim();
      if (!message) {
        res.status(400).json({ error: 'Please enter a Python question.' });
        return;
      }

      const reply = await askPythonTutor({
        message,
        history: Array.isArray(req.body?.history) ? req.body.history : [],
        codeContext: typeof req.body?.codeContext === 'string' ? req.body.codeContext : undefined,
        errorContext: typeof req.body?.errorContext === 'string' ? req.body.errorContext : undefined,
        topicContext: typeof req.body?.topicContext === 'string' ? req.body.topicContext : undefined,
      });

      res.json({ reply });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to reach Gemini AI Tutor.';
      console.error('AI Tutor error:', msg);
      res.status(502).json({ error: msg });
    }
  });

  app.post('/api/ai/debug', requireAuth, async (req: AuthedRequest, res: Response) => {
    try {
      const code = String(req.body?.code ?? '').trim();
      const errorText = String(req.body?.errorText ?? '').trim();
      if (!code || !errorText) {
        res.status(400).json({ error: 'Please paste both your Python code and the error message.' });
        return;
      }

      const analysis = await debugPythonError({ code, errorText });
      res.json({ analysis });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to debug code via Gemini API.';
      console.error('AI Debug error:', msg);
      res.status(502).json({ error: msg });
    }
  });

  app.post('/api/ai/code-review', requireAuth, async (req: AuthedRequest, res: Response) => {
    try {
      const problemTitle = String(req.body?.problemTitle ?? '').trim();
      const problemDescription = String(req.body?.problemDescription ?? '').trim();
      const code = String(req.body?.code ?? '').trim();
      const passedCases = Math.max(0, Math.round(Number(req.body?.passedCases ?? 0)));
      const totalCases = Math.max(1, Math.round(Number(req.body?.totalCases ?? 1)));
      const failedSummary =
        typeof req.body?.failedSummary === 'string' ? req.body.failedSummary : undefined;

      if (!problemTitle || !code) {
        res.status(400).json({ error: 'Problem title and submitted code are required.' });
        return;
      }

      const review = await reviewSubmittedCode({
        problemTitle,
        problemDescription,
        code,
        passedCases,
        totalCases,
        failedSummary,
      });
      res.json({ review });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to run Gemini code review.';
      console.error('AI Code Review error:', msg);
      res.status(502).json({ error: msg });
    }
  });

  // Return JSON 404 for unknown API routes so they never fall through to SPA HTML
  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  // ── Vite Dev Middleware / Production Static Assets ─────────────────────────
  const isProduction = process.env.NODE_ENV === 'production';
  const distDir = path.resolve(process.cwd(), 'dist');

  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else if (fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const PORT = 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CodePath AI server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start CodePath AI server:', err);
  process.exit(1);
});
