import { RotateCcw } from 'lucide-react';
import { CATEGORIES, RECOGNIZED_CERTIFICATIONS } from '../utils/ecoClient';

const GRADES = ['A+', 'A', 'B', 'C', 'D'];

export default function FilterSidebar({ filters, onChange, onReset }) {
  const toggleCert = (cert) => {
    const current = filters.certifications || [];
    const next = current.includes(cert)
      ? current.filter((c) => c !== cert)
      : [...current, cert];
    onChange({ ...filters, certifications: next, page: 1 });
  };

  const toggleGrade = (grade) => {
    const current = filters.grades || [];
    const next = current.includes(grade)
      ? current.filter((g) => g !== grade)
      : [...current, grade];
    onChange({ ...filters, grades: next, page: 1 });
  };

  return (
    <aside
      aria-label="Product filters"
      className="space-y-6 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-900"
    >
      <div className="flex items-center justify-between">
        <h2 className="font-display text-lg font-bold text-stone-900 dark:text-stone-100">
          Filters
        </h2>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1 text-xs font-medium text-forest-700 hover:underline dark:text-forest-400"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          Reset
        </button>
      </div>

      {/* Category */}
      <div>
        <label
          htmlFor="filter-category"
          className="mb-2 block text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400"
        >
          Category
        </label>
        <select
          id="filter-category"
          value={filters.category}
          onChange={(e) => onChange({ ...filters, category: e.target.value, page: 1 })}
          className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
        >
          <option value="">All Categories</option>
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      {/* Eco Grade */}
      <div>
        <span className="mb-2 block text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
          Eco Grade
        </span>
        <div className="flex flex-wrap gap-1.5">
          {GRADES.map((g) => {
            const active = (filters.grades || []).includes(g);
            return (
              <button
                key={g}
                type="button"
                onClick={() => toggleGrade(g)}
                aria-pressed={active}
                className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                  active
                    ? 'border-forest-600 bg-forest-600 text-white'
                    : 'border-stone-300 text-stone-700 hover:bg-stone-100 dark:border-stone-700 dark:text-stone-300 dark:hover:bg-stone-800'
                }`}
              >
                {g}
              </button>
            );
          })}
        </div>
      </div>

      {/* Min EcoScore */}
      <div>
        <div className="mb-1 flex items-center justify-between">
          <label
            htmlFor="filter-min-eco"
            className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400"
          >
            Min EcoScore
          </label>
          <span className="text-xs font-bold text-forest-700 dark:text-forest-400">
            {filters.minEcoScore}+
          </span>
        </div>
        <input
          id="filter-min-eco"
          type="range"
          min="0"
          max="95"
          step="5"
          value={filters.minEcoScore}
          onChange={(e) => onChange({ ...filters, minEcoScore: Number(e.target.value), page: 1 })}
          className="w-full accent-forest-600"
        />
      </div>

      {/* Max Price */}
      <div>
        <div className="mb-1 flex items-center justify-between">
          <label
            htmlFor="filter-max-price"
            className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400"
          >
            Max Price
          </label>
          <span className="text-xs font-bold text-stone-800 dark:text-stone-200">
            ${filters.maxPrice}
          </span>
        </div>
        <input
          id="filter-max-price"
          type="range"
          min="10"
          max="200"
          step="5"
          value={filters.maxPrice}
          onChange={(e) => onChange({ ...filters, maxPrice: Number(e.target.value), page: 1 })}
          className="w-full accent-forest-600"
        />
      </div>

      {/* Quick Toggles */}
      <div className="space-y-2.5 border-t border-stone-100 pt-4 dark:border-stone-800">
        <span className="block text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
          Eco Attributes
        </span>
        {[
          { key: 'plasticFree', label: 'Plastic-Free Only' },
          { key: 'reusable', label: 'Reusable' },
          { key: 'biodegradable', label: 'Biodegradable' },
          { key: 'fairTrade', label: 'Fair Trade' },
        ].map(({ key, label }) => (
          <label key={key} className="flex cursor-pointer items-center gap-2.5 text-sm text-stone-700 dark:text-stone-300">
            <input
              type="checkbox"
              checked={Boolean(filters[key])}
              onChange={(e) => onChange({ ...filters, [key]: e.target.checked, page: 1 })}
              className="h-4 w-4 rounded border-stone-300 accent-forest-600"
            />
            <span>{label}</span>
          </label>
        ))}
      </div>

      {/* Certifications */}
      <div className="space-y-2 border-t border-stone-100 pt-4 dark:border-stone-800">
        <span className="block text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
          Certifications
        </span>
        <div className="max-h-44 space-y-2 overflow-y-auto pr-1">
          {RECOGNIZED_CERTIFICATIONS.map((cert) => (
            <label key={cert} className="flex cursor-pointer items-center gap-2.5 text-sm text-stone-700 dark:text-stone-300">
              <input
                type="checkbox"
                checked={(filters.certifications || []).includes(cert)}
                onChange={() => toggleCert(cert)}
                className="h-4 w-4 rounded border-stone-300 accent-forest-600"
              />
              <span>{cert}</span>
            </label>
          ))}
        </div>
      </div>
    </aside>
  );
}

