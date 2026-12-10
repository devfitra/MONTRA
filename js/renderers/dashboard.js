export function renderInsights({
  container,
  totalIncome,
  totalExpense,
  transactions,
  formatRupiah,
  esc,
}) {
  if (!container) return;

  let savingsRatio =
    totalIncome > 0
      ? ((totalIncome - totalExpense) / totalIncome) * 100
      : 0;
  if (savingsRatio < 0) savingsRatio = 0;

  const expenseCategoryTotals = {};
  transactions.forEach((tx) => {
    if (tx.type === "expense") {
      const cat = tx.category || "Lainnya";
      expenseCategoryTotals[cat] =
        (expenseCategoryTotals[cat] || 0) + tx.amount;
    }
  });

  let topExpenseCategory = "Belum Ada";
  let maxExpenseAmount = 0;
  Object.keys(expenseCategoryTotals).forEach((cat) => {
    if (expenseCategoryTotals[cat] > maxExpenseAmount) {
      maxExpenseAmount = expenseCategoryTotals[cat];
      topExpenseCategory = cat;
    }
  });

  container.innerHTML = `
          <!-- Insight 1: Savings Ratio -->
          <div class="p-4 rounded-xl bg-slate-50 border border-slate-100 flex items-start gap-3">
            <div class="w-10 h-10 rounded-lg ${savingsRatio >= 20 ? "bg-emerald-100 text-emerald-600" : "bg-amber-100 text-amber-600"} flex items-center justify-center text-lg shrink-0">
              <i class="fa-solid fa-piggy-bank"></i>
            </div>
            <div>
              <p class="text-xs text-slate-500 font-medium">Rasio Tabungan / Sisa</p>
              <h4 class="text-lg font-bold text-slate-800">${savingsRatio.toFixed(1)}%</h4>
              <p class="text-[11px] text-slate-500 mt-1">
                ${savingsRatio >= 20 ? "Bagus! Anda berhasil menyisihkan >20% dari pemasukan." : "Usahakan menjaga rasio sisa dana minimal 20%."}
              </p>
            </div>
          </div>

          <!-- Insight 2: Highest Expense Category -->
          <div class="p-4 rounded-xl bg-slate-50 border border-slate-100 flex items-start gap-3">
            <div class="w-10 h-10 rounded-lg bg-rose-100 text-rose-600 flex items-center justify-center text-lg shrink-0">
              <i class="fa-solid fa-fire"></i>
            </div>
            <div>
              <p class="text-xs text-slate-500 font-medium">Pengeluaran Terbesar</p>
              <h4 class="text-lg font-bold text-slate-800 truncate">${esc(topExpenseCategory)}</h4>
              <p class="text-[11px] text-slate-500 mt-1">
                Total ${formatRupiah(maxExpenseAmount)} telah dialokasikan ke kategori ini.
              </p>
            </div>
          </div>

          <!-- Insight 3: Financial Recommendation -->
          <div class="p-4 rounded-xl bg-slate-50 border border-slate-100 flex items-start gap-3">
            <div class="w-10 h-10 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center text-lg shrink-0">
              <i class="fa-solid fa-compass"></i>
            </div>
            <div>
              <p class="text-xs text-slate-500 font-medium">Status Arus Kas</p>
              <h4 class="text-lg font-bold ${totalIncome >= totalExpense ? "text-emerald-600" : "text-rose-600"}">
                ${totalIncome >= totalExpense ? "Surplus (Sehat)" : "Defisit (Perlu Evaluasi)"}
              </h4>
              <p class="text-[11px] text-slate-500 mt-1">
                ${totalIncome >= totalExpense ? "Pemasukan Anda mencukupi seluruh kebutuhan." : "Pengeluaran Anda melebihi pemasukan yang ada."}
              </p>
            </div>
          </div>
        `;
}

export function renderSummaryMetrics({
  allTimeBalance,
  balance,
  totalIncome,
  totalExpense,
  selectedMonth,
  elements,
  formatRupiah,
  DateCtor,
}) {
  if (elements.totalBalanceAllTime)
    elements.totalBalanceAllTime.textContent = formatRupiah(allTimeBalance);
  elements.totalBalance.textContent = formatRupiah(balance);
  elements.totalIncome.textContent = formatRupiah(totalIncome);
  elements.totalExpense.textContent = formatRupiah(totalExpense);
  if (elements.balancePeriod && selectedMonth) {
    const [year, month] = selectedMonth.split("-").map(Number);
    elements.balancePeriod.textContent = new DateCtor(
      year,
      month - 1,
      1,
    ).toLocaleDateString("id-ID", { month: "long", year: "numeric" });
  }
}

export function updateDailyExpenseSummary({
  transactions,
  selectedDate,
  totalElement,
  countElement,
  formatRupiah,
}) {
  if (
    selectedDate === undefined ||
    !totalElement ||
    !countElement
  )
    return;

  const dailyExpenses = transactions.filter(
    (tx) => tx.type === "expense" && tx.date === selectedDate,
  );
  const total = dailyExpenses.reduce(
    (sum, tx) => sum + (Number(tx.amount) || 0),
    0,
  );
  totalElement.textContent = formatRupiah(total);
  countElement.textContent = `${dailyExpenses.length} transaksi pengeluaran`;
}

