import { db } from "./config.js";
import {
  collection,
  addDoc,
  onSnapshot,
  deleteDoc,
  updateDoc,
  doc,
  setDoc,
  runTransaction,
  serverTimestamp,
  getDocs,
  writeBatch,
} from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";

export {
  db,
  collection,
  addDoc,
  onSnapshot,
  deleteDoc,
  updateDoc,
  doc,
  setDoc,
  runTransaction,
  serverTimestamp,
  getDocs,
  writeBatch,
};

const DEFAULT_APP_ID = "cuantracker-portfolio-app";

/**
 * Menghasilkan DocumentReference untuk dokumen anggaran pengguna.
 * Path: artifacts/{appId}/users/{uid}/settings/budgets
 *
 * @param {string} uid - ID Pengguna (Firebase Auth UID)
 * @param {Object} [options={}] - Opsi dependensi opsional
 * @param {import("https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js").Firestore} [options.dbInstance]
 * @param {string} [options.appId]
 * @returns {import("https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js").DocumentReference}
 */
export function budgetDoc(uid, options = {}) {
  const dbInstance = options.dbInstance || db;
  const appId =
    options.appId ||
    (typeof __app_id !== "undefined" ? __app_id : DEFAULT_APP_ID);
  return doc(
    dbInstance,
    "artifacts",
    appId,
    "users",
    uid,
    "settings",
    "budgets",
  );
}

/**
 * Menghasilkan CollectionReference untuk koleksi target tabungan (savings goals) pengguna.
 * Path: artifacts/{appId}/users/{uid}/savingsGoals
 *
 * @param {string} uid - ID Pengguna (Firebase Auth UID)
 * @param {Object} [options={}] - Opsi dependensi opsional
 * @param {import("https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js").Firestore} [options.dbInstance]
 * @param {string} [options.appId]
 * @returns {import("https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js").CollectionReference}
 */
export function goalsCollection(uid, options = {}) {
  const dbInstance = options.dbInstance || db;
  const appId =
    options.appId ||
    (typeof __app_id !== "undefined" ? __app_id : DEFAULT_APP_ID);
  return collection(
    dbInstance,
    "artifacts",
    appId,
    "users",
    uid,
    "savingsGoals",
  );
}

/**
 * Menghasilkan DocumentReference untuk dokumen target tabungan (savings goal) spesifik pengguna.
 * Path: artifacts/{appId}/users/{uid}/savingsGoals/{goalId}
 *
 * @param {string} uid - ID Pengguna (Firebase Auth UID)
 * @param {string} goalId - ID Dokumen Goal
 * @param {Object} [options={}] - Opsi dependensi opsional
 * @param {import("https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js").Firestore} [options.dbInstance]
 * @param {string} [options.appId]
 * @returns {import("https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js").DocumentReference}
 */
export function goalDocument(uid, goalId, options = {}) {
  const dbInstance = options.dbInstance || db;
  const appId =
    options.appId ||
    (typeof __app_id !== "undefined" ? __app_id : DEFAULT_APP_ID);
  return doc(
    dbInstance,
    "artifacts",
    appId,
    "users",
    uid,
    "savingsGoals",
    goalId,
  );
}

/**
 * Menghasilkan CollectionReference untuk sub-koleksi kontribusi tabungan dari target tabungan spesifik pengguna.
 * Path: artifacts/{appId}/users/{uid}/savingsGoals/{goalId}/contributions
 *
 * @param {string} uid - ID Pengguna (Firebase Auth UID)
 * @param {string} goalId - ID Dokumen Goal induk
 * @param {Object} [options={}] - Opsi dependensi opsional
 * @param {import("https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js").Firestore} [options.dbInstance]
 * @param {string} [options.appId]
 * @returns {import("https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js").CollectionReference}
 */
export function contributionsCollection(uid, goalId, options = {}) {
  const dbInstance = options.dbInstance || db;
  const appId =
    options.appId ||
    (typeof __app_id !== "undefined" ? __app_id : DEFAULT_APP_ID);
  return collection(
    dbInstance,
    "artifacts",
    appId,
    "users",
    uid,
    "savingsGoals",
    goalId,
    "contributions",
  );
}

/**
 * Menghasilkan DocumentReference untuk dokumen catatan kontribusi tabungan spesifik pengguna.
 * Path: artifacts/{appId}/users/{uid}/savingsGoals/{goalId}/contributions/{contributionId}
 *
 * @param {string} uid - ID Pengguna (Firebase Auth UID)
 * @param {string} goalId - ID Dokumen Goal induk
 * @param {string} contributionId - ID Dokumen Kontribusi
 * @param {Object} [options={}] - Opsi dependensi opsional
 * @param {import("https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js").Firestore} [options.dbInstance]
 * @param {string} [options.appId]
 * @returns {import("https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js").DocumentReference}
 */
export function contributionDocument(uid, goalId, contributionId, options = {}) {
  const dbInstance = options.dbInstance || db;
  const appId =
    options.appId ||
    (typeof __app_id !== "undefined" ? __app_id : DEFAULT_APP_ID);
  return doc(
    dbInstance,
    "artifacts",
    appId,
    "users",
    uid,
    "savingsGoals",
    goalId,
    "contributions",
    contributionId,
  );
}
