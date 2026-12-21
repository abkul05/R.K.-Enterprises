import { Link, NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, LogOut, Menu, ShoppingBag, Sparkles, User, X } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { summary } = useCart();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition ${
      isActive ? 'text-brass-dark font-semibold' : 'text-slateink hover:text-ink'
    }`;

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-stoneborder bg-surface/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-ink text-xs font-extrabold tracking-tight text-white">
            RK
          </div>
          <div>
            <div className="text-sm font-extrabold leading-none tracking-tight text-ink">
              RK ENTERPRISES
            </div>
            <div className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.14em] text-slateink">
              Stitching &amp; Manufacturing
            </div>
          </div>
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          <NavLink to="/catalog" className={navLinkClass}>Catalog</NavLink>
          <NavLink to="/bulk-quote" className={navLinkClass}>Bulk &amp; Custom</NavLink>
          <NavLink to="/ai-advisor" className={navLinkClass}>
            <span className="inline-flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-brass" />
              AI Fabric Advisor
            </span>
          </NavLink>
          {isAuthenticated && <NavLink to="/orders" className={navLinkClass}>Orders</NavLink>}
          {isAdmin && (
            <NavLink to="/admin" className="inline-flex items-center gap-1.5 rounded-lg border border-brass/30 bg-brass-light px-3 py-1.5 text-xs font-semibold text-brass-dark hover:bg-amber-100">
              <LayoutDashboard className="h-3.5 w-3.5" />
              Admin
            </NavLink>
          )}
        </nav>

        <div className="flex items-center gap-2.5">
          <Link to="/cart" className="relative flex h-9 items-center gap-1.5 rounded-lg border border-stoneborder bg-white px-3 text-sm font-semibold text-ink hover:bg-canvas">
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden sm:inline">Cart</span>
            {summary.totalUnits > 0 && (
              <span className="ml-0.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-brass px-1.5 text-[11px] font-bold text-white">
                {summary.totalUnits}
              </span>
            )}
          </Link>

          {isAuthenticated ? (
            <div className="hidden items-center gap-2 md:flex">
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-canvas px-2.5 py-1.5 text-xs font-semibold text-ink">
                <User className="h-3.5 w-3.5 text-slateink" />
                {user.name.split(' ')[0]}
              </span>
              <button onClick={handleLogout} title="Sign out" className="flex h-9 w-9 items-center justify-center rounded-lg border border-stoneborder text-slateink hover:bg-canvas hover:text-ink">
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <Link to="/auth" className="btn-primary hidden py-2 text-xs md:inline-flex">
              Sign In
            </Link>
          )}

          <button
            onClick={() => setMenuOpen((o) => !o)}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-stoneborder md:hidden"
          >
            {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="border-t border-stoneborder bg-surface px-4 py-3 md:hidden">
          <div className="flex flex-col gap-3">
            <Link to="/catalog" onClick={() => setMenuOpen(false)} className="text-sm font-medium">Catalog</Link>
            <Link to="/bulk-quote" onClick={() => setMenuOpen(false)} className="text-sm font-medium">Bulk &amp; Custom Quotes</Link>
            <Link to="/ai-advisor" onClick={() => setMenuOpen(false)} className="text-sm font-medium text-brass-dark">AI Fabric Advisor</Link>
            {isAuthenticated && <Link to="/orders" onClick={() => setMenuOpen(false)} className="text-sm font-medium">Orders &amp; Quotes</Link>}
            {isAdmin && <Link to="/admin" onClick={() => setMenuOpen(false)} className="text-sm font-semibold text-brass-dark">Admin Dashboard</Link>}
            {isAuthenticated ? (
              <button onClick={() => { setMenuOpen(false); handleLogout(); }} className="text-left text-sm font-medium text-rose-700">
                Sign Out ({user.name})
              </button>
            ) : (
              <Link to="/auth" onClick={() => setMenuOpen(false)} className="btn-primary w-full">Sign In / Register</Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
