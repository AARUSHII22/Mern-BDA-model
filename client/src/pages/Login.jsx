import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Building2,
  Mail,
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  Loader2,
  Copy,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const DEMO_CREDENTIALS = [
  { role: 'Admin', email: 'admin@bda.com', password: 'admin123', color: 'bg-purple-100 text-purple-700' },
  { role: 'BDA',   email: 'ravi@bda.com',  password: 'bda123',   color: 'bg-indigo-100 text-indigo-700' },
];

const Login = () => {
  const { login }  = useAuth();
  const navigate   = useNavigate();

  const [email,        setEmail]        = useState('');
  const [password,     setPassword]     = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading,      setLoading]      = useState(false);
  const [error,        setError]        = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const copyCredentials = (cred) => {
    navigator.clipboard.writeText(`${cred.email} ${cred.password}`);
    toast.success('Copied!');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8">

        {/* ── Header ────────────────────────────────────────────────────── */}
        <div className="text-center">
          <div className="w-14 h-14 bg-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg shadow-indigo-200">
            <Building2 size={28} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Welcome back</h1>
          <p className="text-gray-500 text-sm mt-1">
            BDA Team Module — Manufacturing Sales
          </p>
        </div>

        {/* ── Form ──────────────────────────────────────────────────────── */}
        <form onSubmit={handleLogin} className="space-y-4 mt-8">

          {/* Email */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email address
            </label>
            <div className="relative">
              <Mail
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
              />
              <input
                type="email"
                className="input pl-10"
                placeholder="you@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoFocus
                autoComplete="email"
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Password
            </label>
            <div className="relative">
              <Lock
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
              />
              <input
                type={showPassword ? 'text' : 'password'}
                className="input pl-10 pr-10"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400
                           hover:text-gray-600 transition-colors"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {/* Error banner */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 flex items-center gap-2 text-red-600 text-sm">
              <AlertCircle size={16} className="flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full h-11 mt-2 flex items-center justify-center gap-2 text-base"
          >
            {loading ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                Signing in...
              </>
            ) : (
              'Sign in'
            )}
          </button>
        </form>

        {/* ── Demo credentials ──────────────────────────────────────────── */}
        <div className="mt-6 bg-gray-50 rounded-xl p-4">
          <p className="text-xs font-medium text-gray-500 mb-2 uppercase tracking-wide">
            Demo Credentials
          </p>

          {DEMO_CREDENTIALS.map((cred) => (
            <div
              key={cred.email}
              className="flex justify-between items-center py-1.5"
            >
              <div className="flex items-center gap-2 min-w-0">
                <span className={`badge ${cred.color} flex-shrink-0`}>
                  {cred.role}
                </span>
                <span className="text-xs text-gray-500 truncate">
                  {cred.email}
                </span>
                <span className="text-xs text-gray-400">/ {cred.password}</span>
              </div>

              <button
                type="button"
                onClick={() => copyCredentials(cred)}
                className="ml-2 p-1.5 text-gray-400 hover:text-indigo-600
                           hover:bg-indigo-50 rounded-md transition-colors flex-shrink-0"
                title={`Copy ${cred.role} credentials`}
              >
                <Copy size={13} />
              </button>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
};

export default Login;
