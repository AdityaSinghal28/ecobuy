import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Award, Leaf, Recycle, ShieldCheck, Sprout } from 'lucide-react';
import api from '../api/axios';
import ProductCard from '../components/ProductCard';
import { ProductCardSkeleton } from '../components/Skeletons';
import { CATEGORIES } from '../utils/ecoClient';

export default function HomePage() {
  const [featured, setFeatured] = useState([]);
  const [impact, setImpact] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function loadHome() {
      try {
        const [prodRes, impactRes] = await Promise.all([
          api.get('/products?sort=ecoScore&limit=8'),
          api.get('/products/meta/impact'),
        ]);
        if (!active) return;
        setFeatured(prodRes.data.data.products || []);
        setImpact(impactRes.data.data || null);
      } catch {
        // Handled gracefully with empty fallback
      } finally {
        if (active) setLoading(false);
      }
    }
    loadHome();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-forest-900 via-forest-800 to-forest-950 text-white">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-24">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-forest-400/40 bg-forest-700/40 px-3.5 py-1 text-xs font-semibold tracking-wide text-forest-100">
              <Leaf className="h-3.5 w-3.5" aria-hidden="true" />
              Every product rated 0–100 on real impact
            </span>
            <h1 className="mt-5 font-display text-4xl font-bold leading-tight sm:text-5xl">
              Shop consciously. See the footprint behind every choice.
            </h1>
            <p className="mt-4 max-w-xl text-base text-forest-100/90 sm:text-lg">
              EcoBuy audits materials, carbon footprint, packaging, durability, certifications, and fair trade sourcing—so you can switch to genuinely greener products without guesswork.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-bold text-forest-900 shadow-sm transition hover:bg-forest-50"
              >
                Explore Marketplace
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/shop?grade=A%2B"
                className="inline-flex items-center gap-2 rounded-xl border border-white/30 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                Browse Grade A+ Picks
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-sm">
              <Sprout className="h-7 w-7 text-forest-300" aria-hidden="true" />
              <p className="mt-3 text-2xl font-bold">
                {impact ? `${impact.totalCo2SavedKg} kg` : '—'}
              </p>
              <p className="text-xs text-forest-100/80">CO2e saved by EcoBuy orders</p>
            </div>
            <div className="rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-sm">
              <Recycle className="h-7 w-7 text-forest-300" aria-hidden="true" />
              <p className="mt-3 text-2xl font-bold">
                {impact ? `${impact.totalPlasticAvoidedKg} kg` : '—'}
              </p>
              <p className="text-xs text-forest-100/80">Single-use plastic avoided</p>
            </div>
            <div className="rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-sm">
              <ShieldCheck className="h-7 w-7 text-forest-300" aria-hidden="true" />
              <p className="mt-3 text-2xl font-bold">
                {impact ? impact.totalProducts : '45+'}
              </p>
              <p className="text-xs text-forest-100/80">Audited sustainable products</p>
            </div>
            <div className="rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-sm">
              <Award className="h-7 w-7 text-forest-300" aria-hidden="true" />
              <p className="mt-3 text-2xl font-bold">
                {impact ? `${impact.avgEcoScore}/100` : '85/100'}
              </p>
              <p className="text-xs text-forest-100/80">Catalog average EcoScore</p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Categories */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold text-stone-900 dark:text-stone-100">
              Shop by Category
            </h2>
            <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
              Every category normalized against conventional industry carbon baselines
            </p>
          </div>
          <Link to="/shop" className="text-sm font-semibold text-forest-700 hover:underline dark:text-forest-400">
            View all →
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {CATEGORIES.map((cat) => {
            const catStat = impact?.categories?.find((c) => c.name === cat);
            return (
              <Link
                key={cat}
                to={`/shop?category=${encodeURIComponent(cat)}`}
                className="group rounded-2xl border border-stone-200 bg-white p-4 shadow-sm transition hover:border-forest-500 hover:shadow-md dark:border-stone-800 dark:bg-stone-900"
              >
                <p className="font-semibold text-stone-900 group-hover:text-forest-700 dark:text-stone-100 dark:group-hover:text-forest-400">
                  {cat}
                </p>
                <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
                  {catStat ? `${catStat.count} items • Avg ${catStat.avgEcoScore}` : 'Explore eco picks'}
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Top-Rated Eco Products */}
      <section className="mx-auto max-w-7xl px-4 pb-14 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold text-stone-900 dark:text-stone-100">
              Highest-Rated Sustainable Products
            </h2>
            <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
              Top performers ranked by our transparent 6-pillar EcoScore engine
            </p>
          </div>
          <Link to="/shop?sort=ecoScore" className="text-sm font-semibold text-forest-700 hover:underline dark:text-forest-400">
            See full catalog →
          </Link>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {loading
            ? Array.from({ length: 8 }).map((_, idx) => <ProductCardSkeleton key={idx} />)
            : featured.map((product) => <ProductCard key={product._id} product={product} />)}
        </div>
      </section>
    </div>
  );
}

