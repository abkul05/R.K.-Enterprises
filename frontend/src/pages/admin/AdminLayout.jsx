import { NavLink, Outlet } from 'react-router-dom';
import { Boxes, ClipboardList, LayoutDashboard, Package } from 'lucide-react';
import BrandLogo from '../../components/BrandLogo';

export default function AdminLayout() {
  const linkClass = ({ isActive }) =>
    `inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-bold transition ${
      isActive ? 'bg-rknavy text-white shadow-sm' : 'text-slateink hover:bg-rknavy-light hover:text-rknavy-dark'
    }`;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="card overflow-hidden">
        <div className="rk-accent-bar h-1.5 w-full" />
        <div className="flex flex-wrap items-center justify-between gap-4 p-5">
          <div className="flex items-center gap-4">
            <BrandLogo size="sm" showTagline={false} />
            <div className="border-l border-stoneborder pl-4">
              <span className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-rkred">
                Operations Console
              </span>
              <h1 className="text-xl font-extrabold tracking-tight text-rknavy-dark">
                Inventory &amp; Manufacturing Admin
              </h1>
            </div>
          </div>
          <nav className="flex flex-wrap gap-2">
            <NavLink to="/admin" end className={linkClass}>
              <LayoutDashboard className="h-3.5 w-3.5" />
              Overview
            </NavLink>
            <NavLink to="/admin/inventory" className={linkClass}>
              <Boxes className="h-3.5 w-3.5" />
              Items &amp; Stock
            </NavLink>
            <NavLink to="/admin/orders" className={linkClass}>
              <Package className="h-3.5 w-3.5" />
              Orders
            </NavLink>
            <NavLink to="/admin/quotes" className={linkClass}>
              <ClipboardList className="h-3.5 w-3.5" />
              B2B Quotes
            </NavLink>
          </nav>
        </div>
      </div>

      <div className="mt-6">
        <Outlet />
      </div>
    </div>
  );
}
