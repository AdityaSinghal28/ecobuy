import { Link } from 'react-router-dom';
import { ArrowRight, Leaf, ShoppingBag, Trash2 } from 'lucide-react';
import { useCart } from '../context/CartContext';
import EcoBadge from '../components/EcoBadge';
import { EmptyState } from '../components/Skeletons';

export default function CartPage() {
  const {
    items,
    subtotal,
    itemCount,
    totalCo2SavedKg,
    totalPlasticAvoidedG,
    avgEcoScore,
    updateQty,
    removeFromCart,
    clearCart,
  } = useCart();

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-stone-900 dark:text-stone-100">
            Your Eco Cart
          </h1>
          <p className="mt-1 text-sm text-stone-500">
            {itemCount} item{itemCount === 1 ? '' : 's'} ready for carbon-conscious checkout
          </p>
        </div>
        {items.length > 0 && (
          <button
            type="button"
            onClick={clearCart}
            className="text-xs font-semibold text-rose-600 hover:underline"
          >
            Clear Cart
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <EmptyState
          title="Your cart is empty"
          description="Explore our audited sustainable marketplace to fill your cart with low-carbon products."
          action={
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 rounded-xl bg-forest-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-forest-700"
            >
              <ShoppingBag className="h-4 w-4" />
              Browse Products
            </Link>
          }
        />
      ) : (
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            {items.map((item) => (
              <div
                key={item._id}
                className="flex flex-col gap-4 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm dark:border-stone-800 dark:bg-stone-900 sm:flex-row sm:items-center"
              >
                <img
                  src={item.images?.[0] || '/uploads/seed/product-1.svg'}
                  alt={item.title}
                  className="h-24 w-28 rounded-xl object-cover"
                />
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      to={`/products/${item.slug}`}
                      className="font-semibold text-stone-900 hover:text-forest-700 dark:text-stone-100"
                    >
                      {item.title}
                    </Link>
                    <EcoBadge score={item.ecoScore} grade={item.ecoGrade} />
                  </div>
                  <p className="mt-1 text-xs text-stone-500">{item.category}</p>
                  <p className="mt-2 font-bold text-stone-900 dark:text-stone-100">
                    ${Number(item.price).toFixed(2)} each
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex items-center rounded-xl border border-stone-300 dark:border-stone-700">
                    <button
                      type="button"
                      aria-label={`Decrease quantity of ${item.title}`}
                      onClick={() => updateQty(item._id, item.qty - 1)}
                      className="px-3 py-1.5 text-sm font-bold"
                    >
                      −
                    </button>
                    <span className="min-w-[2rem] text-center text-sm font-semibold">{item.qty}</span>
                    <button
                      type="button"
                      aria-label={`Increase quantity of ${item.title}`}
                      onClick={() => updateQty(item._id, item.qty + 1)}
                      className="px-3 py-1.5 text-sm font-bold"
                    >
                      +
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeFromCart(item._id)}
                    aria-label={`Remove ${item.title}`}
                    className="rounded-xl border border-stone-200 p-2 text-stone-500 hover:bg-rose-50 hover:text-rose-600 dark:border-stone-700"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <aside className="h-fit space-y-5 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm dark:border-stone-800 dark:bg-stone-900">
            <h2 className="font-display text-xl font-bold text-stone-900 dark:text-stone-100">
              Order & Impact Summary
            </h2>

            <div className="space-y-2 rounded-xl bg-forest-50 p-4 text-xs text-forest-900 dark:bg-forest-950/60 dark:text-forest-200">
              <div className="flex items-center gap-2 font-bold">
                <Leaf className="h-4 w-4" aria-hidden="true" />
                <span>Estimated Eco Impact</span>
              </div>
              <div className="flex justify-between">
                <span>Cart Avg EcoScore</span>
                <strong>{avgEcoScore}/100</strong>
              </div>
              <div className="flex justify-between">
                <span>CO2e Saved</span>
                <strong>{totalCo2SavedKg} kg</strong>
              </div>
              <div className="flex justify-between">
                <span>Plastic Avoided</span>
                <strong>{totalPlasticAvoidedG} g</strong>
              </div>
            </div>

            <div className="space-y-2 border-t border-stone-100 pt-4 text-sm dark:border-stone-800">
              <div className="flex justify-between text-stone-600 dark:text-stone-400">
                <span>Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-stone-600 dark:text-stone-400">
                <span>Carbon-Neutral Shipping</span>
                <span className="font-semibold text-forest-700 dark:text-forest-400">FREE</span>
              </div>
              <div className="flex justify-between border-t border-stone-100 pt-2 text-base font-bold text-stone-900 dark:border-stone-800 dark:text-stone-100">
                <span>Total</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
            </div>

            <Link
              to="/checkout"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-forest-600 py-3 text-sm font-semibold text-white transition hover:bg-forest-700"
            >
              Proceed to Checkout
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}