export function renderRecent({
  container,
  transactions,
  categoryConfig,
  formatRupiah,
  onEditTransaction,
  onDeleteTransaction,
  documentRef,
}) {
  if (!container) return;
  container.innerHTML = "";
  if (!transactions.length) {
    const p = documentRef.createElement("p");
    p.className = "mx-recent-empty";
    p.textContent =
      "Belum ada transaksi. Tekan tombol + untuk mencatat yang pertama.";
    container.appendChild(p);
    return;
  }
  transactions.slice(0, 5).forEach((tx) => {
    const inc = tx.type === "income";
    const d = new Date(tx.date + "T00:00:00");
    const when = Number.isNaN(d.getTime())
      ? tx.date
      : d.toLocaleDateString("id-ID", { day: "numeric", month: "short" });
    const row = documentRef.createElement("div");
    row.className = "mx-recent-row " + (inc ? "inc" : "exp");
    const ic = documentRef.createElement("span");
    ic.className = "ic";
    ic.innerHTML = `<i class="fa-solid ${(categoryConfig[tx.category] || categoryConfig["Lainnya"]).icon}"></i>`;
    const txt = documentRef.createElement("div");
    txt.className = "txt";
    const t = documentRef.createElement("b");
    t.textContent = tx.description || "(tanpa keterangan)";
    const m = documentRef.createElement("small");
    m.textContent = `${tx.category || "Lainnya"} • ${when}`;
    txt.append(t, m);
    const amt = documentRef.createElement("strong");
    amt.className = "mx-sensitive-money";
    amt.textContent = `${inc ? "+" : "-"} ${formatRupiah(tx.amount)}`;
    const mk = (cls, icon, label, fn) => {
      const b = documentRef.createElement("button");
      b.type = "button";
      b.className = cls;
      b.title = label;
      b.setAttribute("aria-label", `${label} ${tx.description || ""}`.trim());
      b.innerHTML = `<i class="fa-solid ${icon}"></i>`;
      b.onclick = () => fn(tx.id);
      return b;
    };
    const side = documentRef.createElement("div");
    side.className = "side";
    const acts = documentRef.createElement("div");
    acts.className = "acts";
    acts.append(
      mk(
        "act",
        "fa-pen-to-square",
        "Edit transaksi",
        onEditTransaction,
      ),
      mk(
        "act del",
        "fa-trash-can",
        "Hapus transaksi",
        onDeleteTransaction,
      ),
    );
    side.append(amt, acts);
    row.append(ic, txt, side);
    container.appendChild(row);
  });
}

/**
 * Controller rollover filter tanggal dashboard: filter bulan ringkasan dan
 * filter tanggal pengeluaran harian. Nilai otomatis hanya dipindah ke
 * periode berjalan bila pengguna belum memilih secara manual dan input
 * masih berisi nilai otomatis sebelumnya.
 *
 * @param {Object} dependencies
 * @param {HTMLElement|null} dependencies.summaryMonthFilter - Input bulan ringkasan (#summary-month-filter)
 * @param {HTMLElement|null} dependencies.dailyExpenseDate - Input tanggal harian (#daily-expense-date)
 * @param {Function} dependencies.localDateString - Pengambil tanggal lokal (YYYY-MM-DD)
 * @returns {{ refresh: (todayDate?: string) => boolean, markSummaryMonthChangedManually: () => void, markDailyExpenseDateChangedManually: () => void }}
 */
export function createDateFilterRollover({
  summaryMonthFilter,
  dailyExpenseDate,
  localDateString,
}) {
  const todayISO = localDateString();
  let automaticSummaryMonth = summaryMonthFilter ? todayISO.slice(0, 7) : "";
  let automaticDailyExpenseDate = dailyExpenseDate ? todayISO : "";
  let summaryMonthWasChangedManually = false;
  let dailyExpenseDateWasChangedManually = false;
  if (summaryMonthFilter) summaryMonthFilter.value = automaticSummaryMonth;
  if (dailyExpenseDate) dailyExpenseDate.value = automaticDailyExpenseDate;

  function refresh(todayDate = localDateString()) {
    const currentMonth = todayDate.slice(0, 7);
    let changed = false;

    if (
      summaryMonthFilter &&
      !summaryMonthWasChangedManually &&
      automaticSummaryMonth &&
      summaryMonthFilter.value === automaticSummaryMonth &&
      automaticSummaryMonth !== currentMonth
    ) {
      summaryMonthFilter.value = currentMonth;
      automaticSummaryMonth = currentMonth;
      changed = true;
    }

    if (
      dailyExpenseDate &&
      !dailyExpenseDateWasChangedManually &&
      automaticDailyExpenseDate &&
      dailyExpenseDate.value === automaticDailyExpenseDate &&
      automaticDailyExpenseDate !== todayDate
    ) {
      dailyExpenseDate.value = todayDate;
      automaticDailyExpenseDate = todayDate;
      changed = true;
    }

    return changed;
  }

  return {
    refresh,
    markSummaryMonthChangedManually() {
      summaryMonthWasChangedManually = true;
    },
    markDailyExpenseDateChangedManually() {
      dailyExpenseDateWasChangedManually = true;
    },
  };
}
