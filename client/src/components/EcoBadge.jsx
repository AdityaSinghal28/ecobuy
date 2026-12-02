import { Leaf } from 'lucide-react';

const GRADE_STYLES = {
  'A+': 'bg-emerald-700 text-white border-emerald-800 dark:bg-emerald-600',
  A: 'bg-forest-600 text-white border-forest-700 dark:bg-forest-500',
  B: 'bg-teal-600 text-white border-teal-700 dark:bg-teal-500',
  C: 'bg-amber-500 text-stone-950 border-amber-600',
  D: 'bg-rose-600 text-white border-rose-700',
};

export default function EcoBadge({ score, grade, size = 'sm', showLabel = false }) {
  const style = GRADE_STYLES[grade] || GRADE_STYLES.D;
  const sizeClass =
    size === 'lg'
      ? 'px-3.5 py-1.5 text-sm gap-2'
      : 'px-2.5 py-0.5 text-xs gap-1.5';

  return (
    <span
      className={`inline-flex items-center rounded-full border font-semibold shadow-sm ${style} ${sizeClass}`}
      aria-label={`EcoScore ${score} out of 100, Grade ${grade}`}
      title={`EcoScore: ${score}/100 (Grade ${grade})`}
    >
      <Leaf className={size === 'lg' ? 'h-4 w-4' : 'h-3 w-3'} aria-hidden="true" />
      <span>{grade}</span>
      <span className="opacity-90">• {score}</span>
      {showLabel && <span className="hidden sm:inline opacity-85">EcoScore</span>}
    </span>
  );
}

