// ==========================================
// MONTRA 2.0 - VIEW & TAB NAVIGATION CONTROLLER
// ==========================================

const CLASS_TAB_ACTIVE =
  "flex items-center gap-2 px-5 py-2 rounded-lg text-xs md:text-sm font-semibold bg-white text-blue-600 shadow-sm transition-all";
const CLASS_TAB_INACTIVE =
  "flex items-center gap-2 px-5 py-2 rounded-lg text-xs md:text-sm font-semibold text-slate-500 hover:text-slate-800 transition-all";

/**
 * Membuat controller navigasi view dan tab untuk aplikasi MONTRA.
 * Menggunakan prinsip Dependency Injection tanpa mengimpor state/DOM global secara langsung.
 *
 * @param {Object} options
 * @param {Object} options.state - State aplikasi (minimal memiliki properti activeTab)
 * @param {Object} options.elements - Kumpulan elemen DOM yang dikendalikan navigasi
 * @param {HTMLElement} options.elements.appScreen - Elemen container utama (#app-screen)
 * @param {HTMLElement} options.elements.tabBtnTransactions - Tombol tab transaksi desktop
 * @param {HTMLElement} options.elements.tabBtnAnalytics - Tombol tab analitik desktop
 * @param {HTMLElement} options.elements.tabContentTransactions - Kontainer konten transaksi
 * @param {HTMLElement} options.elements.tabContentAnalytics - Kontainer konten analitik
 * @param {Function} [options.elements.getDesktopNavMap] - Fungsi pengembali map tombol navigasi desktop
 * @param {Function} [options.elements.getBottomNavItems] - Fungsi pengembali NodeList tombol navigasi bawah
 * @param {Function} [options.onChartResize] - Callback untuk resize Chart.js setelah tab analitik aktif
 * @param {Function} [options.scrollToTop] - Fungsi scroll to top (default: smooth scroll)
 * @returns {Object} Controller objek berisi fungsi switchTab dan setView
 */
export function createNavigationController({
  state,
  elements,
  onChartResize,
  scrollToTop = () => {
    if (typeof window !== "undefined" && window.scrollTo) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  },
} = {}) {
  if (!state) {
    throw new Error("[NavigationController] State harus disediakan.");
  }
  if (!elements) {
    throw new Error("[NavigationController] Elemen DOM harus disediakan.");
  }

  function switchTab(tabName) {
    state.activeTab = tabName;

    const {
      tabBtnTransactions,
      tabBtnAnalytics,
      tabContentTransactions,
      tabContentAnalytics,
    } = elements;

    if (tabName === "transactions") {
      if (tabBtnTransactions) tabBtnTransactions.className = CLASS_TAB_ACTIVE;
      if (tabBtnAnalytics) tabBtnAnalytics.className = CLASS_TAB_INACTIVE;
      if (tabContentTransactions)
        tabContentTransactions.classList.remove("hide");
      if (tabContentAnalytics) tabContentAnalytics.classList.add("hide");
    } else {
      if (tabBtnAnalytics) tabBtnAnalytics.className = CLASS_TAB_ACTIVE;
      if (tabBtnTransactions) tabBtnTransactions.className = CLASS_TAB_INACTIVE;
      if (tabContentTransactions) tabContentTransactions.classList.add("hide");
      if (tabContentAnalytics) tabContentAnalytics.classList.remove("hide");

      setTimeout(() => {
        if (typeof onChartResize === "function") {
          onChartResize();
        }
      }, 50);
    }
  }

  function setView(view) {
    const { appScreen, getDesktopNavMap, getBottomNavItems } = elements;

    if (appScreen) {
      appScreen.dataset.view = view;
    }

    switchTab(view === "analytics" ? "analytics" : "transactions");

    const desktopMap =
      typeof getDesktopNavMap === "function" ? getDesktopNavMap() : {};
    Object.entries(desktopMap).forEach(([k, b]) => {
      if (!b) return;
      b.className = k === view ? CLASS_TAB_ACTIVE : CLASS_TAB_INACTIVE;
      b.setAttribute("aria-current", k === view ? "page" : "false");
    });

    const bottomNavItems =
      typeof getBottomNavItems === "function" ? getBottomNavItems() : [];

    if (bottomNavItems && bottomNavItems.forEach) {
      bottomNavItems.forEach((b) => {
        const act = b.dataset?.viewGo === view;
        b.classList.toggle("active", act);
        b.setAttribute("aria-current", act ? "page" : "false");
      });
    }

    if (typeof scrollToTop === "function") {
      scrollToTop();
    }
  }

  return {
    switchTab,
    setView,
  };
}
