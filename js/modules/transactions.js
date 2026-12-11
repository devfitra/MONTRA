
// ==========================================
// MONTRA 2.0 - TRANSACTIONS MODULE
// FILTER & SEARCH TRANSACTIONS
// ==========================================

// Memeriksa apakah filter sedang aktif
let transactionListenerGeneration = 0;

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
function setActivePresetButton(activeBtn, presetButtons) {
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
function setPresetDate(type, filters, elements, setCurrentPage, renderData) {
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

// Mereset filter tanpa bergantung pada state atau DOM global
function resetFilters({
  filters,
  setCurrentPage,
  elements,
  presetButtons,
  renderData,
  setActivePresetButton,
}) {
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
}

export function renderPagination({
  totalItems,
  currentPage,
  itemsPerPage,
  elements,
  setCurrentPage,
  renderData,
}) {
  const { container, info, buttons } = elements;

  if (totalItems === 0) {
    container.classList.add("hide");
    return;
  }

  container.classList.remove("hide");

  const totalPages = Math.ceil(totalItems / itemsPerPage) || 1;
  if (currentPage > totalPages) {
    currentPage = totalPages;
    setCurrentPage(totalPages);
  }

  const startIdx = (currentPage - 1) * itemsPerPage + 1;
  const endIdx = Math.min(currentPage * itemsPerPage, totalItems);

  info.innerHTML = `Menampilkan <span class="font-semibold text-slate-700">${startIdx} - ${endIdx}</span> dari <span class="font-semibold text-slate-700">${totalItems}</span> transaksi`;

  buttons.innerHTML = "";

  // Prev Button
  const prevBtn = document.createElement("button");
  prevBtn.type = "button";
  prevBtn.setAttribute("aria-label", "Halaman sebelumnya");
  prevBtn.disabled = currentPage === 1;
  prevBtn.className =
    "p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-white disabled:opacity-40 disabled:hover:bg-transparent transition text-xs";
  prevBtn.innerHTML = '<i class="fa-solid fa-chevron-left"></i>';
  prevBtn.onclick = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
      renderData();
    }
  };
  buttons.appendChild(prevBtn);

  // Page Numbers
  for (let i = 1; i <= totalPages; i++) {
    const pageBtn = document.createElement("button");
    pageBtn.type = "button";
    pageBtn.className =
      i === currentPage
        ? "w-8 h-8 rounded-lg bg-blue-600 text-white font-semibold text-xs transition"
        : "w-8 h-8 rounded-lg border border-slate-200 text-slate-600 hover:bg-white font-semibold text-xs transition";
    pageBtn.textContent = i;
    pageBtn.setAttribute("aria-label", `Halaman ${i}`);

    if (i === currentPage) {
      pageBtn.setAttribute("aria-current", "page");
    }

    pageBtn.onclick = () => {
      setCurrentPage(i);
      renderData();
    };
    buttons.appendChild(pageBtn);
  }

  // Next Button
  const nextBtn = document.createElement("button");
  nextBtn.type = "button";
  nextBtn.setAttribute("aria-label", "Halaman berikutnya");
  nextBtn.disabled = currentPage === totalPages;
  nextBtn.className =
    "p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-white disabled:opacity-40 disabled:hover:bg-transparent transition text-xs";
  nextBtn.innerHTML = '<i class="fa-solid fa-chevron-right"></i>';
  nextBtn.onclick = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
      renderData();
    }
  };
  buttons.appendChild(nextBtn);
}

