import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { GitCompare, ShoppingBag, Trash2 } from 'lucide-react';
import api from '../api/axios';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import EcoBadge from '../components/EcoBadge';
import { EmptyState } from '../components/Skeletons';

export default function ComparePage() {
  const { compareList, removeFromCompare, clearCompare, toggleCompare, addToCart } = useCart();
  const { showToast } = useToast();
  const [catalog, setCatalog] = useState([]);

  useEffect(() => {
    api
      .get('/products?limit=20&sort=ecoScore')
      .then((res) => setCatalog(res.data.data.products || []))
      .catch(() => {});
  }, []);

  const handleQuickAdd = (productId) => {
    const prod = catalog.find((p) => p._id === productId);
    if (!prod) return;
    const res = toggleCompare(prod);
    if (res.limitReached) showToast('Compare supports up to 3 products', 'info');
  };

  const rows = [
    { label: 'EcoScore & Grade', render: (p) => <EcoBadge score={p.ecoScore} grade={p.ecoGrade} /> },
    { label: 'Price', render: (p) => `$${Number(p.price).toFixed(2)}` },
    { label: 'Category', render: (p) => p.category },
    { label: 'Carbon Footprint', render: (p) => `${p.sustainability?.carbonFootprintKg ?? '—'} kg CO2e` },
    { label: 'Material Score', render: (p) => `${p.sustainability?.materialScore ?? 0}/100` },
    { label: 'Recycled Content', render: (p) => `${p.sustainability?.recycledContentPct ?? 0}%` },
    { label: 'Packaging Score', render: (p) => `${p.sustainability?.packagingScore ?? 0}/100` },
    { label: 'Durability', render: (p) => `${p.sustainability?.durabilityYears ?? 0} yrs` },
    { label: 'Plastic-Free', render: (p) => (p.sustainability?.isPlasticFree ? 'Yes' : 'No') },
    { label: 'Reusable', render: (p) => (p.sustainability?.isReusable ? 'Yes' : 'No') },
    { label: 'Biodegradable', render: (p) => (p.sustainability?.isBiodegradable ? 'Yes' : 'No') },
    { label: 'Fair Trade', render: (p) => (p.sustainability?.isFairTrade ? 'Yes' : 'No') },
    {
      label: 'Certifications',
      render: (p) =>
        p.sustainability?.certifications?.length
          ? p.sustainability.certifications.join(', ')
          : 'None',
    },
    { label: 'Origin Country', render: (p) => p.sustainability?.originCountry || 'Not disclosed' },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 font-display text-3xl font-bold text-stone-900 dark:text-stone-100">
            <GitCompare className="h-7 w-7 text-forest-600" aria-hidden="true" />
            Compare Products ({compareList.length}/3)
          </h1>
          <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
            Compare up to 3 products side by side across sustainability metrics
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {compareList.length < 3 && catalog.length > 0 && (
            <select
              aria-label="Add a product to compare"
              value=""
              onChange={(e) => handleQuickAdd(e.target.value)}
              className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm dark:border-stone-700 dark:bg-stone-900"
            >
              <option value="">+ Add product to compare...</option>
              {catalog
                .filter((c) => !compareList.some((p) => p._id === c._id))
                .map((p) => (
                  <option key={p._id} value={p._id}>
                    {p.title} (EcoScore {p.ecoScore})
                  </option>
                ))}
            </select>
          )}
          {compareList.length > 0 && (
            <button
              type="button"
              onClick={clearCompare}
              className="text-xs font-semibold text-rose-600 hover:underline"
            >
              Clear All
            </button>
          )}
        </div>
      </div>

      {compareList.length === 0 ? (
        <EmptyState
          title="No products selected to compare"
          description="Select up to 3 products using the compare icon in the Shop, or pick from the dropdown above."
          action={
            <Link
              to="/shop"
              className="rounded-xl bg-forest-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-forest-700"
            >
              Browse Marketplace
            </Link>
          }
        />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white shadow-sm dark:border-stone-800 dark:bg-stone-900">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-stone-200 dark:border-stone-800">
                <th className="w-48 p-4 text-xs font-bold uppercase tracking-wider text-stone-500">
                  Metric
                </th>
                {compareList.map((product) => (
                  <th key={product._id} className="p-4 align-top">
                    <div className="space-y-2">
                      <img
                        src={product.images?.[0] || '/uploads/seed/product-1.svg'}
                        alt={product.title}
                        className="h-32 w-full rounded-xl object-cover"
                      />
                      <Link
                        to={`/products/${product.slug}`}
                        className="block font-semibold text-stone-900 hover:text-forest-700 dark:text-stone-100"
                      >
                        {product.title}
                      </Link>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            addToCart(product, 1);
                            showToast(`Added "${product.title}" to cart`, 'success');
                          }}
                          className="inline-flex items-center gap-1 rounded-lg bg-forest-600 px-2.5 py-1 text-xs font-semibold text-white"
                        >
                          <ShoppingBag className="h-3 w-3" />
                          Add
                        </button>
                        <button
                          type="button"
                          onClick={() => removeFromCompare(product._id)}
                          aria-label={`Remove ${product.title} from compare`}
                          className="rounded-lg border border-stone-200 p-1 text-stone-500 hover:text-rose-600 dark:border-stone-700"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 dark:divide-stone-800">
              {rows.map((row) => (
                <tr key={row.label}>
                  <td className="bg-stone-50/70 p-4 font-semibold text-stone-700 dark:bg-stone-800/30 dark:text-stone-300">
                    {row.label}
                  </td>
                  {compareList.map((product) => (
                    <td key={product._id} className="p-4 text-stone-700 dark:text-stone-300">
                      {row.render(product)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

