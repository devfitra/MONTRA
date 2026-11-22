# Migration plan

## Milestone 0 — Baseline (sekarang)
- [x] Simpan baseline v6 tanpa perubahan fungsional.
- [x] Audit struktur statis.
- [ ] Uji manual login, transaksi, budget, goals, analytics, logout, dan mobile.
- [ ] Simpan screenshot baseline dan catat bug yang sudah ada.

## Milestone 1 — CSS extraction
- Pindahkan blok style ke `css/` dengan urutan yang sama.
- Jangan mengubah isi selector/deklarasi dalam langkah yang sama.
- Verifikasi tampilan setiap halaman setelah extraction.

## Milestone 2 — Firebase boundary
- Ekstrak konfigurasi dan inisialisasi ke `js/firebase/client.js`.
- Ekstrak operasi auth dan Firestore tanpa mengubah nama koleksi, field, atau struktur dokumen.
- Verifikasi akun lama dan data lama masih terbaca.

## Milestone 3 — Pure utilities
- Pindahkan helper format angka/tanggal, escaping, dan fungsi tanpa efek samping.
- Tambahkan pengujian unit sederhana.

## Milestone 4 — Feature modules (Selesai — Tahap 15)
- [x] Ekstraksi modul fitur, utilitas, dan renderer:
  - Goals: `js/modules/goals.js`, `js/utils/goals.js`, `js/renderers/goals.js`.
  - Budgets: `js/modules/budgets.js`, `js/utils/budget.js`, `js/renderers/budget.js`.
  - Transactions: `js/modules/transactions.js`, `js/renderers/transactions.js`.
  - Dashboard & Analytics: `js/renderers/dashboard.js`, `js/renderers/charts.js`, `js/utils/summary.js`.
  - Shared Renderers & Utilities: `js/renderers/toast.js`, `js/utils/categories.js`, `js/utils/formatters.js`.
- [x] Audit final konsolidasi Milestone 4 (Tahap 15J-AF):
  - 21 file JavaScript lolos pemeriksaan sintaksis (`node -c`).
  - 0 circular dependencies pada graf dependensi modul.
  - Seluruh import/export diverifikasi konsisten tanpa referensi rusak.
  - Fungsi tersisa di `index.html` diverifikasi berperan sebagai integration layer / coordinator dan dipertahankan untuk Milestone 5.
  - Tidak ada perubahan kode pada tahap audit final konsolidasi.

## Milestone 5 — Bootstrap (Berikutnya)
- Jadikan `js/app.js` (atau `js/core/app.js`) entry point utama aplikasi.
- Pindahkan event wiring, auth observer, dan rendering coordinator dari `index.html`.
- Pastikan semua listener hanya didaftarkan sekali.
- Audit pra-migrasi wajib dilakukan untuk memetakan risiko:
  - DOM initialization timing.
  - Import dependency resolution.
  - Firebase Auth lifecycle synchronization.
  - Firestore listener lifecycle (transaksi, anggaran, goals).
  - Event listeners & delegation.
  - Global window bridges (`window.editTransaction`, `window.deleteTransaction`, dll.).
  - State management integrity.
  - Render orchestration execution order.
  - Script execution order (`<script type="module" src="...">`).
- Hapus kode lama hanya setelah seluruh alur lolos uji.

## Definition of done
- Tidak ada error Console saat alur utama dijalankan.
- Login/logout dan reset password bekerja.
- Firestore hanya mengakses data milik user yang sedang login.
- CRUD transaksi, budget, dan goals bekerja.
- Grafik dan filter konsisten.
- Layout desktop dan mobile tidak regresi.
- Deploy preview diuji sebelum mengganti production.
