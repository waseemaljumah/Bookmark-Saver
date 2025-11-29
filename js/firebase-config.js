// js/firebase-config.js
// ملف Module (type="module" في الـ HTML)

// Firebase Core
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-app.js";

// Auth
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut,
  updateProfile,
  sendPasswordResetEmail,
  GoogleAuthProvider,
  signInWithPopup,
} from "https://www.gstatic.com/firebasejs/11.0.1/firebase-auth.js";

// Firestore
import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
  query,
  where,
  orderBy,
  onSnapshot,
  doc,
  deleteDoc,
  updateDoc,
  serverTimestamp,
} from "https://www.gstatic.com/firebasejs/11.0.1/firebase-firestore.js";

// إعدادات Firebase
const firebaseConfig = {
  apiKey: "AIzaSyCtnB3hn9iNiqz5ni6k4MU_LxiqUb4ADdY",
  authDomain: "bookmark-saver-auth.firebaseapp.com",
  projectId: "bookmark-saver-auth",
  storageBucket: "bookmark-saver-auth.firebasestorage.app",
  messagingSenderId: "797682090748",
  appId: "1:797682090748:web:9dbf4b3b4bcef43af44d79",
};

// تهيئة Firebase
const app = initializeApp(firebaseConfig);

// Auth
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

// Firestore
const db = getFirestore(app);

// نجعل الدوال متاحة لباقي الملفات
window.firebaseAuth = auth;
window.firebaseCreateUser = createUserWithEmailAndPassword;
window.firebaseSignIn = signInWithEmailAndPassword;
window.firebaseOnAuthStateChanged = onAuthStateChanged;
window.firebaseSignOut = signOut;
window.firebaseUpdateProfile = updateProfile;
window.firebaseResetPassword = sendPasswordResetEmail;
window.firebaseGoogleProvider = googleProvider;
window.firebaseSignInWithPopup = signInWithPopup;

// Firestore helpers
window.firestore = {
  db,
  collection,
  addDoc,
  getDocs,
  query,
  where,
  orderBy,
  onSnapshot,
  doc,
  deleteDoc,
  updateDoc,
  serverTimestamp,
};

console.log("🔥 Firebase initialized successfully");
