import { Link, NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, LogOut, Menu, ShoppingBag, Sparkles, User, X } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import BrandLogo from './BrandLogo';

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { summary } = useCart();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const navLinkClass = ({ isActive }) =>
    `rounded-lg px-3 py-1.5 text-sm font-semibold transition ${
      isActive
        ? 'bg-rknavy-light text-rknavy'
        : 'text-slateink hover:bg-canvas hover:text-rknavy-dark'
    }`;

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-stoneborder bg-white/95 shadow-sm backdrop-blur">
      {/* Signature split Navy/Red brand bar matching the RK Enterprises logo */}
      <div className="rk-accent-bar h-1 w-full" />

      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="shrink-0 transition hover:opacity-90">
          <BrandLogo size="md" showTagline />
        </Link>

        <nav className="hidden items-center gap-1.5 md:flex">
          <NavLink to="/catalog" className={navLinkClass}>Live Catalog</NavLink>
          <NavLink to="/clients" className={navLinkClass}>Our Clients</NavLink>
          <NavLink to="/bulk-quote" className={navLinkClass}>Bulk &amp; Custom</NavLink>
          <NavLink to="/ai-advisor" className={navLinkClass}>
            <span className="inline-flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-rkred" />
              AI Fabric Advisor
            </span>
          </NavLink>
          {isAuthenticated && <NavLink to="/orders" className={navLinkClass}>Orders</NavLink>}
          {isAdmin && (
            <NavLink
              to="/admin"
              className="ml-1 inline-flex items-center gap-1.5 rounded-lg border border-rknavy/20 bg-rknavy-light px-3 py-1.5 text-xs font-bold text-rknavy hover:bg-[#E8DDD1]"
            >
              <LayoutDashboard className="h-3.5 w-3.5" />
              Admin
            </NavLink>
          )}
        </nav>

        <div className="flex items-center gap-2.5">
          <Link
            to="/cart"
            className="relative flex h-10 items-center gap-1.5 rounded-lg border border-stoneborder bg-canvas px-3.5 text-sm font-semibold text-rknavy-dark transition hover:border-rknavy/30 hover:bg-rknavy-light/50"
          >
            <ShoppingBag className="h-4 w-4 text-rknavy" />
            <span className="hidden sm:inline">Cart</span>
            {summary.totalUnits > 0 && (
              <span className="ml-0.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-rkred px-1.5 text-[11px] font-bold text-white">
                {summary.totalUnits}
              </span>
            )}
          </Link>

          {isAuthenticated ? (
            <div className="hidden items-center gap-2 md:flex">
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-stoneborder bg-white px-3 py-2 text-xs font-bold text-rknavy-dark">
                <User className="h-3.5 w-3.5 text-rknavy" />
                {user.name.split(' ')[0]}
              </span>
              <button
                onClick={handleLogout}
                title="Sign out"
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-stoneborder text-slateink transition hover:border-rkred/40 hover:bg-rkred-light hover:text-rkred"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <Link to="/auth" className="btn-primary hidden py-2.5 text-xs md:inline-flex">
              Sign In
            </Link>
          )}

          <button
            onClick={() => setMenuOpen((o) => !o)}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-stoneborder text-rknavy-dark md:hidden"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="border-t border-stoneborder bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            <Link to="/catalog" onClick={() => setMenuOpen(false)} className="text-sm font-semibold text-ink">Live Catalog</Link>
            <Link to="/clients" onClick={() => setMenuOpen(false)} className="text-sm font-semibold text-ink">Our Clients</Link>
            <Link to="/bulk-quote" onClick={() => setMenuOpen(false)} className="text-sm font-semibold text-ink">Bulk &amp; Custom Quotes</Link>
            <Link to="/ai-advisor" onClick={() => setMenuOpen(false)} className="text-sm font-semibold text-rkred">AI Fabric Advisor</Link>
            {isAuthenticated && <Link to="/orders" onClick={() => setMenuOpen(false)} className="text-sm font-semibold text-ink">Orders &amp; Quotes</Link>}
            {isAdmin && <Link to="/admin" onClick={() => setMenuOpen(false)} className="text-sm font-bold text-rknavy">Admin Dashboard</Link>}
            {isAuthenticated ? (
              <button onClick={() => { setMenuOpen(false); handleLogout(); }} className="text-left text-sm font-semibold text-rkred">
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
