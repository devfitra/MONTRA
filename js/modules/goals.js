let goalListenerGeneration = 0;
let activeGoalLifecycle = null;

function isLifecycleActive(lifecycle) {
  return (
    lifecycle.active &&
    activeGoalLifecycle === lifecycle &&
    goalListenerGeneration === lifecycle.generation
  );
}

function stopContributionListeners(lifecycle, dependencies) {
  lifecycle.contributionTokens.clear();

  const {
    getGoalContributionUnsubs,
    clearGoalContributionUnsubscribe,
  } = dependencies;
  Object.entries(getGoalContributionUnsubs()).forEach(([goalId, unsubscribe]) => {
    if (unsubscribe) unsubscribe();
    if (getGoalContributionUnsubs()[goalId] === unsubscribe) {
      clearGoalContributionUnsubscribe(goalId);
    }
  });
}

export function clearGoalListeners({
  getGoalsUnsubscribe,
  setGoalsUnsubscribe,
  getGoalContributionUnsubs,
  clearGoalContributionUnsubs,
  getGoalContributions,
  clearGoalContributions,
  setSavingsGoals,
}) {
  goalListenerGeneration += 1;
  const lifecycle = activeGoalLifecycle;
  activeGoalLifecycle = null;
  if (lifecycle) {
    lifecycle.active = false;
    lifecycle.contributionTokens.clear();
  }

  const unsubscribeGoals = getGoalsUnsubscribe();
  if (unsubscribeGoals) unsubscribeGoals();
  setGoalsUnsubscribe(null);

  Object.values(getGoalContributionUnsubs()).forEach((unsubscribe) =>
    unsubscribe(),
  );
  clearGoalContributionUnsubs();

  Object.keys(getGoalContributions()).forEach((goalId) =>
    clearGoalContributions(goalId),
  );
  setSavingsGoals([]);
}

