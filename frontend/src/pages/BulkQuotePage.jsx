import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, ClipboardList } from 'lucide-react';
import { quoteApi } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { extractErrorMessage } from '../utils/format';

export default function BulkQuotePage() {
  const { isAuthenticated } = useAuth();
  const [searchParams] = useSearchParams();
  const [form, setForm] = useState({
    categorySlug: searchParams.get('category') || 't-shirts',
    productId: searchParams.get('productId') || '',
    title: '',
    requestedQty: 150,
    targetFabric: '',
    customSpecs: '',
    targetDeliveryDate: '',
  });
  const [submitted, setSubmitted] = useState(null);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        productId: form.productId || null,
        requestedQty: Number(form.requestedQty),
      };
      const data = await quoteApi.create(payload);
      setSubmitted(data);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-stoneborder pb-6">
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-brass-dark">
          <ClipboardList className="h-3.5 w-3.5" />
          B2B Custom Stitching Unit
        </div>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-ink">Request a Bulk Manufacturing Quote</h1>
        <p className="mt-1 text-sm text-slateink">
          Share your required quantity, custom GSM/fabric, embroidery or screen printing specs, and zipper finish. Our team responds with unit pricing directly inside your account.
        </p>
      </div>

      {!isAuthenticated ? (
        <div className="card mt-8 p-10 text-center">
          <h3 className="text-lg font-bold text-ink">Sign in to submit custom manufacturing quotes</h3>
          <p className="mt-1 text-sm text-slateink">Track quoted unit rates, approvals, and production timelines from your dashboard.</p>
          <Link to="/auth" state={{ from: '/bulk-quote' }} className="btn-brass mt-5">
            Sign In / Create Buyer Account
          </Link>
        </div>
      ) : submitted ? (
        <div className="card mt-8 p-8 text-center">
          <CheckCircle2 className="mx-auto h-10 w-10 text-stockgreen" />
          <h3 className="mt-3 text-xl font-bold text-ink">Quote Request Received</h3>
          <p className="mt-1 text-sm text-slateink">
            <strong>{submitted.title}</strong> ({submitted.requestedQty} units) is now open with RK Enterprises&apos; merchandising team.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link to="/orders" className="btn-primary">View My Orders &amp; Quotes</Link>
            <button onClick={() => setSubmitted(null)} className="btn-secondary">Submit Another</button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="card mt-8 space-y-5 p-6 sm:p-8">
          {error && <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{error}</div>}

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="text-xs font-semibold text-slateink">Inquiry Title *</label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g., 300 Custom Embroidered Pique Polos for Sales Team"
                className="input-field mt-1"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slateink">Product Line</label>
              <select
                value={form.categorySlug}
                onChange={(e) => setForm({ ...form, categorySlug: e.target.value })}
                className="input-field mt-1"
              >
                <option value="t-shirts">Men&apos;s T-Shirts</option>
                <option value="trousers">Men&apos;s Trousers</option>
                <option value="zippers">Zippers &amp; Zipper Jackets</option>
                <option value="office-shoes">Office Wear Shoes</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slateink">Required Quantity (min 10) *</label>
              <input
                type="number"
                min={10}
                required
                value={form.requestedQty}
                onChange={(e) => setForm({ ...form, requestedQty: e.target.value })}
                className="input-field mt-1 font-mono"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slateink">Preferred Fabric / GSM / Zipper Spec</label>
              <input
                type="text"
                value={form.targetFabric}
                onChange={(e) => setForm({ ...form, targetFabric: e.target.value })}
                placeholder="e.g., 240 GSM Cotton Pique, No.5 Brass Zip"
                className="input-field mt-1"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slateink">Target Delivery Date</label>
              <input
                type="date"
                value={form.targetDeliveryDate}
                onChange={(e) => setForm({ ...form, targetDeliveryDate: e.target.value })}
                className="input-field mt-1"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="text-xs font-semibold text-slateink">Custom Stitching / Branding Notes</label>
              <textarea
                rows={4}
                value={form.customSpecs}
                onChange={(e) => setForm({ ...form, customSpecs: e.target.value })}
                placeholder="Size breakdown (S/M/L/XL or 30-36), colorways, woven neck labels, embroidery/DTG placement, packaging..."
                className="input-field mt-1"
              />
            </div>
          </div>

          <button type="submit" disabled={submitting} className="btn-brass w-full py-3 sm:w-auto sm:px-8">
            {submitting ? 'Submitting...' : 'Submit Manufacturing Quote Request'}
          </button>
        </form>
      )}
    </div>
  );
}
