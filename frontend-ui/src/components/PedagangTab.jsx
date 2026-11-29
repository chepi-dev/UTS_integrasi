import { useEffect, useState } from 'react';
import { Users, UserPlus } from 'lucide-react';
import { getPedagang, createPedagang } from '../api/pedagangApi';
import ErrorAlert from './ErrorAlert';

export default function PedagangTab({ role }) {
  const [pedagangList, setPedagangList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState('');
  const [form, setForm] = useState({
    kode_pedagang: '',
    nama_pedagang: '',
    no_telepon: '',
    wilayah_jualan: '',
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await getPedagang();
      setPedagangList(Array.isArray(res) ? res : res.data || []);
    } catch (err) {
      setError({ status: err.status, title: err.message, detail: err.detail });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg('');
    try {
      await createPedagang(form);
      setSuccessMsg('Mitra pedagang baru berhasil didaftarkan.');
      setForm({ kode_pedagang: '', nama_pedagang: '', no_telepon: '', wilayah_jualan: '' });
      loadData();
    } catch (err) {
      setError({ status: err.status, title: err.message, detail: err.detail });
    }
  };

  return (
    <div className="space-y-6">
      <ErrorAlert error={error} onClose={() => setError(null)} />
      {successMsg && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl text-sm font-medium">
          {successMsg}
        </div>
      )}

      {role === 'pemilik' && (
        <form onSubmit={handleSubmit} className="bg-white p-5 rounded-2xl border border-slate-200 space-y-4">
          <div className="flex items-center gap-2 font-semibold text-slate-800">
            <UserPlus className="w-5 h-5 text-amber-600" />
            <h2>Daftarkan Mitra Pedagang Baru (Khusus Pemilik)</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
            <input
              type="text"
              placeholder="Kode (cth: PDG-003)"
              required
              value={form.kode_pedagang}
              onChange={(e) => setForm({ ...form, kode_pedagang: e.target.value })}
              className="px-3 py-2 border border-slate-300 rounded-xl text-sm"
            />
            <input
              type="text"
              placeholder="Nama Pedagang"
              required
              value={form.nama_pedagang}
              onChange={(e) => setForm({ ...form, nama_pedagang: e.target.value })}
              className="px-3 py-2 border border-slate-300 rounded-xl text-sm"
            />
            <input
              type="text"
              placeholder="No. Telepon"
              required
              value={form.no_telepon}
              onChange={(e) => setForm({ ...form, no_telepon: e.target.value })}
              className="px-3 py-2 border border-slate-300 rounded-xl text-sm"
            />
            <input
              type="text"
              placeholder="Wilayah Jualan"
              required
              value={form.wilayah_jualan}
              onChange={(e) => setForm({ ...form, wilayah_jualan: e.target.value })}
              className="px-3 py-2 border border-slate-300 rounded-xl text-sm"
            />
            <button
              type="submit"
              className="bg-amber-600 hover:bg-amber-700 text-white font-semibold rounded-xl text-sm py-2 px-4 cursor-pointer"
            >
              Simpan Mitra
            </button>
          </div>
        </form>
      )}

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center gap-2">
          <Users className="w-5 h-5 text-slate-600" />
          <h3 className="font-semibold text-slate-800">Daftar Mitra Pedagang</h3>
        </div>
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
            <tr>
              <th className="px-5 py-3">Kode</th>
              <th className="px-5 py-3">Nama Pedagang</th>
              <th className="px-5 py-3">No. Telepon</th>
              <th className="px-5 py-3">Wilayah Jualan</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan="4" className="px-5 py-6 text-center text-slate-400">
                  Memuat data pedagang...
                </td>
              </tr>
            ) : (
              pedagangList.map((p) => (
                <tr key={p.kode_pedagang} className="hover:bg-slate-50">
                  <td className="px-5 py-3 font-mono text-xs font-semibold">{p.kode_pedagang}</td>
                  <td className="px-5 py-3 font-medium text-slate-800">{p.nama_pedagang}</td>
                  <td className="px-5 py-3">{p.no_telepon}</td>
                  <td className="px-5 py-3">{p.wilayah_jualan}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}