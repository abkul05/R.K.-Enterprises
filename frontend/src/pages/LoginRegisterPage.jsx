import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Shield } from 'lucide-react';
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
      if (user.role === 'ADMIN') {
        navigate('/admin', { replace: true });
      } else {
        navigate(from === '/admin' ? '/' : from, { replace: true });
      }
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
                mode === 'login' ? 'bg-white text-coffee-dark shadow-sm' : 'text-slateink'
              }`}
            >
              Buyer Sign In
            </button>
            <button
              type="button"
              onClick={() => { setMode('register'); setError(''); }}
              className={`flex-1 rounded-lg py-2 text-xs font-bold transition ${
                mode === 'register' ? 'bg-white text-coffee-dark shadow-sm' : 'text-slateink'
              }`}
            >
              Create Account
            </button>
          </div>

          <h1 className="mt-6 text-2xl font-extrabold text-coffee-dark">
            {mode === 'login' ? 'Customer & B2B Sign In' : 'Create Buyer Account'}
          </h1>
          <p className="mt-1 text-xs text-slateink">
            {mode === 'login'
              ? 'Access your orders, track production status, and request bulk quotes.'
              : 'Add optional company & GSTIN details to unlock seamless B2B billing.'}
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
              {submitting ? 'Please wait...' : mode === 'login' ? 'Sign In to Store' : 'Create Buyer Account'}
            </button>
          </form>

          <div className="mt-6 border-t border-stoneborder pt-4 text-center">
            <Link
              to="/admin/login"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slateink transition hover:text-coffee-dark"
            >
              <Shield className="h-3.5 w-3.5" />
              RK Enterprises Staff? Open Admin Portal →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
