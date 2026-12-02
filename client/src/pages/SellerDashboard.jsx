import { useCallback, useEffect, useMemo, useState } from 'react';
import { DollarSign, Leaf, Package, Pencil, Plus, ShoppingCart, Trash2, Upload } from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import EcoBadge from '../components/EcoBadge';
import { EmptyState, ErrorState, PageLoader } from '../components/Skeletons';
import {
  CATEGORIES,
  RECOGNIZED_CERTIFICATIONS,
  computeEcoScoreClient,
} from '../utils/ecoClient';

const EMPTY_FORM = {
  title: '',
  description: '',
  price: 24.99,
  stock: 25,
  category: CATEGORIES[0],
  brand: '',
  images: '',
  tags: '',
  sustainability: {
    materialScore: 80,
    recycledContentPct: 50,
    packagingScore: 85,
    carbonFootprintKg: 1.5,
    durabilityYears: 5,
    isReusable: true,
    isBiodegradable: false,
    isFairTrade: false,
    isPlasticFree: true,
    certifications: ['FSC'],
    originCountry: 'USA',
  },
};

export default function SellerDashboard() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [tab, setTab] = useState('products');
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const liveEco = useMemo(
    () => computeEcoScoreClient(form.sustainability, form.category),
    [form.sustainability, form.category]
  );

  const loadSellerData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [prodRes, ordRes, statsRes] = await Promise.all([
        api.get('/seller/products'),
        api.get('/seller/orders'),
        api.get('/seller/stats'),
      ]);
      setProducts(prodRes.data.data.products || []);
      setOrders(ordRes.data.data.orders || []);
      setStats(statsRes.data.data || null);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load seller studio');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSellerData();
  }, [loadSellerData]);

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const data = new FormData();
      data.append('image', file);
      const res = await api.post('/upload', data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setForm((f) => ({
        ...f,
        images: f.images ? `${f.images}, ${res.data.data.url}` : res.data.data.url,
      }));
      showToast('Image uploaded!', 'success');
    } catch (err) {
      showToast(err.response?.data?.message || 'Image upload failed (max 2MB jpg/png/webp)', 'error');
    } finally {
      setUploading(false);
    }
  };

  const toggleCert = (cert) => {
    setForm((f) => {
      const exists = f.sustainability.certifications.includes(cert);
      const next = exists
        ? f.sustainability.certifications.filter((c) => c !== cert)
        : [...f.sustainability.certifications, cert];
      return { ...f, sustainability: { ...f.sustainability, certifications: next } };
    });
  };

  const handleSubmitProduct = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        title: form.title,
        description: form.description,
        price: Number(form.price),
        stock: Number(form.stock),
        category: form.category,
        brand: form.brand || user?.shopName || 'EcoBuy Partner',
        images: form.images
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        tags: form.tags
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        sustainability: {
          ...form.sustainability,
          materialScore: Number(form.sustainability.materialScore),
          recycledContentPct: Number(form.sustainability.recycledContentPct),
          packagingScore: Number(form.sustainability.packagingScore),
          carbonFootprintKg: Number(form.sustainability.carbonFootprintKg),
          durabilityYears: Number(form.sustainability.durabilityYears),
        },
      };

      if (editingId) {
        await api.put(`/products/${editingId}`, payload);
        showToast('Product updated & EcoScore recalculated', 'success');
      } else {
        await api.post('/products', payload);
        showToast('Product submitted for admin approval!', 'success');
      }

      setEditingId(null);
      setForm(EMPTY_FORM);
      setTab('products');
      await loadSellerData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to save product', 'error');
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (prod) => {
    setEditingId(prod._id);
    setForm({
      title: prod.title,
      description: prod.description,
      price: prod.price,
      stock: prod.stock,
      category: prod.category,
      brand: prod.brand || '',
      images: (prod.images || []).join(', '),
      tags: (prod.tags || []).join(', '),
      sustainability: {
        materialScore: prod.sustainability?.materialScore ?? 50,
        recycledContentPct: prod.sustainability?.recycledContentPct ?? 0,
        packagingScore: prod.sustainability?.packagingScore ?? 50,
        carbonFootprintKg: prod.sustainability?.carbonFootprintKg ?? 2,
        durabilityYears: prod.sustainability?.durabilityYears ?? 1,
        isReusable: Boolean(prod.sustainability?.isReusable),
        isBiodegradable: Boolean(prod.sustainability?.isBiodegradable),
        isFairTrade: Boolean(prod.sustainability?.isFairTrade),
        isPlasticFree: Boolean(prod.sustainability?.isPlasticFree),
        certifications: prod.sustainability?.certifications || [],
        originCountry: prod.sustainability?.originCountry || '',
      },
    });
    setTab('form');
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/products/${id}`);
      showToast('Product deleted', 'info');
      await loadSellerData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Delete failed', 'error');
    }
  };

  const handleStatusChange = async (orderId, status) => {
    try {
      await api.patch(`/orders/${orderId}/status`, { status });
      showToast(`Order marked ${status}`, 'success');
      await loadSellerData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not update status', 'error');
    }
  };

  if (loading) return <PageLoader label="Loading Seller Studio..." />;
  if (error) return <div className="mx-auto max-w-6xl p-6"><ErrorState message={error} onRetry={loadSellerData} /></div>;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-stone-900 dark:text-stone-100">
            {user?.shopName || 'Seller Studio'}
          </h1>
          <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
            Manage sustainable products, live EcoScore previews, and customer orders
            {!user?.isApproved && (
              <span className="ml-2 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                Shop Pending Admin Approval
              </span>
            )}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingId(null);
            setForm(EMPTY_FORM);
            setTab('form');
          }}
          className="inline-flex items-center gap-2 rounded-xl bg-forest-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-forest-700"
        >
          <Plus className="h-4 w-4" />
          Add New Product
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-900">
          <DollarSign className="h-6 w-6 text-forest-600" />
          <p className="mt-3 text-2xl font-bold">${stats?.totalRevenue ?? 0}</p>
          <p className="text-xs text-stone-500">Total Revenue</p>
        </div>
        <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-900">
          <ShoppingCart className="h-6 w-6 text-forest-600" />
          <p className="mt-3 text-2xl font-bold">{stats?.unitsSold ?? 0}</p>
          <p className="text-xs text-stone-500">Units Sold ({stats?.totalOrders ?? 0} orders)</p>
        </div>
        <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-900">
          <Package className="h-6 w-6 text-forest-600" />
          <p className="mt-3 text-2xl font-bold">{stats?.totalProducts ?? 0}</p>
          <p className="text-xs text-stone-500">
            {stats?.approvedCount ?? 0} Approved • {stats?.pendingCount ?? 0} Pending
          </p>
        </div>
        <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-900">
          <Leaf className="h-6 w-6 text-forest-600" />
          <p className="mt-3 text-2xl font-bold">{stats?.avgEcoScore ?? 0}/100</p>
          <p className="text-xs text-stone-500">Avg Catalog EcoScore</p>
        </div>
      </div>

      {/* Sales Chart */}
      {stats?.salesSeries?.length > 0 && (
        <div className="mt-8 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm dark:border-stone-800 dark:bg-stone-900">
          <h2 className="font-display text-lg font-bold">Sales Revenue</h2>
          <div className="mt-4 h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats.salesSeries}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip formatter={(v) => [`$${v}`, 'Revenue']} />
                <Area type="monotone" dataKey="revenue" stroke="#2e6f4a" fill="#62a97e" fillOpacity={0.35} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="mt-8 flex gap-2 border-b border-stone-200 dark:border-stone-800">
        {[
          { key: 'products', label: `My Products (${products.length})` },
          { key: 'form', label: editingId ? 'Edit Product' : 'Add Product' },
          { key: 'orders', label: `Orders (${orders.length})` },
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

      <div className="mt-6">
        {tab === 'products' && (
          products.length === 0 ? (
            <EmptyState
              title="No products listed yet"
              description="Submit your first eco-friendly product with sustainability metrics."
            />
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white shadow-sm dark:border-stone-800 dark:bg-stone-900">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-stone-200 bg-stone-50 text-xs uppercase text-stone-500 dark:border-stone-800 dark:bg-stone-800/50">
                  <tr>
                    <th className="px-4 py-3">Product</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">EcoScore</th>
                    <th className="px-4 py-3">Price</th>
                    <th className="px-4 py-3">Stock</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 dark:divide-stone-800">
                  {products.map((prod) => (
                    <tr key={prod._id}>
                      <td className="px-4 py-3 font-medium">{prod.title}</td>
                      <td className="px-4 py-3 text-xs text-stone-500">{prod.category}</td>
                      <td className="px-4 py-3">
                        <EcoBadge score={prod.ecoScore} grade={prod.ecoGrade} />
                      </td>
                      <td className="px-4 py-3">${Number(prod.price).toFixed(2)}</td>
                      <td className="px-4 py-3">{prod.stock}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                            prod.status === 'approved'
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                              : prod.status === 'rejected'
                              ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                              : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                          }`}
                        >
                          {prod.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex gap-2">
                          <button
                            type="button"
                            onClick={() => startEdit(prod)}
                            aria-label={`Edit ${prod.title}`}
                            className="rounded-lg border border-stone-200 p-1.5 hover:bg-stone-100 dark:border-stone-700"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(prod._id)}
                            aria-label={`Delete ${prod.title}`}
                            className="rounded-lg border border-stone-200 p-1.5 text-rose-600 hover:bg-rose-50 dark:border-stone-700"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        )}

        {tab === 'form' && (
          <form onSubmit={handleSubmitProduct} className="grid gap-8 lg:grid-cols-3">
            <div className="space-y-4 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm dark:border-stone-800 dark:bg-stone-900 lg:col-span-2">
              <h2 className="font-display text-xl font-bold">
                {editingId ? 'Edit Product & Sustainability Data' : 'Submit New Sustainable Product'}
              </h2>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold">Product Title</label>
                  <input
                    required
                    minLength={3}
                    value={form.title}
                    onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                    placeholder="e.g., Organic Hemp Grocery Tote"
                    className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm dark:border-stone-700 dark:bg-stone-800"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold">Category</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                    className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm dark:border-stone-700 dark:bg-stone-800"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold">Brand</label>
                  <input
                    value={form.brand}
                    onChange={(e) => setForm((f) => ({ ...f, brand: e.target.value }))}
                    placeholder={user?.shopName || 'EcoBrand'}
                    className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm dark:border-stone-700 dark:bg-stone-800"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold">Price ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={form.price}
                    onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
                    className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm dark:border-stone-700 dark:bg-stone-800"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold">Stock Quantity</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={form.stock}
                    onChange={(e) => setForm((f) => ({ ...f, stock: e.target.value }))}
                    className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm dark:border-stone-700 dark:bg-stone-800"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold">Description</label>
                  <textarea
                    required
                    minLength={10}
                    rows={3}
                    value={form.description}
                    onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                    className="w-full rounded-xl border border-stone-300 bg-white p-3 text-sm dark:border-stone-700 dark:bg-stone-800"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold">
                    Product Images (upload JPG/PNG/WEBP ≤ 2 MB or enter comma-separated URLs)
                  </label>
                  <div className="flex flex-wrap gap-2">
                    <input
                      value={form.images}
                      onChange={(e) => setForm((f) => ({ ...f, images: e.target.value }))}
                      placeholder="/uploads/seed/product-1.svg"
                      className="flex-1 rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm dark:border-stone-700 dark:bg-stone-800"
                    />
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-stone-300 px-3 py-2 text-xs font-semibold hover:bg-stone-100 dark:border-stone-700">
                      <Upload className="h-3.5 w-3.5" />
                      {uploading ? 'Uploading...' : 'Upload Image'}
                      <input type="file" accept=".jpg,.jpeg,.png,.webp" onChange={handleImageUpload} className="hidden" />
                    </label>
                  </div>
                </div>
              </div>

              {/* Sustainability Inputs */}
              <div className="border-t border-stone-100 pt-4 dark:border-stone-800">
                <h3 className="mb-3 text-sm font-bold text-forest-700 dark:text-forest-400">
                  Sustainability Transparency Metrics
                </h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold">
                      Material Sustainability Score (0-100): {form.sustainability.materialScore}
                    </label>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={form.sustainability.materialScore}
                      onChange={(e) =>
                        setForm((f) => ({
                          ...f,
                          sustainability: { ...f.sustainability, materialScore: Number(e.target.value) },
                        }))
                      }
                      className="w-full accent-forest-600"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold">
                      Recycled Content (%): {form.sustainability.recycledContentPct}%
                    </label>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={form.sustainability.recycledContentPct}
                      onChange={(e) =>
                        setForm((f) => ({
                          ...f,
                          sustainability: { ...f.sustainability, recycledContentPct: Number(e.target.value) },
                        }))
                      }
                      className="w-full accent-forest-600"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold">
                      Packaging Score (0-100): {form.sustainability.packagingScore}
                    </label>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={form.sustainability.packagingScore}
                      onChange={(e) =>
                        setForm((f) => ({
                          ...f,
                          sustainability: { ...f.sustainability, packagingScore: Number(e.target.value) },
                        }))
                      }
                      className="w-full accent-forest-600"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold">Carbon Footprint (kg CO2e)</label>
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      value={form.sustainability.carbonFootprintKg}
                      onChange={(e) =>
                        setForm((f) => ({
                          ...f,
                          sustainability: { ...f.sustainability, carbonFootprintKg: Number(e.target.value) },
                        }))
                      }
                      className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm dark:border-stone-700 dark:bg-stone-800"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold">Durability (Years)</label>
                    <input
                      type="number"
                      step="0.5"
                      min="0"
                      value={form.sustainability.durabilityYears}
                      onChange={(e) =>
                        setForm((f) => ({
                          ...f,
                          sustainability: { ...f.sustainability, durabilityYears: Number(e.target.value) },
                        }))
                      }
                      className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm dark:border-stone-700 dark:bg-stone-800"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold">Origin Country</label>
                    <input
                      value={form.sustainability.originCountry}
                      onChange={(e) =>
                        setForm((f) => ({
                          ...f,
                          sustainability: { ...f.sustainability, originCountry: e.target.value },
                        }))
                      }
                      placeholder="e.g., Portugal"
                      className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm dark:border-stone-700 dark:bg-stone-800"
                    />
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-4 text-sm">
                  {[
                    { key: 'isPlasticFree', label: 'Plastic-Free' },
                    { key: 'isReusable', label: 'Reusable' },
                    { key: 'isBiodegradable', label: 'Biodegradable' },
                    { key: 'isFairTrade', label: 'Fair Trade' },
                  ].map(({ key, label }) => (
                    <label key={key} className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={Boolean(form.sustainability[key])}
                        onChange={(e) =>
                          setForm((f) => ({
                            ...f,
                            sustainability: { ...f.sustainability, [key]: e.target.checked },
                          }))
                        }
                        className="h-4 w-4 accent-forest-600"
                      />
                      <span>{label}</span>
                    </label>
                  ))}
                </div>

                <div className="mt-4">
                  <span className="mb-2 block text-xs font-semibold">Verified Certifications</span>
                  <div className="flex flex-wrap gap-2">
                    {RECOGNIZED_CERTIFICATIONS.map((cert) => {
                      const active = form.sustainability.certifications.includes(cert);
                      return (
                        <button
                          key={cert}
                          type="button"
                          onClick={() => toggleCert(cert)}
                          className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                            active
                              ? 'border-forest-600 bg-forest-600 text-white'
                              : 'border-stone-300 text-stone-600 dark:border-stone-700 dark:text-stone-300'
                          }`}
                        >
                          {cert}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-forest-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-forest-700 disabled:opacity-60"
                >
                  {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Submit Product'}
                </button>
                <button
                  type="button"
                  onClick={() => setTab('products')}
                  className="rounded-xl border border-stone-300 px-5 py-2.5 text-sm font-semibold dark:border-stone-700"
                >
                  Cancel
                </button>
              </div>
            </div>

            {/* Live EcoScore Preview Card */}
            <aside className="h-fit rounded-2xl border border-forest-200 bg-forest-50 p-6 dark:border-forest-900 dark:bg-forest-950/40">
              <p className="text-xs font-bold uppercase tracking-wider text-forest-700 dark:text-forest-400">
                Live EcoScore Preview
              </p>
              <div className="mt-4 flex items-center gap-3">
                <EcoBadge score={liveEco.ecoScore} grade={liveEco.ecoGrade} size="lg" showLabel />
              </div>
              <p className="mt-4 text-xs leading-relaxed text-stone-600 dark:text-stone-300">
                As you adjust materials, carbon footprint, packaging, durability, certifications, and origin country, EcoBuy previews your real-time sustainability score.
              </p>
              <div className="mt-4 space-y-1.5 border-t border-forest-200 pt-3 text-xs dark:border-forest-900">
                <p><strong>Grade A+</strong>: 90–100</p>
                <p><strong>Grade A</strong>: 80–89</p>
                <p><strong>Grade B</strong>: 65–79</p>
                <p><strong>Grade C</strong>: 50–64</p>
                <p><strong>Grade D</strong>: &lt; 50</p>
              </div>
            </aside>
          </form>
        )}

        {tab === 'orders' && (
          orders.length === 0 ? (
            <EmptyState title="No orders yet" description="Orders containing your products will appear here." />
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <div
                  key={order._id}
                  className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-900"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold">
                        Order #{order._id.slice(-8)} • {order.user?.name}
                      </p>
                      <p className="text-xs text-stone-500">
                        Your items subtotal: <strong>${order.sellerTotal}</strong>
                      </p>
                    </div>
                    <select
                      aria-label={`Update status for order ${order._id}`}
                      value={order.status}
                      onChange={(e) => handleStatusChange(order._id, e.target.value)}
                      className="rounded-xl border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold capitalize dark:border-stone-700 dark:bg-stone-800"
                    >
                      <option value="placed">placed</option>
                      <option value="shipped">shipped</option>
                      <option value="delivered">delivered</option>
                      <option value="cancelled">cancelled</option>
                    </select>
                  </div>
                  <ul className="mt-3 space-y-1 text-xs text-stone-600 dark:text-stone-400">
                    {order.sellerItems.map((i, idx) => (
                      <li key={idx}>
                        {i.qty}× {i.title} (${i.price} each)
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )
        )}
      </div>
    </div>
  );
}

