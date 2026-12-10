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

/**
 * Menghitung total pemasukan dan pengeluaran bulan ringkasan, plus saldo
 * seluruh transaksi. Fungsi murni: hanya membaca data, tanpa DOM atau state.
 *
 * @param {Object} dependencies
 * @param {Array<Object>} dependencies.transactions - Seluruh transaksi
 * @param {Array<Object>} dependencies.summaryTransactions - Transaksi bulan ringkasan
 * @returns {{ totalIncome: number, totalExpense: number, balance: number, allTimeBalance: number }}
 */
export function calculateTransactionTotals({
  transactions,
  summaryTransactions,
}) {
  let totalIncome = 0;
  let totalExpense = 0;

  summaryTransactions.forEach((tx) => {
    if (tx.type === "income") totalIncome += Number(tx.amount) || 0;
    if (tx.type === "expense") totalExpense += Number(tx.amount) || 0;
  });

  const balance = totalIncome - totalExpense;
  // Saldo keseluruhan selalu dihitung dari seluruh transaksi, tidak terpengaruh filter bulan.
  const allTimeBalance = transactions.reduce((sum, tx) => {
    const amount = Number(tx.amount) || 0;
    return (
      sum +
      (tx.type === "income"
        ? amount
        : tx.type === "expense"
          ? -amount
          : 0)
    );
  }, 0);

  return { totalIncome, totalExpense, balance, allTimeBalance };
}
