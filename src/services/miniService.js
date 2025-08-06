// src/services/miniService.js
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

// 1) Lista
export async function listMinis(ownerUid, galleryId = null) {
  let q = query(
    collection(db, 'minis'),
    where('owner', '==', ownerUid),
    orderBy('createdAt', 'desc')
  );
  if (galleryId) {
    q = query(
      collection(db, 'minis'),
      where('owner', '==', ownerUid),
      where('galleryId', '==', galleryId),
      orderBy('createdAt','desc')
    );
  }
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

// 2) Cria nova mini (upload + Firestore)
export async function addMini({ owner, galleryId, name, price, imageUri, description = '' }) {
  let imageUrl = null;
  if (imageUri) {
    const resp = await fetch(imageUri);
    const blob = await resp.blob();
    const storageRef = ref(storage, `minis/${owner}/${Date.now()}.jpg`);
    await uploadBytes(storageRef, blob);
    imageUrl = await getDownloadURL(storageRef);
  }

  const refDoc = await addDoc(collection(db, 'minis'), {
    owner,
    galleryId,
    name,
    price: Number(price) || 0,
    description,
    imageUrl,
    createdAt: serverTimestamp()
  });
  return refDoc.id;
}

// 3) Atualiza mini (incluindo descrição)
export async function updateMini(id, { galleryId, name, price, imageUri, description = '' }) {
  const data = {
    galleryId,
    name,
    price: Number(price) || 0,
    description,
    updatedAt: serverTimestamp()
  };

  // se veio URI local, faz novo upload
  if (imageUri && !imageUri.startsWith('https://')) {
    const resp = await fetch(imageUri);
    const blob = await resp.blob();
    const storageRef = ref(storage, `minis/${id}.jpg`);
    await uploadBytes(storageRef, blob);
    data.imageUrl = await getDownloadURL(storageRef);
  }

  await setDoc(doc(db, 'minis', id), data, { merge: true });
}

// 4) Deleta
export async function deleteMini(id) {
  await deleteDoc(doc(db, 'minis', id));
}
