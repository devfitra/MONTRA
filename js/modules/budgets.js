let budgetListenerGeneration = 0;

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
