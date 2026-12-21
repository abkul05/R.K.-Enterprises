import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { orderApi, quoteApi } from '../api/client';
import StatusBadge from '../components/StatusBadge';
import { formatDate, formatINR } from '../utils/format';

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [quotes, setQuotes] = useState([]);
  const [tab, setTab] = useState('orders');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([orderApi.myOrders(), quoteApi.myQuotes()])
      .then(([ord, qt]) => {
        setOrders(ord);
        setQuotes(qt);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stoneborder pb-5">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-ink">My Orders &amp; Quotes</h1>
          <p className="mt-1 text-sm text-slateink">Track Razorpay payment status, production progress, and B2B quote responses.</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setTab('orders')}
            className={`rounded-lg px-4 py-2 text-xs font-semibold ${tab === 'orders' ? 'bg-ink text-white' : 'border border-stoneborder bg-surface text-slateink'}`}
          >
            Orders ({orders.length})
          </button>
          <button
            onClick={() => setTab('quotes')}
            className={`rounded-lg px-4 py-2 text-xs font-semibold ${tab === 'quotes' ? 'bg-ink text-white' : 'border border-stoneborder bg-surface text-slateink'}`}
          >
            Custom Quotes ({quotes.length})
          </button>
        </div>
      </div>

      {loading ? (
        <div className="py-12 text-sm text-slateink">Loading records...</div>
      ) : tab === 'orders' ? (
        orders.length === 0 ? (
          <div className="card mt-8 p-12 text-center">
            <p className="text-base font-bold text-ink">No orders placed yet</p>
            <Link to="/catalog" className="btn-brass mt-4">Start Shopping</Link>
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            {orders.map((order) => (
              <div key={order.id} className="card p-5">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-stoneborder pb-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-sm font-bold text-ink">{order.orderNumber}</span>
                      <StatusBadge status={order.orderType} />
                      <StatusBadge status={order.status} />
                      {order.payment && <StatusBadge status={order.payment.status} />}
                    </div>
                    <div className="mt-1 text-xs text-slateink">
                      Placed {formatDate(order.createdAt)} · Ship to: {order.shippingAddress}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-extrabold text-ink">{formatINR(order.totalAmount)}</div>
                    <div className="text-[11px] text-slateink">
                      incl. {formatINR(order.gstAmount)} GST
                    </div>
                  </div>
                </div>
                <div className="mt-3 divide-y divide-stoneborder text-xs">
                  {order.items.map((i) => (
                    <div key={i.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                      <div>
                        <span className="font-semibold text-ink">{i.productName}</span>
                        <span className="ml-2 text-slateink">{i.size} · {i.color}</span>
                        <span className="ml-2 font-mono text-slateink">({i.variantSku})</span>
                      </div>
                      <div className="font-mono text-ink">
                        {i.quantity} × {formatINR(i.unitPrice)} = <strong>{formatINR(i.lineTotal)}</strong>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )
      ) : quotes.length === 0 ? (
        <div className="card mt-8 p-12 text-center">
          <p className="text-base font-bold text-ink">No custom quote inquiries yet</p>
          <Link to="/bulk-quote" className="btn-brass mt-4">Request Custom Quote</Link>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {quotes.map((q) => (
            <div key={q.id} className="card p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-ink">{q.title}</h3>
                    <StatusBadge status={q.status} />
                  </div>
                  <div className="mt-1 text-xs text-slateink">
                    Qty: <strong className="font-mono">{q.requestedQty}</strong> · {q.targetFabric || 'Standard spec'} · Submitted {formatDate(q.createdAt)}
                  </div>
                  {q.customSpecs && <p className="mt-2 text-xs text-ink">{q.customSpecs}</p>}
                  {q.adminNotes && (
                    <div className="mt-2 rounded-lg border border-brass/25 bg-brass-light/50 px-3 py-2 text-xs text-ink">
                      <strong>RK Enterprises Note:</strong> {q.adminNotes}
                    </div>
                  )}
                </div>
                {q.quotedUnitPrice && (
                  <div className="text-right">
                    <div className="text-[11px] font-semibold uppercase text-slateink">Quoted Rate</div>
                    <div className="text-xl font-extrabold text-brass-dark">{formatINR(q.quotedUnitPrice)}</div>
                    <div className="text-[11px] text-slateink">per unit</div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
