<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\ApiProblem;
use App\Http\Controllers\Controller;
use App\Http\Requests\ProduksiProdukRequest;
use App\Http\Requests\StokBasiRequest;
use App\Http\Requests\StoreProdukRequest;
use App\Http\Resources\ProdukResource;
use App\Models\Outbox;
use App\Models\Produk;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class ProdukController extends Controller
{
    public function index()
    {
        $data = Produk::orderBy('kode_produk')->get();
        return response()->json(ProdukResource::collection($data));
    }

    public function store(StoreProdukRequest $request)
    {
        $valid = $request->validated();

        $kode = strtoupper(substr($valid['jenis_produk'], 0, 4)) . '-' . str_pad(
            Produk::where('jenis_produk', $valid['jenis_produk'])->count() + 1,
            3,
            '0',
            STR_PAD_LEFT
        );

        $produk = Produk::create([
            'kode_produk' => $kode,
            'nama_produk' => $valid['nama_produk'],
            'jenis_produk' => $valid['jenis_produk'],
            'harga_satuan' => $valid['harga_satuan'],
            'stok_gudang' => $valid['stok_awal'],
        ]);

        return response()->json(new ProdukResource($produk), 201);
    }

    public function produksi(ProduksiProdukRequest $request, string $kode_produk)
    {
        $produk = Produk::find($kode_produk);

        if (!$produk) {
            return ApiProblem::respond(
                404,
                'Produk tidak ditemukan',
                sprintf('Produk dengan kode %s tidak tersedia.', $kode_produk)
            );
        }

        $valid = $request->validated();

        DB::transaction(function () use ($produk, $valid) {
            $locked = Produk::where('kode_produk', $produk->kode_produk)->lockForUpdate()->first();
            $locked->stok_gudang += $valid['jumlah_produksi'];
            $locked->save();
        });

        return response()->json(new ProdukResource($produk->fresh()));
    }

    public function stokBasi(StokBasiRequest $request, string $kode_produk)
    {
        $produk = Produk::find($kode_produk);

        if (!$produk) {
            return ApiProblem::respond(
                404,
                'Produk tidak ditemukan',
                sprintf('Produk dengan kode %s tidak tersedia.', $kode_produk)
            );
        }

        $valid = $request->validated();
        $hapusSemua = (bool) ($valid['hapus_semua'] ?? false);

        if ($produk->stok_gudang <= 0) {
            return ApiProblem::respond(
                422,
                'Stok gudang kosong',
                sprintf('Stok %s saat ini 0 unit sehingga tidak dapat dikurangi.', $produk->nama_produk)
            );
        }

        $jumlahBasi = $hapusSemua ? $produk->stok_gudang : (int) $valid['jumlah_basi'];

        if ($jumlahBasi > $produk->stok_gudang) {
            return ApiProblem::respond(
                422,
                'Jumlah stok basi melebihi persediaan',
                sprintf('Stok %s hanya tersisa %d unit, tidak bisa mengurangi %d unit.', $produk->nama_produk, $produk->stok_gudang, $jumlahBasi)
            );
        }

        DB::transaction(function () use ($produk, $jumlahBasi, $hapusSemua) {
            $locked = Produk::where('kode_produk', $produk->kode_produk)->lockForUpdate()->first();
            $actualBasi = $hapusSemua ? $locked->stok_gudang : $jumlahBasi;

            if ($actualBasi <= 0 || $actualBasi > $locked->stok_gudang) {
                throw new \RuntimeException('Stok berubah saat transaksi diproses.');
            }

            $locked->stok_gudang -= $actualBasi;
            $locked->save();

            $totalKerugian = $actualBasi * $locked->harga_satuan;
            $kodeReferensi = 'WST-' . now('Asia/Jakarta')->format('Ymd-His');

            Outbox::create([
                'message_id' => (string) Str::uuid(),
                'jenis' => 'StokGudangBasi',
                'routing_key' => 'konsinyasi.stok_basi',
                'payload' => [
                    'kode_manifest' => $kodeReferensi,
                    'tanggal_konsinyasi' => now('Asia/Jakarta')->toDateString(),
                    'pedagang' => [
                        'kode_pedagang' => 'GUDANG',
                        'nama_pedagang' => 'Stok Gudang',
                    ],
                    'produk' => [
                        'kode_produk' => $locked->kode_produk,
                        'nama_produk' => $locked->nama_produk,
                        'harga_satuan' => $locked->harga_satuan,
                        'jumlah_basi' => $actualBasi,
                        'sisa_stok' => $locked->stok_gudang,
                        'hapus_semua' => $hapusSemua,
                    ],
                    'ringkasan_keuangan' => [
                        'mata_uang' => 'IDR',
                        'total_tagihan_setoran' => 0,
                        'total_kerugian_waste' => $totalKerugian,
                    ],
                ],
            ]);
        });

        return response()->json(new ProdukResource($produk->fresh()));
    }
}
