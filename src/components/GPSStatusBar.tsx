import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';

import { COLORS, RADIUS } from '../constants/theme';
import type { GpsStatus } from '../services/gps.service';

interface GPSStatusBarProps {
  status: GpsStatus;
  pendingCount: number;
  isSyncing: boolean;
  lastPoint: { latitude: number; longitude: number; timestamp: string } | null;
  isOnline: boolean;
  onSyncPress?: () => void;
}

type StatusCfg = { label: string; color: string; bg: string };

const STATUS_CONFIG: Record<GpsStatus, StatusCfg> = {
  idle: { label: 'GPS inactif', color: COLORS.textSecondary, bg: COLORS.background },
  active: { label: 'GPS actif', color: COLORS.success, bg: COLORS.successLight },
  offline: { label: 'Hors réseau — GPS actif', color: COLORS.warning, bg: COLORS.warningLight },
  error: { label: 'Erreur GPS', color: COLORS.danger, bg: COLORS.dangerLight },
  permission_denied: { label: 'Permission refusée', color: COLORS.danger, bg: COLORS.dangerLight },
};

function fmtTime(iso: string): string {
  return new Date(iso).toLocaleTimeString('fr-CA', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export function GPSStatusBar({
  status,
  pendingCount,
  isSyncing,
  lastPoint,
  isOnline,
  onSyncPress,
}: GPSStatusBarProps) {
  const cfg = STATUS_CONFIG[status];

  return (
    <View style={[styles.wrap, { backgroundColor: cfg.bg }]}>
      <View style={styles.left}>
        <View style={[styles.dot, { backgroundColor: cfg.color }]} />
        <View style={styles.leftTextCol}>
          <Text style={[styles.statusTxt, { color: cfg.color }]}>{cfg.label}</Text>
          {lastPoint ? (
            <Text style={styles.lastTxt}>
              Dernière position : {fmtTime(lastPoint.timestamp)}
              {'  '}
              {lastPoint.latitude.toFixed(5)}, {lastPoint.longitude.toFixed(5)}
            </Text>
          ) : null}
        </View>
      </View>

      <View style={styles.right}>
        {pendingCount > 0 ? (
          <View style={styles.pendingBadge}>
            <Text style={styles.pendingTxt}>
              {isSyncing ? '↑ sync...' : `${pendingCount} pts`}
            </Text>
          </View>
        ) : null}

        {isOnline && pendingCount > 0 && !isSyncing && onSyncPress ? (
          <TouchableOpacity style={styles.syncBtn} onPress={onSyncPress} activeOpacity={0.85}>
            <Text style={styles.syncTxt}>Sync ↑</Text>
          </TouchableOpacity>
        ) : null}

        {isSyncing ? <ActivityIndicator size="small" color={COLORS.primary} /> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADIUS.md,
    marginBottom: 12,
    borderWidth: 0.5,
    borderColor: 'rgba(0,0,0,0.08)',
  },
  left: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  leftTextCol: { flex: 1, marginLeft: 8 },
  dot: { width: 8, height: 8, borderRadius: 4, flexShrink: 0 },
  statusTxt: { fontSize: 12, fontWeight: '600' },
  lastTxt: { fontSize: 10, color: COLORS.textTertiary, marginTop: 1, fontFamily: 'monospace' },
  right: { flexDirection: 'row', alignItems: 'center', marginLeft: 8 },
  pendingBadge: {
    backgroundColor: COLORS.warning + '22',
    borderRadius: 20,
    paddingHorizontal: 8,
    paddingVertical: 3,
    marginRight: 6,
  },
  pendingTxt: { fontSize: 11, color: COLORS.warning, fontWeight: '600' },
  syncBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginRight: 6,
  },
  syncTxt: { fontSize: 11, color: '#fff', fontWeight: '600' },
});
