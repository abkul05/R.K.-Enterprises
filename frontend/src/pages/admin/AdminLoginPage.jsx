import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Lock, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { extractErrorMessage } from '../../utils/format';

export default function AdminLoginPage() {
  const { login, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || '/admin';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const user = await login(email, password);
      if (user.role !== 'ADMIN') {
        logout();
        setError('Access denied. This portal is strictly for RK Enterprises administrators.');
        return;
      }
      navigate(from.startsWith('/admin') && from !== '/admin/login' ? from : '/admin', { replace: true });
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-coffee-deep text-white lg:grid lg:grid-cols-12">
      {/* Left Brand Panel */}
      <div className="relative hidden overflow-hidden lg:col-span-6 lg:flex lg:flex-col lg:justify-between lg:p-12">
        <img
          src="/images/hero-studio.jpg"
          alt="RK Enterprises Manufacturing"
          className="absolute inset-0 h-full w-full object-cover opacity-20"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#211410]/95 via-[#3B251E]/90 to-[#5D4037]/75" />

        <div className="relative z-10">
          <div className="inline-block rounded-2xl bg-white p-3.5 shadow-xl">
            <img
              src="/images/rk-logo.jpg"
              alt="RK Enterprises"
              className="h-14 w-auto object-contain"
            />
          </div>
        </div>

        <div className="relative z-10 max-w-md">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-200/30 bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-amber-200">
            <ShieldCheck className="h-3.5 w-3.5" />
            Internal Operations Portal
          </div>
          <h1 className="mt-4 text-4xl font-extrabold leading-tight tracking-tight text-white">
            Manufacturing &amp; Inventory Console
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#E7D8C9]">
            Manage stitched item listings, adjust batch stock quantities, track customer orders through QC and dispatch, and respond to B2B manufacturing quotes.
          </p>
        </div>

        <div className="relative z-10 text-xs text-[#D3BFA9]">
          © {new Date().getFullYear()} RK Enterprises · Restricted Access
        </div>
      </div>

      {/* Right Login Form */}
      <div className="flex flex-1 flex-col items-center justify-center bg-canvas px-4 py-12 text-ink lg:col-span-6 lg:px-12">
        <div className="w-full max-w-md">
          <Link
            to="/"
            className="mb-6 inline-flex items-center gap-1.5 text-xs font-semibold text-slateink transition hover:text-coffee-dark"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Customer Storefront
          </Link>

          <div className="card overflow-hidden">
            <div className="rk-accent-bar h-1.5 w-full" />
            <div className="p-7 sm:p-8">
              <div className="flex items-center justify-between lg:hidden mb-4">
                <img
                  src="/images/rk-logo.jpg"
                  alt="RK Enterprises"
                  className="h-11 w-auto object-contain"
                />
              </div>

              <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-coffee-light text-coffee-dark">
                <Lock className="h-5 w-5" />
              </div>

              <h2 className="mt-4 text-2xl font-extrabold tracking-tight text-coffee-dark">
                Admin Sign In
              </h2>
              <p className="mt-1 text-xs text-slateink">
                Sign in with an authorized administrator account to open the RK Enterprises console.
              </p>

              {error && (
                <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs font-medium text-rose-700">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                <div>
                  <label className="text-xs font-semibold text-slateink">Admin Email</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@rkenterprises.in"
                    className="input-field mt-1"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slateink">Password</label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="input-field mt-1"
                  />
                </div>

                <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
                  {submitting ? 'Verifying...' : 'Open Admin Console'}
                </button>
              </form>

              <div className="mt-5 rounded-xl border border-coffee/15 bg-coffee-cream p-3 text-[11px] text-coffee-dark">
                <strong>Local Dev Credentials:</strong>{' '}
                <code className="font-mono">admin@rkenterprises.in</code> /{' '}
                <code className="font-mono">Admin@12345</code>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
