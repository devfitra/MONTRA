# MONTRA 2.0

MONTRA 2.0 dimulai sebagai refactor bertahap dari aplikasi MONTRA yang sudah berjalan.

## Prinsip utama
- `index.html` pada tahap awal adalah baseline v6 yang dipertahankan utuh.
- Jangan menghapus atau memindahkan kode dari baseline sebelum dependensi dan perilakunya dipahami.
- Pindahkan satu kelompok fitur pada satu waktu, lalu uji login, Firestore, transaksi, anggaran, target, grafik, dan tampilan responsif.
- Pertahankan Vanilla JavaScript + ES Modules + Firebase SDK yang sudah digunakan. Tidak perlu migrasi framework sekarang.

## Struktur folder
- `assets/`: gambar, ikon, dan font.
- `css/`: token desain, layout, komponen, dan style per halaman.
- `js/core/`: bootstrap aplikasi, state, utilitas, dan navigasi.
- `js/firebase/`: konfigurasi, autentikasi, dan akses Firestore.
- `js/modules/`: fitur dashboard, transaksi, anggaran, target, analitik, dan pengaturan.
- `js/components/`: komponen UI reusable.
- `tests/`: checklist dan pengujian regresi.
- `docs/`: arsitektur, audit awal, dan panduan AI.

## Mulai lokal
Buka folder ini di editor. Karena aplikasi memakai ES Modules dan Firebase dari CDN, jalankan melalui local development server (misalnya Live Server), bukan `file://`.

## Catatan keamanan
Firebase Web API key yang berada di frontend bukan password server. Namun, pastikan Firebase Security Rules membatasi akses berdasarkan `request.auth.uid`, aktifkan proteksi domain/API yang sesuai, dan jangan pernah menaruh service-account private key atau kredensial server di frontend.
