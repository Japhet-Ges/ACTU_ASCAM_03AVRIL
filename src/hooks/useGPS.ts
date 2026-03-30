import { useState, useEffect, useRef, useCallback } from 'react';

import { getPendingCount } from '../local-db/gpsDb';
import { useAuthStore } from '../store/authStore';
import { startTracking, stopTracking, type GpsPoint, type GpsStatus } from '../services/gps.service';
import { syncPendingPoints } from '../services/sync.service';

import { useNetworkStatus } from './useNetworkStatus';

export interface GpsState {
  status: GpsStatus;
  lastPoint: GpsPoint | null;
  pendingCount: number;
  isSyncing: boolean;
}

export function useGPS(planId: string | null) {
  const token = useAuthStore((s) => s.token);
  const { isOnline } = useNetworkStatus();
  const [state, setState] = useState<GpsState>({
    status: 'idle',
    lastPoint: null,
    pendingCount: 0,
    isSyncing: false,
  });

  const wasOfflineRef = useRef(false);

  useEffect(() => {
    if (!planId) {
      void stopTracking();
      setState({ status: 'idle', lastPoint: null, pendingCount: 0, isSyncing: false });
      return;
    }

    void startTracking(
      planId,
      isOnline,
      (point, pending) => {
        setState((s) => ({ ...s, lastPoint: point, pendingCount: pending }));
      },
      (status) => {
        setState((s) => ({ ...s, status }));
      }
    );

    return () => {
      void stopTracking();
    };
    // isOnline est propagé au service via updateNetworkStatus (NetworkStatusProvider)
  }, [planId]);

  useEffect(() => {
    if (!planId || !token) return;

    if (isOnline && wasOfflineRef.current) {
      setState((s) => ({ ...s, isSyncing: true, status: 'active' }));
      void syncPendingPoints(planId, token).then(() => {
        setState((s) => ({
          ...s,
          isSyncing: false,
          pendingCount: getPendingCount(planId),
        }));
      });
    }

    wasOfflineRef.current = !isOnline;
  }, [isOnline, planId, token]);

  const syncNow = useCallback(async () => {
    if (!planId || !token || !isOnline) return;
    setState((s) => ({ ...s, isSyncing: true }));
    await syncPendingPoints(planId, token);
    setState((s) => ({
      ...s,
      isSyncing: false,
      pendingCount: getPendingCount(planId),
    }));
  }, [planId, token, isOnline]);

  return { ...state, isOnline, syncNow };
}
