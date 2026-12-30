import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Eye, EyeOff, Loader2, Lock } from 'lucide-react';
import { useAdminAuth } from '../context/AuthContext';
import { useSettings } from '../../context/SettingsContext';
import { getApiError } from '../../services/api';
import { SEOHead } from '../../components/common/SEOHead';

export default function AdminLogin() {
  const { login } = useAdminAuth();
  const { settings } = useSettings();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const brandName = settings?.brandName || 'SEO Agency Discover';
  const logoUrl = settings?.logo?.url || '/images/logo.jpg';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await login({ email, password });
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(getApiError(err, 'Invalid admin credentials.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F4F7FB]">
      <SEOHead title={`Admin Sign In | ${brandName}`} noindex />

      <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-white px-5 py-3 sm:px-8">
        <Link to="/" className="inline-flex items-center focus:outline-none">
          <img src={logoUrl} alt={`${brandName} logo`} className="h-12 w-auto object-contain sm:h-14" />
        </Link>
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 rounded-full border border-[#E2E8F0] px-4 py-2 text-xs font-bold text-[#062450] transition hover:border-[#0086D9] hover:text-[#0086D9] sm:text-sm"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Website
        </Link>
      </div>

      <div className="flex flex-1 items-center justify-center px-4 py-10">
        <div className="grid w-full max-w-[860px] overflow-hidden rounded-3xl border border-[#E2E8F0] bg-white lg:grid-cols-2">
          {/* Left Sky Blue Brand Panel */}
          <div className="relative hidden flex-col items-center justify-center overflow-hidden bg-[#0086D9] px-10 py-14 text-center text-white lg:flex">
            <div className="relative z-10 flex flex-col items-center">
              <h2 className="text-3xl font-extrabold text-white">Admin Portal</h2>
              <p className="mt-3 max-w-xs text-sm leading-relaxed text-white/90">
                Manage website pages, services, blogs, pricing plans, team profiles, and incoming leads securely.
              </p>
            </div>
          </div>

          {/* Right Form */}
          <div className="flex flex-col justify-center px-7 py-10 sm:px-10">
            <div className="mb-6 flex flex-col items-center text-center">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#E3F3FD] text-[#0086D9]">
                <Lock className="h-5 w-5" />
              </div>
              <h1 className="mt-3 text-2xl font-extrabold text-[#062450] sm:text-3xl">
                Admin Sign In
              </h1>
              <p className="mt-1 text-xs text-[#64748B]">
                Authorized agency staff only.
              </p>
            </div>

            {error && (
              <div className="mb-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#062450]">
                  Admin Email
                </label>
                <input
                  type="email"
                  required
                  autoComplete="username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@seopro.example"
                  className="w-full rounded-xl border border-[#E2E8F0] bg-[#F4F7FB] px-4 py-3 text-sm text-[#062450] placeholder-[#94A3B8] transition focus:border-[#0086D9] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0086D9]/15"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#062450]">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    className="w-full rounded-xl border border-[#E2E8F0] bg-[#F4F7FB] px-4 py-3 pr-11 text-sm text-[#062450] placeholder-[#94A3B8] transition focus:border-[#0086D9] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0086D9]/15"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#64748B] transition hover:text-[#062450]"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#F77A09] px-7 py-3.5 text-sm font-bold text-white transition hover:bg-[#DF6C06] disabled:opacity-60"
              >
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                {loading ? 'Signing In...' : 'Sign In to Admin Panel'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
