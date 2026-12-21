import { useEffect, useState } from 'react';
import { adminApi } from '../../api/client';
import StatusBadge from '../../components/StatusBadge';
import { extractErrorMessage, formatDate, formatINR } from '../../utils/format';

const STATUSES = ['PENDING', 'CONFIRMED', 'IN_PRODUCTION', 'QUALITY_CHECK', 'SHIPPED', 'DELIVERED', 'CANCELLED'];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState('');

  const load = () => adminApi.orders().then(setOrders).catch((e) => setError(extractErrorMessage(e)));

  useEffect(() => {
    load();
  }, []);

  const handleStatusChange = async (orderId, status) => {
    setError('');
    try {
      await adminApi.updateOrderStatus(orderId, status);
      load();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  return (
    <div className="space-y-4">
      {error && <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs text-rose-700">{error}</div>}
      {orders.length === 0 ? (
        <div className="card p-10 text-center text-sm text-slateink">No customer orders yet.</div>
      ) : (
        orders.map((o) => (
          <div key={o.id} className="card p-5">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-stoneborder pb-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-sm font-bold text-ink">{o.orderNumber}</span>
                  <StatusBadge status={o.orderType} />
                  <StatusBadge status={o.status} />
                  {o.payment && <StatusBadge status={o.payment.status} />}
                </div>
                <div className="mt-1 text-xs text-slateink">
                  {o.customerName} ({o.customerEmail}) {o.companyName ? `· ${o.companyName}` : ''} {o.gstNumber ? `· GST: ${o.gstNumber}` : ''}
                </div>
                <div className="mt-0.5 text-xs text-slateink">
                  {formatDate(o.createdAt)} · Ship to: {o.shippingAddress}
                </div>
              </div>

              <div className="flex flex-col items-end gap-2">
                <div className="text-lg font-extrabold text-ink">{formatINR(o.totalAmount)}</div>
                <select
                  value={o.status}
                  onChange={(e) => handleStatusChange(o.id, e.target.value)}
                  className="input-field w-44 py-1.5 text-xs font-semibold"
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>{s.replaceAll('_', ' ')}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-2 divide-y divide-stoneborder text-xs">
              {o.items.map((i) => (
                <div key={i.id} className="flex justify-between py-1.5">
                  <span>{i.productName} ({i.size} · {i.color})</span>
                  <span className="font-mono">{i.quantity} × {formatINR(i.unitPrice)}</span>
                </div>
              ))}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
