import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, Leaf, Lock } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';

export default function CheckoutPage() {
  const { user } = useAuth();
  const { items, subtotal, totalCo2SavedKg, totalPlasticAvoidedG, clearCart } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [address, setAddress] = useState({
    fullName: user?.name || '',
    street: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'USA',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-bold">No items in cart</h1>
        <p className="mt-2 text-sm text-stone-500">Add sustainable products before checking out.</p>
        <Link to="/shop" className="mt-5 inline-block rounded-xl bg-forest-600 px-5 py-2.5 text-sm font-semibold text-white">
          Go to Shop
        </Link>
      </div>
    );
  }

  const handleCheckout = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const payload = {
        items: items.map((i) => ({ productId: i._id, qty: i.qty })),
        shippingAddress: address,
      };
      const res = await api.post('/orders', payload);
      const order = res.data.data.order;
      clearCart();
      showToast('Order placed! Thank you for shopping sustainably.', 'success');
      navigate(`/order-confirmation/${order._id}`, { state: { order } });
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to place order');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="mb-6 font-display text-3xl font-bold text-stone-900 dark:text-stone-100">
        Simulated Eco Checkout
      </h1>

      <div className="grid gap-8 lg:grid-cols-3">
        <form
          onSubmit={handleCheckout}
          className="space-y-5 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm dark:border-stone-800 dark:bg-stone-900 lg:col-span-2"
        >
          <h2 className="font-display text-xl font-bold">Shipping Address</h2>

          {error && (
            <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300">
              {error}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="ship-name" className="mb-1 block text-xs font-semibold">Full Name</label>
              <input
                id="ship-name"
                required
                value={address.fullName}
                onChange={(e) => setAddress((a) => ({ ...a, fullName: e.target.value }))}
                className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm dark:border-stone-700 dark:bg-stone-800"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="ship-street" className="mb-1 block text-xs font-semibold">Street Address</label>
              <input
                id="ship-street"
                required
                value={address.street}
                onChange={(e) => setAddress((a) => ({ ...a, street: e.target.value }))}
                placeholder="742 Evergreen Way"
                className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm dark:border-stone-700 dark:bg-stone-800"
              />
            </div>

            <div>
              <label htmlFor="ship-city" className="mb-1 block text-xs font-semibold">City</label>
              <input
                id="ship-city"
                required
                value={address.city}
                onChange={(e) => setAddress((a) => ({ ...a, city: e.target.value }))}
                className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm dark:border-stone-700 dark:bg-stone-800"
              />
            </div>

            <div>
              <label htmlFor="ship-state" className="mb-1 block text-xs font-semibold">State / Province</label>
              <input
                id="ship-state"
                required
                value={address.state}
                onChange={(e) => setAddress((a) => ({ ...a, state: e.target.value }))}
                className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm dark:border-stone-700 dark:bg-stone-800"
              />
            </div>

            <div>
              <label htmlFor="ship-zip" className="mb-1 block text-xs font-semibold">Postal Code</label>
              <input
                id="ship-zip"
                required
                value={address.postalCode}
                onChange={(e) => setAddress((a) => ({ ...a, postalCode: e.target.value }))}
                className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm dark:border-stone-700 dark:bg-stone-800"
              />
            </div>

            <div>
              <label htmlFor="ship-country" className="mb-1 block text-xs font-semibold">Country</label>
              <input
                id="ship-country"
                required
                value={address.country}
                onChange={(e) => setAddress((a) => ({ ...a, country: e.target.value }))}
                className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm dark:border-stone-700 dark:bg-stone-800"
              />
            </div>
          </div>

          <div className="rounded-xl border border-forest-200 bg-forest-50 p-4 text-xs text-forest-900 dark:border-forest-800 dark:bg-forest-950/40 dark:text-forest-200">
            <div className="flex items-center gap-2 font-semibold">
              <Lock className="h-4 w-4" aria-hidden="true" />
              Simulated Checkout Mode
            </div>
            <p className="mt-1">
              No real payment card is charged. Submitting creates a verified order, decrements inventory atomically, and records your CO2 & plastic savings.
            </p>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-forest-600 py-3 text-sm font-semibold text-white transition hover:bg-forest-700 disabled:opacity-60"
          >
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            {submitting ? 'Placing Order...' : `Place Eco Order ($${subtotal.toFixed(2)})`}
          </button>
        </form>

        <aside className="h-fit space-y-4 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm dark:border-stone-800 dark:bg-stone-900">
          <h2 className="font-display text-lg font-bold">Order Items ({items.length})</h2>
          <ul className="divide-y divide-stone-100 text-sm dark:divide-stone-800">
            {items.map((item) => (
              <li key={item._id} className="flex justify-between py-2.5">
                <span className="pr-2 text-stone-700 dark:text-stone-300">
                  {item.qty}× {item.title}
                </span>
                <span className="font-semibold">${(item.price * item.qty).toFixed(2)}</span>
              </li>
            ))}
          </ul>

          <div className="rounded-xl bg-forest-50 p-3.5 text-xs text-forest-900 dark:bg-forest-950/60 dark:text-forest-200">
            <p className="flex items-center gap-1.5 font-bold">
              <Leaf className="h-3.5 w-3.5" aria-hidden="true" />
              Your Order Savings
            </p>
            <p className="mt-1">
              {totalCo2SavedKg} kg CO2e saved • {totalPlasticAvoidedG} g plastic avoided
            </p>
          </div>

          <div className="flex justify-between border-t border-stone-100 pt-3 text-base font-bold dark:border-stone-800">
            <span>Total</span>
            <span>${subtotal.toFixed(2)}</span>
          </div>
        </aside>
      </div>
    </div>
  );
}

