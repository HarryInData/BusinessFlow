import {
  collection,
  doc,
  addDoc,
  setDoc,
  getDoc as firestoreGetDoc,
  getDocs,
  updateDoc as firestoreUpdateDoc,
  deleteDoc as firestoreDeleteDoc,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
  serverTimestamp,
  QueryConstraint,
  DocumentData,
  Unsubscribe,
  WhereFilterOp,
  OrderByDirection,
} from 'firebase/firestore';
import { db } from './firebase';

// ---------- Generic CRUD Helpers ----------

export async function createDocument<T extends DocumentData>(
  collectionPath: string,
  data: T
): Promise<string> {
  const docRef = await addDoc(collection(db, collectionPath), {
    ...data,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });
  return docRef.id;
}

export async function setDocument<T extends DocumentData>(
  collectionPath: string,
  docId: string,
  data: T
): Promise<void> {
  const docRef = doc(db, collectionPath, docId);
  await setDoc(docRef, {
    ...data,
    createdAt: data.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });
}

export async function getDocument<T>(
  collectionPath: string,
  docId: string
): Promise<T | null> {
  const docRef = doc(db, collectionPath, docId);
  const docSnap = await firestoreGetDoc(docRef);
  if (docSnap.exists()) {
    return { id: docSnap.id, ...docSnap.data() } as T;
  }
  return null;
}

export async function updateDocument<T extends DocumentData>(
  collectionPath: string,
  docId: string,
  data: Partial<T>
): Promise<void> {
  const docRef = doc(db, collectionPath, docId);
  await firestoreUpdateDoc(docRef, {
    ...data,
    updatedAt: new Date().toISOString(),
  });
}

export async function deleteDocument(
  collectionPath: string,
  docId: string
): Promise<void> {
  const docRef = doc(db, collectionPath, docId);
  await firestoreDeleteDoc(docRef);
}

export interface QueryFilter {
  field: string;
  operator: WhereFilterOp;
  value: unknown;
}

export interface QueryOptions {
  filters?: QueryFilter[];
  sortField?: string;
  sortDirection?: OrderByDirection;
  limitCount?: number;
}

export async function queryDocuments<T>(
  collectionPath: string,
  options: QueryOptions = {}
): Promise<T[]> {
  const constraints: QueryConstraint[] = [];

  if (options.filters) {
    for (const filter of options.filters) {
      constraints.push(where(filter.field, filter.operator, filter.value));
    }
  }

  if (options.sortField) {
    constraints.push(orderBy(options.sortField, options.sortDirection || 'desc'));
  }

  if (options.limitCount) {
    constraints.push(limit(options.limitCount));
  }

  const q = query(collection(db, collectionPath), ...constraints);
  const querySnapshot = await getDocs(q);

  return querySnapshot.docs.map((d) => ({
    id: d.id,
    ...d.data(),
  })) as T[];
}

export function subscribeToCollection<T>(
  collectionPath: string,
  callback: (data: T[]) => void,
  options: QueryOptions = {}
): Unsubscribe {
  const constraints: QueryConstraint[] = [];

  if (options.filters) {
    for (const filter of options.filters) {
      constraints.push(where(filter.field, filter.operator, filter.value));
    }
  }

  if (options.sortField) {
    constraints.push(orderBy(options.sortField, options.sortDirection || 'desc'));
  }

  if (options.limitCount) {
    constraints.push(limit(options.limitCount));
  }

  const q = query(collection(db, collectionPath), ...constraints);

  return onSnapshot(q, (snapshot) => {
    const data = snapshot.docs.map((d) => ({
      id: d.id,
      ...d.data(),
    })) as T[];
    callback(data);
  });
}

export function subscribeToDocument<T>(
  collectionPath: string,
  docId: string,
  callback: (data: T | null) => void
): Unsubscribe {
  const docRef = doc(db, collectionPath, docId);

  return onSnapshot(docRef, (snapshot) => {
    if (snapshot.exists()) {
      callback({ id: snapshot.id, ...snapshot.data() } as T);
    } else {
      callback(null);
    }
  });
}
