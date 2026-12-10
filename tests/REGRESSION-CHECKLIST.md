# Manual regression checklist

Checklist ini dipakai untuk regresi penuh MONTRA 2.0. Semua skenario punya ID unik, langkah, hasil yang diharapkan, kelas risiko, dan prasyarat.

## Cara pakai
- Urutan kerja: **Read-only** dulu, lalu **Write**, lalu **Destructive**.
- Kelas risiko:
  - **Read-only** — tidak mengubah data Firestore.
  - **Write** — menulis atau mengubah data Firestore. Bisa dikembalikan dengan mengubah lagi.
  - **Destructive** — menghapus data. Ditandai ⚠. **Tidak dapat dipulihkan.**
- Jangan pakai data pribadi sebagai data uji.
- Akun testing **tidak** diasumsikan tersedia. Siapkan dulu akun khusus uji.
- Google Sign-In dan reset password hanya dijalankan bila pengguna menyetujui. Keduanya punya efek di luar aplikasi.
- Setiap kegagalan: catat ID skenario, langkah yang gagal, dan pesan konsol.

## Ringkasan
| Kelompok | Kode | Jumlah skenario |
|---|---|---|
| Authentication & Account Isolation | A | 8 |
| Transactions | T | 12 |
| Budgets | B | 6 |
| Goals & Contributions | G | 8 |
| Dashboard & Analytics | D | 6 |
| UI, Accessibility & Responsive | U | 6 |
| Error Handling & Recovery | E | 5 |
| Export | X | 3 |
| **Total** | | **54** |

Distribusi risiko: **39 Read-only**, **11 Write** (10 tulis Firestore + A5 yang memicu email reset), **4 Destructive**.

---

## 1. Authentication & Account Isolation
Prasyarat umum: satu akun testing email/password. Akun kedua hanya untuk A7 dan A8.

| ID | Skenario | Langkah | Hasil yang diharapkan | Risiko | Prasyarat |
|---|---|---|---|---|---|
| A1 | Layar login tampil bersih | Buka aplikasi di jendela incognito. Buka DevTools > Console. | Layar auth tampil. Tab Login aktif. Konsol tanpa error. | Read-only | Server lokal berjalan |
| A2 | Register email/password | Isi email uji baru dan password minimal 6 karakter. Klik daftar. | Toast sukses. Akun dibuat dan aplikasi masuk. | Write | Email uji baru, bukan email pribadi |
| A3 | Login email/password | Logout. Isi email dan password akun uji. Klik masuk. | Toast "Login berhasil!". Data akun termuat. | Read-only | Akun uji |
| A4 | Google Sign-In | Klik tombol Google. Pilih akun uji. | Popup muncul dan login berhasil. Toast sukses. | Read-only | Persetujuan pengguna, provider Google aktif, `localhost` diizinkan |
| A5 | Reset password | Isi email akun uji. Klik "lupa password". | Toast sukses. Email reset terkirim ke kotak masuk. | Write (efek eksternal) | Persetujuan pengguna |
| A6 | Logout dan session restore | Logout, lalu login lagi, lalu reload halaman. | Setelah reload, sesi pulih langsung ke aplikasi tanpa layar auth. Tidak ada toast ganda. | Read-only | Akun uji |
| A7 | Isolasi data antar-akun | Login akun 1, catat jumlah transaksi/goal/anggaran. Logout. Login akun 2. Bandingkan. | Data akun 1 tidak terlihat di akun 2. Tidak ada sisa kartu, angka, atau toast dari akun 1. | Read-only | **Akun kedua** |
| A8 | Ganti akun berulang | Ganti akun 1 → 2 → 1 sebanyak dua kali. Amati konsol dan daftar transaksi. | Data selalu sesuai akun aktif. Tidak ada listener ganda, tidak ada error konsol. | Read-only | **Akun kedua** |

---

## 2. Transactions
Prasyarat: akun uji dalam keadaan kosong atau berisi data uji saja.

