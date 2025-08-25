
// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyB-db6UuT2kh0Klw3CDh-rpo4_i0s_k8yk",
  authDomain: "grocery-inventory-f5e1b.firebaseapp.com",
  projectId: "grocery-inventory-f5e1b",
  storageBucket: "grocery-inventory-f5e1b.firebasestorage.app",
  messagingSenderId: "1063249740704",
  appId: "1:1063249740704:web:8f016eb3852eaf09539ac5"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