export function startGoalListeners(uid, dependencies) {
  const {
    onSnapshot,
    goalsCollection,
    contributionsCollection,
    getSavingsGoals,
    setSavingsGoals,
    getGoalsUnsubscribe,
    setGoalsUnsubscribe,
    getGoalContributionUnsubs,
    setGoalContributionUnsubscribe,
    clearGoalContributionUnsubscribe,
    getGoalContributions,
    setGoalContributions,
    clearGoalContributions,
    renderGoals,
    loadingElement,
    emptyElement,
    showToast,
    logError,
    showRetryButton,
  } = dependencies;

  clearGoalListeners(dependencies);
  const lifecycle = {
    generation: ++goalListenerGeneration,
    active: true,
    goalsActive: true,
    contributionTokens: new Map(),
  };
  activeGoalLifecycle = lifecycle;

  if (loadingElement) {
    loadingElement.textContent = "Memuat target tabungan...";
    loadingElement.classList.remove("hide");
  }
  renderGoals();
  if (emptyElement) emptyElement.classList.add("hide");

  let goalsHandle = null;
  let goalsFailed = false;
  const unsubscribeFromGoals = onSnapshot(
    goalsCollection(uid),
    (snapshot) => {
      if (!isLifecycleActive(lifecycle) || !lifecycle.goalsActive) return;

      setSavingsGoals(snapshot.docs.map((item) => ({
        id: item.id,
        ...item.data(),
      })));
      const savingsGoals = getSavingsGoals();
      const liveIds = new Set(savingsGoals.map((goal) => goal.id));

      Object.keys(getGoalContributionUnsubs()).forEach((goalId) => {
        if (!liveIds.has(goalId)) {
          const unsubscribe = getGoalContributionUnsubs()[goalId];
          if (unsubscribe) unsubscribe();
          clearGoalContributionUnsubscribe(goalId);
          clearGoalContributions(goalId);
          lifecycle.contributionTokens.delete(goalId);
        }
      });

      savingsGoals.forEach((goal) => {
        if (
          getGoalContributionUnsubs()[goal.id] ||
          lifecycle.contributionTokens.has(goal.id)
        )
          return;

        const contributionToken = {};
        lifecycle.contributionTokens.set(goal.id, contributionToken);
        if (
          !Object.prototype.hasOwnProperty.call(
            getGoalContributions(),
            goal.id,
          )
        ) {
          setGoalContributions(goal.id, []);
        }

        let contributionHandle = null;
        let contributionFailed = false;
        const unsubscribeFromContributions = onSnapshot(
          contributionsCollection(uid, goal.id),
          (contributionSnapshot) => {
            if (
              !isLifecycleActive(lifecycle) ||
              !lifecycle.goalsActive ||
              lifecycle.contributionTokens.get(goal.id) !== contributionToken
            )
              return;

            const contributions = contributionSnapshot.docs
              .map((item) => ({ id: item.id, ...item.data() }))
              .sort((a, b) =>
                String(b.date || "").localeCompare(String(a.date || "")),
              );
            setGoalContributions(goal.id, contributions);
            renderGoals();
          },
          (error) => {
            if (
              !isLifecycleActive(lifecycle) ||
              !lifecycle.goalsActive ||
              lifecycle.contributionTokens.get(goal.id) !== contributionToken
            )
              return;

            contributionFailed = true;
            lifecycle.contributionTokens.delete(goal.id);
            if (
              contributionHandle &&
              getGoalContributionUnsubs()[goal.id] === contributionHandle
            ) {
              clearGoalContributionUnsubscribe(goal.id);
            }
            if (contributionHandle) contributionHandle();
            logError("Goal contribution listener:", error);
            showToast("Gagal memuat kontribusi tabungan.", "error");
            showRetryButton();
          },
        );

        let contributionStopped = false;
        contributionHandle = () => {
          if (contributionStopped) return;
          contributionStopped = true;

          if (
            lifecycle.contributionTokens.get(goal.id) === contributionToken
          ) {
            lifecycle.contributionTokens.delete(goal.id);
          }
          if (getGoalContributionUnsubs()[goal.id] === contributionHandle) {
            clearGoalContributionUnsubscribe(goal.id);
          }
          unsubscribeFromContributions();
        };

        if (
          contributionFailed ||
          !isLifecycleActive(lifecycle) ||
          lifecycle.contributionTokens.get(goal.id) !== contributionToken
        ) {
          contributionHandle();
          return;
        }

        setGoalContributionUnsubscribe(goal.id, contributionHandle);
      });

      if (loadingElement) loadingElement.classList.add("hide");
      renderGoals();
    },
    (error) => {
      if (!isLifecycleActive(lifecycle) || !lifecycle.goalsActive) return;

      goalsFailed = true;
      lifecycle.goalsActive = false;
      stopContributionListeners(lifecycle, dependencies);
      if (goalsHandle && getGoalsUnsubscribe() === goalsHandle) {
        setGoalsUnsubscribe(null);
      }
      if (goalsHandle) goalsHandle();
      logError("Goals listener:", error);
      if (loadingElement)
        loadingElement.textContent =
          "Target tabungan gagal dimuat. Periksa koneksi dan izin Firebase.";
      showToast("Gagal memuat target tabungan.", "error");
      showRetryButton();
    },
  );

  let goalsStopped = false;
  goalsHandle = () => {
    if (goalsStopped) return;
    goalsStopped = true;

    if (getGoalsUnsubscribe() === goalsHandle) setGoalsUnsubscribe(null);
    unsubscribeFromGoals();
  };

  if (goalsFailed || !isLifecycleActive(lifecycle)) {
    goalsHandle();
  } else {
    setGoalsUnsubscribe(goalsHandle);
  }
}

/**
 * Mereset form target tabungan kembali ke mode default (tambah baru).
 * Elemen yang tidak dikirim diambil dari documentRef memakai ID tetap.
 *
 * @param {Object} [options={}]
 * @param {HTMLFormElement} [options.form] - Elemen form (#goal-form)
 * @param {HTMLInputElement} [options.editIdInput] - Input hidden edit ID (#goal-edit-id)
 * @param {HTMLElement} [options.headingElement] - Elemen judul form (#goal-form-heading)
 * @param {HTMLButtonElement} [options.submitButton] - Tombol submit form (#goal-submit)
 * @param {HTMLElement} [options.cancelButton] - Tombol batal edit (#goal-cancel-edit)
 * @param {Document} [options.documentRef] - Dokumen tempat elemen dicari
 */
