import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Leaf, Store, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function RegisterPage() {
  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'customer',
    shopName: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const user = await register(form);
      showToast('Account created! Welcome to EcoBuy.', 'success');
      navigate(user.role === 'seller' ? '/seller' : '/shop', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to register account');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex max-w-md flex-col justify-center px-4 py-12">
      <div className="rounded-2xl border border-stone-200 bg-white p-8 shadow-sm dark:border-stone-800 dark:bg-stone-900">
        <div className="mb-6 flex items-center gap-2 text-forest-700 dark:text-forest-400">
          <Leaf className="h-6 w-6" aria-hidden="true" />
          <h1 className="font-display text-2xl font-bold text-stone-900 dark:text-stone-100">
            Create your account
          </h1>
        </div>

        {error && (
          <div role="alert" className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <span className="mb-1.5 block text-xs font-semibold text-stone-700 dark:text-stone-300">
              Account Type
            </span>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setForm((f) => ({ ...f, role: 'customer' }))}
                aria-pressed={form.role === 'customer'}
                className={`flex items-center justify-center gap-2 rounded-xl border py-2.5 text-sm font-semibold transition ${
                  form.role === 'customer'
                    ? 'border-forest-600 bg-forest-50 text-forest-800 dark:bg-forest-950 dark:text-forest-300'
                    : 'border-stone-200 text-stone-600 dark:border-stone-700 dark:text-stone-300'
                }`}
              >
                <User className="h-4 w-4" aria-hidden="true" />
                Customer
              </button>
              <button
                type="button"
                onClick={() => setForm((f) => ({ ...f, role: 'seller' }))}
                aria-pressed={form.role === 'seller'}
                className={`flex items-center justify-center gap-2 rounded-xl border py-2.5 text-sm font-semibold transition ${
                  form.role === 'seller'
                    ? 'border-forest-600 bg-forest-50 text-forest-800 dark:bg-forest-950 dark:text-forest-300'
                    : 'border-stone-200 text-stone-600 dark:border-stone-700 dark:text-stone-300'
                }`}
              >
                <Store className="h-4 w-4" aria-hidden="true" />
                Seller
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="reg-name" className="mb-1 block text-xs font-semibold text-stone-700 dark:text-stone-300">
              Full Name
            </label>
            <input
              id="reg-name"
              type="text"
              required
              minLength={2}
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="Alex Rivera"
              className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm dark:border-stone-700 dark:bg-stone-800"
            />
          </div>

          {form.role === 'seller' && (
            <div>
              <label htmlFor="reg-shop" className="mb-1 block text-xs font-semibold text-stone-700 dark:text-stone-300">
                Shop Name
              </label>
              <input
                id="reg-shop"
                type="text"
                required
                value={form.shopName}
                onChange={(e) => setForm((f) => ({ ...f, shopName: e.target.value }))}
                placeholder="GreenLeaf Goods"
                className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm dark:border-stone-700 dark:bg-stone-800"
              />
            </div>
          )}

          <div>
            <label htmlFor="reg-email" className="mb-1 block text-xs font-semibold text-stone-700 dark:text-stone-300">
              Email Address
            </label>
            <input
              id="reg-email"
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              placeholder="alex@example.com"
              className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm dark:border-stone-700 dark:bg-stone-800"
            />
          </div>

          <div>
            <label htmlFor="reg-password" className="mb-1 block text-xs font-semibold text-stone-700 dark:text-stone-300">
              Password (min 6 characters)
            </label>
            <input
              id="reg-password"
              type="password"
              required
              minLength={6}
              value={form.password}
              onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
              placeholder="••••••••"
              className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm dark:border-stone-700 dark:bg-stone-800"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-forest-600 py-2.5 text-sm font-semibold text-white transition hover:bg-forest-700 disabled:opacity-60"
          >
            {submitting ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-stone-600 dark:text-stone-400">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-forest-700 hover:underline dark:text-forest-400">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}

