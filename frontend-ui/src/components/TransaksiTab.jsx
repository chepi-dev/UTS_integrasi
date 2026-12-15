import { useEffect, useState } from 'react';
import { ClipboardList, Eye, Calendar, Printer } from 'lucide-react';
import { getKonsinyasi, getDetailKonsinyasi } from '../api/konsinyasiApi';
import { formatRupiah, formatWaktu } from '../utils/format';
import ErrorAlert from './ErrorAlert';
import StrukSetoranModal from './StrukSetoranModal';

export default function TransaksiTab() {
  const [list, setList] = useState([]);
  const [tanggal, setTanggal] = useState('');
  const [status, setStatus] = useState('');
  const [detail, setDetail] = useState(null);
  const [strukManifest, setStrukManifest] = useState(null);
  const [error, setError] = useState(null);

  const loadData = async () => {
    setError(null);
    try {
      const res = await getKonsinyasi({ status, tanggal });
      setList(Array.isArray(res) ? res : res.data || []);
    } catch (err) {
      setError({ status: err.status, title: err.message, detail: err.detail });
    }
  };

  useEffect(() => {
    loadData();
  }, [tanggal, status]);

  const openStruk = async (kodeManifest) => {
    try {
      const res = await getDetailKonsinyasi(kodeManifest);
      setStrukManifest(res);
    } catch (err) {
      setError({ status: err.status, title: err.message, detail: err.detail });
    }
  };

  const openDetail = async (kodeManifest) => {
    try {
      const res = await getDetailKonsinyasi(kodeManifest);
      setDetail(res);
    } catch (err) {
      setError({ status: err.status, title: err.message, detail: err.detail });
    }
  };

  return (
    <div className="space-y-4">
      <ErrorAlert error={error} onClose={() => setError(null)} />

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 flex flex-wrap gap-3 items-center justify-between">
        <div className="flex items-center gap-2 font-semibold text-slate-800">
          <ClipboardList className="w-5 h-5 text-amber-600" />
          <span>Riwayat Manifest Konsinyasi</span>
        </div>
        <div className="flex flex-wrap gap-2 items-center">
          <div className="flex items-center gap-1.5 border border-slate-300 rounded-xl px-3 py-1.5 bg-white">
            <Calendar className="w-4 h-4 text-slate-400" />
            <input
              type="date"
              value={tanggal}
              onChange={(e) => setTanggal(e.target.value)}
              className="text-sm focus:outline-none"
            />
          </div>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="px-3 py-1.5 border border-slate-300 rounded-xl text-sm bg-white"
          >
            <option value="">Semua Status</option>
            <option value="BERJALAN">BERJALAN</option>
            <option value="SELESAI">SELESAI</option>
          </select>
          {(tanggal || status) && (
            <button
              onClick={() => {
                setTanggal('');
                setStatus('');
              }}
              className="text-xs text-slate-500 hover:text-slate-800 underline px-2 cursor-pointer"
            >
              Reset Filter
            </button>
          )}
        </div>
      </div>

      {/* Tabel Manifest */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
            <tr>
              <th className="px-5 py-3">Manifest</th>
              <th className="px-5 py-3">Pedagang</th>
              <th className="px-5 py-3">Tanggal</th>
              <th className="px-5 py-3">Uang Jaminan</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3">Tagihan Setoran</th>
              <th className="px-5 py-3">Kerugian Waste</th>
              <th className="px-5 py-3 text-right">Detail</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {list.length === 0 ? (
              <tr>
                <td colSpan="8" className="px-5 py-6 text-center text-slate-400">
                  Tidak ada transaksi ditemukan.
                </td>
              </tr>
            ) : (
              list.map((m) => (
                <tr key={m.kode_manifest} className="hover:bg-slate-50">
                  <td className="px-5 py-3 font-mono text-xs font-semibold">{m.kode_manifest}</td>
                  <td className="px-5 py-3">{m.pedagang?.nama_pedagang || m.kode_pedagang}</td>
                  <td className="px-5 py-3">{m.tanggal_konsinyasi}</td>
                  <td className="px-5 py-3">
                    <div className="font-medium text-blue-700">{formatRupiah(m.nominal_deposit)}</div>
                    <div className="text-[11px] text-slate-500">{m.status_deposit || '-'}</div>
                  </td>
                  <td className="px-5 py-3">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        m.status === 'SELESAI' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {m.status}
                    </span>
                  </td>
                  <td className="px-5 py-3 font-medium text-emerald-700">{formatRupiah(m.total_tagihan_setoran)}</td>
                  <td className="px-5 py-3 text-red-600">{formatRupiah(m.total_kerugian_waste)}</td>
                  <td className="px-5 py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        onClick={() => openDetail(m.kode_manifest)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" /> Rincian
                      </button>
                      {m.status === 'SELESAI' && (
                        <button
                          onClick={() => openStruk(m.kode_manifest)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-amber-800 bg-amber-100 hover:bg-amber-200 rounded-lg cursor-pointer"
                        >
                          <Printer className="w-3.5 h-3.5" /> Struk
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal Detail Manifest */}
      {detail && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 space-y-4 shadow-xl">
            <div className="flex justify-between items-start border-b pb-3">
              <div>
                <h3 className="font-bold text-slate-800">Detail Manifest: {detail.kode_manifest}</h3>
                <p className="text-xs text-slate-500">
                  Pedagang: {detail.pedagang?.nama_pedagang} | Jaminan: {formatRupiah(detail.nominal_deposit)} ({detail.status_deposit})
                </p>
                <p className="text-xs text-slate-400">
                  Ambil: {formatWaktu(detail.waktu_ambil)} | Setor: {formatWaktu(detail.waktu_setor)}
                </p>
              </div>
              <button
                onClick={() => setDetail(null)}
                className="text-sm text-slate-500 hover:text-slate-800 font-semibold cursor-pointer"
              >
                Tutup
              </button>
            </div>
            <table className="w-full text-xs text-left border rounded-xl overflow-hidden">
              <thead className="bg-slate-100 text-slate-700">
                <tr>
                  <th className="p-2.5">Produk</th>
                  <th className="p-2.5">Harga Kunci</th>
                  <th className="p-2.5">Dibawa</th>
                  <th className="p-2.5">Terjual</th>
                  <th className="p-2.5">Retur</th>
                  <th className="p-2.5">Rusak</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {detail.items?.map((it) => (
                  <tr key={it.kode_produk}>
                    <td className="p-2.5 font-medium">{it.nama_produk}</td>
                    <td className="p-2.5">{formatRupiah(it.harga_satuan_snapshot)}</td>
                    <td className="p-2.5">{it.jumlah_dibawa}</td>
                    <td className="p-2.5 text-emerald-700 font-semibold">{it.jumlah_terjual}</td>
                    <td className="p-2.5 text-blue-700">{it.jumlah_retur_layak}</td>
                    <td className="p-2.5 text-red-600">{it.jumlah_rusak}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      <StrukSetoranModal manifest={strukManifest} onClose={() => setStrukManifest(null)} />
    </div>
  );
}
