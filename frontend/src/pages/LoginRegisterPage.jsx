import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import BrandLogo from '../components/BrandLogo';
import { useAuth } from '../context/AuthContext';
import { extractErrorMessage } from '../utils/format';

export default function LoginRegisterPage() {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || '/';

  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    companyName: '',
    gstNumber: '',
    phone: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const user =
        mode === 'login'
          ? await login(form.email, form.password)
          : await register(form);
      navigate(user.role === 'ADMIN' && from === '/' ? '/admin' : from, { replace: true });
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex max-w-md flex-col px-4 py-12">
      <div className="card overflow-hidden">
        <div className="rk-accent-bar h-1.5 w-full" />
        <div className="p-6 sm:p-8">
          <div className="flex justify-center pb-5">
            <BrandLogo size="lg" showTagline={false} />
          </div>

          <div className="flex rounded-xl border border-stoneborder bg-canvas p-1">
            <button
              type="button"
              onClick={() => { setMode('login'); setError(''); }}
              className={`flex-1 rounded-lg py-2 text-xs font-bold transition ${
                mode === 'login' ? 'bg-white text-rknavy-dark shadow-sm' : 'text-slateink'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => { setMode('register'); setError(''); }}
              className={`flex-1 rounded-lg py-2 text-xs font-bold transition ${
                mode === 'register' ? 'bg-white text-rknavy-dark shadow-sm' : 'text-slateink'
              }`}
            >
              Create Buyer Account
            </button>
          </div>

          <h1 className="mt-6 text-2xl font-extrabold text-rknavy-dark">
            {mode === 'login' ? 'Welcome back' : 'Partner with RK Enterprises'}
          </h1>
          <p className="mt-1 text-xs text-slateink">
            {mode === 'login'
              ? 'Sign in to place retail/bulk orders, pay via Razorpay, or manage inventory.'
              : 'Add optional firm and GSTIN details for B2B wholesale billing.'}
          </p>

          {error && (
            <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs text-rose-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
            {mode === 'register' && (
              <div>
                <label className="text-xs font-semibold text-slateink">Full Name *</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="input-field mt-1"
                />
              </div>
            )}

            <div>
              <label className="text-xs font-semibold text-slateink">Email *</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="input-field mt-1"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slateink">Password *</label>
              <input
                type="password"
                required
                minLength={6}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="input-field mt-1"
              />
            </div>

            {mode === 'register' && (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slateink">Company (optional)</label>
                  <input
                    type="text"
                    value={form.companyName}
                    onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                    className="input-field mt-1"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slateink">Phone (optional)</label>
                  <input
                    type="text"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="input-field mt-1"
                  />
                </div>
                <div className="col-span-2">
                  <label className="text-xs font-semibold text-slateink">GST Number (optional)</label>
                  <input
                    type="text"
                    value={form.gstNumber}
                    onChange={(e) => setForm({ ...form, gstNumber: e.target.value })}
                    className="input-field mt-1 font-mono"
                  />
                </div>
              </div>
            )}

            <button type="submit" disabled={submitting} className="btn-primary w-full py-2.5">
              {submitting ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          </form>

          <div className="mt-5 rounded-xl border border-rknavy/15 bg-rknavy-light/50 p-3 text-[11px] text-rknavy-dark">
            <strong>Local Dev Admin:</strong> <code className="font-mono">admin@rkenterprises.in</code> / <code className="font-mono">Admin@12345</code>
          </div>
        </div>
      </div>
    </div>
  );
}
