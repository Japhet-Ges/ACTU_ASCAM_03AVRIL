import * as Location from 'expo-location';

import { getPendingCount, insertGpsPoint } from '../local-db/gpsDb';
import { apiSendGpsPoint } from './api.service';

export type GpsPoint = {
  latitude: number;
  longitude: number;
  accuracy: number | null;
  timestamp: string;
};

export type GpsStatus = 'idle' | 'active' | 'offline' | 'error' | 'permission_denied';

type GpsCallback = (point: GpsPoint, pendingCount: number) => void;
type StatusCallback = (status: GpsStatus) => void;

let _subscription: Location.LocationSubscription | null = null;
let _planId: string | null = null;
let _isOnline = true;
let _onPoint: GpsCallback | null = null;
let _onStatus: StatusCallback | null = null;

export async function requestLocationPermission(): Promise<boolean> {
  const { status } = await Location.requestForegroundPermissionsAsync();
  return status === 'granted';
}

export async function startTracking(
  planId: string,
  isOnline: boolean,
  onPoint: GpsCallback,
  onStatus: StatusCallback
): Promise<boolean> {
  await stopTracking();

  _planId = planId;
  _isOnline = isOnline;
  _onPoint = onPoint;
  _onStatus = onStatus;

  const granted = await requestLocationPermission();
  if (!granted) {
    _onStatus?.('permission_denied');
    return false;
  }

  _onStatus?.(_isOnline ? 'active' : 'offline');

  try {
    _subscription = await Location.watchPositionAsync(
      {
        accuracy: Location.Accuracy.High,
        timeInterval: 30_000,
        distanceInterval: 50,
      },
      (location) => {
        if (!_planId) return;

        const point: GpsPoint = {
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
          accuracy: location.coords.accuracy ?? null,
          timestamp: new Date(location.timestamp).toISOString(),
        };

        insertGpsPoint({ planId: _planId, ...point });

        const pending = getPendingCount(_planId);
        _onPoint?.(point, pending);

        if (_isOnline) {
          void apiSendGpsPoint({
            planId: _planId,
            latitude: point.latitude,
            longitude: point.longitude,
            accuracy: point.accuracy,
            time: point.timestamp,
          }).catch(() => {
            // en cas d'échec, le point reste en base locale et sera synchronisé plus tard
          });
          _onStatus?.('active');
        } else {
          _onStatus?.('offline');
        }
      }
    );
    return true;
  } catch {
    _onStatus?.('error');
    return false;
  }
}

export function updateNetworkStatus(isOnline: boolean): void {
  _isOnline = isOnline;
  if (_subscription) {
    _onStatus?.(isOnline ? 'active' : 'offline');
  }
}

export async function stopTracking(): Promise<void> {
  if (_subscription) {
    _subscription.remove();
    _subscription = null;
  }
  _planId = null;
  _onPoint = null;
  _onStatus = null;
}

export async function getCurrentPosition(): Promise<GpsPoint | null> {
  try {
    const granted = await requestLocationPermission();
    if (!granted) return null;
    const loc = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });
    return {
      latitude: loc.coords.latitude,
      longitude: loc.coords.longitude,
      accuracy: loc.coords.accuracy ?? null,
      timestamp: new Date(loc.timestamp).toISOString(),
    };
  } catch {
    return null;
  }
}
