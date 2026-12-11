export function renderGoals({
  savingsGoals,
  goalContributions,
  elements,
  documentRef,
  getGoalSaved,
  formatRupiah,
  formatGoalDate,
  todayISO,
  esc,
}) {
  const { list, totalTarget: totalTargetElement, totalProgress, count, empty } =
    elements;
  if (!list) return;
  const totalTarget = savingsGoals.reduce(
    (sum, goal) => sum + (Number(goal.targetAmount) || 0),
    0,
  );
  const totalSaved = savingsGoals.reduce(
    (sum, goal) => sum + getGoalSaved(goalContributions[goal.id] || []),
    0,
  );
  totalTargetElement.textContent = formatRupiah(totalTarget);
  totalProgress.textContent = `${formatRupiah(totalSaved)} terkumpul`;
  count.textContent = `${savingsGoals.length} target`;
  empty.classList.toggle("hide", savingsGoals.length > 0);
  list.innerHTML = "";

  savingsGoals.sort(
    (a, b) =>
      (a.createdAt?.toMillis?.() || 0) - (b.createdAt?.toMillis?.() || 0),
  );
  savingsGoals.forEach((goal) => {
    const saved = getGoalSaved(goalContributions[goal.id] || []);
    const target = Math.max(0, Number(goal.targetAmount) || 0);
    const pct = target > 0 ? (saved / target) * 100 : 0;
    const remaining = Math.max(0, target - saved);
    const achieved = target > 0 && saved >= target;
    const overdue = !achieved && !!goal.deadline && goal.deadline < todayISO;
    const goalStatus = achieved ? "achieved" : overdue ? "overdue" : "active";
    const statusBadge =
      goalStatus === "overdue"
        ? '<span class="goal-status goal-status-overdue">Terlambat</span>'
        : goalStatus === "achieved"
          ? '<span class="goal-status goal-status-achieved">Tercapai</span>'
          : "";
    const contributions = goalContributions[goal.id] || [];
    const card = documentRef.createElement("article");
    card.className = "goal-card";
    card.dataset.goalId = goal.id;
    const safeTitle = esc(goal.title || "Target tanpa nama");
    const safeNote = esc(goal.note || "");
    card.innerHTML = `
            <div class="goal-card-top">
              <span class="goal-card-icon"><i class="fa-solid fa-bullseye"></i></span>
              <div class="goal-card-title"><h4>${safeTitle}</h4><p>${safeNote || "Target tabungan pribadi"}</p></div>
              <button type="button" class="goal-icon-action" data-goal-action="edit" aria-label="Edit target"><i class="fa-solid fa-pen"></i></button>
              <button type="button" class="goal-icon-action danger" data-goal-action="delete" aria-label="Hapus target"><i class="fa-solid fa-trash"></i></button>
            </div>
            <div class="goal-progress-numbers">
              <strong>${formatRupiah(saved)}</strong><span>dari ${formatRupiah(target)}</span>
            </div>
            <div class="goal-progress-track"><i style="width:${Math.min(pct, 100)}%"></i></div>
            <div class="goal-progress-meta"><span>${Math.round(pct)}% tercapai</span><span>${remaining ? `Sisa ${formatRupiah(remaining)}` : "Target tercapai"}</span></div>
            <div class="goal-card-footer"><span><i class="fa-regular fa-calendar"></i> ${formatGoalDate(goal.deadline)}${statusBadge}</span><button type="button" data-goal-action="contribute"><i class="fa-solid fa-plus"></i> Tambah tabungan</button></div>
            <div class="goal-contributions">
              <div class="goal-contributions-head"><b>Kontribusi terbaru</b><span>${contributions.length} catatan</span></div>
              ${
                contributions.length
                  ? contributions
                      .slice(0, 3)
                      .map(
                        (item) => `
                <div class="goal-contribution-row" data-contribution-id="${esc(item.id)}">
                  <div><b>${formatRupiah(Number(item.amount) || 0)}</b><small>${formatGoalDate(item.date)}${item.note ? ` · ${esc(item.note)}` : ""}</small></div>
                  <div class="goal-contribution-actions">
                    <button type="button" data-contribution-action="edit" aria-label="Edit kontribusi"><i class="fa-solid fa-pen"></i></button>
                    <button type="button" data-contribution-action="delete" aria-label="Hapus kontribusi"><i class="fa-solid fa-trash"></i></button>
                  </div>
                </div>`,
                      )
                      .join("")
                  : '<p class="goal-no-contribution">Belum ada kontribusi. Catat tabungan pertamamu.</p>'
              }
            </div>`;
    list.appendChild(card);
  });
}

export function fillGoalFormForEdit({ goal, goalId, documentRef = document }) {
  documentRef.getElementById("goal-edit-id").value = goalId;
  documentRef.getElementById("goal-name").value = goal.title || "";
  documentRef.getElementById("goal-target").value =
    Number(goal.targetAmount) || "";
  documentRef.getElementById("goal-deadline").value = goal.deadline || "";
  documentRef.getElementById("goal-note").value = goal.note || "";
  documentRef.getElementById("goal-form-heading").textContent =
    "Edit target tabungan";
  documentRef.getElementById("goal-submit").innerHTML =
    '<i class="fa-solid fa-floppy-disk"></i> Simpan perubahan';
  documentRef.getElementById("goal-cancel-edit").classList.remove("hide");
  documentRef
    .getElementById("goal-form")
    .scrollIntoView({ behavior: "smooth", block: "center" });
  documentRef.getElementById("goal-name").focus();
}
