import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { CheckCircle2, Leaf, Package } from 'lucide-react';
import api from '../api/axios';
import { PageLoader } from '../components/Skeletons';

export default function OrderConfirmationPage() {
  const { id } = useParams();
  const location = useLocation();
  const [order, setOrder] = useState(location.state?.order || null);
  const [loading, setLoading] = useState(!location.state?.order);

  useEffect(() => {
    if (order) return;
    api
      .get(`/orders/${id}`)
      .then((res) => setOrder(res.data.data.order))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id, order]);

  if (loading) return <PageLoader label="Loading order confirmation..." />;

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <div className="rounded-2xl border border-stone-200 bg-white p-8 text-center shadow-sm dark:border-stone-800 dark:bg-stone-900">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-forest-100 text-forest-700 dark:bg-forest-950 dark:text-forest-400">
          <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
        </div>
        <h1 className="mt-4 font-display text-3xl font-bold text-stone-900 dark:text-stone-100">
          Order Confirmed!
        </h1>
        <p className="mt-2 text-sm text-stone-600 dark:text-stone-400">
          Order ID: <span className="font-mono font-semibold">{order?._id || id}</span>
        </p>

        {order && (
          <>
            <div className="mt-6 grid grid-cols-2 gap-4 rounded-2xl bg-forest-50 p-5 text-forest-900 dark:bg-forest-950/60 dark:text-forest-100">
              <div>
                <Leaf className="mx-auto h-5 w-5 text-forest-600 dark:text-forest-400" />
                <p className="mt-1 text-xl font-bold">{order.co2SavedKg} kg</p>
                <p className="text-xs opacity-80">CO2e Saved</p>
              </div>
              <div>
                <Package className="mx-auto h-5 w-5 text-forest-600 dark:text-forest-400" />
                <p className="mt-1 text-xl font-bold">{order.plasticAvoidedG} g</p>
                <p className="text-xs opacity-80">Plastic Avoided</p>
              </div>
            </div>

            <div className="mt-6 border-t border-stone-100 pt-4 text-left text-sm dark:border-stone-800">
              <p className="font-semibold text-stone-800 dark:text-stone-200">Items Ordered</p>
              <ul className="mt-2 space-y-1.5 text-stone-600 dark:text-stone-400">
                {order.items?.map((item, idx) => (
                  <li key={idx} className="flex justify-between">
                    <span>{item.qty}× {item.title}</span>
                    <span className="font-medium">${(item.price * item.qty).toFixed(2)}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-3 flex justify-between border-t border-stone-100 pt-2 font-bold text-stone-900 dark:border-stone-800 dark:text-stone-100">
                <span>Total Paid</span>
                <span>${Number(order.total).toFixed(2)}</span>
              </div>
            </div>
          </>
        )}

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            to="/dashboard"
            className="rounded-xl bg-forest-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-forest-700"
          >
            View Impact Dashboard
          </Link>
          <Link
            to="/shop"
            className="rounded-xl border border-stone-300 px-5 py-2.5 text-sm font-semibold hover:bg-stone-100 dark:border-stone-700"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}

