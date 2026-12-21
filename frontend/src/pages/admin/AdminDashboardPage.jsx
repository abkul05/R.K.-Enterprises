import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Boxes, ClipboardList, IndianRupee, Package } from 'lucide-react';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { adminApi } from '../../api/client';
import { formatDate, formatINR } from '../../utils/format';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi
      .dashboard()
      .then(setStats)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="py-10 text-sm text-slateink">Loading manufacturing KPIs...</div>;
  if (!stats) return <div className="py-10 text-sm text-rose-700">Unable to load dashboard stats.</div>;

  const kpis = [
    { label: 'Available Units', value: stats.totalAvailableUnits.toLocaleString('en-IN'), sub: `${stats.activeProducts} active SKUs`, icon: Boxes },
    { label: 'Confirmed Revenue', value: formatINR(stats.confirmedRevenue), sub: `${stats.totalOrders} total orders`, icon: IndianRupee },
    { label: 'In Production Queue', value: stats.pendingProductionOrders, sub: 'Confirmed / stitching / QC', icon: Package },
    { label: 'Open B2B Quotes', value: stats.openQuoteRequests, sub: `${stats.lowStockVariantCount} low-stock variants`, icon: ClipboardList },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <div key={k.label} className="card p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slateink">{k.label}</span>
                <Icon className="h-4 w-4 text-brass" />
              </div>
              <div className="mt-2 text-2xl font-extrabold text-ink">{k.value}</div>
              <div className="mt-1 text-[11px] text-slateink">{k.sub}</div>
            </div>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="card p-5 lg:col-span-7">
          <h2 className="text-base font-bold text-ink">Ready Stock by Category</h2>
          <p className="text-xs text-slateink">Total stitched units and available quantity across product lines.</p>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.stockByCategory}>
                <XAxis dataKey="categoryName" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="totalAvailable" name="Available Units" fill="#C2702A" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-5 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-1.5 text-base font-bold text-ink">
              <AlertTriangle className="h-4 w-4 text-amber-600" />
              Low-Stock Alerts
            </h2>
            <Link to="/admin/inventory" className="text-xs font-semibold text-brass-dark hover:underline">
              Restock →
            </Link>
          </div>
          {stats.lowStockAlerts.length === 0 ? (
            <p className="mt-4 text-xs text-slateink">All variants are above reorder thresholds.</p>
          ) : (
            <div className="mt-3 divide-y divide-stoneborder text-xs">
              {stats.lowStockAlerts.slice(0, 6).map((a) => (
                <div key={a.variantId} className="flex items-center justify-between py-2.5">
                  <div className="min-w-0">
                    <div className="truncate font-semibold text-ink">{a.productName}</div>
                    <div className="font-mono text-[11px] text-slateink">
                      {a.variantSku} · {a.size} / {a.color}
                    </div>
                  </div>
                  <div className="ml-3 shrink-0 text-right font-mono">
                    <div className="font-bold text-amber-700">{a.availableQuantity} left</div>
                    <div className="text-[10px] text-slateink">min {a.lowStockThreshold}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {stats.recentMovements?.length > 0 && (
        <div className="card p-5">
          <h2 className="text-base font-bold text-ink">Recent Stock Movements</h2>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-stoneborder text-[11px] uppercase text-slateink">
                <tr>
                  <th className="py-2 pr-4">Date</th>
                  <th className="py-2 pr-4">SKU</th>
                  <th className="py-2 pr-4">Item</th>
                  <th className="py-2 pr-4">Change</th>
                  <th className="py-2 pr-4">Reason</th>
                  <th className="py-2">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stoneborder">
                {stats.recentMovements.map((m) => (
                  <tr key={m.id}>
                    <td className="py-2 pr-4 text-slateink">{formatDate(m.createdAt)}</td>
                    <td className="py-2 pr-4 font-mono font-medium">{m.variantSku}</td>
                    <td className="py-2 pr-4 font-medium text-ink">{m.productName}</td>
                    <td className={`py-2 pr-4 font-mono font-bold ${m.delta >= 0 ? 'text-stockgreen' : 'text-rose-700'}`}>
                      {m.delta >= 0 ? `+${m.delta}` : m.delta}
                    </td>
                    <td className="py-2 pr-4 font-mono text-[11px]">{m.reason}</td>
                    <td className="py-2 text-slateink">{m.notes || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
