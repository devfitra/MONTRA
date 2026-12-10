---
trigger: always_on
description: "Aturan pengembangan, arsitektur, dan refactoring untuk proyek MONTRA 2.0."
---

# MONTRA 2.0 — Development Rules

## 1. Project Context
- MONTRA adalah aplikasi pencatatan keuangan berbasis web yang sudah berjalan dan sudah pernah di-deploy.
- Ini adalah proyek existing, bukan proyek baru.
- Pertahankan perilaku, fitur, tampilan, struktur data, dan kompatibilitas yang sudah berjalan.
- Jangan melakukan rewrite besar atau mengganti teknologi tanpa persetujuan.

## 2. Technology Stack
- Vanilla JavaScript menggunakan ES Modules.
- Firebase Authentication dan Cloud Firestore.
- Firebase SDK versi 11.6.1.
- Chart.js versi 4.5.1.
- HTML dan CSS biasa.
- Jangan menambahkan framework, library, dependency, atau build tool baru tanpa persetujuan.

## 3. Architecture
Hormati pembagian tanggung jawab yang sudah diterapkan:
- `index.html`: entry point, bootstrap, DOM wiring, auth observer, adapter, dan integrasi UI.
- `css/montra.css`: styling aplikasi.
- `js/firebase/`: konfigurasi dan akses Firebase.
- `js/core/`: state dan utilitas inti.
- `js/modules/`: operasi dan alur fitur aplikasi.
- `js/utils/`: pure helper dan perhitungan.
- `js/renderers/`: fungsi rendering UI.

Jangan memindahkan kode hanya demi membuat struktur terlihat lebih rapi. Pastikan setiap ekstraksi memiliki manfaat dan tidak mengubah perilaku.

`index.html` tetap menjadi baseline aplikasi yang aktif. Jangan mengubah tanggung jawab atau peran `index.html` kecuali ada milestone migrasi yang secara eksplisit menyetujui perubahan tersebut.

## 4. Firebase and Data Integrity
Pertahankan path Firestore yang sudah digunakan:
- `artifacts/{appId}/users/{uid}/transactions`
- `artifacts/{appId}/users/{uid}/settings/budgets`
- `artifacts/{appId}/users/{uid}/savingsGoals`
- `artifacts/{appId}/users/{uid}/savingsGoals/{goalId}/contributions`

Pertahankan kompatibilitas field dan data lama, termasuk:
- Goals: `title`, `note`, `targetAmount`, `deadline`, `createdAt`.
- Contributions: `amount`, `date`, `note`.
- Budget: dukungan terhadap struktur `limits` dan `monthlyLimits`.

Jangan mengubah schema, collection, document path, autentikasi, atau Firebase Security Rules tanpa persetujuan eksplisit.

## 5. Existing Integration Contracts
Pertahankan integrasi yang masih digunakan, termasuk:
- `renderData()` sebagai pusat koordinasi rendering.
- `window.editTransaction`
- `window.deleteTransaction`
- `window.mxOpenSheet`
- `window.mxCloseSheet`

Jangan menghapus atau mengganti global bridge, event listener, adapter, maupun kontrak antarmodul sebelum seluruh pemanggil dan dependensinya diperiksa.

## 6. Refactoring Workflow
Setiap tahap refactoring harus dilakukan satu per satu.

Sebelum memulai pekerjaan pengembangan yang relevan, baca terlebih dahulu dokumen berikut jika belum pernah dibaca atau jika konteksnya berubah:
- `README.md`
- `docs/AUDIT-AWAL.md`
- `docs/ARCHITECTURE.md`
- `docs/MIGRATION-PLAN.md`

Sebelum mengubah kode:
1. Lakukan audit READ-ONLY terhadap fungsi dan dependensinya.
2. Periksa seluruh pemanggil, efek samping, state, event listener, dan integrasi terkait.
3. Jelaskan kandidat perubahan dan risiko.
4. Usulkan ruang lingkup perubahan sekecil mungkin.
5. Tunggu persetujuan pengguna sebelum mengedit.

Setelah disetujui:
1. Ubah hanya bagian yang termasuk ruang lingkup tahap tersebut.
2. Pertahankan behavior dan kontrak yang sudah ada.
3. Periksa syntax dan import/export.
4. Periksa diff dan jalankan `git diff --check`.
5. Laporkan hasil perubahan dengan format lengkap berikut:
   - **File yang berubah**: daftar file yang dimodifikasi beserta ringkasan perubahannya.
   - **Perilaku yang dipertahankan**: konfirmasi bahwa kontrak dan behavior yang ada tidak rusak.
   - **Pengujian yang benar-benar dilakukan**: hanya catat pengujian yang sungguh-sungguh dijalankan oleh pengguna.
   - **Pengujian yang masih diperlukan**: daftar skenario yang belum diuji dan perlu diverifikasi pengguna.
   - **Instruksi rollback**: langkah aman untuk mengembalikan perubahan jika terjadi masalah.

Jangan mengklaim browser testing berhasil jika pengguna belum menjalankannya sendiri.

## 7. Strict Safety
Tanpa persetujuan eksplisit, jangan:
- Melakukan commit atau push Git.
- Melakukan deployment.
- Menghapus file atau data.
- Mengubah Firebase Security Rules.
- Mengubah database atau schema.
- Menginstal dependency.
- Menjalankan perintah destruktif.
- Mengubah file yang tidak relevan dengan tahap aktif.

Jangan menampilkan, menyalin, atau membocorkan secret, token, password, private key, maupun kredensial.

## 8. Collaboration Style
- Berikan penjelasan dalam Bahasa Indonesia.
- Bekerja bertahap dan jangan melompati tahap.
- Jangan mengasumsikan pengujian berhasil.
- Jangan melanjutkan ke tahap berikutnya sebelum pengguna mengonfirmasi hasil pengujian tahap aktif.
- Jika ada ketidakpastian, berhenti dan tanyakan sebelum mengambil keputusan.
