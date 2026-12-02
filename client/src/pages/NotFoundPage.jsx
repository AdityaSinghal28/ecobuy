import { Link } from 'react-router-dom';
import { Leaf } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-forest-100 text-forest-700 dark:bg-forest-950 dark:text-forest-400">
        <Leaf className="h-7 w-7" aria-hidden="true" />
      </div>
      <h1 className="font-display text-4xl font-bold text-stone-900 dark:text-stone-100">404</h1>
      <p className="mt-2 max-w-md text-sm text-stone-600 dark:text-stone-400">
        This trail leads nowhere. Return to our sustainable marketplace to discover eco-friendly products.
      </p>
      <Link
        to="/"
        className="mt-6 rounded-xl bg-forest-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-forest-700"
      >
        Back to Home
      </Link>
    </div>
  );
}

