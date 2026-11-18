export function renderTransactionRows({
  container,
  transactions,
  sortMode,
  todayISO,
  yesterdayISO,
  categoryConfig,
  formatRupiah,
  esc,
  documentRef,
  DateCtor,
}) {
  let lastDay = null;
  transactions.forEach((tx) => {
    const isIncome = tx.type === "income";
    const sign = isIncome ? "+" : "-";

    const dateObj = new DateCtor(tx.date + "T00:00:00");
    const formattedDate = isNaN(dateObj.getTime())
      ? esc(tx.date)
      : dateObj.toLocaleDateString("id-ID", {
          day: "numeric",
          month: "short",
          year: "numeric",
        });

    const catInfo =
      categoryConfig[tx.category] || categoryConfig["Lainnya"];

    const categoryBadge = tx.category
      ? `<span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 text-[11px] font-semibold border rounded-md ${catInfo.badgeClass}">
                  <i class="fa-solid ${catInfo.icon} text-[10px]"></i> ${esc(tx.category)}
                 </span>`
      : "";

    const item = documentRef.createElement("div");
    item.className =
      "flex items-center justify-between p-3.5 md:p-4 rounded-xl border border-slate-100 bg-white hover:shadow-md transition-shadow group";

    item.innerHTML = `
              <div class="flex items-center gap-3 md:gap-4 min-w-0">
                  <div class="w-10 h-10 md:w-12 md:h-12 rounded-full flex items-center justify-center text-base md:text-lg shrink-0 ${isIncome ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"}">
                      <i class="fa-solid ${isIncome ? "fa-arrow-trend-up" : "fa-arrow-trend-down"}"></i>
                  </div>
                  <div class="min-w-0">
                      <h4 class="font-bold text-slate-800 text-sm md:text-base line-clamp-2 break-words">${esc(tx.description)}</h4>
                      <div class="flex flex-wrap items-center gap-2 mt-0.5">
                          <p class="text-xs font-medium text-slate-400">${formattedDate}</p>
                          ${categoryBadge}
                      </div>
                  </div>
              </div>
              <div class="flex flex-col items-end gap-1 sm:flex-row sm:items-center sm:gap-3 shrink-0">
                  <span class="mx-sensitive-money font-bold text-sm md:text-base ${isIncome ? "text-emerald-600" : "text-slate-800"}">
                      ${sign} ${formatRupiah(tx.amount)}
                  </span>
                  <div class="flex items-center gap-1.5 md:gap-2">
                  <button onclick="editTransaction('${esc(tx.id)}')" class="tx-act rounded-full bg-slate-100 text-slate-500 hover:bg-blue-100 hover:text-blue-600 flex items-center justify-center transition-colors" title="Edit Transaksi" aria-label="Edit transaksi ${esc(tx.description)}">
                      <i class="fa-solid fa-pen-to-square text-xs"></i>
                  </button>
                  <button onclick="deleteTransaction('${esc(tx.id)}')" class="tx-act rounded-full bg-slate-100 text-slate-400 hover:bg-rose-100 hover:text-rose-600 flex items-center justify-center transition-colors" title="Hapus Transaksi" aria-label="Hapus transaksi ${esc(tx.description)}">
                      <i class="fa-solid fa-trash-can text-xs"></i>
                  </button>
                  </div>
              </div>
            `;
    if (sortMode.startsWith("date") && tx.date !== lastDay) {
      lastDay = tx.date;
      const heading = documentRef.createElement("p");
      heading.className = "mx-day";
      heading.textContent =
        tx.date === todayISO
          ? "Hari ini"
          : tx.date === yesterdayISO
            ? "Kemarin"
            : formattedDate;
      container.appendChild(heading);
    }
    container.appendChild(item);
  });
}
