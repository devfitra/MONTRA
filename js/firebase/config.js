import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";

// Salin objek firebaseConfig ASLI dari index.html kamu

export const firebaseConfig = {
  apiKey: "AIzaSyB6uAKYcNgpJZO2mxe10w9QBfkLzc06pqQ",
  authDomain: "montraapp-28677.firebaseapp.com",
  projectId: "montraapp-28677",
  storageBucket: "montraapp-28677.firebasestorage.app",
  messagingSenderId: "648648681090",
  appId: "1:648648681090:web:9ac5c7c3bb2062bd07f69b",
  measurementId: "G-2Z0KYY61Z1",
};

// Inisialisasi Firebase
export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
