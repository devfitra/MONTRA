# Audit awal MONTRA 2.0

Sumber audit: `index.html` hasil baseline MONTRA Forest Emerald v6.

## Snapshot teknis
- Ukuran sumber: 323,834 byte.
- Panjang: 7,283 baris.
- Blok `<style>`: 9.
- Blok `<script>`: 0; satu CDN Chart.js, dua script enhancement non-module, dan satu script `type="module"`.
- Isi script module utama: 98,006 karakter / 2,410 baris.
- Fungsi bernama pada module utama: 38.
- Firebase SDK: Firebase JS SDK 11.6.1 via CDN.
- Authentication: Firebase Authentication (email/password, Google popup, custom token, reset password).
- Database: Cloud Firestore (`getFirestore`, collection/document, snapshot listener, batch write).
- Grafik: Chart.js 4.5.1.

## Temuan arsitektur
1. HTML, CSS, enhancement scripts, dan logika aplikasi masih berada dalam satu file.
2. Script aplikasi sudah menggunakan ES Module, sehingga pemisahan file dapat dilakukan bertahap tanpa mengganti framework.
3. Firebase Auth dan Firestore sudah terdeteksi secara eksplisit dari import SDK.
4. State, DOM references, event handlers, render, dan operasi Firestore masih saling berdekatan dalam satu module besar.
5. Beberapa UI enhancement menggunakan script terpisah dan bergantung pada DOM yang sudah tersedia.

## Risiko saat refactor
- Memindahkan fungsi yang menggunakan state module seperti `currentUser`, `allTransactions`, `filters`, atau elemen DOM tanpa merancang kontrak modul dapat memutus perilaku.
- Mengubah urutan inisialisasi dapat menyebabkan event listener atau chart dijalankan sebelum dependensinya siap.
- Mengubah path koleksi Firestore atau bentuk dokumen dapat menyebabkan data lama tidak terbaca.
- Memindahkan CSS terlalu cepat dapat mengubah cascade dan merusak tampilan.

## Rekomendasi urutan
1. Buat baseline dan checklist regresi.
2. Ekstrak token CSS dan style ke file eksternal tanpa mengubah selector.
3. Pisahkan Firebase config dan inisialisasi.
4. Pisahkan helper murni (format angka/tanggal/escaping).
5. Pisahkan akses data Firestore melalui fungsi repository.
6. Pisahkan fitur satu per satu: goals/budget/transactions/analytics.
7. Terakhir, pisahkan bootstrap dan event binding.

## Batasan audit
Ini adalah audit statis terhadap sumber HTML. Belum menjalankan browser, login, request Firestore, atau pengujian end-to-end. Sebelum produksi, lakukan pengujian manual pada environment lokal dan deploy preview.
