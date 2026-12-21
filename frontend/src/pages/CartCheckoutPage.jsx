import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, ShoppingBag, Trash2 } from 'lucide-react';
import { orderApi, paymentApi } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import DemoPaymentModal from '../components/DemoPaymentModal';
import StatusBadge from '../components/StatusBadge';
import { extractErrorMessage, formatINR } from '../utils/format';

export default function CartCheckoutPage() {
  const { isAuthenticated, user } = useAuth();
  const { summary, updateQuantity, removeItem, clearCart } = useCart();
  const navigate = useNavigate();

  const [shippingAddress, setShippingAddress] = useState('');
  const [companyName, setCompanyName] = useState(user?.companyName || '');
  const [gstNumber, setGstNumber] = useState(user?.gstNumber || '');
  const [notes, setNotes] = useState('');
  const [payStatus, setPayStatus] = useState(null);
  const [demoSession, setDemoSession] = useState(null);
  const [loading, setLoading] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    paymentApi.status().then(setPayStatus).catch(() => {});
  }, []);

  useEffect(() => {
    if (user) {
      setCompanyName((v) => v || user.companyName || '');
      setGstNumber((v) => v || user.gstNumber || '');
    }
  }, [user]);

  const handleCheckout = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/auth', { state: { from: '/cart' } });
      return;
    }
    setError('');
    setLoading(true);
    try {
      const order = await orderApi.create({
        items: summary.pricedItems.map((i) => ({ variantId: i.variantId, quantity: i.quantity })),
        shippingAddress,
        companyName: companyName || null,
        gstNumber: gstNumber || null,
        notes: notes || null,
      });

      const session = await paymentApi.createRazorpayOrder(order.id);
      if (session.mode === 'LIVE' && window.Razorpay) {
        const rzp = new window.Razorpay({
          key: session.keyId,
          amount: session.amountPaise,
          currency: session.currency,
          name: session.businessName,
          description: `Order ${session.orderNumber}`,
          order_id: session.razorpayOrderId,
          prefill: {
            name: user?.name || '',
            email: user?.email || '',
            contact: user?.phone || '',
          },
          theme: { color: '#5D4037' },
          handler: async (resp) => {
            try {
              await paymentApi.verify({
                orderId: session.orderId,
                razorpayOrderId: resp.razorpay_order_id,
                razorpayPaymentId: resp.razorpay_payment_id,
                razorpaySignature: resp.razorpay_signature,
              });
              clearCart();
              navigate('/orders');
            } catch (err) {
              setError(extractErrorMessage(err));
            }
          },
        });
        rzp.open();
      } else {
        setDemoSession(session);
      }
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleDemoConfirm = async () => {
    if (!demoSession) return;
    setVerifying(true);
    setError('');
    try {
      await paymentApi.verify({
        orderId: demoSession.orderId,
        razorpayOrderId: demoSession.razorpayOrderId,
        razorpayPaymentId: `demo_pay_${Date.now()}`,
        razorpaySignature: `DEMO_VERIFIED_${Date.now()}`,
      });
      setDemoSession(null);
      clearCart();
      navigate('/orders');
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setVerifying(false);
    }
  };

  if (summary.pricedItems.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <div className="card p-12 text-center">
          <ShoppingBag className="mx-auto h-10 w-10 text-slate-300" />
          <h2 className="mt-4 text-xl font-bold text-ink">Your cart is empty</h2>
          <p className="mt-1 text-sm text-slateink">Browse RK Enterprises&apos; T-shirts, trousers, and zippers to build a retail or bulk order.</p>
          <Link to="/catalog" className="btn-brass mt-6">Browse Catalog</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stoneborder pb-5">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-ink">Cart &amp; Checkout</h1>
          <p className="mt-1 text-sm text-slateink">
            MOQ bulk discounts apply automatically when combined item quantity meets each SKU&apos;s threshold.
          </p>
        </div>
        {payStatus && (
          <div className="flex items-center gap-2 rounded-xl border border-stoneborder bg-surface px-3 py-1.5 text-xs">
            <span className="text-slateink">Razorpay:</span>
            <StatusBadge status={payStatus.mode} />
          </div>
        )}
      </div>

      {error && (
        <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">{error}</div>
      )}

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* Items */}
        <div className="space-y-3 lg:col-span-7">
          {summary.pricedItems.map((item) => (
            <div key={item.variantId} className="card flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
              <img
                src={item.imageUrl || '/images/cat-tshirts.jpg'}
                alt={item.productName}
                className="h-20 w-24 shrink-0 rounded-lg object-cover bg-[#F4F2ED]"
              />
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <Link to={`/products/${item.productId}`} className="truncate text-sm font-bold text-ink hover:text-brass-dark">
                    {item.productName}
                  </Link>
                  <StatusBadge status={item.isBulk ? 'BULK' : 'RETAIL'} />
                </div>
                <div className="mt-0.5 text-xs text-slateink">
                  {item.size} · {item.color} · <span className="font-mono">{item.variantSku}</span>
                </div>
                <div className="mt-1 text-xs text-slateink">
                  {formatINR(item.unitPrice)} / unit · GST {Math.round(item.gstRate * 100)}%
                  {!item.isBulk && (
                    <span className="ml-2 text-brass-dark">
                      (Add {Math.max(0, item.moq - item.productQty)} more for {formatINR(item.bulkPrice)} bulk rate)
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end">
                <div className="text-base font-extrabold text-ink">{formatINR(item.lineTotal)}</div>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min={1}
                    max={item.maxAvailable}
                    value={item.quantity}
                    onChange={(e) => updateQuantity(item.variantId, e.target.value)}
                    className="input-field w-20 py-1.5 font-mono text-xs"
                  />
                  <button
                    onClick={() => removeItem(item.variantId)}
                    className="rounded-lg border border-stoneborder p-2 text-slateink hover:bg-rose-50 hover:text-rose-700"
                    title="Remove item"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary & Shipping */}
        <form onSubmit={handleCheckout} className="card h-fit space-y-4 p-6 lg:col-span-5">
          <h2 className="text-lg font-bold text-ink">Order &amp; Billing Details</h2>

          <div>
            <label className="text-xs font-semibold text-slateink">Delivery Address *</label>
            <textarea
              required
              rows={3}
              value={shippingAddress}
              onChange={(e) => setShippingAddress(e.target.value)}
              placeholder="Factory / shop / home address with PIN code"
              className="input-field mt-1"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slateink">Company (optional)</label>
              <input
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Firm name"
                className="input-field mt-1"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slateink">GSTIN (optional)</label>
              <input
                type="text"
                value={gstNumber}
                onChange={(e) => setGstNumber(e.target.value)}
                placeholder="27XXXXX..."
                className="input-field mt-1 font-mono"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slateink">Dispatch / Stitching Notes</label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Packaging preferences, transport contact..."
              className="input-field mt-1"
            />
          </div>

          <div className="space-y-2 border-t border-stoneborder pt-4 text-sm">
            <div className="flex justify-between text-slateink">
              <span>Units ({summary.bulkUnlocked ? 'Bulk Tier Applied' : 'Retail'})</span>
              <span className="font-mono font-semibold text-ink">{summary.totalUnits}</span>
            </div>
            <div className="flex justify-between text-slateink">
              <span>Subtotal</span>
              <span className="font-mono text-ink">{formatINR(summary.subtotal)}</span>
            </div>
            <div className="flex justify-between text-slateink">
              <span>Textile GST (5% / 12%)</span>
              <span className="font-mono text-ink">{formatINR(summary.gst)}</span>
            </div>
            <div className="flex justify-between border-t border-stoneborder pt-2.5 text-lg font-extrabold text-ink">
              <span>Total Payable</span>
              <span>{formatINR(summary.total)}</span>
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn-brass w-full py-3">
            <ShieldCheck className="h-4 w-4" />
            {loading
              ? 'Creating Razorpay Order...'
              : isAuthenticated
              ? `Pay ${formatINR(summary.total)}`
              : 'Sign In to Complete Order'}
          </button>
        </form>
      </div>

      <DemoPaymentModal
        session={demoSession}
        processing={verifying}
        onConfirm={handleDemoConfirm}
        onCancel={() => setDemoSession(null)}
      />
    </div>
  );
}
