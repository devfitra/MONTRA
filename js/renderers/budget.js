export function buildBudgetRows({
  list,
  expenseCategories,
  categoryConfig,
  budgetRows,
  documentRef,
  saveBudget,
}) {
  if (list.children.length) return;
  expenseCategories.forEach((cat) => {
    const info = categoryConfig[cat] || categoryConfig["Lainnya"];
    const row = documentRef.createElement("div");
    row.className = "bgt-row";
    row.innerHTML = `<div class="bgt-top"><span class="ic"><i class="fa-solid ${info.icon}"></i></span><div class="bgt-name"><b></b><small class="mx-sensitive-money"></small></div><form class="bgt-set"><input type="number" min="0" step="1000" inputmode="numeric" placeholder="Batas (Rp)"><button type="submit">Simpan</button></form></div><div class="bgt-bar"><i></i></div><p class="bgt-note mx-sensitive-money"></p>`;
    row.querySelector("b").textContent = cat;
    const inp = row.querySelector("input");
    inp.setAttribute("aria-label", `Batas anggaran ${cat}`);
    row.querySelector("form").addEventListener("submit", (e) => {
      e.preventDefault();
      saveBudget(cat, parseFloat(inp.value) || 0);
      inp.blur();
    });
    list.appendChild(row);
    budgetRows[cat] = row;
  });
}

/**
 * Mengosongkan input batas anggaran lalu melepas fokus dari input yang aktif.
 * Dipakai saat akun berganti agar nilai lama tidak tertinggal di form.
 * Hanya memakai documentRef yang diberikan, tanpa akses DOM global.
 *
 * @param {Object} dependencies
 * @param {Document} dependencies.documentRef - Dokumen pemilik elemen anggaran
 */
export function resetBudgetInputs({ documentRef }) {
  const budgetInputs = documentRef.querySelectorAll("#mx-budget-list input");
  const activeElement = documentRef.activeElement;
  const activeBudgetInput = Array.from(budgetInputs).includes(activeElement)
    ? activeElement
    : null;
  budgetInputs.forEach((input) => {
    input.value = "";
  });
  activeBudgetInput?.blur();
}

export function renderBudget({
  updateAutomaticBudgetMonth,
  getBudgetContext,
  elements,
  expenseCategories,
  categoryConfig,
  budgetRows,
  documentRef,
  buildBudgetRows,
  getBudgetLimits,
  calculateBudgetSummary,
  formatRupiah,
  formatBudgetMonth,
  saveBudget,
}) {
  updateAutomaticBudgetMonth();
  const { budgets, budgetMonthKey, transactions } = getBudgetContext();
  const list = elements.getList();
  if (!list) return;
  buildBudgetRows({
    list,
    expenseCategories,
    categoryConfig,
    budgetRows,
    documentRef,
    saveBudget,
  });
  const picker = elements.getMonthPicker();
  if (picker && picker.value !== budgetMonthKey)
    picker.value = budgetMonthKey;
  const limits = getBudgetLimits(budgets, budgetMonthKey);
  const {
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
  } = calculateBudgetSummary({
    transactions,
    monthKey: budgetMonthKey,
    limits,
    expenseCategories,
  });
  expenseCategories.forEach((cat, index) => {
    const row = budgetRows[cat];
    const {
      limit: lim,
      spent: sp,
      percentage: pct,
      state: categoryState,
    } = categoryStats[index];
    row.dataset.state = categoryState;
    row.querySelector("small").textContent = lim
      ? `${formatRupiah(sp)} dari ${formatRupiah(lim)}`
      : `Terpakai ${formatRupiah(sp)} • belum ada batas`;
    row.querySelector(".bgt-bar i").style.width = Math.min(pct, 100) + "%";
    row.querySelector(".bgt-note").textContent = !lim
      ? sp
        ? `Belum ada batas • ${formatRupiah(sp)} terpakai`
        : "Atur batas agar pengeluaran kategori ini terpantau"
      : sp > lim
        ? `Melebihi batas ${formatRupiah(sp - lim)}`
        : sp === lim
          ? "Anggaran habis • 100% terpakai"
          : `${pct >= 80 ? "Hampir habis • " : "Sisa "}${formatRupiah(lim - sp)} • ${Math.round(pct)}% terpakai`;
    const inp = row.querySelector("input");
    if (documentRef.activeElement !== inp) inp.value = lim || "";
  });
  elements.getSummaryLimit().textContent = formatRupiah(totalLimit);
  elements.getSummarySpent().textContent = formatRupiah(allSpent);
  elements.getSummaryRemaining().textContent = formatRupiah(remaining);
  elements.getSummaryUnplanned().textContent = formatRupiah(unplanned);
  elements.getSummaryPeriod().textContent = formatBudgetMonth(budgetMonthKey);
  elements.getSummarySpentNote().textContent =
    "Total pengeluaran pada periode ini";
  elements.getSummaryRemainingNote().textContent =
    remaining < 0 ? "Anggaran terlampaui" : "Sisa dari total anggaran";
  elements.getTotalText().textContent = totalLimit
    ? `${Math.round(pctTotal)}% anggaran telah digunakan${unplanned ? ` • ${formatRupiah(unplanned)} belum memiliki batas` : ""}`
    : "Belum ada anggaran untuk periode ini. Mulai dengan menetapkan batas kategori.";
  const totalBox = elements.getTotalBox();
  if (totalBox)
    totalBox.dataset.state = !totalLimit
      ? "none"
      : remaining < 0
        ? "over"
        : pctTotal >= 80
          ? "warn"
          : "ok";
  elements.getTotalBar().style.width = totalLimit
    ? Math.min(pctTotal, 100) + "%"
    : "0%";
  elements.getCategoryCount().textContent =
    `${configured} dari ${expenseCategories.length} kategori diatur`;
  const alertEl = elements.getAlert();
  if (alertEl) {
    alertEl.classList.toggle("hide", !(over || warn));
    alertEl.dataset.state = over ? "over" : "warn";
    alertEl.querySelector("span").textContent = over
      ? `${over} kategori melebihi anggaran bulan ini`
      : `${warn} kategori hampir mencapai batas anggaran`;
  }
}
