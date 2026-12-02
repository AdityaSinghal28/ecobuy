import { AlertCircle, PackageOpen } from 'lucide-react';

export function ProductCardSkeleton() {
  return (
    <div className="animate-pulse overflow-hidden rounded-2xl border border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900">
      <div className="aspect-[4/3] w-full bg-stone-200 dark:bg-stone-800" />
      <div className="space-y-3 p-4">
        <div className="h-3 w-24 rounded bg-stone-200 dark:bg-stone-800" />
        <div className="h-5 w-3/4 rounded bg-stone-200 dark:bg-stone-800" />
        <div className="h-4 w-1/2 rounded bg-stone-200 dark:bg-stone-800" />
        <div className="flex items-center justify-between pt-2">
          <div className="h-6 w-16 rounded bg-stone-200 dark:bg-stone-800" />
          <div className="h-9 w-24 rounded-lg bg-stone-200 dark:bg-stone-800" />
        </div>
      </div>
    </div>
  );
}

export function PageLoader({ label = 'Loading sustainable products...' }) {
  return (
    <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3 p-8 text-stone-500 dark:text-stone-400">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-forest-200 border-t-forest-600" />
      <p className="text-sm font-medium">{label}</p>
    </div>
  );
}

export function EmptyState({ title = 'Nothing found', description = '', action = null }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-stone-300 bg-white/70 p-10 text-center dark:border-stone-700 dark:bg-stone-900/60">
      <PackageOpen className="mb-3 h-10 w-10 text-stone-400" aria-hidden="true" />
      <h3 className="text-base font-semibold text-stone-800 dark:text-stone-200">{title}</h3>
      {description && (
        <p className="mt-1 max-w-md text-sm text-stone-500 dark:text-stone-400">{description}</p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function ErrorState({ message = 'Something went wrong.', onRetry = null }) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center rounded-2xl border border-rose-200 bg-rose-50 p-8 text-center dark:border-rose-900/50 dark:bg-rose-950/30"
    >
      <AlertCircle className="mb-2 h-9 w-9 text-rose-600 dark:text-rose-400" aria-hidden="true" />
      <p className="text-sm font-medium text-rose-800 dark:text-rose-200">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700"
        >
          Try Again
        </button>
      )}
    </div>
  );
}

