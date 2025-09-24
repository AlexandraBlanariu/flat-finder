import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAe5l9R0EeNmcarU2ThCNBb9GbyQKJr514",
  authDomain: "flatfinder-fe050.firebaseapp.com",
  projectId: "flatfinder-fe050",
  storageBucket: "flatfinder-fe050.firebasestorage.app",
  messagingSenderId: "933471400169",
  appId: "1:933471400169:web:2d460c910a3ae844858078",
  measurementId: "G-9DW8MWD5F7"
};


const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);