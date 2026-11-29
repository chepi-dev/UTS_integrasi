# Fase 7: Implementasi Frontend React & Panduan Operasional End-to-End

Dokumen ini merangkum seluruh komponen antarmuka pengguna (*frontend*)
berbasis React yang telah dibangun pada direktori `frontend-ui/`, alur
integrasi lintas *microservices* (`stok-tempe` dan `layanan-penerima`),
panduan lengkap cara menjalankan sistem, skenario pengujian di browser,
serta catatan *troubleshooting*.

------------------------------------------------------------------------

## 1. Apa Saja yang Sudah Dibuat (`frontend-ui/`)

Aplikasi *frontend* dibangun menggunakan **React + Vite + Tailwind CSS
v4 + Lucide Icons** pada port **`3000`** agar ringan dijalankan
berdampingan dengan container Docker Sail.

### A. Struktur Direktori `frontend-ui/src/`

``` text
frontend-ui/src/
├── api/
│   ├── client.js           # Konfigurasi base URL (:8000 & :8002), Bearer token, & parser error RFC 9457
│   ├── produkApi.js        # Endpoint /produk & /produksi (stok-tempe :8000)
│   ├── pedagangApi.js      # Endpoint /pedagang (stok-tempe :8000)
│   ├── konsinyasiApi.js    # Endpoint /konsinyasi, detail, & /setoran (stok-tempe :8000)
│   └── pembukuanApi.js     # Endpoint /pembukuan + filter tanggal (layanan-penerima :8002)
├── utils/
│   └── format.js           # Helper format mata uang Rupiah (IDR) & waktu lokal Indonesia
├── components/
│   ├── ErrorAlert.jsx      # Komponen alert terstandar untuk error RFC 9457 (401, 403, 409, 422)
│   ├── StokTab.jsx         # Tabel stok gudang, form tambah produk (pemilik), & catat produksi (gudang)
│   ├── PedagangTab.jsx     # Daftar mitra pedagang & form pendaftaran mitra baru (pemilik)
│   ├── KonsinyasiTab.jsx   # Form pengambilan pagi & modal setoran/rekonsiliasi sore (gudang)
│   ├── TransaksiTab.jsx    # Riwayat manifest konsinyasi, filter tanggal/status, & modal detail item
│   └── PembukuanTab.jsx    # Ringkasan pemasukan, beban waste, & tabel jurnal otomatis (:8002)
├── pages/
│   ├── LoginPage.jsx       # Halaman autentikasi Sanctum dengan tombol quick-fill akun demo
│   └── DashboardPage.jsx   # Kerangka utama & navigasi tab berbasis Role-Based Access Control (RBAC)
├── App.jsx                 # Manajemen sesi login/logout menggunakan localStorage
└── index.css               # Konfigurasi @import "tailwindcss"
```

### B. Fitur Utama yang Diimplementasikan

#### 1. Autentikasi & Pemisahan Hak Akses (RBAC)

-   Mendukung login token Sanctum (`POST /api/v1/auth/login`) dan logout
    (`POST /api/v1/auth/logout`).
-   Menu navigasi otomatis menyesuaikan role:
    -   **Pemilik** dapat mengakses Stok & Produk, Mitra Pedagang, Buku
        Transaksi, dan Pembukuan Keuangan.
    -   **Petugas gudang** dapat mengakses Stok & Produk, Mitra
        Pedagang, Operasional Konsinyasi, dan Buku Transaksi.

#### 2. Siklus Operasional Konsinyasi (Pagi & Sore)

-   **Pengambilan pagi:** Membuat manifest berstatus `BERJALAN`
    sekaligus memotong stok gudang secara otomatis.

-   **Setoran & rekonsiliasi sore:** Menghitung keseimbangan unit secara
    *real-time* dengan rumus:

    `Terjual + Retur Layak + Rusak = Jumlah Dibawa`

    Retur layak dikembalikan ke stok gudang, status diubah menjadi
    `SELESAI`, dan event pembukuan dipicu melalui Outbox & RabbitMQ.

#### 3. Pembukuan Keuangan Lintas Layanan (`:8002`)

-   Mengambil ringkasan Total Pemasukan Setoran, Total Kerugian Waste,
    dan daftar jurnal (`PEMASUKAN_SETORAN` & `BEBAN_WASTE`) dari
    layanan-penerima dengan filter berdasarkan tanggal.

#### 4. Penanganan Galat RFC 9457

Menampilkan kode status HTTP, *title*, dan detail secara informatif
ketika terjadi pelanggaran hak akses (`403`) maupun ketidakseimbangan
rekonsiliasi (`422`).

------------------------------------------------------------------------

## 2. Arsitektur Alur Data Lintas Layanan

``` text
[React UI :3000]
   ├── REST API (Sanctum Bearer) ──► [stok-tempe :8000]
   │                                      │
   │                               (Outbox Relay --terus)
   │                                      ▼
   │                            [RabbitMQ: toko.events]
   │                            (Queue: stok-penerima-queue)
   │                                      │
   │                        (Queue Worker ProcessKonsinyasiEvent)
   │                                      ▼
   └── REST API (Verify Token) ────► [layanan-penerima :8002]
```

------------------------------------------------------------------------

