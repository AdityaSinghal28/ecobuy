import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import FilterSidebar from '../components/FilterSidebar';
import ProductCard from '../components/ProductCard';
import { EmptyState, ErrorState, ProductCardSkeleton } from '../components/Skeletons';

const INITIAL_FILTERS = {
  search: '',
  category: '',
  grades: [],
  minEcoScore: 0,
  maxPrice: 200,
  plasticFree: false,
  reusable: false,
  biodegradable: false,
  fairTrade: false,
  certifications: [],
  sort: 'ecoScore',
  page: 1,
};

export default function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [filters, setFilters] = useState(() => ({
    ...INITIAL_FILTERS,
    search: searchParams.get('search') || '',
    category: searchParams.get('category') || '',
    grades: searchParams.get('grade') ? searchParams.get('grade').split(',') : [],
    plasticFree: searchParams.get('plasticFree') === 'true',
    sort: searchParams.get('sort') || 'ecoScore',
  }));

  const [searchInput, setSearchInput] = useState(filters.search);
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1 });
  const [wishlistIds, setWishlistIds] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Debounced search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setFilters((prev) =>
        prev.search === searchInput ? prev : { ...prev, search: searchInput, page: 1 }
      );
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  // Sync key URL query params for shareable links
  useEffect(() => {
    const nextParams = new URLSearchParams();
    if (filters.search) nextParams.set('search', filters.search);
    if (filters.category) nextParams.set('category', filters.category);
    if (filters.grades.length > 0) nextParams.set('grade', filters.grades.join(','));
    if (filters.plasticFree) nextParams.set('plasticFree', 'true');
    if (filters.sort !== 'ecoScore') nextParams.set('sort', filters.sort);
    setSearchParams(nextParams, { replace: true });
  }, [filters, setSearchParams]);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {
        page: filters.page,
        limit: 12,
        sort: filters.sort,
      };
      if (filters.search) params.search = filters.search;
      if (filters.category) params.category = filters.category;
      if (filters.grades.length > 0) params.grade = filters.grades.join(',');
      if (filters.minEcoScore > 0) params.minEcoScore = filters.minEcoScore;
      if (filters.maxPrice < 200) params.maxPrice = filters.maxPrice;
      if (filters.plasticFree) params.plasticFree = true;
      if (filters.reusable) params.reusable = true;
      if (filters.biodegradable) params.biodegradable = true;
      if (filters.fairTrade) params.fairTrade = true;
      if (filters.certifications.length > 0) {
        params.certifications = filters.certifications.join(',');
      }

      const res = await api.get('/products', { params });
      setProducts(res.data.data.products || []);
      setPagination(res.data.data.pagination || { total: 0, page: 1, pages: 1 });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load products');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  useEffect(() => {
    if (!user) {
      setWishlistIds(new Set());
      return;
    }
    api
      .get('/wishlist')
      .then((res) => {
        const ids = (res.data.data.products || []).map((p) => p._id);
        setWishlistIds(new Set(ids));
      })
      .catch(() => {});
  }, [user]);

  const handleToggleWishlist = async (productId) => {
    if (!user) {
      showToast('Please sign in to save items to your wishlist', 'info');
      return;
    }
    const isSaved = wishlistIds.has(productId);
    try {
      if (isSaved) {
        await api.delete(`/wishlist/${productId}`);
        setWishlistIds((prev) => {
          const next = new Set(prev);
          next.delete(productId);
          return next;
        });
        showToast('Removed from wishlist', 'info');
      } else {
        await api.post('/wishlist', { productId });
        setWishlistIds((prev) => new Set(prev).add(productId));
        showToast('Saved to wishlist', 'success');
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not update wishlist', 'error');
    }
  };

  const resetFilters = () => {
    setSearchInput('');
    setFilters(INITIAL_FILTERS);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-bold text-stone-900 dark:text-stone-100">
            Sustainable Marketplace
          </h1>
          <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
            {pagination.total} verified eco-friendly product{pagination.total === 1 ? '' : 's'}
          </p>
        </div>

        {/* Search & Sort Controls */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 sm:w-64 sm:flex-initial">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search bamboo, zero-waste..."
              aria-label="Search sustainable products"
              className="w-full rounded-xl border border-stone-300 bg-white py-2 pl-9 pr-3 text-sm dark:border-stone-700 dark:bg-stone-900"
            />
          </div>

          <select
            aria-label="Sort products"
            value={filters.sort}
            onChange={(e) => setFilters((f) => ({ ...f, sort: e.target.value, page: 1 }))}
            className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm dark:border-stone-700 dark:bg-stone-900"
          >
            <option value="ecoScore">Highest EcoScore</option>
            <option value="rating">Top Rated</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="newest">Newest Arrivals</option>
          </select>

          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm font-medium dark:border-stone-700 dark:bg-stone-900 lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
            Filters
          </button>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-4">
        {/* Desktop Sidebar */}
        <div className="hidden lg:block">
          <FilterSidebar filters={filters} onChange={setFilters} onReset={resetFilters} />
        </div>

        {/* Mobile Filter Drawer */}
        {mobileFiltersOpen && (
          <div className="fixed inset-0 z-50 flex bg-black/50 lg:hidden">
            <div className="h-full w-80 max-w-full overflow-y-auto bg-stone-50 p-4 dark:bg-stone-950">
              <div className="mb-3 flex justify-end">
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  aria-label="Close filters"
                  className="rounded-lg p-1.5 hover:bg-stone-200 dark:hover:bg-stone-800"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <FilterSidebar filters={filters} onChange={setFilters} onReset={resetFilters} />
            </div>
          </div>
        )}

        {/* Product Grid */}
        <div className="lg:col-span-3">
          {error ? (
            <ErrorState message={error} onRetry={fetchProducts} />
          ) : loading ? (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, idx) => (
                <ProductCardSkeleton key={idx} />
              ))}
            </div>
          ) : products.length === 0 ? (
            <EmptyState
              title="No matching sustainable products"
              description="Try loosening your EcoScore, price, or certification filters."
              action={
                <button
                  type="button"
                  onClick={resetFilters}
                  className="rounded-xl bg-forest-600 px-4 py-2 text-sm font-semibold text-white hover:bg-forest-700"
                >
                  Clear All Filters
                </button>
              }
            />
          ) : (
            <>
              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {products.map((product) => (
                  <ProductCard
                    key={product._id}
                    product={product}
                    isWishlisted={wishlistIds.has(product._id)}
                    onToggleWishlist={handleToggleWishlist}
                  />
                ))}
              </div>

              {/* Pagination */}
              {pagination.pages > 1 && (
                <nav
                  aria-label="Pagination"
                  className="mt-10 flex items-center justify-center gap-2"
                >
                  <button
                    type="button"
                    disabled={pagination.page <= 1}
                    onClick={() => setFilters((f) => ({ ...f, page: f.page - 1 }))}
                    className="rounded-lg border border-stone-300 px-3 py-1.5 text-sm font-medium disabled:opacity-40 dark:border-stone-700"
                  >
                    Previous
                  </button>
                  <span className="px-3 text-sm text-stone-600 dark:text-stone-400">
                    Page {pagination.page} of {pagination.pages}
                  </span>
                  <button
                    type="button"
                    disabled={pagination.page >= pagination.pages}
                    onClick={() => setFilters((f) => ({ ...f, page: f.page + 1 }))}
                    className="rounded-lg border border-stone-300 px-3 py-1.5 text-sm font-medium disabled:opacity-40 dark:border-stone-700"
                  >
                    Next
                  </button>
                </nav>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

