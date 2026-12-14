import { useEffect, useState } from 'react';

import { scanStore, type ScanRecord } from '@/src/services/storage/scanStore';

export function useScans() {
  const [scans, setScans] = useState<ScanRecord[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let alive = true;
    const refresh = () => scanStore.list().then((l) => { if (alive) { setScans([...l]); setLoading(false); } });
    refresh();
    const off = scanStore.subscribe(refresh);
    return () => { alive = false; off(); };
  }, []);
  return { scans, loading };
}