| ID | Skenario | Langkah | Hasil yang diharapkan | Risiko | Prasyarat |
|---|---|---|---|---|---|
| T1 | Empty state awal | Buka tab Transaksi pada akun tanpa transaksi. | Empty state tampil. Daftar kosong. Tidak ada error. | Read-only | Akun tanpa transaksi |
| T2 | Tambah pemasukan | Klik tombol +. Pilih Pemasukan, kategori, nominal 1.000.000, keterangan, tanggal hari ini. Simpan. | Toast sukses. Baris baru muncul. Total pemasukan dan saldo bertambah. | Write | Akun uji |
| T3 | Tambah pengeluaran + petunjuk nominal | Klik +. Ketik nominal 150000. Amati teks di bawah kolom nominal. Simpan sebagai pengeluaran. | Petunjuk menampilkan format Rupiah. Setelah simpan, form reset dan petunjuk kosong. | Write | Akun uji |
| T4 | Validasi form transaksi | Simpan dengan keterangan kosong. Lalu simpan dengan nominal 0, lalu nominal negatif. | Toast error muncul. Fokus pindah ke kolom bermasalah. Tidak ada data tersimpan. | Read-only | Akun uji |
| T5 | Edit transaksi | Klik edit pada baris uji. Ubah nominal dan kategori. Simpan. | Data berubah di daftar, total ikut berubah, tombol batal edit hilang. | Write | Transaksi uji dari T2/T3 |
| T6 | Batalkan hapus | Klik hapus pada baris uji. Pada dialog konfirmasi, klik Batal. | Dialog tertutup. Data tetap ada. | Read-only | Transaksi uji |
| T7 | ⚠ Hapus lalu undo | Klik hapus, konfirmasi, lalu klik Undo pada toast. | Baris hilang lalu kembali. Total pulih. | Destructive | Transaksi uji |
| T8 | ⚠ Hapus permanen | Klik hapus, konfirmasi, biarkan toast habis. Reload halaman. | Baris tetap hilang setelah reload. | Destructive | Transaksi uji |
| T9 | Search, sort, pagination | Buat minimal 10 transaksi uji. Ketik kata kunci. Ubah sort. Pindah halaman. | Hasil sesuai kata kunci dan sort. Pagination menampilkan halaman benar. | Read-only | Minimal 10 transaksi uji |
| T10 | Preset tanggal | Klik Hari ini, 7 hari, Bulan ini, Bulan lalu, Semua. | Rentang tanggal terisi benar. Hanya satu tombol preset aktif. | Read-only | Transaksi uji |
| T11 | Hapus pencarian dan reset filter | Ketik pencarian, klik tombol hapus pencarian. Lalu ubah beberapa filter dan klik Reset filter. Cari kata yang tidak ada, lalu klik reset pada status tanpa hasil. | Pencarian dan filter kembali ke awal. Tombol All aktif. Status tanpa hasil hilang. | Read-only | Transaksi uji |
| T12 | Ringkasan pengeluaran harian | Pilih preset Hari ini. Amati ringkasan harian. | Angka ringkasan sama dengan jumlah pengeluaran hari ini. | Read-only | Pengeluaran hari ini |

---

## 3. Budgets
Prasyarat: akun uji. Gunakan kategori uji, bukan kategori dengan data penting.

| ID | Skenario | Langkah | Hasil yang diharapkan | Risiko | Prasyarat |
|---|---|---|---|---|---|
| B1 | Tampilan anggaran | Buka tab Anggaran. | Daftar kategori, batas, terpakai, sisa, dan total tampil. Tidak ada error. | Read-only | Akun uji |
| B2 | Set batas anggaran | Isi batas pada satu kategori uji. Tunggu simpan. | Nilai tersimpan. Terpakai dan sisa dihitung dari transaksi bulan aktif. | Write | Akun uji |
| B3 | Hapus batas kategori | Set batas kategori uji menjadi 0. | Kategori kembali tanpa batas. Total anggaran ikut menyesuaikan. | Write | Batas dari B2 |
| B4 | Ganti bulan anggaran | Ubah bulan pada month picker ke bulan lalu, lalu kembali. | Batas dan terpakai mengikuti bulan yang dipilih. | Read-only | Data uji di lebih dari satu bulan (opsional) |
| B5 | Kompatibilitas data lama | Buka akun yang masih memakai struktur `limits`, bila tersedia. | Batas lama tetap terbaca dan tidak hilang. | Read-only | Akun/data dengan struktur `limits`; lewati bila tidak ada |
| B6 | Angka terpakai mengikuti transaksi | Tambah pengeluaran pada kategori yang punya batas. Buka tab Anggaran. | Terpakai dan sisa berubah sesuai transaksi baru. | Read-only | Batas dari B2 + transaksi uji |

---

## 4. Goals & Contributions
Prasyarat: akun uji.

