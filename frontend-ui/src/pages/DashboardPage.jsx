import { useState } from 'react';
import { LogOut, Store } from 'lucide-react';
import StokTab from '../components/StokTab';
import PedagangTab from '../components/PedagangTab';
import KonsinyasiTab from '../components/KonsinyasiTab';
import TransaksiTab from '../components/TransaksiTab';
import PembukuanTab from '../components/PembukuanTab';

export default function DashboardPage({ user, onLogout }) {
  const tabs = [
    { id: 'stok', label: 'Stok & Produk', roles: ['pemilik', 'petugas_gudang'] },
    { id: 'pedagang', label: 'Mitra Pedagang', roles: ['pemilik', 'petugas_gudang'] },
    { id: 'konsinyasi', label: 'Operasional Konsinyasi', roles: ['petugas_gudang'] },
    { id: 'transaksi', label: 'Buku Transaksi', roles: ['pemilik', 'petugas_gudang'] },
    { id: 'pembukuan', label: 'Pembukuan Keuangan', roles: ['pemilik'] },
  ].filter((tab) => tab.roles.includes(user.role));

  const [activeTab, setActiveTab] = useState(tabs[0]?.id || 'stok');

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-amber-100 text-amber-700 rounded-xl">
              <Store className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-bold text-slate-800">Sistem Konsinyasi Tahu Tempe</h1>
              <p className="text-xs text-slate-500">
                {user.name} •{' '}
                <span className="font-semibold uppercase text-amber-700">{user.role.replace('_', ' ')}</span>
              </p>
            </div>
          </div>

          <button
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-red-600 bg-red-50 hover:bg-red-100 rounded-xl transition cursor-pointer"
          >
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>

        {/* Navigasi Tab */}
        <div className="max-w-6xl mx-auto px-6 flex gap-2 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-3 text-sm font-semibold border-b-2 transition whitespace-nowrap cursor-pointer ${
                activeTab === tab.id
                  ? 'border-amber-600 text-amber-700'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-6">
        {activeTab === 'stok' && <StokTab role={user.role} />}
        {activeTab === 'pedagang' && <PedagangTab role={user.role} />}
        {activeTab === 'konsinyasi' && <KonsinyasiTab />}
        {activeTab === 'transaksi' && <TransaksiTab />}
        {activeTab === 'pembukuan' && <PembukuanTab />}
      </main>
    </div>
  );
}