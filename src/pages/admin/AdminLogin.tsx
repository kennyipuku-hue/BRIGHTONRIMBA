import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import {
  LockKeyhole,
  Mail,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
} from 'lucide-react';

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
const navigate = useNavigate();

  const handleLogin = async (
  event: React.FormEvent<HTMLFormElement>
) => {
  event.preventDefault();

  if (isSubmitting) return;

  setMessage('');
  setIsSubmitting(true);

  let signedIn = false;
  let authorized = false;

  try {
    // Authenticate with Supabase
    const { data, error } =
      await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

    if (error || !data.user || !data.session) {
      setMessage(
        'Unable to sign in. Please check your credentials.'
      );
      return;
    }

    signedIn = true;

    // Verify administrator permissions
    const { data: admin, error: adminError } =
      await supabase
        .from('admin_users')
        .select('id, display_name, role, is_active')
        .eq('id', data.user.id)
        .eq('is_active', true)
        .in('role', ['owner', 'admin'])
        .maybeSingle();

    if (adminError || !admin) {
      setMessage(
        'Access denied. You do not have administrator permissions.'
      );
      return;
    }

    authorized = true;

    // Open the administrator dashboard
    setPassword('');
    navigate('/admin', { replace: true });

  } catch {
    setMessage(
      'Unable to connect. Please try again.'
    );
  } finally {
    if (signedIn && !authorized) {
      await supabase.auth
        .signOut({ scope: 'local' })
        .catch(() => undefined);
    }

    setIsSubmitting(false);
  }
};

  if (!import.meta.env.DEV) {
    return null;
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-charcoal-900 px-5 py-12">

      <div className="w-full max-w-md">

        {/* Branding */}
        <div className="mb-8 text-center">
          <h1 className="font-serif text-3xl text-ivory-100">
            Brighton Rimba
          </h1>

          <p className="mt-3 text-xs uppercase tracking-[0.3em] text-earth-ochre">
            Administration Portal
          </p>
        </div>

        {/* Login Card */}
        <div className="bg-ivory-50 p-8 shadow-2xl sm:p-10">

          <div className="mb-6 flex h-12 w-12 items-center justify-center bg-charcoal-900 text-ivory-100">
            <LockKeyhole className="h-6 w-6" />
          </div>

          <h2 className="font-serif text-3xl text-charcoal-900">
            Welcome back.
          </h2>

          <p className="mt-3 text-sm leading-relaxed text-charcoal-900/60">
            Sign in to manage your website, content
            and Foundation activities.
          </p>

          {/* Login Form */}
          <form
            onSubmit={handleLogin}
            className="mt-8 space-y-6"
          >

            {/* Email */}
            <div>
              <label
                htmlFor="admin-email"
                className="mb-2 block text-sm font-medium"
              >
                Email address
              </label>

              <div className="relative">
                <Mail className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-900/40" />

                <input
                  id="admin-email"
                  type="email"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    setMessage('');
                  }}
                  placeholder="Enter your email"
                  autoComplete="username"
                  required
                  className="w-full border border-charcoal-900/20 bg-transparent py-3 pl-11 pr-4 text-sm outline-none focus:border-earth-ochre"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="admin-password"
                className="mb-2 block text-sm font-medium"
              >
                Password
              </label>

              <div className="relative">
                <LockKeyhole className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-900/40" />

                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    setMessage('');
                  }}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                  className="w-full border border-charcoal-900/20 bg-transparent py-3 pl-11 pr-12 text-sm outline-none focus:border-earth-ochre"
                />

                <button
                  type="button"
                  aria-label={
                    showPassword
                      ? 'Hide password'
                      : 'Show password'
                  }
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-charcoal-900/50"
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5" />
                  ) : (
                    <Eye className="h-5 w-5" />
                  )}
                </button>
              </div>
            </div>

            {/* Feedback Message */}
            {message && (
              <div
                role="status"
                className="border border-earth-ochre/40 bg-earth-ochre/10 p-4 text-sm"
              >
                {message}
              </div>
            )}

            {/* Login Button */}
            <button
  type="submit"
  disabled={isSubmitting}
  className="flex w-full items-center justify-center gap-3 bg-charcoal-900 px-8 py-4 text-xs font-medium uppercase tracking-[0.2em] text-ivory-100 transition-colors hover:bg-charcoal-900/90 disabled:cursor-not-allowed disabled:opacity-50"
>
  {isSubmitting ? 'Signing In...' : 'Sign In'}

  <ArrowRight className="h-4 w-4" />
</button>

          </form>

          {/* Development Notice */}
          <p className="mt-6 text-center text-xs leading-relaxed text-charcoal-900/50">
  Restricted access. Authorised administrators only.
</p>

        </div>

        {/* Back to Website */}
        <a
          href="/"
          className="mt-8 flex items-center justify-center gap-2 text-sm text-ivory-100/60 transition-colors hover:text-ivory-100"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to website
        </a>

      </div>
    </div>
  );
}