import { getApp, getApps, initializeApp } from "firebase/app";
import { GoogleAuthProvider, getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBIDF74X-LzBUOAMaDsH2F--wMISd-bAqg",
  authDomain: "zara-smart.firebaseapp.com",
  projectId: "zara-smart",
  storageBucket: "zara-smart.firebasestorage.app",
  messagingSenderId: "343421249709",
  appId: "1:343421249709:web:b7945891d417f52a233e24"
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });