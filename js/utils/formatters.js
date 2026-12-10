export function formatBudgetMonth(key) {
  if (!/^\d{4}-\d{2}$/.test(key || "")) return "bulan ini";
  const [year, month] = key.split("-").map(Number);
  return new Date(year, month - 1, 1).toLocaleDateString("id-ID", {
    month: "long",
    year: "numeric",
  });
}

export function formatGoalDate(value) {
  if (!value) return "Tanpa tenggat";
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime())
    ? "Tanggal tidak valid"
    : date.toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
}

export function formatLocalDate(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export function axisRupiah(v) {
  return v >= 1e6
    ? String(v / 1e6).replace(".", ",") + " jt"
    : v >= 1e3
      ? String(v / 1e3).replace(".", ",") + " rb"
      : v;
}

/**
 * Mengembalikan tanggal hari ini dalam format ISO lokal (YYYY-MM-DD).
 * @returns {string}
 */
export function localDateString() {
  return formatLocalDate(new Date());
}
