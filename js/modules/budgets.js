let budgetListenerGeneration = 0;

/**
 * Menyimpan batas anggaran satu kategori untuk bulan aktif.
 * User, UID, generation sesi, dan month key diambil sekali di awal,
 * sehingga transaksi tidak berpindah akun atau bulan setelah await.
 *
 * @param {string} cat - Nama kategori anggaran
 * @param {number} val - Batas baru; nilai <= 0 menghapus kategori dari bulan itu
 * @param {Object} dependencies
 * @param {Object} dependencies.db - Instance Firestore
 * @param {Function} dependencies.budgetDoc - Pembuat referensi dokumen anggaran
 * @param {Function} dependencies.runTransaction - Firestore runTransaction
 * @param {Function} dependencies.serverTimestamp - Firestore serverTimestamp
 * @param {Function} dependencies.getBudgetLimits - Pengambil limit satu bulan
 * @param {Function} dependencies.getCurrentUser - Pengambil user saat ini
 * @param {Function} dependencies.getBudgetMonthKey - Pengambil bulan aktif
 * @param {Function} dependencies.getSessionGeneration - Pengambil generation sesi
 * @param {Function} dependencies.showToast - Penampil notifikasi
 * @param {Function} dependencies.formatBudgetMonth - Formatter nama bulan
 * @param {Function} dependencies.logError - Pencatat error
 * @returns {Promise<void>}
 */
export async function saveBudget(
  cat,
  val,
  {
    db,
    budgetDoc,
    runTransaction,
    serverTimestamp,
    getBudgetLimits,
    getCurrentUser,
    getBudgetMonthKey,
    getSessionGeneration,
    showToast,
    formatBudgetMonth,
    logError,
  },
) {
  const operationUser = getCurrentUser();
  if (!operationUser?.uid) return;
  const ownerUid = operationUser.uid;
  const operationSessionGeneration = getSessionGeneration();
  const monthKey = getBudgetMonthKey();
  const category = cat;
  const safeVal = Math.max(0, Number(val) || 0);
  const budgetRef = budgetDoc(ownerUid);
  const isOperationSessionCurrent = () =>
    getSessionGeneration() === operationSessionGeneration &&
    getCurrentUser()?.uid === ownerUid;
  try {
    await runTransaction(db, async (transaction) => {
      const snapshot = await transaction.get(budgetRef);
      const currentData = snapshot.exists() ? snapshot.data() : {};
      const monthlyLimits = { ...(currentData.monthlyLimits || {}) };
      const limitsForMonth = {
        ...getBudgetLimits(currentData, monthKey),
      };
      if (safeVal > 0) limitsForMonth[category] = safeVal;
      else delete limitsForMonth[category];
      monthlyLimits[monthKey] = limitsForMonth;

      transaction.set(budgetRef, {
        ...currentData,
        limits: currentData.limits || {},
        monthlyLimits,
        updatedAt: serverTimestamp(),
      });
    });
    if (!isOperationSessionCurrent()) return;
    showToast(
      safeVal > 0
        ? `Anggaran ${category} untuk ${formatBudgetMonth(monthKey)} disimpan.`
        : `Anggaran ${category} dihapus dari periode ini.`,
      "success",
    );
  } catch (e) {
    logError("Budget Save Error:", e);
    if (isOperationSessionCurrent())
      showToast("Gagal menyimpan anggaran.", "error");
  }
}

