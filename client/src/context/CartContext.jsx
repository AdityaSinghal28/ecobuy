import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { calculateProductImpact } from '../utils/ecoClient';

const CartContext = createContext(null);

const CART_STORAGE_KEY = 'ecobuy_cart';
const COMPARE_STORAGE_KEY = 'ecobuy_compare';

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [compareList, setCompareList] = useState(() => {
    try {
      const raw = localStorage.getItem(COMPARE_STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  useEffect(() => {
    localStorage.setItem(COMPARE_STORAGE_KEY, JSON.stringify(compareList));
  }, [compareList]);

  const addToCart = (product, qty = 1) => {
    setItems((prev) => {
      const existing = prev.find((i) => i._id === product._id);
      if (existing) {
        const nextQty = Math.min(product.stock ?? 99, existing.qty + qty);
        return prev.map((i) => (i._id === product._id ? { ...i, qty: nextQty } : i));
      }
      return [...prev, { ...product, qty: Math.min(product.stock ?? 99, Math.max(1, qty)) }];
    });
  };

  const updateQty = (productId, qty) => {
    if (qty <= 0) {
      setItems((prev) => prev.filter((i) => i._id !== productId));
      return;
    }
    setItems((prev) =>
      prev.map((i) =>
        i._id === productId ? { ...i, qty: Math.min(i.stock ?? 99, qty) } : i
      )
    );
  };

  const removeFromCart = (productId) => {
    setItems((prev) => prev.filter((i) => i._id !== productId));
  };

  const clearCart = () => setItems([]);

  const toggleCompare = (product) => {
    let added = false;
    let limitReached = false;
    setCompareList((prev) => {
      const exists = prev.some((p) => p._id === product._id);
      if (exists) {
        added = false;
        return prev.filter((p) => p._id !== product._id);
      }
      if (prev.length >= 3) {
        limitReached = true;
        return prev;
      }
      added = true;
      return [...prev, product];
    });
    return { added, limitReached };
  };

  const removeFromCompare = (productId) => {
    setCompareList((prev) => prev.filter((p) => p._id !== productId));
  };

  const clearCompare = () => setCompareList([]);

  const summary = useMemo(() => {
    let subtotal = 0;
    let itemCount = 0;
    let totalCo2SavedKg = 0;
    let totalPlasticAvoidedG = 0;
    let scoreSum = 0;

    for (const item of items) {
      subtotal += (item.price || 0) * item.qty;
      itemCount += item.qty;
      const impact = calculateProductImpact(item, item.qty);
      totalCo2SavedKg += impact.co2SavedKg;
      totalPlasticAvoidedG += impact.plasticAvoidedG;
      scoreSum += (item.ecoScore || 0) * item.qty;
    }

    return {
      subtotal: Number(subtotal.toFixed(2)),
      itemCount,
      totalCo2SavedKg: Number(totalCo2SavedKg.toFixed(2)),
      totalPlasticAvoidedG: Math.round(totalPlasticAvoidedG),
      avgEcoScore: itemCount > 0 ? Math.round(scoreSum / itemCount) : 0,
    };
  }, [items]);

  return (
    <CartContext.Provider
      value={{
        items,
        ...summary,
        addToCart,
        updateQty,
        removeFromCart,
        clearCart,
        compareList,
        toggleCompare,
        removeFromCompare,
        clearCompare,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}

