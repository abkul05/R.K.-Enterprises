import { NavLink, Outlet } from 'react-router-dom';
import { Boxes, ClipboardList, LayoutDashboard, Package } from 'lucide-react';

export default function AdminLayout() {
  const linkClass = ({ isActive }) =>
    `inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
      isActive ? 'bg-ink text-white' : 'text-slateink hover:bg-canvas hover:text-ink'
    }`;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stoneborder pb-5">
        <div>
          <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-brass-dark">
            RK Enterprises · Operations Console
          </span>
          <h1 className="text-2xl font-extrabold tracking-tight text-ink">
            Inventory &amp; Manufacturing Admin
          </h1>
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

      <div className="mt-6">
        <Outlet />
      </div>
    </div>
  );
}
