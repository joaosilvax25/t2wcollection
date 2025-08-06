// src/services/galleryService.js

import { db, storage } from '../config/firebase';
import {
  collection,
  query,
  where,
  orderBy,
  getDocs,
  addDoc,
  doc,
  setDoc,
  deleteDoc,
  serverTimestamp
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

// 1) Listar galerias de um usuário
export async function listGalleries(uid) {
  const q = query(
    collection(db, 'galleries'),
    where('owner', '==', uid),
    orderBy('createdAt', 'desc')
  );
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

// 2) Criar nova galeria (com upload opcional de imagem de capa)
export async function createGallery(uid, name, imageUri = null) {
  let imageUrl = null;

  if (imageUri) {
    // faz upload da imagem para Storage
    const resp = await fetch(imageUri);
    const blob = await resp.blob();
    const storageRef = ref(storage, `gallery_covers/${uid}_${Date.now()}.jpg`);
    await uploadBytes(storageRef, blob);
    imageUrl = await getDownloadURL(storageRef);
  }

  // salva no Firestore
  const docRef = await addDoc(collection(db, 'galleries'), {
    owner: uid,
    name,
    imageUrl,
    createdAt: serverTimestamp()
  });
  return docRef.id;
}

// 3) Atualizar galeria (nome e, opcionalmente, capa)
export async function updateGallery(galleryId, name, imageUri = null) {
  const data = { name };

  // se vier uma nova URI local, faz upload
  if (imageUri && !imageUri.startsWith('https://')) {
    const resp = await fetch(imageUri);
    const blob = await resp.blob();
    const storageRef = ref(storage, `gallery_covers/${galleryId}.jpg`);
    await uploadBytes(storageRef, blob);
    data.imageUrl = await getDownloadURL(storageRef);
  }

  // mescla os dados no documento existente
  await setDoc(doc(db, 'galleries', galleryId), data, { merge: true });
}

// 4) Deletar galeria
export async function deleteGallery(galleryId) {
  await deleteDoc(doc(db, 'galleries', galleryId));
}
