import { Link } from 'react-router-dom';
import { GitCompare, Heart, ShoppingBag } from 'lucide-react';
import EcoBadge from './EcoBadge';
import RatingStars from './RatingStars';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';

export default function ProductCard({ product, isWishlisted = false, onToggleWishlist = null }) {
  const { addToCart, compareList, toggleCompare } = useCart();
  const { showToast } = useToast();

  const isCompared = compareList.some((p) => p._id === product._id);
  const imageSrc = product.images?.[0] || '/uploads/seed/product-1.svg';

  const handleAddToCart = (e) => {
    e.preventDefault();
    if (product.stock < 1) return;
    addToCart(product, 1);
    showToast(`Added "${product.title}" to cart`, 'success');
  };

  const handleCompare = (e) => {
    e.preventDefault();
    const { added, limitReached } = toggleCompare(product);
    if (limitReached) {
      showToast('You can compare up to 3 products at once', 'info');
    } else if (added) {
      showToast(`Added "${product.title}" to Compare`, 'info');
    } else {
      showToast(`Removed "${product.title}" from Compare`, 'info');
    }
  };

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-stone-800 dark:bg-stone-900">
      <Link to={`/products/${product.slug}`} className="relative block aspect-[4/3] overflow-hidden bg-stone-100 dark:bg-stone-800">
        <img
          src={imageSrc}
          alt={product.title}
          loading="lazy"
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
        />
        <div className="absolute left-3 top-3">
          <EcoBadge score={product.ecoScore} grade={product.ecoGrade} />
        </div>
        {product.stock === 0 && (
          <span className="absolute right-3 top-3 rounded-full bg-stone-900/80 px-2.5 py-0.5 text-xs font-semibold text-white">
            Out of Stock
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="mb-1 flex items-center justify-between gap-2 text-xs text-stone-500 dark:text-stone-400">
          <span className="truncate font-medium text-forest-700 dark:text-forest-400">
            {product.category}
          </span>
          {product.sustainability?.isPlasticFree && (
            <span className="shrink-0 rounded bg-forest-50 px-1.5 py-0.5 text-[10px] font-semibold text-forest-700 dark:bg-forest-950 dark:text-forest-300">
              Plastic-Free
            </span>
          )}
        </div>

        <Link
          to={`/products/${product.slug}`}
          className="line-clamp-2 font-semibold text-stone-900 hover:text-forest-700 dark:text-stone-100 dark:hover:text-forest-400"
        >
          {product.title}
        </Link>

        <p className="mt-0.5 text-xs text-stone-500 dark:text-stone-400">
          by {product.seller?.shopName || product.brand || 'EcoBuy Partner'}
        </p>

        <div className="mt-2">
          <RatingStars rating={product.ratingAvg || 0} count={product.ratingCount || 0} />
        </div>

        <div className="mt-auto flex items-center justify-between gap-2 pt-4">
          <span className="text-lg font-bold text-stone-900 dark:text-stone-100">
            ${Number(product.price).toFixed(2)}
          </span>

          <div className="flex items-center gap-1.5">
            {onToggleWishlist && (
              <button
                type="button"
                onClick={() => onToggleWishlist(product._id)}
                aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                className={`rounded-lg border p-2 transition ${
                  isWishlisted
                    ? 'border-rose-200 bg-rose-50 text-rose-600 dark:border-rose-900 dark:bg-rose-950 dark:text-rose-400'
                    : 'border-stone-200 text-stone-500 hover:bg-stone-100 dark:border-stone-700 dark:text-stone-400 dark:hover:bg-stone-800'
                }`}
              >
                <Heart className={`h-4 w-4 ${isWishlisted ? 'fill-current' : ''}`} />
              </button>
            )}

            <button
              type="button"
              onClick={handleCompare}
              aria-label={isCompared ? 'Remove from compare' : 'Add to compare'}
              title={isCompared ? 'In compare list' : 'Compare product'}
              className={`rounded-lg border p-2 transition ${
                isCompared
                  ? 'border-forest-500 bg-forest-50 text-forest-700 dark:bg-forest-950 dark:text-forest-300'
                  : 'border-stone-200 text-stone-500 hover:bg-stone-100 dark:border-stone-700 dark:text-stone-400 dark:hover:bg-stone-800'
              }`}
            >
              <GitCompare className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={handleAddToCart}
              disabled={product.stock < 1}
              className="inline-flex items-center gap-1.5 rounded-lg bg-forest-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-forest-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Add</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

