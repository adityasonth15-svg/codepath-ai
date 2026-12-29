import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Sparkles,
  UserCheck,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import type { LearningGoal } from '../types';

const LEARNING_GOALS: LearningGoal[] = [
  'College Exam',
  'Placements',
  'AI & ML',
  'Web Dev',
  'Beginner',
];

function getPasswordStrength(pw: string): { score: number; label: string; color: string } {
  if (!pw) return { score: 0, label: 'Enter password', color: 'bg-slate-700' };
  let score = 0;
  if (pw.length >= 6) score++;
  if (pw.length >= 8) score++;
  if (/[A-Za-z]/.test(pw) && /[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw) || (/[A-Z]/.test(pw) && /[a-z]/.test(pw))) score++;

  if (score <= 1) return { score: 1, label: 'Weak (need 6+ chars, letters & numbers)', color: 'bg-rose-500' };
  if (score === 2) return { score: 2, label: 'Fair', color: 'bg-amber-400' };
  if (score === 3) return { score: 3, label: 'Good', color: 'bg-sky-400' };
  return { score: 4, label: 'Strong', color: 'bg-emerald-400' };
}

export function AuthModal() {
  const { authModal, closeAuthModal, login, signup, demoLogin, guest } = useAuth();
  const [mode, setMode] = useState<'login' | 'signup'>(authModal.mode);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [learningGoal, setLearningGoal] = useState<LearningGoal>('Placements');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [carryOver, setCarryOver] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setMode(authModal.mode);
    setError(null);
  }, [authModal.mode, authModal.open]);

  if (!authModal.open) return null;

  const strength = getPasswordStrength(password);
  const hasGuestProgress = guest.total_xp > 0 || guest.completed_topics.length > 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (mode === 'signup') {
      if (fullName.trim().length < 2) {
        setError('Please enter your full name.');
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        setError('Please enter a valid email address.');
        return;
      }
      if (password.length < 6 || !/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
        setError('Password must be at least 6 characters and include both letters and numbers.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }

      setSubmitting(true);
      const res = await signup({
        full_name: fullName.trim(),
        email: email.trim(),
        password,
        learning_goal: learningGoal,
        carryOverGuest: hasGuestProgress && carryOver,
      });
      setSubmitting(false);
      if (!res.ok) setError(res.error || 'Registration failed.');
    } else {
      if (!email.trim() || !password) {
        setError('Please enter your email and password.');
        return;
      }
      setSubmitting(true);
      const res = await login({ email: email.trim(), password });
      setSubmitting(false);
      if (!res.ok) setError(res.error || 'Invalid credentials.');
    }
  };

  const handleDemo = async () => {
    setError(null);
    setSubmitting(true);
    const res = await demoLogin();
    setSubmitting(false);
    if (!res.ok) setError(res.error || 'Demo login failed.');
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="w-full max-w-md rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-strong)] shadow-2xl overflow-hidden my-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--accent-surface-border)] bg-[var(--accent)] text-[var(--accent-ink)]">
          <div>
            <h2 id="auth-modal-title" className="text-lg font-extrabold text-[var(--accent-ink)]">
              {mode === 'signup' ? 'Create Your Free Student Account' : 'Log In to CodePath AI'}
            </h2>
            <p className="text-xs text-[var(--accent-ink)]/80 font-medium mt-0.5">
              Unlock all 22 lessons, unlimited runs, AI Tutor, and saved progress
            </p>
          </div>
          <button
            type="button"
            onClick={closeAuthModal}
            className="p-1.5 rounded-lg text-[var(--accent-ink)]/80 hover:text-[var(--accent-ink)] hover:bg-black/10 transition-colors"
            aria-label="Close authentication modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {authModal.reason && (
            <div className="flex items-start gap-2.5 p-3 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-strong)] text-xs text-[var(--text-secondary)] leading-relaxed">
              <Lock className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
              <span>{authModal.reason}</span>
            </div>
          )}

          {/* Mode Tabs */}
          <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)]">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError(null);
              }}
              className={`py-2 text-xs font-medium rounded-md transition-colors ${
                mode === 'login'
                  ? 'bg-[var(--text-primary)] text-[var(--bg-canvas)] font-semibold'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              Log In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('signup');
                setError(null);
              }}
              className={`py-2 text-xs font-medium rounded-md transition-colors ${
                mode === 'signup'
                  ? 'bg-[var(--text-primary)] text-[var(--bg-canvas)] font-semibold'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              Sign Up Free
            </button>
          </div>

          {error && (
            <div className="flex items-start gap-2 p-3 rounded-lg bg-rose-500/12 border border-rose-500/30 text-xs text-rose-200">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {mode === 'signup' && (
              <div>
                <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Aditya Sonth"
                  className="cp-input w-full px-3.5 py-2.5 rounded-lg text-sm placeholder:text-[var(--text-dim)]"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@college.edu"
                className="cp-input w-full px-3.5 py-2.5 rounded-lg text-sm placeholder:text-[var(--text-dim)]"
              />
            </div>

            {mode === 'signup' && (
              <div>
                <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                  Learning Goal
                </label>
                <select
                  value={learningGoal}
                  onChange={(e) => setLearningGoal(e.target.value as LearningGoal)}
                  className="cp-input w-full px-3.5 py-2.5 rounded-lg text-sm"
                >
                  {LEARNING_GOALS.map((goal) => (
                    <option key={goal} value={goal}>
                      {goal}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === 'signup' ? 'Min 6 chars with letters & numbers' : 'Enter your password'}
                  className="cp-input w-full pl-3.5 pr-10 py-2.5 rounded-lg text-sm placeholder:text-[var(--text-dim)]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {mode === 'signup' && password.length > 0 && (
                <div className="mt-2 space-y-1">
                  <div className="grid grid-cols-4 gap-1">
                    {[1, 2, 3, 4].map((step) => (
                      <div
                        key={step}
                        className={`h-1 rounded-full transition-colors ${
                          step <= strength.score ? strength.color : 'bg-[var(--bg-canvas)]'
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-[11px] text-[var(--text-muted)]">{strength.label}</p>
                </div>
              )}
            </div>

            {mode === 'signup' && (
              <div>
                <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                  Confirm Password
                </label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="cp-input w-full px-3.5 py-2.5 rounded-lg text-sm placeholder:text-[var(--text-dim)]"
                />
                {confirmPassword.length > 0 && confirmPassword === password && (
                  <p className="mt-1 flex items-center gap-1 text-[11px] text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Passwords match</span>
                  </p>
                )}
              </div>
            )}

            {mode === 'signup' && hasGuestProgress && (
              <label className="flex items-start gap-2.5 p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/25 cursor-pointer">
                <input
                  type="checkbox"
                  checked={carryOver}
                  onChange={(e) => setCarryOver(e.target.checked)}
                  className="mt-0.5 accent-emerald-400"
                />
                <span className="text-xs text-emerald-200 leading-relaxed">
                  Carry over my Guest session progress ({guest.total_xp} XP
                  {guest.completed_topics.length > 0
                    ? `, ${guest.completed_topics.length} topic${guest.completed_topics.length > 1 ? 's' : ''}`
                    : ''}
                  ) into this new account.
                </span>
              </label>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="cp-btn-primary w-full py-2.5 px-4 rounded-lg disabled:opacity-50 font-semibold text-sm"
            >
              {submitting
                ? mode === 'signup'
                  ? 'Creating Account...'
                  : 'Logging In...'
                : mode === 'signup'
                ? 'Create Free Account'
                : 'Log In'}
            </button>
          </form>

          <div className="relative flex items-center py-1">
            <div className="flex-1 border-t border-[var(--border-subtle)]" />
            <span className="px-3 text-[11px] text-[var(--text-dim)]">Quick Access</span>
            <div className="flex-1 border-t border-[var(--border-subtle)]" />
          </div>

          <div className="space-y-2.5">
            <div className="rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] px-3 py-2 text-[11px] text-[var(--text-muted)] space-y-1">
              <div className="flex flex-wrap items-center justify-between gap-1">
                <span className="font-semibold text-[var(--text-secondary)]">Demo Account</span>
                <span className="font-mono text-[var(--text-primary)]">
                  demo@codepath.ai / CodePath123
                </span>
              </div>
              {mode === 'login' && (
                <p className="text-[var(--text-dim)] leading-snug">
                  New here or after a server reset? Switch to <span className="text-[var(--text-secondary)] font-medium">Sign Up Free</span> or use 1-Click Demo Login.
                </p>
              )}
            </div>
            <button
              type="button"
              disabled={submitting}
              onClick={handleDemo}
              className="cp-btn-light w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-sm"
            >
              <UserCheck className="w-4 h-4" />
              <span>1-Click Demo Student Login</span>
            </button>
            <button
              type="button"
              onClick={closeAuthModal}
              className="w-full py-2 px-4 rounded-lg text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--btn-ghost-bg)] transition-colors"
            >
              Continue as Guest (Limited Preview)
            </button>
          </div>

          <p className="text-[11px] text-[var(--text-dim)] text-center flex items-center justify-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" />
            <span>Passwords are salted and hashed with PBKDF2-SHA512 on the server.</span>
          </p>
        </div>
      </div>
    </div>
  );
}
