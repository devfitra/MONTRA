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
