import { initializeApp } from "firebase/app"
import { getFirestore } from "firebase/firestore"
import { getStorage } from "firebase/storage"
import { getAuth } from "firebase/auth"

const firebaseConfig = {
  apiKey: "AIzaSyC2F9Dq85JOlUKVolKYK_MruABZU1tsdsA",
  authDomain: "daniel-ecom-1077f.firebaseapp.com",
  databaseURL: "https://daniel-ecom-1077f-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "daniel-ecom-1077f",
  storageBucket: "daniel-ecom-1077f.firebasestorage.app",
  messagingSenderId: "112445996938",
  appId: "1:112445996938:web:7a54a532c8b89356619273",
  measurementId: "G-Z32J2DYBYL"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig)
const db = getFirestore(app)
const storage = getStorage(app)
const auth = getAuth(app)
export { firebaseConfig }
export { db, storage, auth, app}