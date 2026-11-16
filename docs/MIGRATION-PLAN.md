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

## Milestone 4 — Feature modules
Urutan yang disarankan: goals, budgets, transactions, analytics, dashboard, settings.
Setiap fitur dipindah dan diuji satu per satu.

## Milestone 5 — Bootstrap
- Jadikan `js/app.js` entry point.
- Pastikan semua listener hanya didaftarkan sekali.
- Hapus kode lama hanya setelah seluruh alur lolos uji.

## Definition of done
- Tidak ada error Console saat alur utama dijalankan.
- Login/logout dan reset password bekerja.
- Firestore hanya mengakses data milik user yang sedang login.
- CRUD transaksi, budget, dan goals bekerja.
- Grafik dan filter konsisten.
- Layout desktop dan mobile tidak regresi.
- Deploy preview diuji sebelum mengganti production.
