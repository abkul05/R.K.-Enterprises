import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Check, PackageCheck, ShoppingBag, Sparkles, Truck } from 'lucide-react';
import { catalogApi } from '../api/client';
import { useCart } from '../context/CartContext';
import { extractErrorMessage, formatINR } from '../utils/format';

export default function ProductDetailPage() {
  const { id } = useParams();
  const { addItem } = useCart();
  const [product, setProduct] = useState(null);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    catalogApi
      .product(id)
      .then((data) => {
        setProduct(data);
        const firstAvailable = data.variants.find((v) => v.availableQuantity > 0) || data.variants[0];
        setSelectedVariant(firstAvailable || null);
      })
      .catch((err) => setError(extractErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return <div className="mx-auto max-w-7xl px-4 py-16 text-sm text-slateink">Loading product specifications...</div>;
  }

  if (error || !product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <div className="card p-8 text-center">
          <p className="text-base font-bold text-ink">{error || 'Product not found'}</p>
          <Link to="/catalog" className="btn-primary mt-4">Back to Catalog</Link>
        </div>
      </div>
    );
  }

  const isBulkTier = quantity >= product.moq;
  const activeUnitPrice = isBulkTier
    ? Number(product.bulkPrice)
    : Number(selectedVariant?.priceOverride ?? product.retailPrice);
  const maxQty = selectedVariant?.availableQuantity || 0;

  const handleAdd = () => {
    if (!selectedVariant || maxQty <= 0) return;
    addItem(product, selectedVariant, Math.min(quantity, maxQty));
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Link to="/catalog" className="inline-flex items-center gap-1.5 text-sm font-medium text-slateink hover:text-ink">
        <ArrowLeft className="h-4 w-4" />
        Back to Catalog
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-2">
        {/* Image & Specs */}
        <div>
          <div className="overflow-hidden rounded-2xl border border-stoneborder bg-[#F4F2ED]">
            <img
              src={product.imageUrl || '/images/cat-tshirts.jpg'}
              alt={product.name}
              className="aspect-[4/3] w-full object-cover"
            />
          </div>

          <div className="card mt-6 p-5">
            <h3 className="text-sm font-bold text-ink">Manufacturing Specifications &amp; Features</h3>
            <dl className="mt-3 divide-y divide-stoneborder text-sm">
              <div className="flex justify-between py-2">
                <dt className="text-slateink">Master SKU</dt>
                <dd className="font-mono font-semibold text-ink">{product.sku}</dd>
              </div>
              {product.fabricType && (
                <div className="flex justify-between py-2">
                  <dt className="text-slateink">Material / Fabric</dt>
                  <dd className="font-medium text-ink text-right">{product.fabricType}</dd>
                </div>
              )}
              {product.gsm && (
                <div className="flex justify-between py-2">
                  <dt className="text-slateink">Fabric Weight</dt>
                  <dd className="font-mono font-semibold text-ink">{product.gsm} GSM</dd>
                </div>
              )}
              {product.fitOrType && (
                <div className="flex justify-between py-2">
                  <dt className="text-slateink">Fit / Construction</dt>
                  <dd className="font-medium text-ink">{product.fitOrType}</dd>
                </div>
              )}
              {product.stitchType && (
                <div className="flex justify-between py-2">
                  <dt className="text-slateink">Stitch / Finish</dt>
                  <dd className="font-medium text-ink text-right">{product.stitchType}</dd>
                </div>
              )}
              {product.features?.map((f) => (
                <div key={f.id || f.label} className="flex justify-between gap-4 py-2">
                  <dt className="text-slateink">{f.label}</dt>
                  <dd className="font-medium text-ink text-right">{f.value}</dd>
                </div>
              ))}
              {product.careInstructions && (
                <div className="flex justify-between gap-4 py-2">
                  <dt className="text-slateink">Wash / Care</dt>
                  <dd className="text-right text-xs text-slateink">{product.careInstructions}</dd>
                </div>
              )}
            </dl>
          </div>
        </div>

        {/* Ordering panel */}
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-brass-dark">
            {product.categoryName}
          </span>
          <h1 className="mt-1.5 text-3xl font-extrabold tracking-tight text-ink">{product.name}</h1>
          <p className="mt-3 text-sm leading-relaxed text-slateink">{product.description}</p>

          {/* Pricing tiers */}
          <div className="mt-6 grid grid-cols-2 gap-3">
            <div className={`rounded-xl border p-4 ${!isBulkTier ? 'border-ink bg-surface shadow-sm' : 'border-stoneborder bg-canvas'}`}>
              <div className="text-xs font-semibold text-slateink">Retail Rate (1–{product.moq - 1} units)</div>
              <div className="mt-1 text-2xl font-extrabold text-ink">{formatINR(product.retailPrice)}</div>
              <div className="mt-0.5 text-[11px] text-slateink">per unit / pack excl. GST</div>
            </div>
            <div className={`rounded-xl border p-4 ${isBulkTier ? 'border-brass bg-brass-light shadow-sm' : 'border-stoneborder bg-canvas'}`}>
              <div className="text-xs font-semibold text-brass-dark">Bulk Wholesale (MOQ {product.moq}+)</div>
              <div className="mt-1 text-2xl font-extrabold text-brass-dark">{formatINR(product.bulkPrice)}</div>
              <div className="mt-0.5 text-[11px] text-brass-dark/80">
                Save {Math.round((1 - Number(product.bulkPrice) / Number(product.retailPrice)) * 100)}% per unit
              </div>
            </div>
          </div>

          {/* Variants */}
          <div className="mt-6">
            <div className="flex items-center justify-between">
              <label className="text-sm font-bold text-ink">Select Size / Length &amp; Color</label>
              <span className="inline-flex items-center gap-1 font-mono text-xs text-stockgreen">
                <PackageCheck className="h-3.5 w-3.5" />
                {product.totalAvailable} total ready
              </span>
            </div>
            <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
              {product.variants.map((v) => {
                const selected = selectedVariant?.id === v.id;
                const disabled = v.availableQuantity <= 0;
                return (
                  <button
                    key={v.id}
                    type="button"
                    disabled={disabled}
                    onClick={() => {
                      setSelectedVariant(v);
                      setQuantity((q) => Math.min(Math.max(1, q), v.availableQuantity));
                    }}
                    className={`flex items-center justify-between rounded-xl border p-3 text-left transition ${
                      selected
                        ? 'border-brass bg-brass-light/60 ring-1 ring-brass'
                        : 'border-stoneborder bg-white hover:border-slate-300'
                    } ${disabled ? 'cursor-not-allowed opacity-45' : ''}`}
                  >
                    <div>
                      <div className="text-sm font-bold text-ink">
                        {v.size} · {v.color}
                      </div>
                      <div className="font-mono text-[11px] text-slateink">{v.variantSku}</div>
                    </div>
                    <div className="text-right">
                      <div className={`font-mono text-xs font-bold ${v.lowStock ? 'text-amber-700' : 'text-stockgreen'}`}>
                        {v.availableQuantity} qty
                      </div>
                      {v.lowStock && v.availableQuantity > 0 && (
                        <div className="text-[10px] font-medium text-amber-700">Low stock</div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quantity & Actions */}
          <div className="mt-6 rounded-xl border border-stoneborder bg-surface p-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <label className="text-xs font-semibold uppercase tracking-wide text-slateink">Order Quantity</label>
                <div className="mt-1.5 flex items-center gap-2">
                  <input
                    type="number"
                    min={1}
                    max={Math.max(1, maxQty)}
                    value={quantity}
                    onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
                    className="input-field w-28 font-mono font-semibold"
                  />
                  {product.moq <= maxQty && (
                    <button
                      type="button"
                      onClick={() => setQuantity(product.moq)}
                      className="rounded-lg border border-brass/30 bg-brass-light px-3 py-2 text-xs font-semibold text-brass-dark hover:bg-amber-100"
                    >
                      Set MOQ ({product.moq})
                    </button>
                  )}
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs text-slateink">Estimated Subtotal ({isBulkTier ? 'Bulk' : 'Retail'})</div>
                <div className="text-2xl font-extrabold text-ink">{formatINR(activeUnitPrice * quantity)}</div>
              </div>
            </div>

            <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
              <button
                onClick={handleAdd}
                disabled={!selectedVariant || maxQty <= 0}
                className="btn-brass flex-1 py-3"
              >
                {added ? <Check className="h-4 w-4" /> : <ShoppingBag className="h-4 w-4" />}
                {added ? 'Added to Cart!' : 'Add to Cart'}
              </button>
              <Link
                to={`/ai-advisor?productId=${product.id}&category=${product.categorySlug}`}
                className="btn-secondary py-3"
              >
                <Sparkles className="h-4 w-4 text-brass" />
                Ask AI to Style This
              </Link>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-stoneborder pt-3 text-xs text-slateink">
              <span className="inline-flex items-center gap-1.5">
                <Truck className="h-3.5 w-3.5" />
                Standard dispatch lead time: {product.leadTimeDays} days
              </span>
              <Link to={`/bulk-quote?productId=${product.id}&category=${product.categorySlug}`} className="font-semibold text-brass-dark hover:underline">
                Need custom branding / larger qty? →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
