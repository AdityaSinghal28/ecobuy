import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  GitCompare,
  Leaf,
  LogOut,
  Menu,
  Moon,
  ShoppingBag,
  Sun,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { itemCount, compareList } = useCart();
  const { darkMode, toggleTheme } = useTheme();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const dashboardPath =
    user?.role === 'admin'
      ? '/admin'
      : user?.role === 'seller'
      ? '/seller'
      : '/dashboard';

  const handleLogout = async () => {
    await logout();
    showToast('Signed out of EcoBuy', 'info');
    setMobileOpen(false);
    navigate('/');
  };

  const navLinkClass = ({ isActive }) =>
    `rounded-lg px-3 py-1.5 text-sm font-medium transition ${
      isActive
        ? 'bg-forest-50 text-forest-700 dark:bg-forest-950 dark:text-forest-300'
        : 'text-stone-700 hover:bg-stone-100 dark:text-stone-300 dark:hover:bg-stone-800'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200/80 bg-white/90 backdrop-blur-md dark:border-stone-800 dark:bg-stone-950/90">
      <nav aria-label="Primary navigation" className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5 font-display text-xl font-bold text-forest-700 dark:text-forest-400">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-forest-600 text-white shadow-sm">
            <Leaf className="h-5 w-5" aria-hidden="true" />
          </span>
          <span>EcoBuy</span>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden items-center gap-1 md:flex">
          <NavLink to="/" className={navLinkClass} end>
            Home
          </NavLink>
          <NavLink to="/shop" className={navLinkClass}>
            Shop
          </NavLink>
          <NavLink to="/compare" className={navLinkClass}>
            <span className="inline-flex items-center gap-1.5">
              <GitCompare className="h-4 w-4" aria-hidden="true" />
              Compare
              {compareList.length > 0 && (
                <span className="rounded-full bg-forest-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                  {compareList.length}
                </span>
              )}
            </span>
          </NavLink>
          {user && (
            <NavLink to={dashboardPath} className={navLinkClass}>
              {user.role === 'admin'
                ? 'Admin Console'
                : user.role === 'seller'
                ? 'Seller Studio'
                : 'My Impact'}
            </NavLink>
          )}
        </div>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-2 md:flex">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            className="rounded-xl border border-stone-200 p-2 text-stone-600 transition hover:bg-stone-100 dark:border-stone-700 dark:text-stone-300 dark:hover:bg-stone-800"
          >
            {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <Link
            to="/cart"
            aria-label={`Shopping cart with ${itemCount} items`}
            className="relative inline-flex items-center gap-1.5 rounded-xl border border-stone-200 px-3 py-2 text-sm font-medium text-stone-700 transition hover:bg-stone-100 dark:border-stone-700 dark:text-stone-200 dark:hover:bg-stone-800"
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            <span>Cart</span>
            {itemCount > 0 && (
              <span className="rounded-full bg-forest-600 px-1.5 py-0.5 text-[11px] font-bold text-white">
                {itemCount}
              </span>
            )}
          </Link>

          {user ? (
            <div className="flex items-center gap-2 pl-1">
              <Link
                to={dashboardPath}
                className="inline-flex items-center gap-1.5 rounded-xl bg-stone-100 px-3 py-2 text-xs font-semibold text-stone-800 hover:bg-stone-200 dark:bg-stone-800 dark:text-stone-200"
              >
                <User className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{user.name}</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                aria-label="Log out"
                className="rounded-xl border border-stone-200 p-2 text-stone-600 hover:bg-rose-50 hover:text-rose-600 dark:border-stone-700 dark:text-stone-300 dark:hover:bg-rose-950"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="rounded-xl px-3 py-2 text-sm font-medium text-stone-700 hover:bg-stone-100 dark:text-stone-300 dark:hover:bg-stone-800"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="rounded-xl bg-forest-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-forest-700"
              >
                Join EcoBuy
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Controls */}
        <div className="flex items-center gap-2 md:hidden">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle color theme"
            className="rounded-lg border border-stone-200 p-2 text-stone-600 dark:border-stone-700 dark:text-stone-300"
          >
            {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <Link
            to="/cart"
            aria-label={`Cart (${itemCount})`}
            className="relative rounded-lg border border-stone-200 p-2 text-stone-700 dark:border-stone-700 dark:text-stone-200"
          >
            <ShoppingBag className="h-4 w-4" />
            {itemCount > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-forest-600 px-1 text-[10px] font-bold text-white">
                {itemCount}
              </span>
            )}
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            className="rounded-lg border border-stone-200 p-2 text-stone-700 dark:border-stone-700 dark:text-stone-200"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-stone-200 bg-white px-4 py-4 dark:border-stone-800 dark:bg-stone-950 md:hidden">
          <div className="flex flex-col gap-2">
            <NavLink to="/" className={navLinkClass} onClick={() => setMobileOpen(false)} end>
              Home
            </NavLink>
            <NavLink to="/shop" className={navLinkClass} onClick={() => setMobileOpen(false)}>
              Shop
            </NavLink>
            <NavLink to="/compare" className={navLinkClass} onClick={() => setMobileOpen(false)}>
              Compare ({compareList.length}/3)
            </NavLink>
            {user ? (
              <>
                <NavLink to={dashboardPath} className={navLinkClass} onClick={() => setMobileOpen(false)}>
                  Dashboard ({user.role})
                </NavLink>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="mt-2 flex items-center gap-2 rounded-lg bg-rose-50 px-3 py-2 text-sm font-semibold text-rose-700 dark:bg-rose-950 dark:text-rose-300"
                >
                  <LogOut className="h-4 w-4" />
                  Sign Out ({user.name})
                </button>
              </>
            ) : (
              <div className="mt-2 flex gap-2">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 rounded-xl border border-stone-300 py-2 text-center text-sm font-semibold"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 rounded-xl bg-forest-600 py-2 text-center text-sm font-semibold text-white"
                >
                  Join EcoBuy
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

