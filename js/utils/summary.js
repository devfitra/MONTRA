export function getSummaryMonthTransactions(
  transactions,
  selectedMonth,
  fallbackMonth,
) {
  const month = selectedMonth || fallbackMonth;
  return transactions.filter(
    (tx) => (tx.date || "").slice(0, 7) === month,
  );
}
