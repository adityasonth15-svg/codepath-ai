import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const DATA_DIR = path.resolve(process.cwd(), '.codepath_data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}
const DB_PATH = path.join(DATA_DIR, 'codepath.sqlite');

export const db = new DatabaseSync(DB_PATH);
db.exec('PRAGMA foreign_keys = ON;');
db.exec('PRAGMA journal_mode = WAL;');

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    user_id TEXT PRIMARY KEY,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    learning_goal TEXT NOT NULL DEFAULT 'Beginner',
    avatar_badge TEXT NOT NULL DEFAULT 'terminal',
    created_at TEXT NOT NULL,
    last_login TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS user_progress (
    progress_id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL UNIQUE,
    completed_topics TEXT NOT NULL DEFAULT '[]',
    total_xp INTEGER NOT NULL DEFAULT 0,
    current_level INTEGER NOT NULL DEFAULT 1,
    daily_streak INTEGER NOT NULL DEFAULT 1,
    quiz_attempts INTEGER NOT NULL DEFAULT 0,
    best_quiz_score INTEGER NOT NULL DEFAULT 0,
    learning_percentage INTEGER NOT NULL DEFAULT 0,
    code_runs_count INTEGER NOT NULL DEFAULT 0,
    earned_badges TEXT NOT NULL DEFAULT '[]',
    activity_log TEXT NOT NULL DEFAULT '[]',
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS saved_snippets (
    snippet_id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    title TEXT NOT NULL,
    code TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS game_results (
    result_id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    game_name TEXT NOT NULL,
    score INTEGER NOT NULL,
    max_score INTEGER NOT NULL DEFAULT 5,
    xp_earned INTEGER NOT NULL,
    completed_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS sessions (
    token TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    created_at TEXT NOT NULL,
    expires_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS test_results (
    result_id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    test_id TEXT NOT NULL,
    test_title TEXT NOT NULL,
    score_pct INTEGER NOT NULL,
    passed_cases INTEGER NOT NULL,
    total_cases INTEGER NOT NULL,
    time_taken_seconds INTEGER NOT NULL,
    xp_earned INTEGER NOT NULL,
    submitted_codes_json TEXT NOT NULL DEFAULT '{}',
    completed_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
  );
`);

export const VALID_GOALS = new Set([
  'College Exam',
  'Placements',
  'AI & ML',
  'Web Dev',
  'Beginner',
]);

export const VALID_AVATARS = new Set([
  'terminal',
  'cpu',
  'code',
  'rocket',
  'shield',
  'compass',
]);

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.pbkdf2Sync(password, salt, 120000, 64, 'sha512').toString('hex');
  return `pbkdf2_sha512$120000$${salt}$${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split('$');
  if (parts.length !== 4 || parts[0] !== 'pbkdf2_sha512') {
    return false;
  }
  const iterations = Number(parts[1]);
  const salt = parts[2];
  const expectedHex = parts[3];
  if (!Number.isFinite(iterations) || iterations < 10000 || !salt || !expectedHex) {
    return false;
  }
  const actualBuf = crypto.pbkdf2Sync(password, salt, iterations, 64, 'sha512');
  const expectedBuf = Buffer.from(expectedHex, 'hex');
  if (actualBuf.length !== expectedBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(actualBuf, expectedBuf);
}

const LEVEL_TITLES = [
  'Python Novice',
  'Python Explorer',
  'Code Apprentice',
  'Logic Ninja',
  'Syntax Master',
  'Python Architect',
];

export function computeLevel(xp: number): { level: number; title: string } {
  const level = Math.floor(Math.max(0, xp) / 200) + 1;
  const title = LEVEL_TITLES[Math.min(level - 1, LEVEL_TITLES.length - 1)];
  return { level, title };
}

export function computeBadges(params: {
  completedTopics: number[];
  totalXp: number;
  codeRunsCount: number;
  bestQuizScore: number;
  snippetsCount: number;
  gamesCount: number;
  testScores?: number[];
}): string[] {
  const badges: string[] = [];
  const beginnerCount = params.completedTopics.filter((id) => id >= 1 && id <= 10).length;
  const intermediateCount = params.completedTopics.filter((id) => id >= 11 && id <= 16).length;
  const scores = params.testScores ?? [];

  if (params.codeRunsCount >= 1) badges.push('first_run');
  if (params.completedTopics.length >= 1) badges.push('roadmap_starter');
  if (beginnerCount >= 4) badges.push('beginner_finisher');
  if (intermediateCount >= 3) badges.push('intermediate_master');
  if (params.completedTopics.length >= 22) badges.push('python_graduate');
  if (params.bestQuizScore >= 80) badges.push('quiz_ace');
  if (params.gamesCount >= 1) badges.push('game_champion');
  if (params.snippetsCount >= 1) badges.push('snippet_keeper');
  if (scores.some((s) => s > 80)) badges.push('speed_coder');
  if (scores.some((s) => s === 100)) badges.push('perfect_test');
  if (params.totalXp >= 500) badges.push('xp_500');
  if (params.totalXp >= 1000) badges.push('xp_1000');

  return badges;
}

export function createSession(userId: string): string {
  const token = crypto.randomBytes(32).toString('hex');
  const now = new Date();
  const expires = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  db.prepare(
    'INSERT INTO sessions (token, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)'
  ).run(token, userId, now.toISOString(), expires.toISOString());
  return token;
}

export function resolveSessionUserId(token: string | undefined): string | null {
  if (!token || token.length < 32) return null;
  const row = db
    .prepare('SELECT user_id, expires_at FROM sessions WHERE token = ?')
    .get(token) as { user_id: string; expires_at: string } | undefined;
  if (!row) return null;
  if (new Date(row.expires_at).getTime() < Date.now()) {
    db.prepare('DELETE FROM sessions WHERE token = ?').run(token);
    return null;
  }
  return row.user_id;
}

export function deleteSession(token: string): void {
  db.prepare('DELETE FROM sessions WHERE token = ?').run(token);
}

export function getAccountSnapshot(userId: string) {
  const user = db
    .prepare(
      'SELECT user_id, full_name, email, learning_goal, avatar_badge, created_at, last_login FROM users WHERE user_id = ?'
    )
    .get(userId) as Record<string, unknown> | undefined;

  if (!user) return null;

  const progressRow = db
    .prepare('SELECT * FROM user_progress WHERE user_id = ?')
    .get(userId) as Record<string, unknown> | undefined;

  const snippets = db
    .prepare(
      'SELECT snippet_id, user_id, title, code, updated_at FROM saved_snippets WHERE user_id = ? ORDER BY updated_at DESC'
    )
    .all(userId) as Record<string, unknown>[];

  const gameResults = db
    .prepare(
      'SELECT result_id, user_id, game_name, score, max_score, xp_earned, completed_at FROM game_results WHERE user_id = ? ORDER BY completed_at DESC LIMIT 30'
    )
    .all(userId) as Record<string, unknown>[];

  const testResults = db
    .prepare(
      `SELECT result_id, user_id, test_id, test_title, score_pct, passed_cases, total_cases,
              time_taken_seconds, xp_earned, submitted_codes_json, completed_at
       FROM test_results WHERE user_id = ? ORDER BY completed_at DESC LIMIT 30`
    )
    .all(userId) as Record<string, unknown>[];

  const completedTopics: number[] = progressRow
    ? JSON.parse(String(progressRow.completed_topics || '[]'))
    : [];
  const totalXp = progressRow ? Number(progressRow.total_xp || 0) : 0;
  const { level, title } = computeLevel(totalXp);
  const earnedBadges = computeBadges({
    completedTopics,
    totalXp,
    codeRunsCount: progressRow ? Number(progressRow.code_runs_count || 0) : 0,
    bestQuizScore: progressRow ? Number(progressRow.best_quiz_score || 0) : 0,
    snippetsCount: snippets.length,
    gamesCount: gameResults.length,
    testScores: testResults.map((t) => Number(t.score_pct || 0)),
  });

  if (progressRow) {
    db.prepare(
      'UPDATE user_progress SET current_level = ?, learning_percentage = ?, earned_badges = ? WHERE user_id = ?'
    ).run(
      level,
      Math.round((completedTopics.length / 22) * 100),
      JSON.stringify(earnedBadges),
      userId
    );
  }

  return {
    user,
    progress: {
      progress_id: progressRow ? String(progressRow.progress_id) : '',
      user_id: userId,
      completed_topics: completedTopics,
      total_xp: totalXp,
      current_level: level,
      level_title: title,
      daily_streak: progressRow ? Number(progressRow.daily_streak || 1) : 1,
      quiz_attempts: progressRow ? Number(progressRow.quiz_attempts || 0) : 0,
      best_quiz_score: progressRow ? Number(progressRow.best_quiz_score || 0) : 0,
      learning_percentage: Math.round((completedTopics.length / 22) * 100),
      code_runs_count: progressRow ? Number(progressRow.code_runs_count || 0) : 0,
      earned_badges: earnedBadges,
      activity_log: progressRow ? JSON.parse(String(progressRow.activity_log || '[]')) : [],
    },
    snippets,
    gameResults,
    testResults,
  };
}

export function seedDemoAccount(): void {
  const demoEmail = 'demo@codepath.ai';
  const existing = db
    .prepare('SELECT user_id FROM users WHERE email = ?')
    .get(demoEmail) as { user_id: string } | undefined;

  if (existing) return;

  const userId = 'usr_demo_student_001';
  const progressId = 'prg_demo_student_001';
  const now = new Date();
  const createdAt = new Date(now.getTime() - 12 * 24 * 60 * 60 * 1000).toISOString();

  db.prepare(
    `INSERT INTO users (user_id, full_name, email, password_hash, learning_goal, avatar_badge, created_at, last_login)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    userId,
    'Aarav Kulkarni',
    demoEmail,
    hashPassword('CodePath123'),
    'Placements',
    'terminal',
    createdAt,
    now.toISOString()
  );

  const completedTopics = [1, 2, 3, 4, 5];
  const activityLog = [
    {
      id: 'act_1',
      action: 'Completed Topic 5: Loops (for & while)',
      xpDelta: 50,
      timestamp: new Date(now.getTime() - 2 * 3600 * 1000).toISOString(),
      category: 'lesson',
    },
    {
      id: 'act_2',
      action: 'Scored 4/5 in Predict the Output',
      xpDelta: 60,
      timestamp: new Date(now.getTime() - 6 * 3600 * 1000).toISOString(),
      category: 'game',
    },
    {
      id: 'act_3',
      action: 'Scored 85% in Practice Arena',
      xpDelta: 75,
      timestamp: new Date(now.getTime() - 24 * 3600 * 1000).toISOString(),
      category: 'quiz',
    },
  ];

  const earnedBadges = computeBadges({
    completedTopics,
    totalXp: 465,
    codeRunsCount: 14,
    bestQuizScore: 85,
    snippetsCount: 2,
    gamesCount: 2,
  });

  db.prepare(
    `INSERT INTO user_progress (
      progress_id, user_id, completed_topics, total_xp, current_level,
      daily_streak, quiz_attempts, best_quiz_score, learning_percentage,
      code_runs_count, earned_badges, activity_log
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    progressId,
    userId,
    JSON.stringify(completedTopics),
    465,
    3,
    5,
    3,
    85,
    Math.round((completedTopics.length / 22) * 100),
    14,
    JSON.stringify(earnedBadges),
    JSON.stringify(activityLog)
  );

  db.prepare(
    'INSERT INTO saved_snippets (snippet_id, user_id, title, code, updated_at) VALUES (?, ?, ?, ?, ?)'
  ).run(
    'snp_demo_1',
    userId,
    'Fibonacci Sequence Generator',
    `def fibonacci(n):\n    seq = [0, 1]\n    for _ in range(2, n):\n        seq.append(seq[-1] + seq[-2])\n    return seq[:n]\n\nprint("First 10 Fibonacci numbers:", fibonacci(10))`,
    new Date(now.getTime() - 5 * 3600 * 1000).toISOString()
  );

  db.prepare(
    'INSERT INTO saved_snippets (snippet_id, user_id, title, code, updated_at) VALUES (?, ?, ?, ?, ?)'
  ).run(
    'snp_demo_2',
    userId,
    'Student Grade Analyzer',
    `scores = {"DSA": 88, "Python": 94, "DBMS": 82, "OS": 79}\navg = sum(scores.values()) / len(scores)\ntop_subject = max(scores, key=scores.get)\nprint(f"Average Score: {avg:.1f}%")\nprint(f"Top Subject: {top_subject} ({scores[top_subject]})")`,
    new Date(now.getTime() - 28 * 3600 * 1000).toISOString()
  );

  db.prepare(
    'INSERT INTO game_results (result_id, user_id, game_name, score, max_score, xp_earned, completed_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
  ).run(
    'gm_demo_1',
    userId,
    'Predict the Output',
    4,
    5,
    60,
    new Date(now.getTime() - 6 * 3600 * 1000).toISOString()
  );

  db.prepare(
    'INSERT INTO game_results (result_id, user_id, game_name, score, max_score, xp_earned, completed_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
  ).run(
    'gm_demo_2',
    userId,
    'Find the Error',
    5,
    5,
    75,
    new Date(now.getTime() - 30 * 3600 * 1000).toISOString()
  );

  db.prepare(
    `INSERT INTO test_results (
      result_id, user_id, test_id, test_title, score_pct, passed_cases,
      total_cases, time_taken_seconds, xp_earned, submitted_codes_json, completed_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    'tst_demo_1',
    userId,
    'foundations_sprint',
    'Test 1 — Python Foundations Sprint',
    89,
    16,
    18,
    542,
    89,
    '{}',
    new Date(now.getTime() - 18 * 3600 * 1000).toISOString()
  );
}

// Backfill a sample test result for an already-seeded demo user if none exists yet
function ensureDemoTestResult(): void {
  const demo = db
    .prepare('SELECT user_id FROM users WHERE email = ?')
    .get('demo@codepath.ai') as { user_id: string } | undefined;
  if (!demo) return;
  const count = db
    .prepare('SELECT COUNT(*) as c FROM test_results WHERE user_id = ?')
    .get(demo.user_id) as { c: number };
  if (count.c === 0) {
    db.prepare(
      `INSERT INTO test_results (
        result_id, user_id, test_id, test_title, score_pct, passed_cases,
        total_cases, time_taken_seconds, xp_earned, submitted_codes_json, completed_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      'tst_demo_1',
      demo.user_id,
      'foundations_sprint',
      'Test 1 — Python Foundations Sprint',
      89,
      16,
      18,
      542,
      89,
      '{}',
      new Date(Date.now() - 18 * 3600 * 1000).toISOString()
    );
  }
}

seedDemoAccount();
ensureDemoTestResult();
