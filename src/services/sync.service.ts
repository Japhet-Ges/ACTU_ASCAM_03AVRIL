import { getPendingPoints, markAsSynced } from '../local-db/gpsDb';
import { apiSyncGpsBatch } from './api.service';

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
        void token; // le JWT est déjà injecté côté api.service
        await apiSyncGpsBatch(planId, payload);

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
  void planId;
  void point;
  void token;
  // La voie normale passe par apiSendGpsPoint directement depuis gps.service.ts.
  return true;
}
