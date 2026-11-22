# Target architecture

```text
index.html
  ├── css/
  │   ├── tokens.css
  │   ├── base.css
  │   ├── layout.css
  │   ├── components.css
  │   └── responsive.css
  └── js/
      ├── app.js
      ├── core/
      │   ├── state.js
      │   ├── dom.js
      │   └── utils.js
      ├── firebase/
      │   ├── config.js
      │   ├── client.js
      │   ├── auth.js
      │   └── firestore.js
      ├── components/
      └── modules/
          ├── dashboard/
          ├── transactions/
          ├── budgets/
          ├── goals/
          ├── analytics/
          └── settings/
```

## Kontrak modul
- `firebase/client.js`: membuat dan mengekspor `app`, `auth`, `db`.
- `firebase/auth.js`: operasi autentikasi; tidak mengatur tampilan.
- `firebase/firestore.js`: operasi baca/tulis; tidak mengakses elemen DOM.
- `core/state.js`: state aplikasi bersama dengan API yang eksplisit.
- `core/utils.js`: fungsi murni tanpa efek samping.
- `modules/*`: logika fitur; menerima dependensi melalui import atau parameter, bukan mengandalkan variabel global tersembunyi.
- `app.js`: bootstrap dan menghubungkan modul.

Jangan membuat `state.js` sebagai tempat semua hal ditumpuk. State bersama hanya untuk nilai yang benar-benar perlu dibagikan.

## Perkembangan Struktur Aktual (Pasca Milestone 4)

Selama implementasi Milestone 4 (Tahap 15), pembagian modul disempurnakan dengan memisahkan utilitas murni dan fungsi rendering visual agar fitur (`js/modules/`) tetap fokus pada domain logic dan manajemen data:

- `js/utils/`: Utilitas dan helper murni tanpa efek samping DOM (mis. `budget.js`, `categories.js`, `formatters.js`, `goals.js`, `summary.js`).
- `js/renderers/`: Fungsi rendering UI murni yang menerima elemen DOM dan data via parameter (mis. `budget.js`, `charts.js`, `dashboard.js`, `goals.js`, `toast.js`, `transactions.js`).
- `js/modules/`: Logika alur fitur, operasi domain, dan listener Firestore (`transactions.js`, `budgets.js`, `goals.js`).
- `index.html`: Berperan aktif sebagai entry point, integration layer, DOM adapter, dan auth lifecycle coordinator.
- `js/core/app.js`: Disiapkan sebagai target entry point terpadu pada **Milestone 5 (Bootstrap)**.

### Catatan Hasil Audit Konsolidasi Tahap 15 (15J-AF)
- Seluruh 21 file JavaScript lolos validasi sintaksis.
- Graf dependensi modul menunjukkan 0 siklus (circular dependencies).
- Kontrak import/export konsisten tanpa referensi rusak.
- Seluruh fungsi tersisa di `index.html` dikonfirmasi sebagai integration layer dan dipertahankan hingga Milestone 5.
