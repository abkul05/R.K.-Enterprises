import { useEffect, useState } from 'react';
import { adminApi } from '../../api/client';
import StatusBadge from '../../components/StatusBadge';
import { extractErrorMessage, formatDate, formatINR } from '../../utils/format';

export default function AdminQuotesPage() {
  const [quotes, setQuotes] = useState([]);
  const [drafts, setDrafts] = useState({});
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const load = () => adminApi.quotes().then(setQuotes).catch((e) => setError(extractErrorMessage(e)));

  useEffect(() => {
    load();
  }, []);

  const handleSave = async (quote) => {
    const d = drafts[quote.id] || {};
    setError('');
    setMessage('');
    try {
      await adminApi.respondQuote(quote.id, {
        status: d.status || 'QUOTED',
        quotedUnitPrice: d.quotedUnitPrice ? Number(d.quotedUnitPrice) : quote.quotedUnitPrice,
        adminNotes: d.adminNotes ?? quote.adminNotes ?? '',
      });
      setMessage('Quote updated.');
      load();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  return (
    <div className="space-y-4">
      {message && <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-800">{message}</div>}
      {error && <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs text-rose-700">{error}</div>}
      {quotes.length === 0 ? (
        <div className="card p-10 text-center text-sm text-slateink">No custom B2B quote requests yet.</div>
      ) : (
        quotes.map((q) => {
          const d = drafts[q.id] || {};
          return (
            <div key={q.id} className="card p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-ink">{q.title}</h3>
                    <StatusBadge status={q.status} />
                  </div>
                  <div className="mt-1 text-xs text-slateink">
                    {q.customerName} ({q.customerEmail}) {q.companyName ? `· ${q.companyName}` : ''} · Qty: <strong className="font-mono">{q.requestedQty}</strong> · {formatDate(q.createdAt)}
                  </div>
                  <div className="mt-1 text-xs text-slateink">
                    Target fabric: {q.targetFabric || '—'} · Delivery: {q.targetDeliveryDate || '—'}
                  </div>
                  {q.customSpecs && <p className="mt-2 text-xs text-ink">{q.customSpecs}</p>}
                </div>
                {q.quotedUnitPrice && (
                  <div className="text-right">
                    <div className="text-[11px] uppercase text-slateink">Current Quote</div>
                    <div className="text-lg font-extrabold text-brass-dark">{formatINR(q.quotedUnitPrice)} / unit</div>
                  </div>
                )}
              </div>

              <div className="mt-4 grid gap-2.5 border-t border-stoneborder pt-3 sm:grid-cols-12">
                <input
                  type="number"
                  step="0.01"
                  placeholder="Unit price ₹"
                  value={d.quotedUnitPrice ?? q.quotedUnitPrice ?? ''}
                  onChange={(e) => setDrafts({ ...drafts, [q.id]: { ...d, quotedUnitPrice: e.target.value } })}
                  className="input-field py-1.5 font-mono text-xs sm:col-span-3"
                />
                <select
                  value={d.status ?? q.status}
                  onChange={(e) => setDrafts({ ...drafts, [q.id]: { ...d, status: e.target.value } })}
                  className="input-field py-1.5 text-xs font-semibold sm:col-span-2"
                >
                  <option value="OPEN">OPEN</option>
                  <option value="QUOTED">QUOTED</option>
                  <option value="APPROVED">APPROVED</option>
                  <option value="REJECTED">REJECTED</option>
                </select>
                <input
                  type="text"
                  placeholder="Reply notes / lead time..."
                  value={d.adminNotes ?? q.adminNotes ?? ''}
                  onChange={(e) => setDrafts({ ...drafts, [q.id]: { ...d, adminNotes: e.target.value } })}
                  className="input-field py-1.5 text-xs sm:col-span-5"
                />
                <button onClick={() => handleSave(q)} className="btn-brass py-1.5 text-xs sm:col-span-2">
                  Send Quote
                </button>
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}
