// src/context/AuthContext.js
import React, { createContext, useState, useEffect } from 'react';
import { auth } from '../config/firebase';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  onAuthStateChanged,
  signOut as firebaseSignOut,
} from 'firebase/auth';

export const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser]     = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, u => {
      setUser(u);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const signIn = (email, pass) =>
    signInWithEmailAndPassword(auth, email, pass);

  const signUp = (email, pass) =>
    createUserWithEmailAndPassword(auth, email, pass);

  const resetPassword = email =>
    sendPasswordResetEmail(auth, email);

  const signOut = () =>
    firebaseSignOut(auth);

  return (
    <AuthContext.Provider value={{
      user, loading, signIn, signUp, resetPassword, signOut
    }}>
      {children}
    </AuthContext.Provider>
  );
}
