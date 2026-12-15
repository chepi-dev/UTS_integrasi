<?php

namespace App\Jobs;

use App\Models\JurnalPembukuan;
use App\Models\ProcessedMessage;
use Exception;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class ProcessKonsinyasiEvent implements ShouldQueue
{
    use Queueable;

    public int $tries = 3;

    public function __construct(
        public array $payload,
        public string $messageId,
        public string $routingKey = ''
    ) {}

    public function handle(): void
    {
        if (ProcessedMessage::where('message_id', $this->messageId)->exists()) {
            Log::info("Pesan {$this->messageId} sudah pernah diproses. Melewati.");
            return;
        }

        if (!isset($this->payload['kode_manifest']) || !isset($this->payload['pedagang'])) {
            throw new Exception('Payload konsinyasi tidak valid.');
        }

        DB::transaction(function () {
            $kodeManifest = $this->payload['kode_manifest'];
            $pedagang = $this->payload['pedagang'];
            $tanggal = $this->payload['tanggal_konsinyasi'] ?? now()->toDateString();

            // 1. Jurnal Penerimaan Deposit saat Pengambilan Pagi (konsinyasi.diambil)
            if ($this->routingKey === 'konsinyasi.diambil') {
                $deposit = (int) ($this->payload['nominal_deposit'] ?? 0);
                if ($deposit > 0) {
                    JurnalPembukuan::create([
                        'kode_manifest' => $kodeManifest,
                        'kode_pedagang' => $pedagang['kode_pedagang'],
                        'nama_pedagang' => $pedagang['nama_pedagang'],
                        'tanggal_transaksi' => $tanggal,
                        'jenis_jurnal' => 'PENERIMAAN_DEPOSIT',
                        'nominal' => $deposit,
                        'keterangan' => "Titipan uang jaminan (deposit) pengambilan {$kodeManifest} ({$pedagang['nama_pedagang']})",
                    ]);
                }
            }

            // 2. Jurnal Setoran, Waste, & Pengembalian Deposit saat Setoran Sore (konsinyasi.disetor)
            if ($this->routingKey === 'konsinyasi.disetor' && isset($this->payload['ringkasan_keuangan'])) {
                $keuangan = $this->payload['ringkasan_keuangan'];
                $pemasukan = (int) ($keuangan['total_tagihan_setoran'] ?? 0);
                $kerugian = (int) ($keuangan['total_kerugian_waste'] ?? 0);
                $deposit = (int) ($keuangan['nominal_deposit'] ?? $this->payload['nominal_deposit'] ?? 0);

                if ($pemasukan > 0) {
                    JurnalPembukuan::create([
                        'kode_manifest' => $kodeManifest,
                        'kode_pedagang' => $pedagang['kode_pedagang'],
                        'nama_pedagang' => $pedagang['nama_pedagang'],
                        'tanggal_transaksi' => $tanggal,
                        'jenis_jurnal' => 'PEMASUKAN_SETORAN',
                        'nominal' => $pemasukan,
                        'keterangan' => "Setoran penjualan konsinyasi {$kodeManifest} ({$pedagang['nama_pedagang']})",
                    ]);
                }

                if ($kerugian > 0) {
                    JurnalPembukuan::create([
                        'kode_manifest' => $kodeManifest,
                        'kode_pedagang' => $pedagang['kode_pedagang'],
                        'nama_pedagang' => $pedagang['nama_pedagang'],
                        'tanggal_transaksi' => $tanggal,
                        'jenis_jurnal' => 'BEBAN_WASTE',
                        'nominal' => $kerugian,
                        'keterangan' => "Kerugian tahu/tempe rusak/basi pada {$kodeManifest} ({$pedagang['nama_pedagang']})",
                    ]);
                }

                if ($deposit > 0) {
                    JurnalPembukuan::create([
                        'kode_manifest' => $kodeManifest,
                        'kode_pedagang' => $pedagang['kode_pedagang'],
                        'nama_pedagang' => $pedagang['nama_pedagang'],
                        'tanggal_transaksi' => $tanggal,
                        'jenis_jurnal' => 'PENGEMBALIAN_DEPOSIT',
                        'nominal' => $deposit,
                        'keterangan' => "Pengembalian uang jaminan setoran lunas {$kodeManifest} ({$pedagang['nama_pedagang']})",
                    ]);
                }
            }

            // 3. Jurnal Kerugian Stok Basi Gudang (konsinyasi.stok_basi)
            if ($this->routingKey === 'konsinyasi.stok_basi' && isset($this->payload['ringkasan_keuangan'])) {
                $keuangan = $this->payload['ringkasan_keuangan'];
                $kerugian = (int) ($keuangan['total_kerugian_waste'] ?? 0);
                $produkInfo = $this->payload['produk'] ?? [];
                $namaProduk = $produkInfo['nama_produk'] ?? 'Produk';
                $jumlahBasi = (int) ($produkInfo['jumlah_basi'] ?? 0);

                if ($kerugian > 0) {
                    JurnalPembukuan::create([
                        'kode_manifest' => $kodeManifest,
                        'kode_pedagang' => $pedagang['kode_pedagang'],
                        'nama_pedagang' => $pedagang['nama_pedagang'],
                        'tanggal_transaksi' => $tanggal,
                        'jenis_jurnal' => 'BEBAN_WASTE',
                        'nominal' => $kerugian,
                        'keterangan' => "Penghapusan/pengurangan stok basi {$namaProduk} ({$jumlahBasi} unit)",
                    ]);
                }
            }

            ProcessedMessage::create([
                'message_id' => $this->messageId,
                'event_name' => $this->routingKey ?: 'konsinyasi.event',
                'processed_at' => now(),
            ]);
        });

        Log::info("Event {$this->routingKey} untuk manifest {$this->payload['kode_manifest']} berhasil dibukukan.");
    }
}
