import { useEffect, useState } from 'react';
import { BookOpen, TrendingUp, TrendingDown, Calendar, CheckCircle2 } from 'lucide-react';
import { getPembukuan } from '../api/pembukuanApi';
import { formatRupiah } from '../utils/format';
import ErrorAlert from './ErrorAlert';

export default function PembukuanTab() {
  const [tanggal, setTanggal] = useState('');
  const [ringkasan, setRingkasan] = useState({
    total_pemasukan: 0,
    total_kerugian_waste: 0,
    total_deposit_ditahan: 0,
  });
  const [transaksi, setTransaksi] = useState([]);
  const [error, setError] = useState(null);

  const loadPembukuan = async () => {
    setError(null);
    try {
      const res = await getPembukuan(tanggal);
      setRingkasan(
        res.ringkasan || { total_pemasukan: 0, total_kerugian_waste: 0, total_deposit_ditahan: 0 }
      );
      setTransaksi(res.transaksi || []);
    } catch (err) {
      setError({ status: err.status, title: err.message, detail: err.detail });
    }
  };

  useEffect(() => {
    loadPembukuan();
  }, [tanggal]);

  const badgeStyle = (jenis) => {
    if (jenis === 'PEMASUKAN_SETORAN') return 'bg-emerald-100 text-emerald-700';
    if (jenis === 'PENERIMAAN_DEPOSIT') return 'bg-blue-100 text-blue-700';
    if (jenis === 'PENGEMBALIAN_DEPOSIT') return 'bg-slate-200 text-slate-700';
    return 'bg-red-100 text-red-700';
  };

  return (
    <div className="space-y-6">
      <ErrorAlert error={error} onClose={() => setError(null)} />

      {/* Filter & Header */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 flex flex-wrap justify-between items-center gap-3">
        <div className="flex items-center gap-2 font-semibold text-slate-800">
          <BookOpen className="w-5 h-5 text-amber-600" />
          <span>Buku Pembukuan Keuangan (Layanan Penerima :8002)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 border border-slate-300 rounded-xl px-3 py-1.5 bg-white">
            <Calendar className="w-4 h-4 text-slate-400" />
            <input
              type="date"
              value={tanggal}
              onChange={(e) => setTanggal(e.target.value)}
              className="text-sm focus:outline-none"
            />
          </div>
          {tanggal && (
            <button
              onClick={() => setTanggal('')}
              className="text-xs text-slate-500 hover:text-slate-800 underline cursor-pointer"
            >
              Semua Tanggal
            </button>
          )}
        </div>
      </div>

      {/* Kartu Ringkasan Keuangan */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 flex items-center gap-4">
          <div className="p-3 bg-emerald-100 text-emerald-700 rounded-xl">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Total Pemasukan Setoran</p>
            <p className="text-2xl font-bold text-emerald-700">{formatRupiah(ringkasan.total_pemasukan)}</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 flex items-center gap-4">
          <div className="p-3 bg-blue-100 text-blue-700 rounded-xl">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Saldo Deposit Aktif (Ditahan)</p>
            <p className="text-2xl font-bold text-blue-700">{formatRupiah(ringkasan.total_deposit_ditahan || 0)}</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 flex items-center gap-4">
          <div className="p-3 bg-red-100 text-red-700 rounded-xl">
            <TrendingDown className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Total Kerugian Waste (Rusak/Basi)</p>
            <p className="text-2xl font-bold text-red-600">{formatRupiah(ringkasan.total_kerugian_waste)}</p>
          </div>
        </div>
      </div>

      {/* Tabel Jurnal Otomatis */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
            <tr>
              <th className="px-5 py-3">Tanggal</th>
              <th className="px-5 py-3">Manifest</th>
              <th className="px-5 py-3">Pedagang</th>
              <th className="px-5 py-3">Jenis Jurnal</th>
              <th className="px-5 py-3">Nominal</th>
              <th className="px-5 py-3">Keterangan</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {transaksi.length === 0 ? (
              <tr>
                <td colSpan="6" className="px-5 py-6 text-center text-slate-400">
                  Belum ada catatan jurnal pembukuan.
                </td>
              </tr>
            ) : (
              transaksi.map((j) => (
                <tr key={j.id} className="hover:bg-slate-50">
                  <td className="px-5 py-3">{j.tanggal_transaksi}</td>
                  <td className="px-5 py-3 font-mono text-xs font-semibold">{j.kode_manifest}</td>
                  <td className="px-5 py-3">{j.nama_pedagang}</td>
                  <td className="px-5 py-3">
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${badgeStyle(j.jenis_jurnal)}`}>
                      {j.jenis_jurnal}
                    </span>
                  </td>
                  <td className="px-5 py-3 font-semibold">{formatRupiah(j.nominal)}</td>
                  <td className="px-5 py-3 text-slate-600 text-xs">{j.keterangan}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
