import { useCallback, useEffect, useState } from 'react';
import { Check, DollarSign, Leaf, Package, ShieldCheck, Users, X } from 'lucide-react';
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
import { useToast } from '../context/ToastContext';
import EcoBadge from '../components/EcoBadge';
import { EmptyState, ErrorState, PageLoader } from '../components/Skeletons';

export default function AdminDashboard() {
  const { showToast } = useToast();
  const [tab, setTab] = useState('approvals');
  const [stats, setStats] = useState(null);
  const [products, setProducts] = useState([]);
  const [users, setUsers] = useState([]);
  const [overrideValues, setOverrideValues] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadAdmin = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [statsRes, prodRes, usersRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/products'),
        api.get('/admin/users'),
      ]);
      setStats(statsRes.data.data);
      setProducts(prodRes.data.data.products || []);
      setUsers(usersRes.data.data.users || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load admin console');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAdmin();
  }, [loadAdmin]);

  const handleApproveProduct = async (productId, status) => {
    try {
      await api.patch(`/admin/products/${productId}/approve`, { status });
      showToast(`Product ${status}`, 'success');
      await loadAdmin();
    } catch (err) {
      showToast(err.response?.data?.message || 'Action failed', 'error');
    }
  };

  const handleOverrideScore = async (productId) => {
    const val = overrideValues[productId];
    if (val === undefined || val === '') return;
    try {
      await api.patch(`/admin/products/${productId}/override-score`, { ecoScore: Number(val) });
      showToast('EcoScore overridden', 'success');
      await loadAdmin();
    } catch (err) {
      showToast(err.response?.data?.message || 'Override failed', 'error');
    }
  };

  const handleToggleUserApproval = async (u) => {
    try {
      await api.patch(`/admin/users/${u._id}`, { isApproved: !u.isApproved });
      showToast(`Updated ${u.name}`, 'success');
      await loadAdmin();
    } catch (err) {
      showToast(err.response?.data?.message || 'Update failed', 'error');
    }
  };

  if (loading) return <PageLoader label="Loading Admin Console..." />;
  if (error) return <div className="mx-auto max-w-6xl p-6"><ErrorState message={error} onRetry={loadAdmin} /></div>;

  const pendingProducts = products.filter((p) => p.status === 'pending');
  const pendingSellers = users.filter((u) => u.role === 'seller' && !u.isApproved);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold text-stone-900 dark:text-stone-100">
          Admin Governance Console
        </h1>
        <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
          Approve sellers and products, audit or override EcoScores, and monitor platform sustainability
        </p>
      </div>

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-900">
          <Users className="h-6 w-6 text-forest-600" />
          <p className="mt-3 text-2xl font-bold">{stats?.counts?.users ?? 0}</p>
          <p className="text-xs text-stone-500">
            {stats?.counts?.sellers ?? 0} Sellers • {stats?.counts?.customers ?? 0} Customers
          </p>
        </div>
        <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-900">
          <Package className="h-6 w-6 text-forest-600" />
          <p className="mt-3 text-2xl font-bold">{stats?.counts?.products ?? 0}</p>
          <p className="text-xs text-stone-500">
            {stats?.counts?.approvedProducts ?? 0} Approved • {pendingProducts.length} Pending
          </p>
        </div>
        <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-900">
          <DollarSign className="h-6 w-6 text-forest-600" />
          <p className="mt-3 text-2xl font-bold">${stats?.impact?.totalRevenue ?? 0}</p>
          <p className="text-xs text-stone-500">{stats?.counts?.orders ?? 0} Orders</p>
        </div>
        <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-900">
          <Leaf className="h-6 w-6 text-forest-600" />
          <p className="mt-3 text-2xl font-bold">{stats?.impact?.totalCo2SavedKg ?? 0} kg</p>
          <p className="text-xs text-stone-500">
            CO2e Saved • {stats?.impact?.totalPlasticAvoidedKg ?? 0} kg plastic avoided
          </p>
        </div>
      </div>

      {/* Eco Grade Distribution Chart */}
      {stats?.gradeDistribution && (
        <div className="mt-8 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm dark:border-stone-800 dark:bg-stone-900">
          <h2 className="font-display text-lg font-bold">Catalog EcoGrade Distribution</h2>
          <div className="mt-4 h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.gradeDistribution}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                <XAxis dataKey="grade" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" name="Products" fill="#2e6f4a" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="mt-8 flex flex-wrap gap-2 border-b border-stone-200 dark:border-stone-800">
        {[
          { key: 'approvals', label: `Pending Approvals (${pendingProducts.length + pendingSellers.length})` },
          { key: 'products', label: `All Products (${products.length})` },
          { key: 'users', label: `Users (${users.length})` },
        ].map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`border-b-2 px-4 py-2.5 text-sm font-semibold transition ${
              tab === t.key
                ? 'border-forest-600 text-forest-700 dark:text-forest-400'
                : 'border-transparent text-stone-500 hover:text-stone-800'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="mt-6 space-y-6">
        {tab === 'approvals' && (
          <>
            {pendingSellers.length > 0 && (
              <section>
                <h3 className="mb-3 text-sm font-bold uppercase tracking-wider text-stone-500">
                  Pending Seller Shops
                </h3>
                <div className="space-y-3">
                  {pendingSellers.map((s) => (
                    <div
                      key={s._id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-900"
                    >
                      <div>
                        <p className="font-semibold">{s.shopName || s.name}</p>
                        <p className="text-xs text-stone-500">{s.name} • {s.email}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleToggleUserApproval(s)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-forest-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-forest-700"
                      >
                        <ShieldCheck className="h-4 w-4" />
                        Approve Seller
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            )}

            <section>
              <h3 className="mb-3 text-sm font-bold uppercase tracking-wider text-stone-500">
                Pending Product Submissions ({pendingProducts.length})
              </h3>
              {pendingProducts.length === 0 ? (
                <EmptyState title="All caught up!" description="No pending product approvals in queue." />
              ) : (
                <div className="space-y-3">
                  {pendingProducts.map((p) => (
                    <div
                      key={p._id}
                      className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm dark:border-stone-800 dark:bg-stone-900"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold">{p.title}</span>
                          <EcoBadge score={p.ecoScore} grade={p.ecoGrade} />
                        </div>
                        <p className="mt-1 text-xs text-stone-500">
                          {p.category} • ${p.price} • Seller: {p.seller?.shopName || p.seller?.name}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => handleApproveProduct(p._id, 'approved')}
                          className="inline-flex items-center gap-1 rounded-xl bg-forest-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-forest-700"
                        >
                          <Check className="h-3.5 w-3.5" />
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => handleApproveProduct(p._id, 'rejected')}
                          className="inline-flex items-center gap-1 rounded-xl border border-rose-300 px-3.5 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                        >
                          <X className="h-3.5 w-3.5" />
                          Reject
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </>
        )}

        {tab === 'products' && (
          <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white shadow-sm dark:border-stone-800 dark:bg-stone-900">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-stone-200 bg-stone-50 text-xs uppercase text-stone-500 dark:border-stone-800 dark:bg-stone-800/50">
                <tr>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Current Score</th>
                  <th className="px-4 py-3">Override EcoScore</th>
                  <th className="px-4 py-3 text-right">Moderation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 dark:divide-stone-800">
                {products.map((p) => (
                  <tr key={p._id}>
                    <td className="px-4 py-3">
                      <p className="font-medium">{p.title}</p>
                      <p className="text-xs text-stone-500">{p.category}</p>
                    </td>
                    <td className="px-4 py-3 capitalize">{p.status}</td>
                    <td className="px-4 py-3">
                      <EcoBadge score={p.ecoScore} grade={p.ecoGrade} />
                      {p.ecoScoreOverridden && (
                        <span className="ml-1.5 text-[10px] font-semibold text-amber-600">(Overridden)</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <input
                          type="number"
                          min="0"
                          max="100"
                          placeholder={String(p.ecoScore)}
                          value={overrideValues[p._id] ?? ''}
                          onChange={(e) =>
                            setOverrideValues((prev) => ({ ...prev, [p._id]: e.target.value }))
                          }
                          className="w-20 rounded-lg border border-stone-300 bg-white px-2 py-1 text-xs dark:border-stone-700 dark:bg-stone-800"
                        />
                        <button
                          type="button"
                          onClick={() => handleOverrideScore(p._id)}
                          className="rounded-lg bg-stone-800 px-2.5 py-1 text-xs font-semibold text-white hover:bg-stone-700 dark:bg-stone-700"
                        >
                          Set
                        </button>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleApproveProduct(p._id, 'approved')}
                          className="rounded-lg bg-forest-600 px-2.5 py-1 text-xs font-semibold text-white"
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => handleApproveProduct(p._id, 'rejected')}
                          className="rounded-lg border border-rose-300 px-2.5 py-1 text-xs font-semibold text-rose-600"
                        >
                          Reject
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'users' && (
          <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white shadow-sm dark:border-stone-800 dark:bg-stone-900">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-stone-200 bg-stone-50 text-xs uppercase text-stone-500 dark:border-stone-800 dark:bg-stone-800/50">
                <tr>
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Shop</th>
                  <th className="px-4 py-3">Approved</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 dark:divide-stone-800">
                {users.map((u) => (
                  <tr key={u._id}>
                    <td className="px-4 py-3">
                      <p className="font-medium">{u.name}</p>
                      <p className="text-xs text-stone-500">{u.email}</p>
                    </td>
                    <td className="px-4 py-3 capitalize">{u.role}</td>
                    <td className="px-4 py-3 text-xs">{u.shopName || '—'}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          u.isApproved
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                            : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                        }`}
                      >
                        {u.isApproved ? 'Approved' : 'Pending'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {u.role !== 'admin' && (
                        <button
                          type="button"
                          onClick={() => handleToggleUserApproval(u)}
                          className="rounded-lg border border-stone-300 px-3 py-1 text-xs font-semibold hover:bg-stone-100 dark:border-stone-700"
                        >
                          {u.isApproved ? 'Revoke' : 'Approve'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

