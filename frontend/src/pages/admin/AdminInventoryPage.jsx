import { useEffect, useState } from 'react';
import { Plus, X } from 'lucide-react';
import { adminApi } from '../../api/client';
import StatusBadge from '../../components/StatusBadge';
import { extractErrorMessage, formatINR } from '../../utils/format';

const EMPTY_PRODUCT = {
  categorySlug: 't-shirts',
  sku: '',
  name: '',
  description: '',
  fabricType: '',
  gsm: 180,
  fitOrType: '',
  stitchType: '',
  careInstructions: '',
  retailPrice: '',
  bulkPrice: '',
  moq: 30,
  leadTimeDays: 7,
  featureLabel: 'Finish',
  featureValue: 'Bio-washed & pre-shrunk',
  variantSku: '',
  variantSize: 'L',
  variantColor: 'Jet Black',
  variantStock: 100,
};

export default function AdminInventoryPage() {
  const [products, setProducts] = useState([]);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState(EMPTY_PRODUCT);
  const [stockDrafts, setStockDrafts] = useState({});
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const load = () => adminApi.products().then(setProducts).catch((e) => setError(extractErrorMessage(e)));

  useEffect(() => {
    load();
  }, []);

  const handleAdjust = async (variantId) => {
    const delta = Number(stockDrafts[variantId]);
    if (!delta) return;
    setError('');
    setMessage('');
    try {
      await adminApi.adjustStock(variantId, {
        delta,
        reason: delta > 0 ? 'PRODUCTION_BATCH' : 'MANUAL_ADJUSTMENT',
        notes: delta > 0 ? 'Added stitched batch from admin console' : 'Stock correction',
      });
      setStockDrafts((prev) => ({ ...prev, [variantId]: '' }));
      setMessage('Stock quantity updated and logged.');
      load();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setMessage('');
    try {
      await adminApi.createProduct({
        categorySlug: form.categorySlug,
        sku: form.sku,
        name: form.name,
        description: form.description,
        fabricType: form.fabricType,
        gsm: form.gsm ? Number(form.gsm) : null,
        fitOrType: form.fitOrType,
        stitchType: form.stitchType,
        careInstructions: form.careInstructions,
        retailPrice: Number(form.retailPrice),
        bulkPrice: Number(form.bulkPrice),
        moq: Number(form.moq),
        leadTimeDays: Number(form.leadTimeDays),
        features: form.featureLabel && form.featureValue ? [{ label: form.featureLabel, value: form.featureValue }] : [],
        variants: [
          {
            variantSku: form.variantSku || `${form.sku}-${form.variantSize}`,
            size: form.variantSize,
            color: form.variantColor,
            stockQuantity: Number(form.variantStock),
            lowStockThreshold: 20,
          },
        ],
      });
      setForm(EMPTY_PRODUCT);
      setShowCreate(false);
      setMessage('New stitched item added to catalog.');
      load();
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slateink">
          Add new stitched items, features, and log incoming production batch quantities.
        </p>
        <button onClick={() => setShowCreate(true)} className="btn-brass py-2">
          <Plus className="h-4 w-4" />
          Add New Item
        </button>
      </div>

      {message && <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-800">{message}</div>}
      {error && <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs text-rose-700">{error}</div>}

      <div className="space-y-4">
        {products.map((p) => (
          <div key={p.id} className="card p-5">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-stoneborder pb-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-brass-dark">{p.sku}</span>
                  <h3 className="text-base font-bold text-ink">{p.name}</h3>
                  <StatusBadge status={p.status} />
                </div>
                <div className="mt-1 text-xs text-slateink">
                  {p.categoryName} · {p.fabricType || '—'} {p.gsm ? `· ${p.gsm} GSM` : ''} · Retail {formatINR(p.retailPrice)} · Bulk {formatINR(p.bulkPrice)} (MOQ {p.moq})
                </div>
              </div>
              <div className="text-right font-mono text-xs">
                <div className="font-bold text-ink">{p.totalAvailable} avail / {p.totalStock} total</div>
              </div>
            </div>

            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="text-[11px] uppercase text-slateink">
                  <tr>
                    <th className="py-1.5 pr-4">Variant SKU</th>
                    <th className="py-1.5 pr-4">Size / Length</th>
                    <th className="py-1.5 pr-4">Color</th>
                    <th className="py-1.5 pr-4">Stock</th>
                    <th className="py-1.5 pr-4">Reserved</th>
                    <th className="py-1.5">Add / Adjust Batch Qty</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stoneborder">
                  {p.variants.map((v) => (
                    <tr key={v.id}>
                      <td className="py-2 pr-4 font-mono">{v.variantSku}</td>
                      <td className="py-2 pr-4 font-semibold">{v.size}</td>
                      <td className="py-2 pr-4">{v.color}</td>
                      <td className={`py-2 pr-4 font-mono font-bold ${v.lowStock ? 'text-amber-700' : 'text-stockgreen'}`}>
                        {v.stockQuantity}
                      </td>
                      <td className="py-2 pr-4 font-mono text-slateink">{v.reservedQuantity}</td>
                      <td className="py-2">
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            placeholder="+50 or -5"
                            value={stockDrafts[v.id] ?? ''}
                            onChange={(e) => setStockDrafts({ ...stockDrafts, [v.id]: e.target.value })}
                            className="input-field w-24 py-1 font-mono text-xs"
                          />
                          <button
                            onClick={() => handleAdjust(v.id)}
                            className="rounded-lg bg-ink px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-slate-800"
                          >
                            Update
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </div>

      {/* Create Product Modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 p-4 backdrop-blur-sm">
          <form onSubmit={handleCreate} className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-stoneborder bg-surface p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-stoneborder pb-3">
              <h3 className="text-lg font-bold text-ink">Add New Stitched Item</h3>
              <button type="button" onClick={() => setShowCreate(false)} className="rounded-lg p-1 hover:bg-canvas">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div>
                <label className="text-xs font-semibold text-slateink">Category</label>
                <select value={form.categorySlug} onChange={(e) => setForm({ ...form, categorySlug: e.target.value })} className="input-field mt-1">
                  <option value="t-shirts">Men&apos;s T-Shirts</option>
                  <option value="trousers">Men&apos;s Trousers</option>
                  <option value="zippers">Zippers &amp; Zipper Jackets</option>
                  <option value="office-shoes">Office Wear Shoes</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-slateink">Master SKU *</label>
                <input required value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} placeholder="RK-TS-200N" className="input-field mt-1 font-mono" />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-slateink">Item Name *</label>
                <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="200 GSM Supima Cotton Crew Tee" className="input-field mt-1" />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-slateink">Description</label>
                <textarea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input-field mt-1" />
              </div>
              <div>
                <label className="text-xs font-semibold text-slateink">Fabric / Material</label>
                <input value={form.fabricType} onChange={(e) => setForm({ ...form, fabricType: e.target.value })} placeholder="100% Combed Cotton" className="input-field mt-1" />
              </div>
              <div>
                <label className="text-xs font-semibold text-slateink">GSM (optional for zippers)</label>
                <input type="number" value={form.gsm} onChange={(e) => setForm({ ...form, gsm: e.target.value })} className="input-field mt-1 font-mono" />
              </div>
              <div>
                <label className="text-xs font-semibold text-slateink">Fit / Zipper Type</label>
                <input value={form.fitOrType} onChange={(e) => setForm({ ...form, fitOrType: e.target.value })} placeholder="Regular Fit / Metal Open-End" className="input-field mt-1" />
              </div>
              <div>
                <label className="text-xs font-semibold text-slateink">Stitch / Finish Spec</label>
                <input value={form.stitchType} onChange={(e) => setForm({ ...form, stitchType: e.target.value })} placeholder="Double-Needle Hem" className="input-field mt-1" />
              </div>
              <div>
                <label className="text-xs font-semibold text-slateink">Retail Price (₹) *</label>
                <input type="number" step="0.01" required value={form.retailPrice} onChange={(e) => setForm({ ...form, retailPrice: e.target.value })} className="input-field mt-1 font-mono" />
              </div>
              <div>
                <label className="text-xs font-semibold text-slateink">Bulk Price (₹) *</label>
                <input type="number" step="0.01" required value={form.bulkPrice} onChange={(e) => setForm({ ...form, bulkPrice: e.target.value })} className="input-field mt-1 font-mono" />
              </div>
              <div>
                <label className="text-xs font-semibold text-slateink">MOQ Units *</label>
                <input type="number" required value={form.moq} onChange={(e) => setForm({ ...form, moq: e.target.value })} className="input-field mt-1 font-mono" />
              </div>
              <div>
                <label className="text-xs font-semibold text-slateink">Lead Time (days) *</label>
                <input type="number" required value={form.leadTimeDays} onChange={(e) => setForm({ ...form, leadTimeDays: e.target.value })} className="input-field mt-1 font-mono" />
              </div>

              <div className="sm:col-span-2 mt-2 border-t border-stoneborder pt-3 text-xs font-bold uppercase text-slateink">
                Highlight Feature &amp; Initial Variant Stock
              </div>
              <div>
                <label className="text-xs font-semibold text-slateink">Feature Label</label>
                <input value={form.featureLabel} onChange={(e) => setForm({ ...form, featureLabel: e.target.value })} className="input-field mt-1" />
              </div>
              <div>
                <label className="text-xs font-semibold text-slateink">Feature Value</label>
                <input value={form.featureValue} onChange={(e) => setForm({ ...form, featureValue: e.target.value })} className="input-field mt-1" />
              </div>
              <div>
                <label className="text-xs font-semibold text-slateink">Size / Length</label>
                <input value={form.variantSize} onChange={(e) => setForm({ ...form, variantSize: e.target.value })} className="input-field mt-1" />
              </div>
              <div>
                <label className="text-xs font-semibold text-slateink">Color</label>
                <input value={form.variantColor} onChange={(e) => setForm({ ...form, variantColor: e.target.value })} className="input-field mt-1" />
              </div>
              <div>
                <label className="text-xs font-semibold text-slateink">Variant SKU</label>
                <input value={form.variantSku} onChange={(e) => setForm({ ...form, variantSku: e.target.value })} placeholder="Auto-generated if blank" className="input-field mt-1 font-mono" />
              </div>
              <div>
                <label className="text-xs font-semibold text-slateink">Opening Quantity</label>
                <input type="number" min={0} value={form.variantStock} onChange={(e) => setForm({ ...form, variantStock: e.target.value })} className="input-field mt-1 font-mono" />
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setShowCreate(false)} className="btn-secondary">Cancel</button>
              <button type="submit" disabled={saving} className="btn-brass">{saving ? 'Saving...' : 'Save Item'}</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
