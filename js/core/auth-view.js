// ==========================================
// MONTRA 2.0 - AUTH VIEW SWITCHER CONTROLLER
// ==========================================

const CLASS_TAB_ACTIVE =
  "flex-1 py-2.5 rounded-xl text-xs md:text-sm font-bold bg-white text-slate-800 shadow-sm transition-all text-center";
const CLASS_TAB_INACTIVE =
  "flex-1 py-2.5 rounded-xl text-xs md:text-sm font-bold text-slate-500 hover:text-slate-800 transition-all text-center";

/**
 * Controller untuk mengelola peralihan tampilan antara form Login dan Register pada layar autentikasi.
 * Menggunakan prinsip Dependency Injection tanpa query DOM, Firebase, atau state aplikasi.
 *
 * @param {Object} [options={}]
 * @param {HTMLElement} [options.loginForm] - Elemen form login (#login-form)
 * @param {HTMLElement} [options.registerForm] - Elemen form register (#register-form)
 * @param {HTMLElement} [options.authTabLogin] - Tombol tab login (#auth-tab-login)
 * @param {HTMLElement} [options.authTabRegister] - Tombol tab register (#auth-tab-register)
 * @returns {{ switchToLogin: () => void, switchToRegister: () => void }}
 */
export function createAuthSwitcher({
  loginForm,
  registerForm,
  authTabLogin,
  authTabRegister,
} = {}) {
  function switchToLogin() {
    if (loginForm) loginForm.classList.remove("hide");
    if (registerForm) registerForm.classList.add("hide");
    if (authTabLogin) authTabLogin.className = CLASS_TAB_ACTIVE;
    if (authTabRegister) authTabRegister.className = CLASS_TAB_INACTIVE;
  }

  function switchToRegister() {
    if (loginForm) loginForm.classList.add("hide");
    if (registerForm) registerForm.classList.remove("hide");
    if (authTabRegister) authTabRegister.className = CLASS_TAB_ACTIVE;
    if (authTabLogin) authTabLogin.className = CLASS_TAB_INACTIVE;
  }

  return {
    switchToLogin,
    switchToRegister,
  };
}