export function exportTransactionsCsv({
  allTransactions,
  filters,
  showToast,
  documentRef,
  URLApi,
  BlobCtor,
  now,
}) {
  const rows = getFilteredTransactions(allTransactions, filters);
  if (!rows.length)
    return showToast("Tidak ada transaksi untuk diekspor.", "info");

  const q = (value) => '"' + String(value ?? "").replace(/"/g, '""') + '"';
  const csv = ["Tanggal,Tipe,Kategori,Deskripsi,Nominal"]
    .concat(
      rows.map((transaction) =>
        [
          transaction.date,
          transaction.type === "income" ? "Pemasukan" : "Pengeluaran",
          q(transaction.category),
          q(transaction.description),
          transaction.amount,
        ].join(","),
      ),
    )
    .join("\r\n");
  const anchor = Object.assign(documentRef.createElement("a"), {
    href: URLApi.createObjectURL(
      new BlobCtor(["\ufeff" + csv], { type: "text/csv;charset=utf-8" }),
    ),
    download: `montra-transaksi-${now.toLocaleDateString("en-CA")}.csv`,
  });
  anchor.click();
  URLApi.revokeObjectURL(anchor.href);
  showToast(`${rows.length} transaksi diekspor.`, "success");
}

export function resetTransactionForm({
  setEditingTxId,
  form,
  setTodayLocalDate,
  expenseTypeRadio,
  updateCategoryOptions,
  formTitle,
  submitButton,
  cancelEditButton,
  closeSheet,
}) {
  setEditingTxId(null);
  form.reset();
  setTodayLocalDate();
  expenseTypeRadio.checked = true;
  updateCategoryOptions("expense");
  formTitle.innerHTML =
    '<i class="fa-solid fa-pen-to-square text-blue-600"></i> <span>Tambah Transaksi</span>';
  submitButton.innerHTML =
    '<i class="fa-solid fa-floppy-disk"></i> Simpan Transaksi';
  cancelEditButton.classList.add("hide");
  closeSheet();
}

export function editTransaction(docId, {
  allTransactions,
  setEditingTxId,
  typeIncomeRadio,
  typeExpenseRadio,
  updateCategoryOptions,
  amountInput,
  descriptionInput,
  dateInput,
  formTitle,
  submitButton,
  cancelEditButton,
  openSheet,
  activeTab,
  setView,
  form,
}) {
  const tx = allTransactions.find((t) => t.id === docId);
  if (!tx) return;

  setEditingTxId(docId);
  if (tx.type === "income") {
    typeIncomeRadio.checked = true;
    updateCategoryOptions("income", tx.category);
  } else {
    typeExpenseRadio.checked = true;
    updateCategoryOptions("expense", tx.category);
  }

  amountInput.value = tx.amount;
  descriptionInput.value = tx.description;
  dateInput.value = tx.date;

  formTitle.innerHTML =
    '<i class="fa-solid fa-pen text-blue-600"></i> <span>Edit Transaksi</span>';
  submitButton.innerHTML =
    '<i class="fa-solid fa-rotate"></i> Perbarui Transaksi';
  cancelEditButton.classList.remove("hide");
  openSheet();

  if (activeTab !== "transactions") setView("home");
  form.scrollIntoView({ behavior: "smooth", block: "center" });
}

export function createAmountHintElement({
  amountInput,
  formatRupiah,
  documentRef,
}) {
  const hint = documentRef.createElement("p");
  hint.id = "amount-hint";
  amountInput.insertAdjacentElement("afterend", hint);

  const update = () => {
    const v = parseFloat(amountInput.value);
    hint.textContent = v > 0 ? formatRupiah(v) : "";
  };

  const clear = () => {
    hint.textContent = "";
  };

  return { element: hint, update, clear };
}

export function setDeleteModalInert({ inert, documentRef }) {
  documentRef
    .querySelectorAll("#app-screen header, #app-screen main, #mx-fab, #mx-bottom-nav")
    .forEach((el) => {
      el.inert = inert;
    });
}

export function openDeleteConfirmation(docId, {
  allTransactions,
  setDeletingTxId,
  detailElement,
  formatRupiah,
  activeElement,
  setDeleteReturnFocus,
  setDeleteInert,
  deleteModal,
  cancelDeleteButton,
}) {
  setDeletingTxId(docId);
  const tx = allTransactions.find((t) => t.id === docId);
  detailElement.textContent = tx
    ? `${tx.description} · ${formatRupiah(tx.amount)}`
    : "";
  setDeleteReturnFocus(activeElement);
  setDeleteInert(true);
  deleteModal.classList.remove("hide");
  cancelDeleteButton.focus();
}

export async function confirmDeleteTransaction({
  getDeletingTxId,
  getDeleteModalOwnerUid,
  getDeleteModalGeneration,
  cleanupDeleteConfirmation,
  getCurrentUser,
  getEditingTxId,
  getAllTransactions,
  db,
  appId,
  doc,
  deleteDoc,
  confirmButton,
  resetTransactionForm,
  resetFormDependencies,
  showUndoToast,
  showToast,
  logError,
}) {
  let modalGeneration;

  try {
    modalGeneration = getDeleteModalGeneration();
    const deletingTxId = getDeletingTxId();
    const ownerUid = getDeleteModalOwnerUid();
    const currentUser = getCurrentUser();
    if (
      !deletingTxId ||
      !ownerUid ||
      !currentUser?.uid ||
      currentUser.uid !== ownerUid
    )
      return;

    const removed = getAllTransactions().find((t) => t.id === deletingTxId);
    if (!removed) return;

    confirmButton.disabled = true;
    confirmButton.innerHTML =
      '<i class="fa-solid fa-spinner fa-spin"></i> Menghapus...';

    const docRef = doc(
      db,
      "artifacts",
      appId,
      "users",
      ownerUid,
      "transactions",
      deletingTxId,
    );
    await deleteDoc(docRef);
    if (getEditingTxId() === deletingTxId)
      resetTransactionForm(resetFormDependencies);
    showUndoToast(removed, ownerUid);
  } catch (error) {
    logError("Delete Error:", error);
    showToast("Gagal menghapus transaksi.", "error");
  } finally {
    cleanupDeleteConfirmation(modalGeneration);
  }
}

export function showUndoToast(tx, {
  ownerUid,
  getCurrentUser,
  documentRef,
  toastContainer,
  setTimeoutFn,
  clearTimeoutFn,
  setDoc,
  doc,
  db,
  appId,
  showToast,
  logError,
}) {
  if (!tx) return showToast("Transaksi berhasil dihapus.", "info");

  const toast = documentRef.createElement("div");
  toast.className = "mx-undo-toast";
  toast.innerHTML =
    '<i class="fa-solid fa-trash-can"></i><span>Transaksi dihapus</span>';
  const undoButton = documentRef.createElement("button");
  undoButton.type = "button";
  undoButton.textContent = "Urungkan";
  toast.appendChild(undoButton);
  toastContainer.appendChild(toast);

  const close = () => {
    toast.classList.add("out");
    setTimeoutFn(() => toast.remove(), 300);
  };
  const timer = setTimeoutFn(close, 6000);

  undoButton.onclick = async () => {
    clearTimeoutFn(timer);
    undoButton.disabled = true;
    try {
      const currentUser = getCurrentUser();
      if (!currentUser || currentUser.uid !== ownerUid)
        throw new Error("Sesi berbeda dari pemilik transaksi");
      const { id, ...data } = tx;
      await setDoc(
        doc(db, "artifacts", appId, "users", ownerUid, "transactions", id),
        data,
      );
      showToast("Transaksi dipulihkan.", "success");
    } catch (error) {
      logError("Undo Error:", error);
      showToast("Gagal memulihkan transaksi.", "error");
    }
    close();
  };
}

export function startTransactionListener(userId, {
  db,
  appId,
  collection,
  onSnapshot,
  setAllTransactions,
  setBudgets,
  getUnsubscribe,
  setUnsubscribe,
  renderData,
  elements,
  showToast,
  logError,
  showRetryButton,
}) {
  const collectionRef = collection(
    db,
    "artifacts",
    appId,
    "users",
    userId,
    "transactions",
  );

  const generation = ++transactionListenerGeneration;
  const previousUnsubscribe = getUnsubscribe();
  setUnsubscribe(null);
  if (previousUnsubscribe) previousUnsubscribe();

  setAllTransactions([]);
  setBudgets({});
  renderData();
  elements.emptyState.classList.add("hide");
  elements.loadErrorState.classList.add("hide");
  elements.loadingState.classList.remove("hide");

  const isActive = () => transactionListenerGeneration === generation;
  const unsubscribeFromFirestore = onSnapshot(
    collectionRef,
    (snapshot) => {
      if (!isActive()) return;

      elements.loadingState.classList.add("hide");
      elements.loadErrorState.classList.add("hide");

      const allTransactions = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      allTransactions.sort((a, b) => {
        const dateA = new Date(a.date + "T00:00:00").getTime();
        const dateB = new Date(b.date + "T00:00:00").getTime();
        if (dateA === dateB)
          return (
            (b.createdAt?.toMillis() || 0) -
            (a.createdAt?.toMillis() || 0)
          );
        return dateB - dateA;
      });

      setAllTransactions(allTransactions);
      renderData();
    },
    (error) => {
      if (!isActive()) return;

      logError("Firestore Error:", error);
      showToast("Gagal memuat data.", "error");
      elements.loadingState.classList.add("hide");
      elements.emptyState.classList.add("hide");
      elements.noResultsState.classList.add("hide");
      elements.txList.classList.add("hide");
      elements.loadErrorState.classList.remove("hide");
      elements.loadErrorState.scrollIntoView({ block: "nearest" });
      showRetryButton();
    },
  );

  let stopped = false;
  const unsubscribe = () => {
    if (stopped) return;
    stopped = true;

    if (getUnsubscribe() === unsubscribe) {
      transactionListenerGeneration += 1;
      setUnsubscribe(null);
    }

    unsubscribeFromFirestore();
  };

  setUnsubscribe(unsubscribe);
  return unsubscribe;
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

  const resetFiltersWithDependencies = () =>
    resetFilters({
      filters: getFilters(),
      setCurrentPage,
      elements,
      presetButtons,
      renderData,
      setActivePresetButton,
    });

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

  elements.resetFilterBtn.addEventListener("click", resetFiltersWithDependencies);
  elements.noResultsResetBtn.addEventListener("click", resetFiltersWithDependencies);
}