export function startBudgetListener(userId, {
  db,
  appId,
  doc,
  onSnapshot,
  setBudgets,
  getUnsubscribe,
  setUnsubscribe,
  renderBudget,
  showToast,
  logError,
  showRetryButton,
}) {
  const budgetDocument = doc(
    db,
    "artifacts",
    appId,
    "users",
    userId,
    "settings",
    "budgets",
  );

  const generation = ++budgetListenerGeneration;
  const previousUnsubscribe = getUnsubscribe();
  setUnsubscribe(null);
  if (previousUnsubscribe) previousUnsubscribe();

  const isActive = () => budgetListenerGeneration === generation;
  const unsubscribeFromFirestore = onSnapshot(
    budgetDocument,
    (snapshot) => {
      if (!isActive()) return;

      const budgets = snapshot.exists() ? snapshot.data() : {};
      if (!budgets.limits) budgets.limits = {};
      if (!budgets.monthlyLimits) budgets.monthlyLimits = {};
      setBudgets(budgets);
      renderBudget();
    },
    (error) => {
      if (!isActive()) return;

      logError("Budget Error:", error);
      showToast("Gagal memuat anggaran.", "error");
      showRetryButton();
    },
  );

  let stopped = false;
  const unsubscribe = () => {
    if (stopped) return;
    stopped = true;

    if (getUnsubscribe() === unsubscribe) {
      budgetListenerGeneration += 1;
      setUnsubscribe(null);
    }

    unsubscribeFromFirestore();
  };

  setUnsubscribe(unsubscribe);
  return unsubscribe;
}

/**
 * State rollover bulan anggaran. Variabel ini privat untuk modul ini.
 * Nilai awal diambil dari month key saat pemakaian pertama,
 * bukan saat modul diimpor.
 */
let automaticBudgetMonthKey = null;
let budgetMonthWasChangedManually = false;

function ensureAutomaticBudgetMonthInitialized(getBudgetMonthKey) {
  if (automaticBudgetMonthKey === null) {
    automaticBudgetMonthKey = getBudgetMonthKey();
  }
}

/**
 * Memindahkan bulan anggaran otomatis ke bulan berjalan bila pengguna
 * belum memilih bulan secara manual dan bulan aktif masih sama dengan
 * bulan otomatis sebelumnya.
 *
 * @param {Object} dependencies
 * @param {Function} dependencies.localDateString - Pengambil tanggal lokal (YYYY-MM-DD)
 * @param {Function} dependencies.getBudgetMonthKey - Pengambil bulan anggaran aktif
 * @param {Function} dependencies.setBudgetMonthKey - Penyimpan bulan anggaran aktif
 * @returns {boolean} true bila bulan anggaran berubah
 */
export function updateAutomaticBudgetMonth({
  localDateString,
  getBudgetMonthKey,
  setBudgetMonthKey,
}) {
  ensureAutomaticBudgetMonthInitialized(getBudgetMonthKey);
  const currentMonth = localDateString().slice(0, 7);
  if (
    !budgetMonthWasChangedManually &&
    automaticBudgetMonthKey &&
    getBudgetMonthKey() === automaticBudgetMonthKey &&
    automaticBudgetMonthKey !== currentMonth
  ) {
    setBudgetMonthKey(currentMonth);
    automaticBudgetMonthKey = currentMonth;
    return true;
  }
  return false;
}

/**
 * Menandai bahwa pengguna memilih bulan anggaran secara manual.
 * Trackers diinisialisasi lebih dulu dengan bulan lama, sehingga pilihan
 * manual tidak dianggap sebagai bulan otomatis.
 *
 * @param {Object} dependencies
 * @param {Function} dependencies.getBudgetMonthKey - Pengambil bulan anggaran aktif sebelum pilihan manual diterapkan
 */
export function markBudgetMonthChangedManually({ getBudgetMonthKey }) {
  ensureAutomaticBudgetMonthInitialized(getBudgetMonthKey);
  budgetMonthWasChangedManually = true;
}

/**
 * Mengembalikan bulan anggaran ke bulan berjalan saat akun berganti.
 *
 * @param {Object} dependencies
 * @param {Function} dependencies.localDateString - Pengambil tanggal lokal (YYYY-MM-DD)
 * @param {Function} dependencies.setBudgetMonthKey - Penyimpan bulan anggaran aktif
 */
export function resetBudgetMonthForAccountChange({
  localDateString,
  setBudgetMonthKey,
}) {
  const currentMonth = localDateString().slice(0, 7);
  setBudgetMonthKey(currentMonth);
  automaticBudgetMonthKey = currentMonth;
  budgetMonthWasChangedManually = false;
}
