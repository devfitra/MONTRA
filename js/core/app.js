// ==========================================
// MONTRA 2.0 - APPLICATION BOOTSTRAP (SCAFFOLDING)
// ==========================================
// File ini disiapkan sebagai calon entry point utama aplikasi MONTRA (Milestone 5).
// Pada Tahap 16B, file ini masih berstatus INERT (belum aktif dan belum dipanggil oleh index.html).

let isAppInitialized = false;

/**
 * Memastikan eksekusi fungsi callback menunggu DOM selesai dimuat (DOM ready).
 * @param {Function} callback
 */
export function onDomReady(callback) {
  if (typeof document === "undefined") return;
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => callback(), {
      once: true,
    });
  } else {
    callback();
  }
}

/**
 * Entry point inisialisasi aplikasi MONTRA.
 * Dilengkapi dengan guard idempotensi agar tidak dapat dieksekusi lebih dari satu kali.
 * @param {Object} [options={}]
 * @returns {boolean} Status inisialisasi (true jika berhasil pertama kali, false jika sudah pernah diinisialisasi).
 */
export function initApp(options = {}) {
  if (isAppInitialized) {
    console.warn("[MONTRA] initApp() diabaikan: aplikasi sudah diinisialisasi.");
    return false;
  }

  isAppInitialized = true;

  // Placeholder untuk integrasi bertahap pada tahap-tahap Milestone 5 berikutnya:
  // - Inisialisasi platform & konfigurasi
  // - Inisialisasi DOM adapters & UI event wiring
  // - Pendaftaran global window bridges
  // - Pendaftaran auth lifecycle observer
  // - Orkestrasi listener data Firestore

  return true;
}

/**
 * Helper untuk memeriksa status inisialisasi aplikasi.
 * @returns {boolean}
 */
export function isInitialized() {
  return isAppInitialized;
}

/**
 * Helper pengujian/reset untuk keperluan testing terisolasi jika dibutuhkan.
 * @private
 */
export function _resetInitStateForTesting() {
  isAppInitialized = false;
}
