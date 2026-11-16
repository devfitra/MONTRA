
// ==========================================
// MONTRA 2.0 - TRANSACTIONS MODULE
// FILTER & SEARCH TRANSACTIONS
// ==========================================

// Memeriksa apakah filter sedang aktif
export function isFilterActive(filters) {
  return (
    filters.search !== "" ||
    filters.type !== "all" ||
    filters.category !== "all" ||
    filters.dateStart !== "" ||
    filters.dateEnd !== ""
  );
}

// Menyaring dan mengurutkan transaksi
export function getFilteredTransactions(allTransactions, filters) {
  let result = allTransactions.filter((tx) => {
    if (filters.type !== "all" && tx.type !== filters.type) return false;

    if (filters.category !== "all" && tx.category !== filters.category)
      return false;

    if (
      filters.search &&
      !(tx.description || "").toLowerCase().includes(filters.search)
    )
      return false;

    if (filters.dateStart && tx.date < filters.dateStart) return false;
    if (filters.dateEnd && tx.date > filters.dateEnd) return false;

    return true;
  });

  result.sort((a, b) => {
    const timeA = new Date(a.date + "T00:00:00").getTime();
    const timeB = new Date(b.date + "T00:00:00").getTime();

    switch (filters.sort) {
      case "date-asc":
        return timeA - timeB;
      case "amount-desc":
        return b.amount - a.amount;
      case "amount-asc":
        return a.amount - b.amount;
      case "date-desc":
      default:
        return timeB - timeA;
    }
  });

  return result;
}

// Mengatur tampilan tombol preset tanggal
export function setActivePresetButton(activeBtn, presetButtons) {
  presetButtons.forEach((btn) => {
    if (btn) {
      btn.classList.remove(
        "bg-white",
        "text-blue-600",
        "shadow-sm",
        "font-semibold",
      );

      btn.classList.add("text-slate-600", "hover:bg-white/60");
    }
  });

  if (activeBtn) {
    activeBtn.classList.remove("text-slate-600", "hover:bg-white/60");

    activeBtn.classList.add(
      "bg-white",
      "text-blue-600",
      "shadow-sm",
      "font-semibold",
    );
  }
}

// Mengatur preset rentang tanggal
export function setPresetDate(type, filters, elements, setCurrentPage, renderData) {
  const today = new Date();
  let startDate, endDate;

  if (type === "today") {
    startDate = endDate = today;
  } else if (type === "7days") {
    endDate = today;
    startDate = new Date();
    startDate.setDate(today.getDate() - 6);
  } else if (type === "thisMonth") {
    startDate = new Date(today.getFullYear(), today.getMonth(), 1);
    endDate = new Date(today.getFullYear(), today.getMonth() + 1, 0);
  } else if (type === "lastMonth") {
    startDate = new Date(today.getFullYear(), today.getMonth() - 1, 1);
    endDate = new Date(today.getFullYear(), today.getMonth(), 0);
  } else {
    return;
  }

  const formatDateStr = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  const start = formatDateStr(startDate);
  const end = formatDateStr(endDate);

  elements.filterDateStart.value = start;
  elements.filterDateEnd.value = end;

  filters.dateStart = start;
  filters.dateEnd = end;

  setCurrentPage(1);
  renderData();
}

// Memasang seluruh event listener filter
export function initTransactionFilters({
  getFilters,
  setCurrentPage,
  elements,
  renderData,
}) {
  const presetButtons = [
    elements.btnPresetAll,
    elements.btnPresetToday,
    elements.btnPreset7Days,
    elements.btnPresetThisMonth,
    elements.btnPresetLastMonth,
  ];

  const resetFilters = () => {
    const filters = getFilters();

    Object.assign(filters, {
      search: "",
      type: "all",
      category: "all",
      dateStart: "",
      dateEnd: "",
      sort: "date-desc",
    });

    setCurrentPage(1);

    elements.searchInput.value = "";
    elements.filterTypeSelect.value = "all";
    elements.filterCategorySelect.value = "all";
    elements.filterDateStart.value = "";
    elements.filterDateEnd.value = "";
    elements.sortOrderSelect.value = "date-desc";

    elements.clearSearchBtn.classList.add("hide");

    setActivePresetButton(elements.btnPresetAll, presetButtons);
    renderData();
  };

  elements.btnPresetAll.addEventListener("click", () => {
    const filters = getFilters();

    elements.filterDateStart.value = "";
    elements.filterDateEnd.value = "";

    filters.dateStart = "";
    filters.dateEnd = "";

    setActivePresetButton(elements.btnPresetAll, presetButtons);
    setCurrentPage(1);
    renderData();
  });

  const presetHandlers = [
    [elements.btnPresetToday, "today"],
    [elements.btnPreset7Days, "7days"],
    [elements.btnPresetThisMonth, "thisMonth"],
    [elements.btnPresetLastMonth, "lastMonth"],
  ];

  presetHandlers.forEach(([button, type]) => {
    button.addEventListener("click", () => {
      setPresetDate(
        type,
        getFilters(),
        elements,
        setCurrentPage,
        renderData,
      );

      setActivePresetButton(button, presetButtons);
    });
  });

  elements.searchInput.addEventListener("input", () => {
    const filters = getFilters();

    filters.search = elements.searchInput.value.trim().toLowerCase();

    elements.clearSearchBtn.classList.toggle(
      "hide",
      filters.search === "",
    );

    setCurrentPage(1);
    renderData();
  });

  elements.clearSearchBtn.addEventListener("click", () => {
    const filters = getFilters();

    elements.searchInput.value = "";
    filters.search = "";

    elements.clearSearchBtn.classList.add("hide");

    setCurrentPage(1);
    renderData();
  });

  elements.filterTypeSelect.addEventListener("change", () => {
    getFilters().type = elements.filterTypeSelect.value;
    setCurrentPage(1);
    renderData();
  });

  elements.filterCategorySelect.addEventListener("change", () => {
    getFilters().category = elements.filterCategorySelect.value;
    setCurrentPage(1);
    renderData();
  });

  elements.filterDateStart.addEventListener("change", () => {
    getFilters().dateStart = elements.filterDateStart.value;

    setActivePresetButton(null, presetButtons);
    setCurrentPage(1);
    renderData();
  });

  elements.filterDateEnd.addEventListener("change", () => {
    getFilters().dateEnd = elements.filterDateEnd.value;

    setActivePresetButton(null, presetButtons);
    setCurrentPage(1);
    renderData();
  });

  elements.sortOrderSelect.addEventListener("change", () => {
    getFilters().sort = elements.sortOrderSelect.value;
    setCurrentPage(1);
    renderData();
  });

  elements.resetFilterBtn.addEventListener("click", resetFilters);
  elements.noResultsResetBtn.addEventListener("click", resetFilters);
}