| ID | Skenario | Langkah | Hasil yang diharapkan | Risiko | Prasyarat |
|---|---|---|---|---|---|
| G1 | Buat goal | Isi nama, nominal target, tenggat, catatan. Simpan. | Kartu goal muncul. Total target dan progres tampil. | Write | Akun uji |
| G2 | Validasi form goal | Simpan dengan nama kosong. Lalu simpan dengan nominal 0 dan nominal negatif. | Toast error. Tidak ada goal tersimpan. | Read-only | Akun uji |
| G3 | Edit goal dan batal edit | Klik edit pada goal uji. Ubah nominal. Klik batal, lalu edit lagi dan simpan. | Batal mengembalikan form kosong. Simpan memperbarui kartu. | Write | Goal dari G1 |
| G4 | Tambah kontribusi | Klik "Tambah tabungan". Isi nominal 250000 dan tanggal. Simpan. | Kontribusi masuk daftar. Progres dan sisa berubah. | Write | Goal dari G1 |
| G5 | Edit kontribusi | Klik edit pada kontribusi uji. Ubah nominal. Simpan. | Nominal berubah. Progres dan total terkumpul ikut berubah. | Write | Kontribusi dari G4 |
| G6 | ⚠ Hapus kontribusi | Klik hapus pada kontribusi uji. Konfirmasi. | Kontribusi hilang. Progres berkurang. | Destructive | Kontribusi dari G4 |
| G7 | ⚠ Hapus goal beserta kontribusi | Klik hapus pada goal uji yang punya kontribusi. Konfirmasi. | Goal dan seluruh kontribusinya hilang. Total target berkurang. | Destructive | Goal dengan kontribusi |
| G8 | Validasi form kontribusi | Simpan kontribusi dengan nominal kosong. Lalu dengan nominal 0. Lalu tanpa tanggal. | Toast error. Tidak ada kontribusi tersimpan. | Read-only | Goal dari G1 |

---

## 5. Dashboard & Analytics
Prasyarat: akun uji berisi beberapa transaksi dan minimal satu goal.

| ID | Skenario | Langkah | Hasil yang diharapkan | Risiko | Prasyarat |
|---|---|---|---|---|---|
| D1 | Total saldo, pemasukan, pengeluaran | Bandingkan angka dashboard dengan isi daftar transaksi. | Angka cocok dengan data uji. | Read-only | Transaksi uji |
| D2 | Chart tampil dan berubah | Buka tab Analitik. Tambah satu transaksi. Kembali ke Analitik. | Chart tergambar. Data chart berubah setelah transaksi baru. | Read-only | Transaksi uji |
| D3 | Chart resize saat pindah tab | Pindah antara tab Transaksi dan Analitik beberapa kali. | Chart menyesuaikan ukuran. Tidak ada chart kosong atau bertumpuk. | Read-only | Transaksi uji |
| D4 | Toggle privasi nominal | Klik tombol mata. Klik lagi. | Nominal tersembunyi lalu tampil kembali. Ikon dan label ikut berubah. | Read-only | Akun uji |
| D5 | Recent dan insights | Amati daftar transaksi terbaru dan kartu insight. | Data terbaru tampil. Insight sesuai data uji. | Read-only | Transaksi uji |
| D6 | Animasi angka dan reduced motion | Aktifkan "reduce motion" di OS/browser. Reload. Bandingkan dengan mode normal. | Mode normal memakai animasi count-up. Mode reduce motion menampilkan angka langsung. | Read-only | Transaksi uji |

---

## 6. UI, Accessibility & Responsive

| ID | Skenario | Langkah | Hasil yang diharapkan | Risiko | Prasyarat |
|---|---|---|---|---|---|
| U1 | Navigasi desktop dan tab | Klik semua item navigasi desktop dan tab. | View dan tab berpindah. Hanya satu item bertanda aktif. | Read-only | Login |
| U2 | Tampilan mobile | Set viewport ke 360×740. Buka navigasi bawah, form, dan tab. | Layout tidak terpotong. Navigasi bawah bisa dipakai. Form bisa diisi. | Read-only | Login |
| U3 | Panel transaksi | Buka panel +. Tekan Tab beberapa kali. Tekan Escape. Buka lagi, klik latar. | Fokus tidak masuk ke latar. Escape dan klik latar menutup panel. Fokus kembali ke tombol +. | Read-only | Login |
| U4 | Dialog hapus transaksi | Klik hapus. Tekan Tab. Tekan Escape. Buka lagi dan klik Batal. | Fokus terkurung di dialog. Escape dan Batal menutup. Fokus kembali ke pemicu. | Read-only | Transaksi uji |
| U5 | Toast | Picu toast sukses dan toast error. | Toast muncul di posisi yang benar, terbaca, lalu hilang sendiri. | Read-only | Login |
| U6 | Urutan fokus dan ARIA | Telusuri layar utama dengan Tab saja. Periksa atribut `aria-label` pada tombol ikon. | Urutan fokus masuk akal. Setiap tombol ikon punya label. | Read-only | Login |

---

## 7. Error Handling & Recovery

