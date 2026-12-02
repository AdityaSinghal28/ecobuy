import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Leaf } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function LoginPage() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const user = await login({ email, password });
      showToast(`Welcome back, ${user.name}!`, 'success');
      const fallback =
        user.role === 'admin' ? '/admin' : user.role === 'seller' ? '/seller' : '/dashboard';
      navigate(location.state?.from?.pathname || fallback, { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid email or password');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (demoEmail, demoPass) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setError('');
  };

  return (
    <div className="mx-auto flex max-w-md flex-col justify-center px-4 py-14">
      <div className="rounded-2xl border border-stone-200 bg-white p-8 shadow-sm dark:border-stone-800 dark:bg-stone-900">
        <div className="mb-6 flex items-center gap-2 text-forest-700 dark:text-forest-400">
          <Leaf className="h-6 w-6" aria-hidden="true" />
          <h1 className="font-display text-2xl font-bold text-stone-900 dark:text-stone-100">
            Sign in to EcoBuy
          </h1>
        </div>

        {error && (
          <div role="alert" className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="login-email" className="mb-1 block text-xs font-semibold text-stone-700 dark:text-stone-300">
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm dark:border-stone-700 dark:bg-stone-800"
            />
          </div>

          <div>
            <label htmlFor="login-password" className="mb-1 block text-xs font-semibold text-stone-700 dark:text-stone-300">
              Password
            </label>
            <input
              id="login-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm dark:border-stone-700 dark:bg-stone-800"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-forest-600 py-2.5 text-sm font-semibold text-white transition hover:bg-forest-700 disabled:opacity-60"
          >
            {submitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="mt-6 border-t border-stone-100 pt-5 dark:border-stone-800">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-stone-500">
            Quick Demo Accounts
          </p>
          <div className="grid grid-cols-3 gap-2 text-xs">
            <button
              type="button"
              onClick={() => fillDemo('customer1@ecobuy.com', 'Customer@123')}
              className="rounded-lg border border-stone-200 px-2 py-1.5 font-medium hover:bg-stone-100 dark:border-stone-700 dark:hover:bg-stone-800"
            >
              Customer
            </button>
            <button
              type="button"
              onClick={() => fillDemo('seller1@ecobuy.com', 'Seller@123')}
              className="rounded-lg border border-stone-200 px-2 py-1.5 font-medium hover:bg-stone-100 dark:border-stone-700 dark:hover:bg-stone-800"
            >
              Seller
            </button>
            <button
              type="button"
              onClick={() => fillDemo('admin@ecobuy.com', 'Admin@123')}
              className="rounded-lg border border-stone-200 px-2 py-1.5 font-medium hover:bg-stone-100 dark:border-stone-700 dark:hover:bg-stone-800"
            >
              Admin
            </button>
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-stone-600 dark:text-stone-400">
          New to EcoBuy?{' '}
          <Link to="/register" className="font-semibold text-forest-700 hover:underline dark:text-forest-400">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}

