export function showToast(message, type = "success", container) {
  if (!container) return;

  const toast = document.createElement("div");
  const bgColor =
    type === "success"
      ? "bg-emerald-600"
      : type === "error"
        ? "bg-rose-600"
        : "bg-blue-600";
  const icon =
    type === "success"
      ? "fa-check-circle"
      : type === "error"
        ? "fa-circle-xmark"
        : "fa-info-circle";

  toast.className = `${bgColor} text-white px-5 py-3 rounded-xl shadow-lg flex items-center gap-3 transform translate-x-full opacity-0 toast z-50`;
  toast.innerHTML = `<i class="fa-solid ${icon}"></i> <span class="font-medium text-sm"></span>`;
  toast.querySelector("span").textContent = message;
  toast.dataset.type = type;

  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.remove("translate-x-full", "opacity-0");
  }, 10);

  setTimeout(() => {
    toast.classList.add("opacity-0", "translate-x-full");
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}
