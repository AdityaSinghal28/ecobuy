import { Link } from 'react-router-dom';
import { Leaf } from 'lucide-react';
import { CATEGORIES } from '../utils/ecoClient';

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-stone-200 bg-earth-50 text-stone-700 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-300">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-4 lg:px-8">
        <div>
          <Link to="/" className="flex items-center gap-2 font-display text-lg font-bold text-forest-700 dark:text-forest-400">
            <Leaf className="h-5 w-5" aria-hidden="true" />
            <span>EcoBuy</span>
          </Link>
          <p className="mt-3 text-xs leading-relaxed text-stone-600 dark:text-stone-400">
            A transparent sustainable marketplace where every product carries an audited 0–100 EcoScore across materials, carbon, packaging, durability, certifications, and ethics.
          </p>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-stone-900 dark:text-stone-100">
            Shop Categories
          </h3>
          <ul className="mt-3 space-y-1.5 text-xs">
            {CATEGORIES.slice(0, 5).map((cat) => (
              <li key={cat}>
                <Link to={`/shop?category=${encodeURIComponent(cat)}`} className="hover:text-forest-700 dark:hover:text-forest-400">
                  {cat}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-stone-900 dark:text-stone-100">
            Explore
          </h3>
          <ul className="mt-3 space-y-1.5 text-xs">
            <li>
              <Link to="/shop?grade=A%2B,A" className="hover:text-forest-700 dark:hover:text-forest-400">
                Grade A+ & A Picks
              </Link>
            </li>
            <li>
              <Link to="/shop?plasticFree=true" className="hover:text-forest-700 dark:hover:text-forest-400">
                Plastic-Free Essentials
              </Link>
            </li>
            <li>
              <Link to="/compare" className="hover:text-forest-700 dark:hover:text-forest-400">
                Compare Products
              </Link>
            </li>
            <li>
              <Link to="/register" className="hover:text-forest-700 dark:hover:text-forest-400">
                Become a Verified Seller
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-stone-900 dark:text-stone-100">
            EcoScore Weights
          </h3>
          <ul className="mt-3 space-y-1 text-xs text-stone-600 dark:text-stone-400">
            <li>Materials & Plastic-Free: 30%</li>
            <li>Carbon Footprint: 25%</li>
            <li>Packaging Sustainability: 15%</li>
            <li>Durability & Reusability: 15%</li>
            <li>Verified Certifications: 10%</li>
            <li>Ethical Sourcing: 5%</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-stone-200/80 py-4 text-center text-xs text-stone-500 dark:border-stone-800 dark:text-stone-400">
        © {new Date().getFullYear()} EcoBuy Sustainable Marketplace. Built for a lower-carbon future.
      </div>
    </footer>
  );
}

