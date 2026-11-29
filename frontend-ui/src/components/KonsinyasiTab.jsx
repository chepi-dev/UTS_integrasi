import { useEffect, useState } from 'react';
import { Truck, CheckCircle2, Plus, Trash2 } from 'lucide-react';
import { getProduk } from '../api/produkApi';
import { getPedagang } from '../api/pedagangApi';
import { getKonsinyasi, getDetailKonsinyasi, ambilKonsinyasi, setorKonsinyasi } from '../api/konsinyasiApi';
import { formatRupiah } from '../utils/format';
import ErrorAlert from './ErrorAlert';

export default function KonsinyasiTab() {
  const [produkList, setProdukList] = useState([]);
  const [pedagangList, setPedagangList] = useState([]);
  const [manifestBerjalan, setManifestBerjalan] = useState([]);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState('');

  // State Form Ambil Pagi
  const [kodePedagang, setKodePedagang] = useState('');
  const [ambilItems, setAmbilItems] = useState([{ kode_produk: '', jumlah_dibawa: 10 }]);

  // State Modal Setoran Sore
  const [selectedManifest, setSelectedManifest] = useState(null);
  const [setorItems, setSetorItems] = useState([]);

  const loadInitial = async () => {
    try {
      const [prodRes, pedRes, ksyRes] = await Promise.all([
        getProduk(),
        getPedagang(),
        getKonsinyasi({ status: 'BERJALAN' }),
      ]);
      const prods = Array.isArray(prodRes) ? prodRes : prodRes.data || [];
      const peds = Array.isArray(pedRes) ? pedRes : pedRes.data || [];
      const ksys = Array.isArray(ksyRes) ? ksyRes : ksyRes.data || [];

      setProdukList(prods);
      setPedagangList(peds);
      setManifestBerjalan(ksys);

      if (peds.length > 0 && !kodePedagang) setKodePedagang(peds[0].kode_pedagang);
      if (prods.length > 0 && !ambilItems[0].kode_produk) {
        setAmbilItems([{ kode_produk: prods[0].kode_produk, jumlah_dibawa: 10 }]);
      }
    } catch (err) {
      setError({ status: err.status, title: err.message, detail: err.detail });
    }
  };

  useEffect(() => {
    loadInitial();
  }, []);

  const handleAmbilPagi = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg('');
    try {
      const res = await ambilKonsinyasi({
        kode_pedagang: kodePedagang,
        items: ambilItems.map((i) => ({
          kode_produk: i.kode_produk,
          jumlah_dibawa: Number(i.jumlah_dibawa),
        })),
      });
      setSuccessMsg(`Manifest ${res.kode_manifest} berhasil dibuat! Stok gudang otomatis terpotong.`);
      loadInitial();
    } catch (err) {
      setError({ status: err.status, title: err.message, detail: err.detail });
    }
  };

  const openSetoranModal = async (kodeManifest) => {
    setError(null);
    try {
      const detail = await getDetailKonsinyasi(kodeManifest);
      setSelectedManifest(detail);
      setSetorItems(
        detail.items.map((item) => ({
          kode_produk: item.kode_produk,
          nama_produk: item.nama_produk,
          harga_satuan_snapshot: item.harga_satuan_snapshot,
          jumlah_dibawa: item.jumlah_dibawa,
          jumlah_terjual: item.jumlah_dibawa,
          jumlah_retur_layak: 0,
          jumlah_rusak: 0,
        }))
      );
    } catch (err) {
      setError({ status: err.status, title: err.message, detail: err.detail });
    }
  };

  const handleSubmitSetoran = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg('');
    try {
      const res = await setorKonsinyasi(selectedManifest.kode_manifest, {
        items: setorItems.map((i) => ({
          kode_produk: i.kode_produk,
          jumlah_terjual: Number(i.jumlah_terjual),
          jumlah_retur_layak: Number(i.jumlah_retur_layak),
          jumlah_rusak: Number(i.jumlah_rusak),
        })),
      });
      setSuccessMsg(
        `Setoran ${res.kode_manifest} selesai! Tagihan: ${formatRupiah(res.total_tagihan_setoran)} | Waste: ${formatRupiah(res.total_kerugian_waste)}`
      );
      setSelectedManifest(null);
      loadInitial();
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

      {/* 1. Form Pengambilan Pagi */}
      <form onSubmit={handleAmbilPagi} className="bg-white p-5 rounded-2xl border border-slate-200 space-y-4">
        <div className="flex items-center gap-2 font-semibold text-slate-800">
          <Truck className="w-5 h-5 text-amber-600" />
          <h2>1. Pengambilan Konsinyasi Pagi (Buat Manifest)</h2>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Pilih Mitra Pedagang</label>
          <select
            value={kodePedagang}
            onChange={(e) => setKodePedagang(e.target.value)}
            className="w-full md:w-1/2 px-3 py-2 border border-slate-300 rounded-xl text-sm bg-white"
          >
            {pedagangList.map((p) => (
              <option key={p.kode_pedagang} value={p.kode_pedagang}>
                {p.kode_pedagang} - {p.nama_pedagang} ({p.wilayah_jualan})
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-medium text-slate-600">Daftar Barang Dibawa</label>
          {ambilItems.map((row, idx) => (
            <div key={idx} className="flex gap-2 items-center">
              <select
                value={row.kode_produk}
                onChange={(e) => {
                  const updated = [...ambilItems];
                  updated[idx].kode_produk = e.target.value;
                  setAmbilItems(updated);
                }}
                className="flex-1 px-3 py-2 border border-slate-300 rounded-xl text-sm bg-white"
              >
                {produkList.map((pr) => (
                  <option key={pr.kode_produk} value={pr.kode_produk}>
                    {pr.nama_produk} (Stok: {pr.stok_gudang} | {formatRupiah(pr.harga_satuan)})
                  </option>
                ))}
              </select>
              <input
                type="number"
                min="1"
                required
                value={row.jumlah_dibawa}
                onChange={(e) => {
                  const updated = [...ambilItems];
                  updated[idx].jumlah_dibawa = e.target.value;
                  setAmbilItems(updated);
                }}
                className="w-28 px-3 py-2 border border-slate-300 rounded-xl text-sm"
              />
              {ambilItems.length > 1 && (
                <button
                  type="button"
                  onClick={() => setAmbilItems(ambilItems.filter((_, i) => i !== idx))}
                  className="p-2 text-red-500 hover:bg-red-50 rounded-lg cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          ))}
          <button
            type="button"
            onClick={() =>
              setAmbilItems([...ambilItems, { kode_produk: produkList[0]?.kode_produk || '', jumlah_dibawa: 10 }])
            }
            className="text-xs text-amber-700 font-semibold flex items-center gap-1 mt-1 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Tambah Baris Produk
          </button>
        </div>

        <button
          type="submit"
          className="bg-amber-600 hover:bg-amber-700 text-white font-semibold rounded-xl text-sm py-2.5 px-5 cursor-pointer"
        >
          Terbitkan Manifest Pagi
        </button>
      </form>

      {/* 2. Daftar Manifest BERJALAN untuk Setoran Sore */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-blue-600" />
          <h3 className="font-semibold text-slate-800">2. Manifest Berjalan (Menunggu Setoran Sore)</h3>
        </div>
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
            <tr>
              <th className="px-5 py-3">Kode Manifest</th>
              <th className="px-5 py-3">Pedagang</th>
              <th className="px-5 py-3">Tanggal</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {manifestBerjalan.length === 0 ? (
              <tr>
                <td colSpan="5" className="px-5 py-6 text-center text-slate-400">
                  Tidak ada manifest berstatus BERJALAN saat ini.
                </td>
              </tr>
            ) : (
              manifestBerjalan.map((m) => (
                <tr key={m.kode_manifest} className="hover:bg-slate-50">
                  <td className="px-5 py-3 font-mono text-xs font-semibold">{m.kode_manifest}</td>
                  <td className="px-5 py-3 font-medium">{m.pedagang?.nama_pedagang || m.kode_pedagang}</td>
                  <td className="px-5 py-3">{m.tanggal_konsinyasi}</td>
                  <td className="px-5 py-3">
                    <span className="px-2.5 py-1 bg-amber-100 text-amber-800 rounded-full text-xs font-semibold">
                      {m.status}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-right">
                    <button
                      onClick={() => openSetoranModal(m.kode_manifest)}
                      className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg cursor-pointer"
                    >
                      Input Setoran Sore
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal Form Rekonsiliasi Setoran Sore */}
      {selectedManifest && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <form
            onSubmit={handleSubmitSetoran}
            className="bg-white rounded-2xl max-w-2xl w-full p-6 space-y-4 shadow-xl"
          >
            <div className="flex justify-between items-center border-b pb-3">
              <div>
                <h3 className="font-bold text-slate-800">Rekonsiliasi Setoran: {selectedManifest.kode_manifest}</h3>
                <p className="text-xs text-slate-500">
                  Rumus wajib seimbang: Terjual + Retur Layak + Rusak = Jumlah Dibawa
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedManifest(null)}
                className="text-slate-400 hover:text-slate-600 text-sm font-semibold cursor-pointer"
              >
                Tutup
              </button>
            </div>

            <div className="space-y-3 max-h-80 overflow-y-auto">
              {setorItems.map((item, idx) => {
                const totalInput =
                  Number(item.jumlah_terjual) + Number(item.jumlah_retur_layak) + Number(item.jumlah_rusak);
                const seimbang = totalInput === item.jumlah_dibawa;

                return (
                  <div key={item.kode_produk} className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                    <div className="flex justify-between text-sm font-semibold">
                      <span>
                        {item.nama_produk} ({item.kode_produk})
                      </span>
                      <span className={seimbang ? 'text-emerald-600' : 'text-red-600'}>
                        Dibawa: {item.jumlah_dibawa} | Terhitung: {totalInput}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-xs">
                      <div>
                        <label className="text-slate-500">Terjual (Uang)</label>
                        <input
                          type="number"
                          min="0"
                          value={item.jumlah_terjual}
                          onChange={(e) => {
                            const updated = [...setorItems];
                            updated[idx].jumlah_terjual = e.target.value;
                            setSetorItems(updated);
                          }}
                          className="w-full mt-1 px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white"
                        />
                      </div>
                      <div>
                        <label className="text-slate-500">Retur Layak (+Gudang)</label>
                        <input
                          type="number"
                          min="0"
                          value={item.jumlah_retur_layak}
                          onChange={(e) => {
                            const updated = [...setorItems];
                            updated[idx].jumlah_retur_layak = e.target.value;
                            setSetorItems(updated);
                          }}
                          className="w-full mt-1 px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white"
                        />
                      </div>
                      <div>
                        <label className="text-slate-500">Rusak / Basi (Waste)</label>
                        <input
                          type="number"
                          min="0"
                          value={item.jumlah_rusak}
                          onChange={(e) => {
                            const updated = [...setorItems];
                            updated[idx].jumlah_rusak = e.target.value;
                            setSetorItems(updated);
                          }}
                          className="w-full mt-1 px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white"
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t">
              <button
                type="button"
                onClick={() => setSelectedManifest(null)}
                className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-5 py-2 text-sm font-semibold bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl cursor-pointer"
              >
                Selesaikan & Kirim Event Pembukuan
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}