export function resetGoalForm({
  form,
  editIdInput,
  headingElement,
  submitButton,
  cancelButton,
  documentRef = document,
} = {}) {
  const resolve = (element, id) => element || documentRef.getElementById(id);
  const formElement = resolve(form, "goal-form");
  const editIdElement = resolve(editIdInput, "goal-edit-id");
  const headingElementResolved = resolve(headingElement, "goal-form-heading");
  const submitButtonResolved = resolve(submitButton, "goal-submit");
  const cancelButtonResolved = resolve(cancelButton, "goal-cancel-edit");

  if (formElement) formElement.reset();
  if (editIdElement) editIdElement.value = "";
  if (headingElementResolved)
    headingElementResolved.textContent = "Buat target baru";
  if (submitButtonResolved) {
    submitButtonResolved.innerHTML =
      '<i class="fa-solid fa-plus"></i> Simpan target';
  }
  if (cancelButtonResolved) cancelButtonResolved.classList.add("hide");
}

/**
 * Mengosongkan form kontribusi tabungan ke kondisi default (mode tambah baru).
 * Tidak mengubah state.contributionModalGoalId.
 *
 * @param {Object} [options={}]
 * @param {Document} [options.documentRef] - Dokumen tempat elemen dicari
 * @param {Function} [options.localDateString] - Sumber tanggal default (YYYY-MM-DD)
 */
export function resetContributionModal({
  documentRef = document,
  localDateString,
} = {}) {
  documentRef.getElementById("goal-contribution-form").reset();
  documentRef.getElementById("contribution-goal-id").value = "";
  documentRef.getElementById("contribution-edit-id").value = "";
  documentRef.getElementById("contribution-amount").value = "";
  documentRef.getElementById("contribution-date").value = localDateString();
  documentRef.getElementById("contribution-note").value = "";
  documentRef.getElementById("goal-contribution-title").textContent =
    "Tambah kontribusi";
  documentRef.getElementById("goal-contribution-submit").textContent =
    "Simpan kontribusi";
}

/**
 * Membuka modal kontribusi, lalu mengisi form dari data kontribusi (opsional).
 *
 * @param {string} goalId - ID target tabungan
 * @param {Object|null} [contribution=null] - Kontribusi yang diedit
 * @param {Object} [options={}]
 * @param {Object} [options.state] - State aplikasi (contributionModalGoalId)
 * @param {Document} [options.documentRef] - Dokumen tempat elemen dicari
 * @param {Function} [options.localDateString] - Sumber tanggal default (YYYY-MM-DD)
 */
export function openContributionModal(
  goalId,
  contribution = null,
  { state, documentRef = document, localDateString } = {},
) {
  state.contributionModalGoalId = goalId;
  const form = documentRef.getElementById("goal-contribution-form");
  form.reset();
  documentRef.getElementById("contribution-goal-id").value = goalId;
  documentRef.getElementById("contribution-edit-id").value =
    contribution?.id || "";
  documentRef.getElementById("contribution-amount").value =
    contribution?.amount ?? "";
  documentRef.getElementById("contribution-date").value =
    contribution?.date || localDateString();
  documentRef.getElementById("contribution-note").value =
    contribution?.note || "";
  documentRef.getElementById("goal-contribution-title").textContent =
    contribution ? "Edit kontribusi" : "Tambah kontribusi";
  documentRef.getElementById("goal-contribution-submit").textContent =
    contribution ? "Simpan perubahan" : "Simpan kontribusi";
  documentRef
    .getElementById("goal-contribution-modal")
    .classList.remove("hide");
  documentRef.getElementById("contribution-amount").focus();
}

/**
 * Menutup modal kontribusi dan mengosongkan penanda target aktif.
 *
 * @param {Object} [options={}]
 * @param {Object} [options.state] - State aplikasi (contributionModalGoalId)
 * @param {Document} [options.documentRef] - Dokumen tempat elemen dicari
 */
export function closeContributionModal({
  state,
  documentRef = document,
} = {}) {
  documentRef.getElementById("goal-contribution-modal").classList.add("hide");
  state.contributionModalGoalId = null;
}
