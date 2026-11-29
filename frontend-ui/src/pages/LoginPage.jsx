import { useState } from 'react';
import { Lock, Mail, AlertCircle, Store } from 'lucide-react';
import { apiRequest, STOK_API } from '../api/client';

export default function LoginPage({ onLoginSuccess }) {
  const [email, setEmail] = useState('pemilik@tempe.test');
  const [password, setPassword] = useState('password123');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const loginRes = await apiRequest(STOK_API, '/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });

      localStorage.setItem('token', loginRes.access_token);

      const user = loginRes.user || (await apiRequest(STOK_API, '/auth/me'));
      localStorage.setItem('user', JSON.stringify(user));

      onLoginSuccess(user);
    } catch (err) {
      setError({ title: err.message, detail: err.detail });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 bg-amber-100 text-amber-700 rounded-xl">
            <Store className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">Sistem Konsinyasi Tempe</h1>
            <p className="text-xs text-slate-500">Integrasi Gudang & Pembukuan Cloud</p>
          </div>
        </div>

        <div className="mb-5 p-3 bg-slate-50 rounded-xl border border-slate-200">
          <p className="text-xs font-medium text-slate-500 mb-2">Isi Cepat Akun Demo:</p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setEmail('pemilik@tempe.test');
                setPassword('password123');
              }}
              className="text-xs py-1.5 px-2.5 bg-white border border-slate-300 rounded-lg hover:bg-amber-50 hover:border-amber-400 font-medium text-slate-700 transition"
            >
              Pemilik Usaha
            </button>
            <button
              type="button"
              onClick={() => {
                setEmail('gudang@tempe.test');
                setPassword('password123');
              }}
              className="text-xs py-1.5 px-2.5 bg-white border border-slate-300 rounded-lg hover:bg-amber-50 hover:border-amber-400 font-medium text-slate-700 transition"
            >
              Petugas Gudang
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3.5 bg-red-50 border border-red-200 rounded-xl flex items-start gap-2.5 text-red-700">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <div className="text-xs">
              <p className="font-semibold">{error.title}</p>
              <p className="mt-0.5 text-red-600">{error.detail}</p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white font-semibold rounded-xl text-sm transition cursor-pointer"
          >
            {loading ? 'Memproses...' : 'Masuk ke Sistem'}
          </button>
        </form>
      </div>
    </div>
  );
}