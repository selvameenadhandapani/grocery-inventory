import {
    addDoc,
    collection,
    deleteDoc,
    doc,
    getDoc,
    getDocs,
    orderBy,
    query,
    serverTimestamp,
    Timestamp,
    updateDoc
} from 'firebase/firestore';
import { InventoryItem } from '../types';
import { computeNextPurchase } from '../utils/date';
import { db } from './firebaseConfig';
  
  const COL = 'inventory';
  const colRef = collection(db, COL);
  
  const fromFirestore = (id: string, data: any): InventoryItem => ({
    id,
    itemName: data.itemName,
    category: data.category,
    quantity: data.quantity,
    daysLast: data.daysLast,
    lastBought: data.lastBought ? (data.lastBought as Timestamp).toDate() : null,
    nextPurchase: (data.nextPurchase as Timestamp).toDate(),
  });
  
  export const listAllItems = async (): Promise<InventoryItem[]> => {
    const snap = await getDocs(query(colRef, orderBy('itemName')));
    return snap.docs.map((d) => fromFirestore(d.id, d.data()));
  };
  
  export const searchItemNames = async (prefix: string): Promise<string[]> => {
    // Simple client-side filter for demo: pull all and filter. For large data, use a search index.
    const items = await listAllItems();
    const p = prefix.toLowerCase();
    return items
      .map((i) => i.itemName)
      .filter((name) => name.toLowerCase().startsWith(p))
      .slice(0, 10);
  };
  
  export const addItem = async (item: Omit<InventoryItem, 'id' | 'nextPurchase'>) => {
    const nextPurchase = computeNextPurchase(item.lastBought ?? null, item.daysLast);
    await addDoc(colRef, {
      itemName: item.itemName.trim(),
      category: item.category ?? '',
      quantity: item.quantity,
      daysLast: item.daysLast,
      lastBought: item.lastBought ? Timestamp.fromDate(item.lastBought) : null,
      nextPurchase: Timestamp.fromDate(nextPurchase),
      createdAt: serverTimestamp(),
    });
  };
  
  export const updateItem = async (id: string, patch: Partial<InventoryItem>) => {
    const ref = doc(db, COL, id);
    const existing = await getDoc(ref);
    if (!existing.exists()) return;
    const data = existing.data();
    const merged = { ...data, ...patch } as any;
    const lastBought = merged.lastBought ? (merged.lastBought instanceof Date ? merged.lastBought : (merged.lastBought as Timestamp).toDate()) : null;
    const daysLast = merged.daysLast ?? data.daysLast;
    merged.nextPurchase = Timestamp.fromDate(computeNextPurchase(lastBought, daysLast));
    if (lastBought) merged.lastBought = Timestamp.fromDate(lastBought);
    await updateDoc(ref, merged);
  };
  
  export const deleteItem = async (id: string) => {
    await deleteDoc(doc(db, COL, id));
  };
  
  export const listDueInNextWeek = async (): Promise<InventoryItem[]> => {
    const all = await listAllItems();
    const weekFromNow = new Date();
    weekFromNow.setDate(weekFromNow.getDate() + 7);
    return all.filter((i) => i.nextPurchase >= new Date() && i.nextPurchase <= weekFromNow);
  };
  
  export const recordPurchase = async (
    id: string,
    { addedQuantity, daysLast }: { addedQuantity: number; daysLast: number }
  ) => {
    const ref = doc(db, COL, id);
    const snap = await getDoc(ref);
    if (!snap.exists()) return;
    const data = snap.data();
    const currentQty = data.quantity ?? 0;
    const newQty = currentQty + addedQuantity;
    const lb = new Date(); // default lastBought to now on purchase
    const next = computeNextPurchase(lb, daysLast);
    await updateDoc(ref, {
      quantity: newQty,
      daysLast,
      lastBought: Timestamp.fromDate(lb),
      nextPurchase: Timestamp.fromDate(next),
    });
  };
  