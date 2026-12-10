// ==========================================
// MONTRA 2.0 - MONEY PRIVACY CONTROLLER
// ==========================================

const CLASS_BODY_HIDDEN = "mx-money-hidden";
const ICON_SHOW = "fa-regular fa-eye";
const ICON_HIDE = "fa-regular fa-eye-slash";
const LABEL_SHOW = "Tampilkan nominal";
const LABEL_HIDE = "Sembunyikan nominal";
const ARIA_SHOW = "Tampilkan nominal uang";
const ARIA_HIDE = "Sembunyikan nominal uang";

/**
 * Controller untuk mengelola mode privasi nominal uang (blur visual).
 * Menggunakan prinsip Dependency Injection tanpa query DOM, Firebase, atau state aplikasi.
 *
 * @param {Object} [options={}]
 * @param {HTMLElement} [options.bodyElement] - Elemen body dokumen (mis. document.body)
 * @param {HTMLElement} [options.privacyButton] - Elemen tombol toggle privasi (#toggle-money-privacy)
 * @param {HTMLElement} [options.privacyIcon] - Elemen icon di dalam tombol (button > i)
 * @param {HTMLElement} [options.privacyLabel] - Elemen teks label di dalam tombol (button > span)
 * @returns {{ setPrivacy: (hidden: boolean) => void }}
 */
export function createMoneyPrivacyController({
  bodyElement,
  privacyButton,
  privacyIcon,
  privacyLabel,
} = {}) {
  function setPrivacy(hidden) {
    if (bodyElement) {
      bodyElement.classList.toggle(CLASS_BODY_HIDDEN, hidden);
    }
    if (privacyButton) {
      privacyButton.setAttribute("aria-pressed", String(hidden));
      privacyButton.setAttribute(
        "aria-label",
        hidden ? ARIA_SHOW : ARIA_HIDE,
      );
      privacyButton.title = hidden ? ARIA_SHOW : ARIA_HIDE;
    }
    if (privacyIcon) {
      privacyIcon.className = hidden ? ICON_SHOW : ICON_HIDE;
    }
    if (privacyLabel) {
      privacyLabel.textContent = hidden ? LABEL_SHOW : LABEL_HIDE;
    }
  }

  return {
    setPrivacy,
  };
}
