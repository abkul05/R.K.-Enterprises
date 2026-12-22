import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Boxes,
  ClipboardList,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const NAV_ITEMS = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/inventory', label: 'Items & Stock', icon: Boxes },
  { to: '/admin/orders', label: 'Orders', icon: Package },
  { to: '/admin/quotes', label: 'B2B Quotes', icon: ClipboardList },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/admin/login', { replace: true });
  };

  const navLinkClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
      isActive
        ? 'bg-[#C98E63] text-[#241612] shadow-sm'
        : 'text-[#E7D8C9] hover:bg-white/10 hover:text-white'
    }`;

  return (
    <div className="flex min-h-screen bg-canvas">
      {/* Desktop Dedicated Executive Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col bg-coffee-deep text-white lg:flex">
        <div className="rk-accent-bar h-1.5 w-full" />
        <div className="border-b border-white/10 p-5">
          <div className="inline-block rounded-xl bg-white p-2.5 shadow-sm">
            <img
              src="/images/rk-logo.jpg"
              alt="RK Enterprises"
              className="h-10 w-auto object-contain"
            />
          </div>
          <div className="mt-3 text-[10px] font-bold uppercase tracking-[0.16em] text-[#D9A279]">
            Admin Operations Portal
          </div>
        </div>

        <nav className="flex-1 space-y-1.5 p-4">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className={navLinkClass}>
              <Icon className="h-4 w-4" />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-white/10 p-4 space-y-3">
          <Link
            to="/"
            className="flex items-center justify-between rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-[#F1DFC9] transition hover:bg-white/15"
          >
            <span>View Storefront</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>

          <div className="rounded-xl bg-black/20 p-3">
            <div className="truncate text-xs font-bold text-white">{user?.name || 'Admin'}</div>
            <div className="truncate text-[11px] text-[#D3BFA9]">{user?.email}</div>
          </div>

          <button
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-300/30 bg-rose-500/15 px-3.5 py-2 text-xs font-bold text-rose-100 transition hover:bg-rose-500/25"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col min-w-0">
        {/* Top bar (mobile menu + desktop title bar) */}
        <header className="sticky top-0 z-30 border-b border-stoneborder bg-white shadow-sm">
          <div className="flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setSidebarOpen((o) => !o)}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-stoneborder text-coffee-dark lg:hidden"
              >
                {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
              <div>
                <div className="text-sm font-extrabold tracking-tight text-coffee-dark">
                  RK Enterprises · Admin Console
                </div>
                <div className="hidden text-[11px] text-slateink sm:block">
                  Manage inventory, stitched quantities, customer orders &amp; quotes
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 rounded-lg border border-stoneborder bg-coffee-cream px-3 py-1.5 text-xs font-semibold text-coffee-dark hover:bg-coffee-light"
              >
                Storefront
                <ExternalLink className="h-3.5 w-3.5" />
              </Link>
              <button
                onClick={handleLogout}
                className="hidden items-center gap-1.5 rounded-lg border border-stoneborder px-3 py-1.5 text-xs font-semibold text-slateink hover:border-rkred/40 hover:bg-rkred-light hover:text-rkred sm:inline-flex lg:hidden"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </button>
            </div>
          </div>

          {sidebarOpen && (
            <nav className="border-t border-stoneborder bg-coffee-deep p-3 text-white lg:hidden">
              <div className="space-y-1">
                {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
                  <NavLink
                    key={to}
                    to={to}
                    end={end}
                    onClick={() => setSidebarOpen(false)}
                    className={navLinkClass}
                  >
                    <Icon className="h-4 w-4" />
                    {label}
                  </NavLink>
                ))}
                <button
                  onClick={handleLogout}
                  className="mt-2 flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-rose-200 hover:bg-white/10"
                >
                  <LogOut className="h-4 w-4" />
                  Sign Out
                </button>
              </div>
            </nav>
          )}
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-7 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
