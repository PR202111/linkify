import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { login, sendOtp, verifyOtp } from '../api/auth';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import AuthLayout from '../components/AuthLayout';
import GoogleSignInButton from '../components/GoogleSignInButton';

const STEPS = { EMAIL: 0, VERIFY: 1 };

export default function Signup() {
  const [step, setStep] = useState(STEPS.EMAIL);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const { refreshUser } = useAuth();
  const { success, error: toastError } = useToast();
  const hasGoogle = !!import.meta.env.VITE_GOOGLE_CLIENT_ID;

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim()) return;
    setSubmitting(true);
    try {
      await sendOtp(email.trim());
      setStep(STEPS.VERIFY);
      success('Verification code sent to your email');
    } catch (err) {
      setError(err.message);
      toastError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!otp.trim() || !password.trim()) return;
    setSubmitting(true);

    try {
      await verifyOtp(email.trim(), otp.trim(), password);
      await login(email.trim(), password);
      await refreshUser();
      success('Account created — welcome to ShortLink!');
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
      toastError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Start shortening links in seconds — it's free"
      footer={
        <p className="text-center text-sm text-gray-500 dark:text-gray-400">
          Already have an account?{' '}
          <Link to="/login" className="text-indigo-600 dark:text-violet-400 hover:underline font-semibold">
            Sign in
          </Link>
        </p>
      }
    >
      {hasGoogle && step === STEPS.EMAIL && (
        <>
          <GoogleSignInButton onError={setError} text="signup_with" />
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-200 dark:border-white/10" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-3 bg-white dark:bg-[#12121a] text-gray-500">or sign up with email</span>
            </div>
          </div>
        </>
      )}

      <form onSubmit={step === STEPS.EMAIL ? handleSendOtp : handleSubmit} className="space-y-4">
        {error && (
          <div className="text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-xl px-4 py-3">
            {error}
          </div>
        )}

        {step === STEPS.EMAIL && (
          <>
            <div>
              <label htmlFor="email" className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                Email
              </label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 dark:border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-violet-500 focus:border-transparent transition-shadow"
                placeholder="you@example.com"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 bg-linear-to-r from-indigo-600 to-violet-600 text-white font-semibold rounded-xl hover:from-indigo-500 hover:to-violet-500 disabled:opacity-50 transition-all shadow-lg shadow-indigo-500/20 active:scale-[0.98]"
            >
              {submitting ? 'Sending code…' : 'Send verification code'}
            </button>
          </>
        )}

        {step === STEPS.VERIFY && (
          <>
            <div>
              <label htmlFor="otp" className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                Verification code
              </label>
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">
                We sent a 6-digit code to <span className="font-medium">{email}</span>. Check your email.
              </p>
              <input
                id="otp"
                type="text"
                required
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/[^0-9]/g, ''))}
                className="w-full px-4 py-3 border border-gray-300 dark:border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-violet-500 focus:border-transparent transition-shadow text-center text-2xl tracking-widest"
                placeholder="———"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                Password
              </label>
              <input
                id="password"
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 dark:border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-violet-500 focus:border-transparent transition-shadow"
                placeholder="Min. 8 characters"
              />
            </div>

            <div className="flex gap-2">
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 py-3.5 bg-linear-to-r from-indigo-600 to-violet-600 text-white font-semibold rounded-xl hover:from-indigo-500 hover:to-violet-500 disabled:opacity-50 transition-all shadow-lg shadow-indigo-500/20 active:scale-[0.98]"
              >
                {submitting ? 'Creating account…' : 'Verify & create account'}
              </button>
              <button
                type="button"
                onClick={() => setStep(STEPS.EMAIL)}
                className="flex-1 py-3.5 border border-gray-300 dark:border-white/10 rounded-xl font-semibold text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-white/5 transition-all"
              >
                Change email
              </button>
            </div>
          </>
        )}
      </form>
    </AuthLayout>
  );
}
