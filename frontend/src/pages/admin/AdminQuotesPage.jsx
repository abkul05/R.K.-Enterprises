import { useEffect, useState } from 'react';
import { FileDown, Mail, Paperclip, Send, Upload } from 'lucide-react';
import { adminApi, quoteApi } from '../../api/client';
import StatusBadge from '../../components/StatusBadge';
import { extractErrorMessage, formatDate, formatINR } from '../../utils/format';

function buildClientMailto(quote) {
  const refNo = `RK-QT-${String(quote.id).slice(0, 8).toUpperCase()}`;
  const unitPrice = quote.quotedUnitPrice ? Number(quote.quotedUnitPrice) : null;
  const subject = `Quotation from RK Enterprises — ${quote.title} (Ref #${refNo})`;
  const body = [
    `Hello ${quote.customerName},`,
    '',
    `Thank you for your inquiry with RK Enterprises (Ref #${refNo}).`,
    quote.hasAttachment
      ? `Our quotation file (${quote.attachmentFilename}) is now available in your RK Enterprises account under Orders & Quotes, and we are also attaching it here.`
      : 'Please find our quotation details below:',
    '',
    `• Item: ${quote.title}`,
    `• Quantity: ${quote.requestedQty} units`,
    unitPrice ? `• Quoted Rate: ₹${unitPrice.toFixed(2)} / unit` : '',
    quote.adminNotes ? `• Remarks: ${quote.adminNotes}` : '',
    '',
    'If you are interested in proceeding, please reply to this email or call us directly:',
    'Ravindra Kulkarni: 8087769711 | Bipin Kulkarni: 9890756204',
    '',
    'Best regards,',
    'RK Enterprises',
  ]
    .filter((line) => line !== '')
    .join('\n');

  return `mailto:${encodeURIComponent(quote.customerEmail)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export default function AdminQuotesPage() {
  const [quotes, setQuotes] = useState([]);
  const [drafts, setDrafts] = useState({});
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [uploadingId, setUploadingId] = useState(null);
  const [downloadingId, setDownloadingId] = useState(null);

  const load = () =>
    adminApi
      .quotes()
      .then(setQuotes)
      .catch((e) => setError(extractErrorMessage(e)));

  useEffect(() => {
    load();
  }, []);

  const handleSave = async (quote) => {
    const d = drafts[quote.id] || {};
    const price = d.quotedUnitPrice ?? quote.quotedUnitPrice;
    setError('');
    setMessage('');
    try {
      await adminApi.respondQuote(quote.id, {
        status: d.status || 'QUOTED',
        quotedUnitPrice: price ? Number(price) : null,
        adminNotes: d.adminNotes ?? quote.adminNotes ?? '',
      });
      setMessage('Quotation updated.');
      load();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  const handleFileUpload = async (quote, file) => {
    if (!file) return;
    setError('');
    setMessage('');
    setUploadingId(quote.id);
    try {
      await adminApi.uploadQuoteAttachment(quote.id, file);
      setMessage(`Uploaded "${file.name}"! It is now visible to ${quote.customerName} inside their account.`);
      load();
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setUploadingId(null);
    }
  };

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

  const handleDownloadGeneratedPdf = async (quote) => {
    setError('');
    setDownloadingId(`${quote.id}-gen`);
    try {
      await quoteApi.downloadPdf(quote.id);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <div className="space-y-4">
      {message && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800">
          {message}
        </div>
      )}
      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700">
          {error}
        </div>
      )}

      {quotes.length === 0 ? (
        <div className="card p-10 text-center text-sm text-slateink">
          No custom B2B quote requests yet.
        </div>
      ) : (
        quotes.map((q) => {
          const d = drafts[q.id] || {};
          const refNo = `RK-QT-${String(q.id).slice(0, 8).toUpperCase()}`;

          return (
            <div key={q.id} className="card p-5 space-y-4">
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
                    {q.customerName} ({q.customerEmail}) {q.companyName ? `· ${q.companyName}` : ''} · Qty:{' '}
                    <strong className="font-mono">{q.requestedQty}</strong> · {formatDate(q.createdAt)}
                  </div>
                  <div className="mt-1 text-xs text-slateink">
                    Target fabric: {q.targetFabric || '—'} · Delivery: {q.targetDeliveryDate || '—'}
                  </div>
                  {q.customSpecs && <p className="mt-2 text-xs text-ink">{q.customSpecs}</p>}
                </div>

                {q.quotedUnitPrice && (
                  <div className="text-right">
                    <div className="text-[11px] uppercase text-slateink">Current Quote</div>
                    <div className="text-lg font-extrabold text-coffee-dark">
                      {formatINR(q.quotedUnitPrice)} / unit
                    </div>
                  </div>
                )}
              </div>

              {/* Upload PDF / File from Device Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-coffee/30 bg-coffee-cream/70 p-3.5">
                <div className="flex items-center gap-2.5 text-xs">
                  <Paperclip className="h-4 w-4 shrink-0 text-coffee-medium" />
                  {q.hasAttachment ? (
                    <div>
                      <span className="font-bold text-coffee-dark">Uploaded File: </span>
                      <span className="font-mono text-ink">{q.attachmentFilename}</span>
                    </div>
                  ) : (
                    <span className="text-slateink">
                      Upload your quotation PDF or document from your device (PDF, DOC, XLS, PNG, JPG · max 15MB)
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <label className="btn-primary cursor-pointer py-1.5 text-xs">
                    <Upload className="h-3.5 w-3.5" />
                    {uploadingId === q.id
                      ? 'Uploading...'
                      : q.hasAttachment
                      ? 'Replace File'
                      : 'Upload PDF / File'}
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx,.xls,.xlsx,.png,.jpg,.jpeg"
                      className="hidden"
                      disabled={uploadingId === q.id}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        e.target.value = '';
                        handleFileUpload(q, file);
                      }}
                    />
                  </label>

                  {q.hasAttachment && (
                    <button
                      type="button"
                      onClick={() => handleDownloadAttachment(q)}
                      disabled={downloadingId === q.id}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-coffee/25 bg-white px-3 py-1.5 text-xs font-bold text-coffee-dark hover:bg-coffee-light"
                    >
                      <FileDown className="h-3.5 w-3.5" />
                      Download
                    </button>
                  )}

                  {!q.hasAttachment && q.quotedUnitPrice && (
                    <button
                      type="button"
                      onClick={() => handleDownloadGeneratedPdf(q)}
                      disabled={downloadingId === `${q.id}-gen`}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-stoneborder bg-white px-3 py-1.5 text-xs font-semibold text-slateink hover:bg-canvas"
                    >
                      <FileDown className="h-3.5 w-3.5" />
                      Auto PDF
                    </button>
                  )}

                  <a
                    href={buildClientMailto(q)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-stoneborder bg-white px-3 py-1.5 text-xs font-bold text-ink hover:bg-canvas"
                  >
                    <Mail className="h-3.5 w-3.5 text-coffee-medium" />
                    Email Client
                  </a>
                </div>
              </div>

              {/* Optional price & remarks form */}
              <div className="grid gap-2.5 border-t border-stoneborder pt-3 sm:grid-cols-12">
                <input
                  type="number"
                  step="0.01"
                  placeholder="Unit price ₹ (optional)"
                  value={d.quotedUnitPrice ?? q.quotedUnitPrice ?? ''}
                  onChange={(e) =>
                    setDrafts({ ...drafts, [q.id]: { ...d, quotedUnitPrice: e.target.value } })
                  }
                  className="input-field py-1.5 font-mono text-xs sm:col-span-3"
                />
                <select
                  value={d.status ?? q.status}
                  onChange={(e) =>
                    setDrafts({ ...drafts, [q.id]: { ...d, status: e.target.value } })
                  }
                  className="input-field py-1.5 text-xs font-semibold sm:col-span-2"
                >
                  <option value="OPEN">OPEN</option>
                  <option value="QUOTED">QUOTED</option>
                  <option value="APPROVED">APPROVED</option>
                  <option value="REJECTED">REJECTED</option>
                </select>
                <input
                  type="text"
                  placeholder="Remarks, lead time, payment terms..."
                  value={d.adminNotes ?? q.adminNotes ?? ''}
                  onChange={(e) =>
                    setDrafts({ ...drafts, [q.id]: { ...d, adminNotes: e.target.value } })
                  }
                  className="input-field py-1.5 text-xs sm:col-span-5"
                />
                <button
                  onClick={() => handleSave(q)}
                  className="btn-brass py-1.5 text-xs sm:col-span-2"
                >
                  <Send className="h-3.5 w-3.5" />
                  Save Note
                </button>
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}
