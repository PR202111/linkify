import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { setPassword, changePassword, sendOtp, verifyOtp } from '../api/auth';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import DashboardHeader from '../components/DashboardHeader';

const inputClass =
  'w-full px-4 py-3 border border-gray-300 dark:border-white/10 rounded-xl bg-white dark:bg-transparent focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-violet-500 focus:border-transparent transition-shadow text-gray-900 dark:text-white';
const labelClass = 'block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5';

export default function Account() {
  const { user, refreshUser } = useAuth();
  const { success, error: toastError } = useToast();
  const navigate = useNavigate();

  const hasPassword = user?.has_password ?? false;
  const emailVerified = user?.email_verified ?? false;

  const [setPwd, setSetPwd] = useState({ password: '', confirm: '' });
  const [chgPwd, setChgPwd] = useState({ old: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showVerifyOtp, setShowVerifyOtp] = useState(false);
  const [verifyOtpCode, setVerifyOtpCode] = useState('');
  const [resending, setResending] = useState(false);

  const handleResendOtp = async () => {
    setResending(true);
    setError('');
    try {
      await sendOtp(user?.email);
      success('Verification code resent to your email');
    } catch (err) {
      setError(err.message);
      toastError(err.message);
    } finally {
      setResending(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError('');
    if (!verifyOtpCode.trim()) return;
    setSubmitting(true);
    try {
      await verifyOtp(user?.email, verifyOtpCode.trim());
      await refreshUser();
      setShowVerifyOtp(false);
      setVerifyOtpCode('');
      success('Email verified!');
    } catch (err) {
      setError(err.message);
      toastError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSetPassword = async (e) => {
    e.preventDefault();
    setError('');
    if (setPwd.password !== setPwd.confirm) {
      setError('Passwords do not match.');
      return;
    }
    setSubmitting(true);
    try {
      await setPassword(setPwd.password);
      await refreshUser();
      setSetPwd({ password: '', confirm: '' });
      success('Password set successfully.');
    } catch (err) {
      setError(err.message);
      toastError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setError('');
    if (chgPwd.password !== chgPwd.confirm) {
      setError('New passwords do not match.');
      return;
    }
    setSubmitting(true);
    try {
      await changePassword(chgPwd.old, chgPwd.password);
      setChgPwd({ old: '', password: '', confirm: '' });
      success('Password changed successfully.');
    } catch (err) {
      setError(err.message);
      toastError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0b0b14]">
      <DashboardHeader onUpgrade={() => {}} upgrading={false} isPremium={user?.is_premium_user} />

      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white">Account settings</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              {user?.email} · Password management
            </p>
          </div>
          <button
            onClick={() => navigate('/dashboard')}
            className="text-sm text-indigo-600 dark:text-violet-400 hover:underline"
          >
            ← Back to dashboard
          </button>
        </div>

        {error && (
          <div className="mb-6 text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-xl px-4 py-3">
            {error}
          </div>
        )}

        <div className="grid md:grid-cols-2 gap-6">
          {hasPassword ? (
            <section className="glass-card rounded-2xl p-6">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">Change password</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 mb-5">
                Verify your current password first.
              </p>
              <form onSubmit={handleChangePassword} className="space-y-4">
                <div>
                  <label className={labelClass}>Current password</label>
                  <input
                    type="password"
                    required
                    value={chgPwd.old}
                    onChange={(e) => setChgPwd({ ...chgPwd, old: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>New password</label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={chgPwd.password}
                    onChange={(e) => setChgPwd({ ...chgPwd, password: e.target.value })}
                    className={inputClass}
                    placeholder="Min. 8 characters"
                  />
                </div>
                <div>
                  <label className={labelClass}>Confirm new password</label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={chgPwd.confirm}
                    onChange={(e) => setChgPwd({ ...chgPwd, confirm: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 bg-linear-to-r from-indigo-600 to-violet-600 text-white font-semibold rounded-xl hover:from-indigo-500 hover:to-violet-500 disabled:opacity-50 transition-all shadow-lg shadow-indigo-500/20 active:scale-[0.98]"
                >
                  {submitting ? 'Updating…' : 'Change password'}
                </button>
              </form>
            </section>
          ) : hasPassword ? (
            <section className="glass-card rounded-2xl p-6">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">Change password</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 mb-5">
                Verify your current password first.
              </p>
              <form onSubmit={handleChangePassword} className="space-y-4">
                <div>
                  <label className={labelClass}>Current password</label>
                  <input
                    type="password"
                    required
                    value={chgPwd.old}
                    onChange={(e) => setChgPwd({ ...chgPwd, old: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>New password</label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={chgPwd.password}
                    onChange={(e) => setChgPwd({ ...chgPwd, password: e.target.value })}
                    className={inputClass}
                    placeholder="Min. 8 characters"
                  />
                </div>
                <div>
                  <label className={labelClass}>Confirm new password</label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={chgPwd.confirm}
                    onChange={(e) => setChgPwd({ ...chgPwd, confirm: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 bg-linear-to-r from-indigo-600 to-violet-600 text-white font-semibold rounded-xl hover:from-indigo-500 hover:to-violet-500 disabled:opacity-50 transition-all shadow-lg shadow-indigo-500/20 active:scale-[0.98]"
                >
                  {submitting ? 'Updating…' : 'Change password'}
                </button>
              </form>
            </section>
          ) : !emailVerified ? (
            <section className="glass-card rounded-2xl p-6">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">Verify your email</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 mb-5">
                Please verify your email address before setting a password.
              </p>
              {!showVerifyOtp ? (
                <button
                  onClick={handleResendOtp}
                  disabled={resending}
                  className="w-full py-3 bg-linear-to-r from-indigo-600 to-violet-600 text-white font-semibold rounded-xl hover:from-indigo-500 hover:to-violet-500 disabled:opacity-50 transition-all shadow-lg shadow-indigo-500/20 active:scale-[0.98]"
                >
                  {resending ? 'Sending…' : 'Send verification code'}
                </button>
              ) : (
                <form onSubmit={handleVerifyOtp} className="space-y-4">
                  <div>
                    <label className={labelClass}>Verification code</label>
                    <input
                      type="text"
                      required
                      maxLength={6}
                      value={verifyOtpCode}
                      onChange={(e) => setVerifyOtpCode(e.target.value.replace(/[^0-9]/g, ''))}
                      className={inputClass}
                      placeholder="6-digit code"
                    />
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="flex-1 py-3 bg-linear-to-r from-indigo-600 to-violet-600 text-white font-semibold rounded-xl hover:from-indigo-500 hover:to-violet-500 disabled:opacity-50 transition-all shadow-lg shadow-indigo-500/20 active:scale-[0.98]"
                    >
                      {submitting ? 'Verifying…' : 'Verify'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowVerifyOtp(false)}
                      className="flex-1 py-3 border border-gray-300 dark:border-white/10 rounded-xl font-semibold text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-white/5 transition-all"
                    >
                      Cancel
                    </button>
                  </div>
                  <button
                    onClick={handleResendOtp}
                    disabled={resending}
                    className="text-xs text-indigo-600 dark:text-violet-400 hover:underline font-medium"
                  >
                    {resending ? 'Resending…' : 'Resend code'}
                  </button>
                </form>
              )}
            </section>
          ) : (
            <section className="glass-card rounded-2xl p-6">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">Set a password</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 mb-5">
                Add a password so you can sign in with email.
              </p>
              <form onSubmit={handleSetPassword} className="space-y-4">
                <div>
                  <label className={labelClass}>New password</label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={setPwd.password}
                    onChange={(e) => setSetPwd({ ...setPwd, password: e.target.value })}
                    className={inputClass}
                    placeholder="Min. 8 characters"
                  />
                </div>
                <div>
                  <label className={labelClass}>Confirm password</label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={setPwd.confirm}
                    onChange={(e) => setSetPwd({ ...setPwd, confirm: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 bg-linear-to-r from-indigo-600 to-violet-600 text-white font-semibold rounded-xl hover:from-indigo-500 hover:to-violet-500 disabled:opacity-50 transition-all shadow-lg shadow-indigo-500/20 active:scale-[0.98]"
                >
                  {submitting ? 'Saving…' : 'Set password'}
                </button>
              </form>
            </section>
          )}

          <section className="glass-card rounded-2xl p-6 bg-white/50 dark:bg-transparent">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">Sign-in methods</h2>
            <ul className="mt-4 space-y-3 text-sm text-gray-600 dark:text-gray-300">
              <li className="flex items-center justify-between">
                <span>{user?.email}</span>
              </li>
              <li className="flex items-center justify-between rounded-xl px-3 py-2 bg-gray-100/70 dark:bg-white/5">
                <span>Email authentication</span>
                {emailVerified ? (
                  <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                    Enabled
                  </span>
                ) : (
                  <span className="text-xs font-semibold text-amber-600 dark:text-amber-400">
                    Email not verified
                  </span>
                )}
              </li>
              {!emailVerified && (
                <li className="rounded-xl px-3 py-2 text-xs text-gray-500 dark:text-gray-400">
                  You must verify your email before you can set a password or upgrade to Premium.
                </li>
              )}
            </ul>
            <p className="mt-5 text-xs text-gray-400 dark:text-gray-500 leading-relaxed">
              Forgot your password? Use the "Forgot password?" link on the sign-in page to reset it via email.
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}