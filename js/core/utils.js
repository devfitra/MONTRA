
// ==========================================
// MONTRA 2.0 - SHARED UTILITIES
// ==========================================

// Format nominal menjadi Rupiah
export function formatRupiah(amount) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

// Format angka Rupiah untuk sumbu grafik
export function axisRupiah(value) {
  const number = Number(value) || 0;

  if (Math.abs(number) >= 1000000) {
    return `Rp${(number / 1000000).toFixed(1)}jt`;
  }

  if (Math.abs(number) >= 1000) {
    return `Rp${(number / 1000).toFixed(0)}rb`;
  }

  return `Rp${number}`;
}

// Mencegah karakter HTML berbahaya ditampilkan sebagai markup
export function esc(value) {
  return String(value ?? "").replace(
    /[&<>"']/g,
    (character) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[character],
  );
}

// Mengubah kode error Firebase Authentication menjadi pesan
// yang lebih mudah dipahami pengguna
export function authErrorMessage(error) {
  const code = error?.code || "";

  const messages = {
    "auth/invalid-credential": "Email atau password salah.",
    "auth/wrong-password": "Email atau password salah.",
    "auth/user-not-found": "Email atau password salah.",
    "auth/invalid-email": "Format email tidak valid.",
    "auth/missing-password": "Password belum diisi.",
    "auth/user-disabled": "Akun ini dinonaktifkan.",
    "auth/too-many-requests":
      "Terlalu banyak percobaan. Coba lagi beberapa menit lagi.",
    "auth/network-request-failed":
      "Tidak ada koneksi internet. Periksa jaringan Anda.",
    "auth/email-already-in-use":
      "Email sudah terdaftar. Silakan masuk.",
    "auth/weak-password":
      "Password terlalu lemah. Gunakan minimal 6 karakter.",
    "auth/operation-not-allowed":
      "Metode masuk ini belum diaktifkan di Firebase.",
    "auth/unauthorized-domain":
      "Domain situs ini belum diizinkan di Firebase (Authentication > Settings > Authorized domains).",
    "auth/popup-blocked":
      "Pop-up diblokir browser. Izinkan pop-up lalu coba lagi.",
    "auth/account-exists-with-different-credential":
      "Email ini sudah terdaftar dengan cara masuk lain. Masuk dengan email dan password.",
  };

  return messages[code] || "Terjadi kesalahan. Silakan coba lagi.";
}
