import { initializeApp } from "firebase/app"
import { getFirestore } from "firebase/firestore"
import { getStorage } from "firebase/storage"
import { getAuth } from "firebase/auth"

const firebaseConfig = {
  apiKey: "AIzaSyB4AQimzu_qzFxr8u1HDTqWD1Q5NYw1DgM",
  authDomain: "clothify-1.firebaseapp.com",
  projectId: "clothify-1",
  storageBucket: "clothify-1.firebasestorage.app",
  messagingSenderId: "160076692086",
  appId: "1:160076692086:web:16f40aa8148c08276b3d57",
  measurementId: "G-6SJFEEZZRM"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig)
const db = getFirestore(app)
const storage = getStorage(app)
const auth = getAuth(app)
export { firebaseConfig }
export { db, storage, auth, app }