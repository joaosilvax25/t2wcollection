// src/config/firebase.js
import { initializeApp } from 'firebase/app';
import { getAuth }        from 'firebase/auth';
import { getFirestore }   from 'firebase/firestore';
import { getStorage }     from 'firebase/storage';

const firebaseConfig = {
  apiKey:            "AIzaSyDedZrUbXSb_WoLFECCsAJMggT_AK3W0BE",
  authDomain:        "t2wcollection.firebaseapp.com",
  projectId:         "t2wcollection",
  storageBucket:     "t2wcollection.firebasestorage.app",
  messagingSenderId: "640719361240",
  appId:             "1:640719361240:web:7813d9e61c2dc607cef3ad"
};

const app      = initializeApp(firebaseConfig);
export const auth    = getAuth(app);
export const db      = getFirestore(app);
export const storage = getStorage(app);
