import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, Heart, Leaf, Package, Recycle, ShoppingBag, Trash2 } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import EcoBadge from '../components/EcoBadge';
import { EmptyState, ErrorState, PageLoader } from '../components/Skeletons';

const STATUS_STYLE = {
  placed: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300',
  shipped: 'bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300',
  delivered: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300',
  cancelled: 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300',
};

export default function CustomerDashboard() {
  const { user } = useAuth();
  const { addToCart } = useCart();
  const { showToast } = useToast();

  const [tab, setTab] = useState('orders');
  const [orders, setOrders] = useState([]);
  const [impact, setImpact] = useState(null);
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [ordersRes, wishRes] = await Promise.all([
        api.get('/orders/mine'),
        api.get('/wishlist'),
      ]);
      setOrders(ordersRes.data.data.orders || []);
      setImpact(ordersRes.data.data.impactSummary || null);
      setWishlist(wishRes.data.data.products || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const removeWish = async (productId) => {
    try {
      await api.delete(`/wishlist/${productId}`);
      setWishlist((prev) => prev.filter((p) => p._id !== productId));
      showToast('Removed from wishlist', 'info');
    } catch {
      showToast('Could not remove item', 'error');
    }
  };

  if (loading) return <PageLoader label="Loading your personal eco impact..." />;
  if (error) return <div className="mx-auto max-w-5xl p-6"><ErrorState message={error} onRetry={loadData} /></div>;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold text-stone-900 dark:text-stone-100">
          Welcome, {user?.name}
        </h1>
        <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
          Your personal carbon savings, plastic reduction, orders, and saved items
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-900">
          <Leaf className="h-6 w-6 text-forest-600" aria-hidden="true" />
          <p className="mt-3 text-2xl font-bold">{impact?.totalCo2SavedKg ?? 0} kg</p>
          <p className="text-xs text-stone-500">Total CO2e Saved</p>
        </div>
        <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-900">
          <Recycle className="h-6 w-6 text-forest-600" aria-hidden="true" />
          <p className="mt-3 text-2xl font-bold">{impact?.totalPlasticAvoidedG ?? 0} g</p>
          <p className="text-xs text-stone-500">Single-Use Plastic Avoided</p>
        </div>
        <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-900">
          <Award className="h-6 w-6 text-forest-600" aria-hidden="true" />
          <p className="mt-3 text-2xl font-bold">{impact?.avgEcoScore ?? 0}/100</p>
          <p className="text-xs text-stone-500">Avg Purchased EcoScore</p>
        </div>
        <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-900">
          <Package className="h-6 w-6 text-forest-600" aria-hidden="true" />
          <p className="mt-3 text-2xl font-bold">{impact?.totalOrders ?? 0}</p>
          <p className="text-xs text-stone-500">Total Orders Placed</p>
        </div>
      </div>

      {/* Personal Impact Chart */}
      {impact?.impactHistory?.length > 0 && (
        <div className="mt-8 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm dark:border-stone-800 dark:bg-stone-900">
          <h2 className="font-display text-lg font-bold text-stone-900 dark:text-stone-100">
            CO2 Saved per Order (kg)
          </h2>
          <div className="mt-4 h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={impact.impactHistory}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="co2SavedKg" name="CO2 Saved (kg)" fill="#2e6f4a" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="mt-8 flex gap-2 border-b border-stone-200 dark:border-stone-800">
        <button
          type="button"
          onClick={() => setTab('orders')}
          className={`border-b-2 px-4 py-2.5 text-sm font-semibold transition ${
            tab === 'orders'
              ? 'border-forest-600 text-forest-700 dark:text-forest-400'
              : 'border-transparent text-stone-500 hover:text-stone-800'
          }`}
        >
          Order History ({orders.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('wishlist')}
          className={`inline-flex items-center gap-1.5 border-b-2 px-4 py-2.5 text-sm font-semibold transition ${
            tab === 'wishlist'
              ? 'border-forest-600 text-forest-700 dark:text-forest-400'
              : 'border-transparent text-stone-500 hover:text-stone-800'
          }`}
        >
          <Heart className="h-4 w-4" />
          Wishlist ({wishlist.length})
        </button>
      </div>

      <div className="mt-6">
        {tab === 'orders' ? (
          orders.length === 0 ? (
            <EmptyState
              title="No orders yet"
              description="Place your first sustainable order to start tracking CO2 and plastic savings."
              action={
                <Link to="/shop" className="rounded-xl bg-forest-600 px-4 py-2 text-sm font-semibold text-white">
                  Explore Shop
                </Link>
              }
            />
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <div
                  key={order._id}
                  className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-900"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 pb-3 dark:border-stone-800">
                    <div className="text-xs text-stone-500">
                      <span className="font-mono font-semibold text-stone-800 dark:text-stone-200">
                        #{order._id.slice(-8)}
                      </span>{' '}
                      • {new Date(order.createdAt).toLocaleDateString()}
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-semibold text-forest-700 dark:text-forest-400">
                        Saved {order.co2SavedKg} kg CO2 • {order.plasticAvoidedG} g plastic
                      </span>
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${STATUS_STYLE[order.status] || ''}`}>
                        {order.status}
                      </span>
                    </div>
                  </div>
                  <ul className="mt-3 space-y-1.5 text-sm">
                    {order.items.map((item, idx) => (
                      <li key={idx} className="flex justify-between">
                        <span>
                          {item.qty}× {item.title}{' '}
                          <span className="text-xs text-stone-400">(EcoScore {item.ecoScore})</span>
                        </span>
                        <span className="font-medium">${(item.price * item.qty).toFixed(2)}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-3 flex justify-end border-t border-stone-100 pt-2 text-sm font-bold dark:border-stone-800">
                    Total: ${Number(order.total).toFixed(2)}
                  </div>
                </div>
              ))}
            </div>
          )
        ) : wishlist.length === 0 ? (
          <EmptyState
            title="Your wishlist is empty"
            description="Tap the heart icon on any sustainable product to bookmark it for later."
            action={
              <Link to="/shop" className="rounded-xl bg-forest-600 px-4 py-2 text-sm font-semibold text-white">
                Browse Marketplace
              </Link>
            }
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {wishlist.map((product) => (
              <div
                key={product._id}
                className="flex flex-col rounded-2xl border border-stone-200 bg-white p-4 shadow-sm dark:border-stone-800 dark:bg-stone-900"
              >
                <Link to={`/products/${product.slug}`} className="font-semibold hover:text-forest-700">
                  {product.title}
                </Link>
                <div className="mt-2 flex items-center justify-between">
                  <EcoBadge score={product.ecoScore} grade={product.ecoGrade} />
                  <span className="font-bold">${Number(product.price).toFixed(2)}</span>
                </div>
                <div className="mt-4 flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      addToCart(product, 1);
                      showToast(`Added "${product.title}" to cart`, 'success');
                    }}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-forest-600 py-2 text-xs font-semibold text-white hover:bg-forest-700"
                  >
                    <ShoppingBag className="h-3.5 w-3.5" />
                    Add to Cart
                  </button>
                  <button
                    type="button"
                    onClick={() => removeWish(product._id)}
                    aria-label="Remove from wishlist"
                    className="rounded-xl border border-stone-200 p-2 text-stone-500 hover:bg-rose-50 hover:text-rose-600 dark:border-stone-700"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

