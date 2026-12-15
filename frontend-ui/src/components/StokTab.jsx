import { useEffect, useState } from 'react';
import { Package, Plus, Factory, Trash2, AlertTriangle } from 'lucide-react';
import { getProduk, createProduk, tambahProduksi, kurangiStokBasi } from '../api/produkApi';
import { formatRupiah } from '../utils/format';
import ErrorAlert from './ErrorAlert';

export default function StokTab({ role }) {
  const [produkList, setProdukList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState('');
  const [basiInputs, setBasiInputs] = useState({});

  // Form Tambah Produk (Pemilik)
  const [newProduk, setNewProduk] = useState({
    kode_produk: '',
    nama_produk: '',
    jenis_produk: 'tempe',
    harga_satuan: '',
    stok_awal: 0,
  });

  // Form Catat Produksi (Petugas Gudang)
  const [produksiForm, setProduksiForm] = useState({
    kode_produk: '',
    jumlah_produksi: '',
  });

  const loadProduk = async () => {
    setLoading(true);
    try {
      const res = await getProduk();
      const items = Array.isArray(res) ? res : res.data || [];
      setProdukList(items);
      if (items.length > 0 && !produksiForm.kode_produk) {
        setProduksiForm((prev) => ({ ...prev, kode_produk: items[0].kode_produk }));
      }
    } catch (err) {
      setError({ status: err.status, title: err.message, detail: err.detail });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProduk();
  }, []);

  const handleCreateProduk = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg('');
    try {
      await createProduk({
        ...newProduk,
        harga_satuan: Number(newProduk.harga_satuan),
        stok_awal: Number(newProduk.stok_awal || 0),
      });
      setSuccessMsg('Produk baru berhasil ditambahkan ke katalog.');
      setNewProduk({ kode_produk: '', nama_produk: '', jenis_produk: 'tempe', harga_satuan: '', stok_awal: 0 });
      loadProduk();
    } catch (err) {
      setError({ status: err.status, title: err.message, detail: err.detail });
    }
  };

  const handleTambahProduksi = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg('');
    try {
      await tambahProduksi(produksiForm.kode_produk, {
        jumlah_produksi: Number(produksiForm.jumlah_produksi),
      });
      setSuccessMsg(`Stok produksi ${produksiForm.kode_produk} berhasil ditambahkan.`);
      setProduksiForm((prev) => ({ ...prev, jumlah_produksi: '' }));
      loadProduk();
    } catch (err) {
      setError({ status: err.status, title: err.message, detail: err.detail });
    }
  };

  const handleKurangiBasi = async (item) => {
    const jumlah = Number(basiInputs[item.kode_produk] || 0);
    if (!jumlah || jumlah < 1) {
      setError({
        status: 422,
        title: 'Jumlah stok basi belum diisi',
        detail: `Masukkan jumlah unit ${item.nama_produk} yang basi (minimal 1).`,
      });
      return;
    }

    setError(null);
    setSuccessMsg('');
    try {
      await kurangiStokBasi(item.kode_produk, { jumlah_basi: jumlah });
      setSuccessMsg(
        `Stok basi ${item.nama_produk} sebanyak ${jumlah} unit berhasil dikurangi dan dicatat sebagai kerugian.`
      );
      setBasiInputs((prev) => ({ ...prev, [item.kode_produk]: '' }));
      loadProduk();
    } catch (err) {
      setError({ status: err.status, title: err.message, detail: err.detail });
    }
  };

  const handleHapusStokBasi = async (item) => {
    const konfirmasi = window.confirm(
      `Hapus seluruh sisa stok ${item.nama_produk} (${item.stok_gudang} unit) karena basi? Nilai kerugian akan otomatis masuk ke pembukuan.`
    );
    if (!konfirmasi) return;

    setError(null);
    setSuccessMsg('');
    try {
      await kurangiStokBasi(item.kode_produk, { hapus_semua: true });
      setSuccessMsg(
        `Seluruh sisa stok basi ${item.nama_produk} (${item.stok_gudang} unit) berhasil dihapus menjadi 0.`
      );
      setBasiInputs((prev) => ({ ...prev, [item.kode_produk]: '' }));
      loadProduk();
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

      {/* Form Khusus Pemilik: Tambah Master Produk */}
      {role === 'pemilik' && (
        <form onSubmit={handleCreateProduk} className="bg-white p-5 rounded-2xl border border-slate-200 space-y-4">
          <div className="flex items-center gap-2 text-slate-800 font-semibold">
            <Plus className="w-5 h-5 text-amber-600" />
            <h2>Tambah Katalog Produk Baru (Khusus Pemilik)</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
            <input
              type="text"
              placeholder="Kode (cth: TEMP-002)"
              required
              value={newProduk.kode_produk}
              onChange={(e) => setNewProduk({ ...newProduk, kode_produk: e.target.value })}
              className="px-3 py-2 border border-slate-300 rounded-xl text-sm"
            />
            <input
              type="text"
              placeholder="Nama Produk"
              required
              value={newProduk.nama_produk}
              onChange={(e) => setNewProduk({ ...newProduk, nama_produk: e.target.value })}
              className="px-3 py-2 border border-slate-300 rounded-xl text-sm"
            />
            <select
              value={newProduk.jenis_produk}
              onChange={(e) => setNewProduk({ ...newProduk, jenis_produk: e.target.value })}
              className="px-3 py-2 border border-slate-300 rounded-xl text-sm bg-white"
            >
              <option value="tempe">Tempe</option>
              <option value="tahu">Tahu</option>
            </select>
            <input
              type="number"
              placeholder="Harga Satuan (Rp)"
              required
              min="100"
              value={newProduk.harga_satuan}
              onChange={(e) => setNewProduk({ ...newProduk, harga_satuan: e.target.value })}
              className="px-3 py-2 border border-slate-300 rounded-xl text-sm"
            />
            <button
              type="submit"
              className="bg-amber-600 hover:bg-amber-700 text-white font-semibold rounded-xl text-sm py-2 px-4 cursor-pointer"
            >
              Simpan Produk
            </button>
          </div>
        </form>
      )}

      {/* Form Khusus Petugas Gudang: Catat Produksi Masuk */}
      {role === 'petugas_gudang' && (
        <form onSubmit={handleTambahProduksi} className="bg-white p-5 rounded-2xl border border-slate-200 space-y-4">
          <div className="flex items-center gap-2 text-slate-800 font-semibold">
            <Factory className="w-5 h-5 text-amber-600" />
            <h2>Catat Hasil Produksi Masuk Gudang</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <select
              value={produksiForm.kode_produk}
              onChange={(e) => setProduksiForm({ ...produksiForm, kode_produk: e.target.value })}
              className="px-3 py-2 border border-slate-300 rounded-xl text-sm bg-white"
            >
              {produkList.map((p) => (
                <option key={p.kode_produk} value={p.kode_produk}>
                  {p.kode_produk} - {p.nama_produk}
                </option>
              ))}
            </select>
            <input
              type="number"
              placeholder="Jumlah Produksi"
              required
              min="1"
              value={produksiForm.jumlah_produksi}
              onChange={(e) => setProduksiForm({ ...produksiForm, jumlah_produksi: e.target.value })}
              className="px-3 py-2 border border-slate-300 rounded-xl text-sm"
            />
            <button
              type="submit"
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl text-sm py-2 px-4 cursor-pointer"
            >
              Tambah Stok
            </button>
          </div>
        </form>
      )}

      {/* Tabel Daftar Produk */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center gap-2">
          <Package className="w-5 h-5 text-slate-600" />
          <h3 className="font-semibold text-slate-800">Persediaan Stok Gudang</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
              <tr>
                <th className="px-5 py-3">Kode</th>
                <th className="px-5 py-3">Nama Produk</th>
                <th className="px-5 py-3">Jenis</th>
                <th className="px-5 py-3">Harga Setor</th>
                <th className="px-5 py-3">Stok Gudang</th>
                <th className="px-5 py-3">Penanganan Stok Basi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan="6" className="px-5 py-6 text-center text-slate-400">
                    Memuat data produk...
                  </td>
                </tr>
              ) : (
                produkList.map((item) => (
                  <tr key={item.kode_produk} className="hover:bg-slate-50">
                    <td className="px-5 py-3 font-mono text-xs font-semibold text-slate-700">{item.kode_produk}</td>
                    <td className="px-5 py-3 font-medium text-slate-800">{item.nama_produk}</td>
                    <td className="px-5 py-3 capitalize">{item.jenis_produk}</td>
                    <td className="px-5 py-3">{formatRupiah(item.harga_satuan)}</td>
                    <td className="px-5 py-3">
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                          item.stok_gudang > 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {item.stok_gudang} unit
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      {item.stok_gudang > 0 ? (
                        <div className="flex flex-wrap items-center gap-2">
                          <input
                            type="number"
                            min="1"
                            max={item.stok_gudang}
                            placeholder="Jml"
                            value={basiInputs[item.kode_produk] || ''}
                            onChange={(e) =>
                              setBasiInputs((prev) => ({ ...prev, [item.kode_produk]: e.target.value }))
                            }
                            className="w-20 px-2.5 py-1.5 border border-slate-300 rounded-lg text-xs"
                          />
                          <button
                            type="button"
                            onClick={() => handleKurangiBasi(item)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-amber-100 hover:bg-amber-200 text-amber-800 font-semibold rounded-lg text-xs cursor-pointer"
                          >
                            <AlertTriangle className="w-3.5 h-3.5" />
                            Kurangi Basi
                          </button>
                          <button
                            type="button"
                            onClick={() => handleHapusStokBasi(item)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-red-100 hover:bg-red-200 text-red-700 font-semibold rounded-lg text-xs cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            Hapus Stok
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400 italic">Stok kosong</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
