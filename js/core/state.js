
// ==========================================
// MONTRA 2.0 - CENTRAL APPLICATION STATE
// ==========================================

// Menyimpan data dan kondisi utama aplikasi.
export const state = {
  // Autentikasi
  currentUser: null,

  // Transaksi
  unsubscribeFirestore: null,
  allTransactions: [],
  editingTxId: null,
  deletingTxId: null,

  // Navigasi
  activeTab: "transactions",

  // Pagination
  currentPage: 1,

  // Filter transaksi
  filters: {
    search: "",
    type: "all",
    category: "all",
    dateStart: "",
    dateEnd: "",
    sort: "date-desc",
  },
};

// Konfigurasi pagination
export const ITEMS_PER_PAGE = 8;
