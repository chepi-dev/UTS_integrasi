import { Printer, X, CheckCircle2 } from 'lucide-react';
import { formatRupiah, formatWaktu } from '../utils/format';

export default function StrukSetoranModal({ manifest, onClose }) {
  if (!manifest) return null;

  let petugasName = 'Petugas Gudang';
  try {
    const savedUser = JSON.parse(localStorage.getItem('user') || '{}');
    petugasName = savedUser.name || savedUser.nama || savedUser.email || 'Petugas Gudang';
  } catch {
    petugasName = 'Petugas Gudang';
  }

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 overflow-y-auto">
      <div
        id="printable-struk"
        className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 text-slate-800 space-y-4"
      >
        {/* Header Struk */}
        <div className="text-center border-b-2 border-dashed border-slate-300 pb-4">
          <p className="text-xs font-bold tracking-widest text-amber-700 uppercase">
            Pabrik Tahu Tempe Sejahtera
          </p>
          <h3 className="text-lg font-extrabold text-slate-900 mt-0.5">
            STRUK REKONSILIASI SETORAN HARIAN
          </h3>
          <p className="text-[11px] text-slate-500 mt-1">
            Bukti Pelunasan Konsinyasi &amp; Pengembalian Uang Jaminan
          </p>
        </div>

        {/* Informasi Siklus & Pihak Terkait */}
        <div className="text-xs space-y-1.5 border-b border-dashed border-slate-300 pb-3">
          <div className="flex justify-between">
            <span className="text-slate-500">No. Manifest</span>
            <span className="font-mono font-bold text-slate-900">{manifest.kode_manifest}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Tanggal Konsinyasi</span>
            <span className="font-medium">{manifest.tanggal_konsinyasi}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Waktu Ambil Pagi</span>
            <span>{formatWaktu(manifest.waktu_ambil)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Waktu Setor Sore</span>
            <span>{formatWaktu(manifest.waktu_setor)}</span>
          </div>
          <div className="flex justify-between pt-1 border-t border-slate-100">
            <span className="text-slate-500">Mitra Pedagang</span>
            <span className="font-semibold">
              {manifest.pedagang?.kode_pedagang} - {manifest.pedagang?.nama_pedagang}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Petugas Verifikator</span>
            <span className="font-medium">{petugasName}</span>
          </div>
        </div>

        {/* Rincian Barang */}
        <div className="space-y-2 border-b border-dashed border-slate-300 pb-3">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-600">Rincian Rekonsiliasi Produk</p>
          <div className="divide-y divide-slate-100">
            {(manifest.items || []).map((item) => {
              const subtotal = Number(item.jumlah_terjual) * Number(item.harga_satuan_snapshot);
              return (
                <div key={item.kode_produk} className="py-2 text-xs space-y-1">
                  <div className="flex justify-between font-semibold text-slate-800">
                    <span>
                      {item.nama_produk} ({item.kode_produk})
                    </span>
                    <span>@ {formatRupiah(item.harga_satuan_snapshot)}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>
                      Bawa: <strong>{item.jumlah_dibawa}</strong> | Laku: <strong>{item.jumlah_terjual}</strong> | Retur:{' '}
                      <strong>{item.jumlah_retur_layak}</strong> | Basi: <strong>{item.jumlah_rusak}</strong>
                    </span>
                    <span className="font-bold text-slate-900">{formatRupiah(subtotal)}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Ringkasan Keuangan & Deposit */}
        <div className="text-xs space-y-2 border-b-2 border-dashed border-slate-300 pb-4">
          <div className="flex justify-between text-sm font-bold text-emerald-700">
            <span>Total Setoran Tunai</span>
            <span>{formatRupiah(manifest.total_tagihan_setoran)}</span>
          </div>
          <div className="flex justify-between text-red-600">
            <span>Catatan Kerugian Waste (Basi)</span>
            <span>{formatRupiah(manifest.total_kerugian_waste)}</span>
          </div>
          <div className="p-2.5 bg-blue-50 border border-blue-200 rounded-xl space-y-1 mt-2">
            <div className="flex justify-between font-semibold text-blue-900">
              <span>Uang Jaminan (Deposit)</span>
              <span>{formatRupiah(manifest.nominal_deposit)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-blue-700">Status Uang Jaminan</span>
              <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded-full text-[11px] font-bold">
                {manifest.status_deposit || 'DIKEMBALIKAN'}
              </span>
            </div>
          </div>
        </div>

        {/* Status Lunas & Kolom Tanda Tangan */}
        <div className="space-y-4 pt-1">
          <div className="flex items-center justify-center gap-1.5 text-emerald-700 font-bold text-xs">
            <CheckCircle2 className="w-4 h-4" />
            <span>STATUS TRANSAKSI: {manifest.status} (LUNAS)</span>
          </div>

          <div className="grid grid-cols-2 gap-4 text-center text-xs pt-2">
            <div>
              <p className="text-slate-500">Petugas Gudang,</p>
              <div className="h-12" />
              <p className="font-semibold border-t border-slate-300 pt-1 mx-4">({petugasName})</p>
            </div>
            <div>
              <p className="text-slate-500">Mitra Pedagang,</p>
              <div className="h-12" />
              <p className="font-semibold border-t border-slate-300 pt-1 mx-4">
                ({manifest.pedagang?.nama_pedagang || 'Pedagang'})
              </p>
            </div>
          </div>
        </div>

        {/* Tombol Aksi (Tersembunyi saat dicetak) */}
        <div className="no-print flex justify-end gap-2 pt-3 border-t border-slate-200">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
          >
            <X className="w-4 h-4" /> Tutup
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-amber-600 hover:bg-amber-700 text-white rounded-xl cursor-pointer"
          >
            <Printer className="w-4 h-4" /> Cetak Struk
          </button>
        </div>
      </div>
    </div>
  );
}