| ID | Skenario | Langkah | Hasil yang diharapkan | Risiko | Prasyarat |
|---|---|---|---|---|---|
| E1 | Gagal muat data dan retry | Matikan jaringan, reload. Nyalakan jaringan, klik tombol Retry. | Status gagal muat tampil. Retry memuat ulang data tanpa toast ganda. | Read-only | DevTools offline mode |
| E2 | Pesan error login | Coba login dengan password salah, lalu email tidak valid. | Pesan error jelas dan sesuai. Tidak ada error mentah di layar. | Read-only | Akun uji |
| E3 | Error Google Sign-In | Blokir popup, lalu coba Google Sign-In. Bila memungkinkan, uji domain tidak diizinkan. | Pesan error sesuai kasus. Aplikasi tidak macet. | Read-only | Persetujuan pengguna |
| E4 | Tab kembali aktif | Pindah ke tab lain, tunggu beberapa detik, kembali ke aplikasi. | Tanggal otomatis dan ringkasan diperbarui. Tidak ada render ganda. | Read-only | Login |
| E5 | Empty state dan no-results state | Lihat akun tanpa data. Lalu cari kata yang tidak ada. | Empty state dan no-results state tampil berbeda dan punya tombol reset. | Read-only | Akun tanpa data |

---

## 8. Export

| ID | Skenario | Langkah | Hasil yang diharapkan | Risiko | Prasyarat |
|---|---|---|---|---|---|
| X1 | Export semua transaksi | Klik tombol export pada keadaan filter kosong. Buka file CSV. | File terunduh. Header `Tanggal,Tipe,Kategori,Deskripsi,Nominal`. Semua transaksi ada. | Read-only | Transaksi uji |
| X2 | Export dengan filter aktif | Aktifkan filter dan pencarian, lalu export. | File hanya berisi transaksi yang lolos filter. Jumlahnya sama dengan jumlah baris di layar. | Read-only | Transaksi uji |
| X3 | Export tanpa data | Kosongkan filter sehingga tidak ada transaksi, lalu klik export. | Toast info "Tidak ada transaksi untuk diekspor.". Tidak ada file terunduh. | Read-only | Akun tanpa transaksi atau filter kosong |

---

## 9. Skenario yang memerlukan akun kedua
- **A7** — Isolasi data antar-akun.
- **A8** — Ganti akun berulang.

Tidak ada skenario lain yang wajib memakai akun kedua. Bila akun kedua tidak tersedia, tandai A7 dan A8 sebagai **Blocked** pada catatan eksekusi, bukan Pass.

---

## 10. Skenario destructive (tidak dapat dipulihkan)
Jalankan paling akhir, dan hanya pada data uji yang dibuat pada sesi testing ini. Tabel ini hanya daftar rujukan, bukan skenario tambahan.

| ID | Data yang hilang |
|---|---|
| T7 | Transaksi (dihapus, lalu dipulihkan lewat Undo; bila toast habis, data hilang permanen) |
| T8 | Transaksi |
| G6 | Kontribusi goal |
| G7 | Goal beserta seluruh kontribusinya |

Catatan: Undo hanya berlaku selama toast masih tampil. Setelah reload, data yang terhapus tidak bisa dikembalikan dari aplikasi.

---

## 11. Test execution record
Salin tabel ini per sesi pengujian. Jangan mengubah kode aplikasi untuk mencatat hasil.

### Lingkungan
| Item | Isi |
|---|---|
| Tanggal | |
| Penguji | |
| Browser dan versi | |
| Ukuran viewport | |
| Branch / commit | |
| Server lokal (port) | |
| Akun uji (email) | |

### Hasil
| ID | Hasil (Pass / Fail / Blocked / Skip) | Catatan | Bukti (screenshot/log) |
|---|---|---|---|
| A1 | | | |
| A2 | | | |
| A3 | | | |
| A4 | | | |
| A5 | | | |
| A6 | | | |
| A7 | | | |
| A8 | | | |
| T1 | | | |
| T2 | | | |
| T3 | | | |
| T4 | | | |
| T5 | | | |
| T6 | | | |
| T7 | | | |
| T8 | | | |
| T9 | | | |
| T10 | | | |
| T11 | | | |
| T12 | | | |
| B1 | | | |
| B2 | | | |
| B3 | | | |
| B4 | | | |
| B5 | | | |
| B6 | | | |
| G1 | | | |
| G2 | | | |
| G3 | | | |
| G4 | | | |
| G5 | | | |
| G6 | | | |
| G7 | | | |
| G8 | | | |
| D1 | | | |
| D2 | | | |
| D3 | | | |
| D4 | | | |
| D5 | | | |
| D6 | | | |
| U1 | | | |
| U2 | | | |
| U3 | | | |
| U4 | | | |
| U5 | | | |
| U6 | | | |
| E1 | | | |
| E2 | | | |
| E3 | | | |
| E4 | | | |
| E5 | | | |
| X1 | | | |
| X2 | | | |
| X3 | | | |

### Ringkasan sesi
| Item | Jumlah |
|---|---|
| Total skenario | 54 |
| Pass | |
| Fail | |
| Blocked | |
| Skip | |

Aturan penutupan: semua skenario **Destructive** harus berstatus Pass atau Skip dengan alasan tertulis. Skenario **Blocked** tidak dihitung sebagai lulus.