## 3. Cara Menjalankan & Mengoperasikan Sistem

Buka **4 tab terminal WSL terpisah** dan jalankan perintah berikut
secara berurutan.

### Terminal 1 --- Menyalakan Container Backend (`stok-tempe` & `layanan-penerima`)

``` bash
cd ~/UTS/UTS-Kelompok/stok-tempe && ./vendor/bin/sail up -d && \
cd ~/UTS/UTS-Kelompok/layanan-penerima && ./vendor/bin/sail up -d
```

Jika dijalankan pada lingkungan baru dengan database kosong, jalankan
perintah berikut di direktori `stok-tempe`:

``` bash
./vendor/bin/sail artisan migrate --seed
```

### Terminal 2 --- Menjalankan Outbox Relay (`stok-tempe`)

Membaca tabel outbox dan menerbitkan pesan `konsinyasi.diambil` serta
`konsinyasi.disetor` ke exchange `toko.events` di RabbitMQ.

``` bash
cd ~/UTS/UTS-Kelompok/stok-tempe && ./vendor/bin/sail artisan outbox:relay --terus
```

### Terminal 3 --- Menjalankan Queue Worker Pembukuan (`layanan-penerima`)

Mendengarkan antrean `stok-penerima-queue` dan mengeksekusi job
`ProcessKonsinyasiEvent` secara idempoten.

``` bash
cd ~/UTS/UTS-Kelompok/layanan-penerima && ./vendor/bin/sail artisan queue:work rabbitmq --queue=stok-penerima-queue
```

### Terminal 4 --- Menjalankan Frontend React (`frontend-ui`)

``` bash
cd ~/UTS/UTS-Kelompok/frontend-ui && /usr/bin/npm run dev
```

Setelah server berjalan, buka browser dan akses:

`http://localhost:3000`

------------------------------------------------------------------------

## 4. Panduan Pengujian End-to-End di Browser

  --------------------------------------------------------------------------------------------------------
  Tahap             Akun Login               Langkah Pengujian Hasil yang Diharapkan
                                             di Browser        
  ----------------- ------------------------ ----------------- -------------------------------------------
  1\. Master Data   Pemilik                  Tambah katalog    Data tersimpan di `stok-tempe` (`:8000`)
                    (`pemilik@tempe.test` /  produk baru di    dan langsung tampil di tabel.
                    `password123`)           tab Stok & Produk 
                                             dan daftarkan     
                                             mitra baru di tab 
                                             Mitra Pedagang.   

  2\. Produksi      Petugas Gudang           Catat jumlah      Saldo `stok_gudang` bertambah
                    (`gudang@tempe.test` /   hasil produksi    (`RESTOK_GUDANG`).
                    `password123`)           masuk pada tab    
                                             Stok & Produk.    

  3\. Ambil Pagi    Petugas Gudang           Buat manifest     Manifest berstatus `BERJALAN` muncul, stok
                                             baru pada tab     gudang berkurang, dan terminal Outbox
                                             Operasional       menampilkan 1 pesan terkirim.
                                             Konsinyasi untuk  
                                             pedagang          
                                             tertentu.         

  4\. Uji Validasi  Petugas Gudang           Klik Input        Muncul kotak *alert* merah
  422                                        Setoran Sore,     `[422] Rekonsiliasi item tidak seimbang.`
                                             lalu isi total    
                                             Terjual + Retur + 
                                             Rusak dengan      
                                             nilai yang tidak  
                                             sama dengan       
                                             Jumlah Dibawa.    

  5\. Setor Sore    Petugas Gudang           Isi rincian       Status manifest menjadi `SELESAI`, Retur
                                             setoran yang      Layak kembali ke stok gudang, dan terminal
                                             seimbang, lalu    Queue Worker menampilkan
                                             klik **Selesaikan `ProcessKonsinyasiEvent ... DONE`.
                                             & Kirim Event     
                                             Pembukuan**.      

  6\. Verifikasi    Pemilik                  Buka tab Buku     Total pemasukan setoran, beban waste, dan
  Jurnal            (`pemilik@tempe.test`)   Transaksi (cek    jurnal (`PEMASUKAN_SETORAN` /
                                             tombol Rincian)   `BEBAN_WASTE`) tercatat otomatis dari
                                             dan tab Pembukuan `layanan-penerima` (`:8002`).
                                             Keuangan (filter  
                                             tanggal hari      
                                             ini).             
  --------------------------------------------------------------------------------------------------------

------------------------------------------------------------------------

## 5. Catatan Troubleshooting

### Error `EPERM: mkdir 'C:\Windows\frontend-ui'` di WSL

Pastikan memanggil binary Node/NPM milik Linux (`/usr/bin/npm` dan
`/usr/bin/npx`), bukan `.exe` milik Windows.

### Error `Failed to fetch` saat Login

Pastikan container Docker `stok-tempe` (`:8000`) dan `layanan-penerima`
(`:8002`) sudah aktif dengan menjalankan `sail up -d`.

### Worker RabbitMQ tidak memproses pesan

Pastikan nama queue pada perintah `queue:work` adalah
`stok-penerima-queue` (sesuai deklarasi di
`stok-tempe/app/Messaging/RabbitPublisher.php`), bukan queue default.
