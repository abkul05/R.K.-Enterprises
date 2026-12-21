import { ShieldCheck, X } from 'lucide-react';
import { formatINR } from '../utils/format';

export default function DemoPaymentModal({ session, onConfirm, onCancel, processing }) {
  if (!session) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border border-stoneborder bg-surface p-6 shadow-xl">
        <div className="flex items-start justify-between">
          <div>
            <span className="inline-flex items-center rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
              DEMO RAZORPAY CHECKOUT
            </span>
            <h3 className="mt-2 text-lg font-bold text-ink">Confirm Simulated Payment</h3>
          </div>
          <button onClick={onCancel} className="rounded-lg p-1 text-slateink hover:bg-canvas">
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-2 text-xs leading-relaxed text-slateink">
          Razorpay API keys are not set in your backend <code className="font-mono">.env</code>, so checkout is running safely in Demo Mode. Confirming below verifies the order and deducts inventory just like a live Razorpay payment.
        </p>

        <div className="mt-4 space-y-2 rounded-xl border border-stoneborder bg-canvas p-4 text-sm">
          <div className="flex justify-between">
            <span className="text-slateink">Merchant</span>
            <span className="font-semibold text-ink">{session.businessName}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slateink">Order #</span>
            <span className="font-mono text-xs font-semibold text-ink">{session.orderNumber}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slateink">Razorpay Order ID</span>
            <span className="font-mono text-xs text-slateink">{session.razorpayOrderId}</span>
          </div>
          <div className="flex justify-between border-t border-stoneborder pt-2 text-base font-extrabold">
            <span>Amount Payable</span>
            <span>{formatINR(session.amountInr)}</span>
          </div>
        </div>

        <div className="mt-5 flex gap-3">
          <button onClick={onCancel} disabled={processing} className="btn-secondary flex-1">
            Cancel
          </button>
          <button onClick={onConfirm} disabled={processing} className="btn-brass flex-1">
            <ShieldCheck className="h-4 w-4" />
            {processing ? 'Verifying...' : 'Simulate Success'}
          </button>
        </div>
      </div>
    </div>
  );
}
