export function getBudgetLimits(budgets, monthKey) {
  const monthly = budgets.monthlyLimits?.[monthKey];
  return monthly && typeof monthly === "object"
    ? monthly
    : budgets.limits || {};
}

export function calculateBudgetSummary({
  transactions,
  monthKey,
  limits,
  expenseCategories,
}) {
  const spent = {};
  transactions.forEach((transaction) => {
    if (
      transaction.type === "expense" &&
      String(transaction.date || "").startsWith(monthKey)
    ) {
      const category = transaction.category || "Lainnya";
      spent[category] =
        (spent[category] || 0) + (Number(transaction.amount) || 0);
    }
  });

  let totalLimit = 0,
    totalSpent = 0,
    allSpent = 0,
    over = 0,
    warn = 0,
    configured = 0;

  const categoryStats = expenseCategories.map((category) => {
    const limit = Number(limits[category]) || 0;
    const categorySpent = spent[category] || 0;
    const percentage = limit > 0 ? (categorySpent / limit) * 100 : 0;

    allSpent += categorySpent;
    if (limit > 0) {
      configured++;
      totalLimit += limit;
      totalSpent += categorySpent;
      if (percentage >= 100) over++;
      else if (percentage >= 80) warn++;
    }

    const state = !limit
      ? "none"
      : percentage >= 100
        ? "over"
        : percentage >= 80
          ? "warn"
          : "ok";

    return {
      category,
      limit,
      spent: categorySpent,
      percentage,
      state,
    };
  });

  const unplanned = expenseCategories.reduce(
    (sum, category) =>
      sum + (!(Number(limits[category]) > 0) ? spent[category] || 0 : 0),
    0,
  );
  const remaining = totalLimit - totalSpent;
  const pctTotal = totalLimit > 0 ? (totalSpent / totalLimit) * 100 : 0;

  return {
    spent,
    categoryStats,
    totalLimit,
    totalSpent,
    allSpent,
    over,
    warn,
    configured,
    unplanned,
    remaining,
    pctTotal,
  };
}
