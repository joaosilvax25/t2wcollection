// src/services/followService.js
import { db } from '../config/firebase';
import {
  collection,
  query,
  where,
  getDocs,
} from 'firebase/firestore';

// retorna array de uids que o usuário está seguindo
export async function listFollowing(uid) {
  const q = query(
    collection(db, 'follows'),
    where('follower', '==', uid)
  );
  const snap = await getDocs(q);
  return snap.docs.map(d => d.data().following);
}

// retorna array de uids que seguem o usuário
export async function listFollowers(uid) {
  const q = query(
    collection(db, 'follows'),
    where('following', '==', uid)
  );
  const snap = await getDocs(q);
  return snap.docs.map(d => d.data().follower);
}

// opcional: busque perfil de cada uid
import { doc, getDoc } from 'firebase/firestore';
export async function fetchUserProfile(uid) {
  const ref = doc(db, 'users', uid);
  const snap = await getDoc(ref);
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}
