import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileDown, Mail, Paperclip } from 'lucide-react';
import { orderApi, quoteApi } from '../api/client';
import StatusBadge from '../components/StatusBadge';
import { extractErrorMessage, formatDate, formatINR } from '../utils/format';

function buildReplyMailto(quote) {
  const refNo = `RK-QT-${String(quote.id).slice(0, 8).toUpperCase()}`;
  const subject = `Re: Quotation ${refNo} — ${quote.title}`;
  const body = [
    'Hello RK Enterprises Team,',
    '',
    `I reviewed your quotation (Ref #${refNo}) for "${quote.title}" (${quote.requestedQty} units).`,
    '',
    'I am interested in proceeding / would like to discuss:',
    '- ',
    '',
    'Thank you!',
  ].join('\n');
  return `mailto:orders@rkenterprises.in?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [quotes, setQuotes] = useState([]);
  const [tab, setTab] = useState('orders');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [downloadingId, setDownloadingId] = useState(null);

  useEffect(() => {
    Promise.all([orderApi.myOrders(), quoteApi.myQuotes()])
      .then(([ord, qt]) => {
        setOrders(ord);
        setQuotes(qt);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleDownloadAttachment = async (quote) => {
    setError('');
    setDownloadingId(quote.id);
    try {
      await quoteApi.downloadAttachment(quote.id, quote.attachmentFilename);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setDownloadingId(null);
    }
  };

  const handleDownloadPdf = async (quoteId) => {
    setError('');
    setDownloadingId(`${quoteId}-pdf`);
    try {
      await quoteApi.downloadPdf(quoteId);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stoneborder pb-5">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-coffee-dark">
            My Orders &amp; Quotes
          </h1>
          <p className="mt-1 text-sm text-slateink">
            Track Razorpay payment status, production progress, and download quotation files sent by RK Enterprises.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setTab('orders')}
            className={`rounded-lg px-4 py-2 text-xs font-semibold ${
              tab === 'orders'
                ? 'bg-coffee-dark text-white'
                : 'border border-stoneborder bg-surface text-slateink'
            }`}
          >
            Orders ({orders.length})
          </button>
          <button
            onClick={() => setTab('quotes')}
            className={`rounded-lg px-4 py-2 text-xs font-semibold ${
              tab === 'quotes'
                ? 'bg-coffee-dark text-white'
                : 'border border-stoneborder bg-surface text-slateink'
            }`}
          >
            Custom Quotes ({quotes.length})
          </button>
        </div>
      </div>

      {error && (
        <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs text-rose-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="py-12 text-sm text-slateink">Loading records...</div>
      ) : tab === 'orders' ? (
        orders.length === 0 ? (
          <div className="card mt-8 p-12 text-center">
            <p className="text-base font-bold text-ink">No orders placed yet</p>
            <Link to="/catalog" className="btn-brass mt-4">
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            {orders.map((order) => (
              <div key={order.id} className="card p-5">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-stoneborder pb-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-sm font-bold text-ink">
                        {order.orderNumber}
                      </span>
                      <StatusBadge status={order.orderType} />
                      <StatusBadge status={order.status} />
                      {order.payment && <StatusBadge status={order.payment.status} />}
                    </div>
                    <div className="mt-1 text-xs text-slateink">
                      Placed {formatDate(order.createdAt)} · Ship to: {order.shippingAddress}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-extrabold text-ink">
                      {formatINR(order.totalAmount)}
                    </div>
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
                        <span className="ml-2 text-slateink">
                          {i.size} · {i.color}
                        </span>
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
          <Link to="/bulk-quote" className="btn-brass mt-4">
            Request Custom Quote
          </Link>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {quotes.map((q) => {
            const refNo = `RK-QT-${String(q.id).slice(0, 8).toUpperCase()}`;
            return (
              <div key={q.id} className="card p-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[11px] font-bold text-coffee-medium">
                        {refNo}
                      </span>
                      <h3 className="text-base font-bold text-coffee-dark">{q.title}</h3>
                      <StatusBadge status={q.status} />
                    </div>
                    <div className="mt-1 text-xs text-slateink">
                      Qty: <strong className="font-mono">{q.requestedQty}</strong> ·{' '}
                      {q.targetFabric || 'Standard spec'} · Submitted {formatDate(q.createdAt)}
                    </div>
                    {q.customSpecs && <p className="mt-2 text-xs text-ink">{q.customSpecs}</p>}
                    {q.adminNotes && (
                      <div className="mt-2 rounded-lg border border-coffee/20 bg-coffee-cream px-3 py-2 text-xs text-ink">
                        <strong>RK Enterprises Note:</strong> {q.adminNotes}
                      </div>
                    )}
                    {q.hasAttachment && (
                      <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg border border-coffee/20 bg-coffee-light/70 px-3 py-1 text-xs font-semibold text-coffee-dark">
                        <Paperclip className="h-3.5 w-3.5" />
                        Quotation attached: <span className="font-mono">{q.attachmentFilename}</span>
                      </div>
                    )}
                  </div>

                  <div className="text-right">
                    {q.quotedUnitPrice && (
                      <div className="mb-2">
                        <div className="text-[11px] font-semibold uppercase text-slateink">
                          Quoted Rate
                        </div>
                        <div className="text-xl font-extrabold text-coffee-dark">
                          {formatINR(q.quotedUnitPrice)}
                        </div>
                        <div className="text-[11px] text-slateink">per unit excl. GST</div>
                      </div>
                    )}

                    <div className="flex flex-wrap justify-end gap-2">
                      {q.hasAttachment && (
                        <button
                          type="button"
                          onClick={() => handleDownloadAttachment(q)}
                          disabled={downloadingId === q.id}
                          className="btn-primary py-1.5 text-xs"
                        >
                          <FileDown className="h-3.5 w-3.5" />
                          {downloadingId === q.id ? 'Downloading...' : 'Download Quotation'}
                        </button>
                      )}
                      {!q.hasAttachment && q.quotedUnitPrice && (
                        <button
                          type="button"
                          onClick={() => handleDownloadPdf(q.id)}
                          disabled={downloadingId === `${q.id}-pdf`}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-coffee/25 bg-coffee-cream px-3 py-1.5 text-xs font-bold text-coffee-dark transition hover:bg-coffee-light"
                        >
                          <FileDown className="h-3.5 w-3.5" />
                          Download PDF
                        </button>
                      )}
                      {(q.hasAttachment || q.quotedUnitPrice) && (
                        <a
                          href={buildReplyMailto(q)}
                          className="btn-brass py-1.5 text-xs"
                        >
                          <Mail className="h-3.5 w-3.5" />
                          Reply by Email
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
