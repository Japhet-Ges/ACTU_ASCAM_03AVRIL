import { getPendingPoints, markAsSynced } from '../local-db/gpsDb';

const API_BASE = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000/api/v1';

type SyncResult = {
  synced: number;
  failed: number;
};

let _isSyncing = false;

export async function syncPendingPoints(planId: string, token: string): Promise<SyncResult> {
  if (_isSyncing) return { synced: 0, failed: 0 };
  _isSyncing = true;

  try {
    const pending = getPendingPoints(planId);
    if (pending.length === 0) {
      _isSyncing = false;
      return { synced: 0, failed: 0 };
    }

    const BATCH_SIZE = 100;
    let totalSynced = 0;
    let totalFailed = 0;

    for (let i = 0; i < pending.length; i += BATCH_SIZE) {
      const batch = pending.slice(i, i + BATCH_SIZE);
      const payload = batch.map((p) => ({
        latitude: p.latitude,
        longitude: p.longitude,
        accuracy: p.accuracy,
        time: p.timestamp,
        isOffline: true,
      }));

      try {
        void API_BASE;
        void token;
        void payload;
        await mockApiCall();

        /*
        const res = await fetch(`${API_BASE}/gps/sync`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ planId, points: payload }),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        */

        const ids = batch.map((p) => p.id).filter((id): id is number => typeof id === 'number');
        if (ids.length > 0) {
          markAsSynced(ids);
        }
        totalSynced += batch.length;
      } catch {
        totalFailed += batch.length;
      }
    }

    _isSyncing = false;
    return { synced: totalSynced, failed: totalFailed };
  } catch {
    _isSyncing = false;
    return { synced: 0, failed: 0 };
  }
}

export async function sendSinglePoint(
  planId: string,
  point: { latitude: number; longitude: number; accuracy: number | null; timestamp: string },
  token: string
): Promise<boolean> {
  try {
    void planId;
    void point;
    void token;
    await mockApiCall();

    /*
    const res = await fetch(`${API_BASE}/gps/points`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ planId, ...point }),
    });
    return res.ok;
    */

    return true;
  } catch {
    return false;
  }
}

function mockApiCall(): Promise<void> {
  return new Promise((r) => setTimeout(r, 200));
}
