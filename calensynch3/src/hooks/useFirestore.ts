import { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot, addDoc, updateDoc, deleteDoc, doc, serverTimestamp, QueryConstraint } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from './useAuth';

export function useFirestore<T>(collectionName: string, constraints: QueryConstraint[] = []) {
  const { user } = useAuth();
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) { setData([]); setLoading(false); return; }
    const q = query(collection(db, collectionName), where('userId', '==', user.uid), ...constraints);
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setData(snapshot.docs.map(d => ({ id: d.id, ...d.data() } as T)));
      setLoading(false);
    }, (err) => {
      setError('Failed to load data.');
      setLoading(false);
    });
    return () => unsubscribe();
  }, [user, collectionName]);

  const add = async (item: any) => {
    if (!user) throw new Error('Not authenticated');
    await addDoc(collection(db, collectionName), { ...item, userId: user.uid, createdAt: serverTimestamp() });
  };
  const update = async (id: string, item: any) => await updateDoc(doc(db, collectionName, id), item);
  const remove = async (id: string) => await deleteDoc(doc(db, collectionName, id));

  return { data, loading, error, add, update, remove };
}
