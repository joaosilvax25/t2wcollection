// src/services/userService.js
import { db, storage } from '../config/firebase';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

// 1) Lê perfil do usuário no Firestore
export async function loadProfile(uid) {
  const snap = await getDoc(doc(db, 'users', uid));
  return snap.exists() ? snap.data() : {};
}

// 2) Salva perfil: nome, bio e faz upload de avatar/capa se necessário
export async function saveProfile(uid, { username, bio, avatarUri, coverUri }) {
  const data = { username, bio };

  // Se avatarUri for uma URI local (não um link HTTP), faz upload
  if (avatarUri && !avatarUri.startsWith('https://')) {
    const resp = await fetch(avatarUri);
    const blob = await resp.blob();
    const avatarRef = ref(storage, `avatars/${uid}.jpg`);
    await uploadBytes(avatarRef, blob);
    data.avatarUrl = await getDownloadURL(avatarRef);
  }

  // Mesma lógica para a capa
  if (coverUri && !coverUri.startsWith('https://')) {
    const resp = await fetch(coverUri);
    const blob = await resp.blob();
    const coverRef = ref(storage, `covers/${uid}.jpg`);
    await uploadBytes(coverRef, blob);
    data.coverUrl = await getDownloadURL(coverRef);
  }

  // Grava (ou mescla) os dados no documento users/{uid}
  await setDoc(doc(db, 'users', uid), data, { merge: true });
}

