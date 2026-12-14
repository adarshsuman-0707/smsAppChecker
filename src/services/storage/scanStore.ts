import AsyncStorage from '@react-native-async-storage/async-storage';

import type { Prediction } from '@/src/services/analysis/types';

export type ScanSource = 'sms' | 'manual' | 'url';

export interface ScanRecord {
  id: string;
  source: ScanSource;
  sender?: string;
  body: string;
  prediction: Prediction;
  category: string | null;
  riskScore: number | null;
  reasons: string[];
  favourite: boolean;
  createdAt: number;
}

const KEY = 'scans.v1';
const MAX = 500;

let cache: ScanRecord[] | null = null;
const listeners = new Set<() => void>();

async function load(): Promise<ScanRecord[]> {
  if (cache) return cache;
  try {
    const raw = await AsyncStorage.getItem(KEY);
    cache = raw ? (JSON.parse(raw) as ScanRecord[]) : [];
  } catch {
    cache = [];
  }
  return cache;
}

async function persist(list: ScanRecord[]) {
  cache = list;
  await AsyncStorage.setItem(KEY, JSON.stringify(list));
  listeners.forEach((l) => l());
}

export const scanStore = {
  subscribe(fn: () => void) {
    listeners.add(fn);
    return () => {
      listeners.delete(fn);
    };
  },
  list: load,
  async add(r: Omit<ScanRecord, 'id' | 'favourite' | 'createdAt'> & { createdAt?: number }) {
    const list = await load();
    // de-duplicate identical SMS received within 5 seconds (listener can double-fire)
    const now = r.createdAt ?? Date.now();
    const dup = list.find((x) => x.source === r.source && x.body === r.body && x.sender === r.sender && Math.abs(x.createdAt - now) < 5000);
    if (dup) return dup;
    const rec: ScanRecord = { ...r, id: `${now}-${Math.random().toString(36).slice(2, 8)}`, favourite: false, createdAt: now };
    await persist([rec, ...list].slice(0, MAX));
    return rec;
  },
  async toggleFavourite(id: string) {
    const list = await load();
    await persist(list.map((x) => (x.id === id ? { ...x, favourite: !x.favourite } : x)));
  },
  async remove(id: string) {
    const list = await load();
    await persist(list.filter((x) => x.id !== id));
  },
  async clear() {
    await persist([]);
  },
};
