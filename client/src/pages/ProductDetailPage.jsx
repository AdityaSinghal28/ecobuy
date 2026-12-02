import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Award,
  Check,
  GitCompare,
  Heart,
  Leaf,
  Package,
  Recycle,
  ShieldCheck,
  ShoppingBag,
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import EcoBadge from '../components/EcoBadge';
import EcoScoreChart from '../components/EcoScoreChart';
import ProductCard from '../components/ProductCard';
import RatingStars from '../components/RatingStars';
import { ErrorState, PageLoader } from '../components/Skeletons';
import { calculateProductImpact } from '../utils/ecoClient';

export default function ProductDetailPage() {
  const { slug } = useParams();
  const { user } = useAuth();
  const { addToCart, toggleCompare, compareList } = useCart();
  const { showToast } = useToast();

  const [product, setProduct] = useState(null);
  const [ecoBreakdown, setEcoBreakdown] = useState([]);
  const [greenerAlternatives, setGreenerAlternatives] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [activeImg, setActiveImg] = useState(0);
  const [qty, setQty] = useState(1);
  const [wishlisted, setWishlisted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Review form state
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const loadProduct = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get(`/products/${slug}`);
      const prod = res.data.data.product;
      setProduct(prod);
      setEcoBreakdown(res.data.data.ecoBreakdown || []);
      setGreenerAlternatives(res.data.data.greenerAlternatives || []);
      setActiveImg(0);
      setQty(1);

      const revRes = await api.get(`/products/${prod._id}/reviews`);
      setReviews(revRes.data.data.reviews || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Product not found');
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    loadProduct();
  }, [loadProduct]);

  useEffect(() => {
    if (!user || !product) return;
    api
      .get('/wishlist')
      .then((res) => {
        const found = (res.data.data.products || []).some((p) => p._id === product._id);
        setWishlisted(found);
      })
      .catch(() => {});
  }, [user, product]);

  const handleToggleWishlist = async () => {
    if (!user) {
      showToast('Please sign in to save to wishlist', 'info');
      return;
    }
    try {
      if (wishlisted) {
        await api.delete(`/wishlist/${product._id}`);
        setWishlisted(false);
        showToast('Removed from wishlist', 'info');
      } else {
        await api.post('/wishlist', { productId: product._id });
        setWishlisted(true);
        showToast('Saved to wishlist', 'success');
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Wishlist update failed', 'error');
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      showToast('Please sign in to post a review', 'info');
      return;
    }
    setSubmittingReview(true);
    try {
      await api.post(`/products/${product._id}/reviews`, { rating, comment });
      showToast('Review submitted! Thank you.', 'success');
      setComment('');
      await loadProduct();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to submit review', 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) return <PageLoader label="Loading product sustainability profile..." />;
  if (error || !product) return <div className="mx-auto max-w-4xl p-6"><ErrorState message={error} onRetry={loadProduct} /></div>;

  const images = product.images?.length > 0 ? product.images : ['/uploads/seed/product-1.svg'];
  const impact = calculateProductImpact(product, qty);
  const isCompared = compareList.some((p) => p._id === product._id);
  const s = product.sustainability || {};

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <nav aria-label="Breadcrumb" className="mb-6 text-xs text-stone-500 dark:text-stone-400">
        <Link to="/shop" className="hover:text-forest-700">Shop</Link>
        <span className="mx-2">/</span>
        <Link to={`/shop?category=${encodeURIComponent(product.category)}`} className="hover:text-forest-700">
          {product.category}
        </Link>
        <span className="mx-2">/</span>
        <span className="font-medium text-stone-800 dark:text-stone-200">{product.title}</span>
      </nav>

      {/* Main Product Hero */}
      <div className="grid gap-10 lg:grid-cols-2">
        {/* Gallery */}
        <div className="space-y-3">
          <div className="overflow-hidden rounded-2xl border border-stone-200 bg-stone-100 dark:border-stone-800 dark:bg-stone-900">
            <img
              src={images[activeImg]}
              alt={product.title}
              className="aspect-[4/3] w-full object-cover"
            />
          </div>
          {images.length > 1 && (
            <div className="flex gap-3">
              {images.map((img, idx) => (
                <button
                  key={img + idx}
                  type="button"
                  onClick={() => setActiveImg(idx)}
                  className={`overflow-hidden rounded-xl border-2 transition ${
                    idx === activeImg ? 'border-forest-600' : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt={`${product.title} view ${idx + 1}`} className="h-16 w-20 object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info & Actions */}
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <EcoBadge score={product.ecoScore} grade={product.ecoGrade} size="lg" showLabel />
            <span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-semibold text-stone-700 dark:bg-stone-800 dark:text-stone-300">
              {product.category}
            </span>
          </div>

          <h1 className="mt-4 font-display text-3xl font-bold text-stone-900 dark:text-stone-100">
            {product.title}
          </h1>

          <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-stone-600 dark:text-stone-400">
            <span>
              Sold by <strong className="text-stone-900 dark:text-stone-200">{product.seller?.shopName || product.brand}</strong>
            </span>
            <RatingStars rating={product.ratingAvg || 0} count={product.ratingCount || 0} />
          </div>

          <p className="mt-4 text-3xl font-bold text-stone-900 dark:text-stone-100">
            ${Number(product.price).toFixed(2)}
          </p>

          <p className="mt-4 leading-relaxed text-stone-700 dark:text-stone-300">
            {product.description}
          </p>

          {/* Certifications */}
          {s.certifications?.length > 0 && (
            <div className="mt-5">
              <span className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                Verified Certifications
              </span>
              <div className="mt-2 flex flex-wrap gap-2">
                {s.certifications.map((cert) => (
                  <span
                    key={cert}
                    className="inline-flex items-center gap-1 rounded-full border border-forest-200 bg-forest-50 px-3 py-1 text-xs font-semibold text-forest-800 dark:border-forest-800 dark:bg-forest-950 dark:text-forest-300"
                  >
                    <Award className="h-3.5 w-3.5" aria-hidden="true" />
                    {cert}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Quick Sustainability Specs */}
          <div className="mt-6 grid grid-cols-2 gap-3 rounded-2xl border border-stone-200 bg-earth-50 p-4 text-xs dark:border-stone-800 dark:bg-stone-900/80 sm:grid-cols-3">
            <div className="flex items-center gap-2">
              <Leaf className="h-4 w-4 text-forest-600" aria-hidden="true" />
              <span>{s.isPlasticFree ? '100% Plastic-Free' : 'Low-Plastic Design'}</span>
            </div>
            <div className="flex items-center gap-2">
              <Recycle className="h-4 w-4 text-forest-600" aria-hidden="true" />
              <span>{s.recycledContentPct || 0}% Recycled Content</span>
            </div>
            <div className="flex items-center gap-2">
              <Package className="h-4 w-4 text-forest-600" aria-hidden="true" />
              <span>{s.carbonFootprintKg} kg CO2e footprint</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-forest-600" aria-hidden="true" />
              <span>{s.durabilityYears || 1} yr lifespan</span>
            </div>
            <div className="flex items-center gap-2">
              <Check className="h-4 w-4 text-forest-600" aria-hidden="true" />
              <span>{s.isBiodegradable ? 'Biodegradable' : s.isReusable ? 'Reusable' : 'Recyclable'}</span>
            </div>
            <div className="flex items-center gap-2">
              <Award className="h-4 w-4 text-forest-600" aria-hidden="true" />
              <span>Origin: {s.originCountry || 'Disclosed'}</span>
            </div>
          </div>

          {/* Impact Preview */}
          <div className="mt-4 rounded-xl bg-forest-50 px-4 py-3 text-xs text-forest-900 dark:bg-forest-950/60 dark:text-forest-200">
            Buying <strong>{qty}</strong> saves an estimated <strong>{impact.co2SavedKg} kg CO2e</strong> and avoids{' '}
            <strong>{impact.plasticAvoidedG} g</strong> of single-use plastic compared to conventional alternatives.
          </div>

          {/* Add to Cart / Wishlist / Compare */}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <div className="flex items-center rounded-xl border border-stone-300 dark:border-stone-700">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="px-3 py-2 text-sm font-bold"
              >
                −
              </button>
              <span className="min-w-[2.5rem] text-center text-sm font-semibold">{qty}</span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => setQty((q) => Math.min(product.stock || 1, q + 1))}
                className="px-3 py-2 text-sm font-bold"
              >
                +
              </button>
            </div>

            <button
              type="button"
              disabled={product.stock < 1}
              onClick={() => {
                addToCart(product, qty);
                showToast(`Added ${qty}x "${product.title}" to cart`, 'success');
              }}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-forest-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-forest-700 disabled:opacity-50"
            >
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              {product.stock > 0 ? `Add to Cart (${product.stock} in stock)` : 'Out of Stock'}
            </button>

            <button
              type="button"
              onClick={handleToggleWishlist}
              aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
              className={`rounded-xl border p-3 transition ${
                wishlisted
                  ? 'border-rose-300 bg-rose-50 text-rose-600 dark:border-rose-900 dark:bg-rose-950 dark:text-rose-400'
                  : 'border-stone-300 text-stone-700 hover:bg-stone-100 dark:border-stone-700 dark:text-stone-300'
              }`}
            >
              <Heart className={`h-5 w-5 ${wishlisted ? 'fill-current' : ''}`} />
            </button>

            <button
              type="button"
              onClick={() => {
                const res = toggleCompare(product);
                if (res.limitReached) showToast('Compare limit is 3 products', 'info');
                else showToast(res.added ? 'Added to Compare' : 'Removed from Compare', 'info');
              }}
              aria-label="Toggle product comparison"
              className={`rounded-xl border p-3 transition ${
                isCompared
                  ? 'border-forest-500 bg-forest-50 text-forest-700 dark:bg-forest-950 dark:text-forest-300'
                  : 'border-stone-300 text-stone-700 hover:bg-stone-100 dark:border-stone-700 dark:text-stone-300'
              }`}
            >
              <GitCompare className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>

      {/* EcoScore Chart + Reviews */}
      <div className="mt-14 grid gap-10 lg:grid-cols-2">
        <EcoScoreChart breakdown={ecoBreakdown} />

        {/* Reviews */}
        <section className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm dark:border-stone-800 dark:bg-stone-900">
          <h2 className="font-display text-xl font-bold text-stone-900 dark:text-stone-100">
            Customer Reviews ({reviews.length})
          </h2>

          <form onSubmit={handleReviewSubmit} className="mt-4 space-y-3 border-b border-stone-100 pb-6 dark:border-stone-800">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-stone-600 dark:text-stone-400">Your Rating:</span>
              <RatingStars rating={rating} interactive onChange={setRating} size="lg" />
            </div>
            <textarea
              required
              minLength={3}
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder={user ? 'Share how this product performs and holds up...' : 'Sign in to write a review'}
              className="w-full rounded-xl border border-stone-300 bg-white p-3 text-sm dark:border-stone-700 dark:bg-stone-800"
            />
            <button
              type="submit"
              disabled={submittingReview || !user}
              className="rounded-xl bg-forest-600 px-4 py-2 text-xs font-semibold text-white hover:bg-forest-700 disabled:opacity-50"
            >
              {submittingReview ? 'Submitting...' : user ? 'Submit Review' : 'Sign in to Review'}
            </button>
          </form>

          <div className="mt-5 space-y-4">
            {reviews.length === 0 ? (
              <p className="text-sm text-stone-500">No reviews yet. Be the first to review!</p>
            ) : (
              reviews.map((rev) => (
                <div key={rev._id} className="border-b border-stone-100 pb-4 last:border-0 dark:border-stone-800">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-stone-900 dark:text-stone-100">
                      {rev.user?.name || 'EcoBuy Member'}
                    </span>
                    <RatingStars rating={rev.rating} />
                  </div>
                  <p className="mt-1.5 text-sm text-stone-600 dark:text-stone-300">{rev.comment}</p>
                  <p className="mt-1 text-[11px] text-stone-400">
                    {new Date(rev.createdAt).toLocaleDateString()}
                  </p>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      {/* Greener Alternatives */}
      {greenerAlternatives.length > 0 && (
        <section className="mt-14">
          <h2 className="font-display text-2xl font-bold text-stone-900 dark:text-stone-100">
            Greener Alternatives in {product.category}
          </h2>
          <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
            Compare top-scoring sustainable picks in the same category
          </p>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {greenerAlternatives.map((alt) => (
              <ProductCard key={alt._id} product={alt} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

