import { Star } from 'lucide-react';

export default function RatingStars({
  rating = 0,
  count = null,
  interactive = false,
  onChange = null,
  size = 'sm',
}) {
  const starSize = size === 'lg' ? 'h-5 w-5' : 'h-4 w-4';

  return (
    <div className="inline-flex items-center gap-1.5">
      <div className="flex items-center gap-0.5" role={interactive ? 'radiogroup' : 'img'} aria-label={`Rated ${rating} out of 5 stars`}>
        {[1, 2, 3, 4, 5].map((value) => {
          const filled = value <= Math.round(rating);
          if (interactive) {
            return (
              <button
                key={value}
                type="button"
                onClick={() => onChange?.(value)}
                aria-label={`Rate ${value} star${value > 1 ? 's' : ''}`}
                className="rounded p-0.5 transition hover:scale-110"
              >
                <Star
                  className={`${starSize} ${
                    value <= rating
                      ? 'fill-amber-400 text-amber-400'
                      : 'text-stone-300 dark:text-stone-600'
                  }`}
                />
              </button>
            );
          }
          return (
            <Star
              key={value}
              className={`${starSize} ${
                filled
                  ? 'fill-amber-400 text-amber-400'
                  : 'text-stone-300 dark:text-stone-600'
              }`}
              aria-hidden="true"
            />
          );
        })}
      </div>
      {count !== null && (
        <span className="text-xs text-stone-500 dark:text-stone-400">
          {Number(rating).toFixed(1)} ({count})
        </span>
      )}
    </div>
  );
}

