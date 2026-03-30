import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { GPSStatusBar } from '../components/GPSStatusBar';
import { COLORS, RADIUS } from '../constants/theme';
import { useGPS } from '../hooks/useGPS';
import { usePlanStore } from '../store/planStore';

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value || '—'}</Text>
    </View>
  );
}

function useCountdown(target: Date | null) {
  const [remaining, setRemaining] = useState('');
  const [isOverdue, setIsOverdue] = useState(false);

  useEffect(() => {
    if (!target) return;
    const tick = () => {
      const diff = target.getTime() - Date.now();
      setIsOverdue(diff < 0);
      const abs = Math.abs(diff);
      const h = Math.floor(abs / 3600000);
      const m = Math.floor((abs % 3600000) / 60000);
      const s = Math.floor((abs % 60000) / 1000);
      const sign = diff < 0 ? '+' : '';
      setRemaining(
        h > 0
          ? `${sign}${h}h ${String(m).padStart(2, '0')}min`
          : `${sign}${m}min ${String(s).padStart(2, '0')}s`
      );
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [target]);

  return { remaining, isOverdue };
}

export function ActivePlanScreen() {
  const activePlan = usePlanStore((s) => s.activePlan);
  const closePlan = usePlanStore((s) => s.closePlan);
  const extendPlan = usePlanStore((s) => s.extendPlan);
  const isLoading = usePlanStore((s) => s.isLoading);

  const {
    status: gpsStatus,
    lastPoint,
    pendingCount,
    isSyncing,
    isOnline,
    syncNow,
  } = useGPS(activePlan?.id ?? null);

  const target = activePlan ? new Date(activePlan.expectedArrivalTime) : null;
  const { remaining, isOverdue } = useCountdown(target);

  if (!activePlan) return null;

  const fmt = (iso: string) =>
    new Date(iso).toLocaleTimeString('fr-CA', { hour: '2-digit', minute: '2-digit' });

  const addMinutes = (n: number) => {
    const d = new Date(activePlan.expectedArrivalTime);
    d.setMinutes(d.getMinutes() + n);
    void extendPlan(activePlan.id, d.toISOString());
  };

  const handleClose = () => {
    Alert.alert(
      'Confirmer votre arrivée',
      `Vous confirmez être arrivé à :\n${activePlan.destination}`,
      [
        { text: 'Annuler', style: 'cancel' },
        { text: 'Confirmer', onPress: () => void closePlan(activePlan.id) },
      ]
    );
  };

  const handleExtend = () => {
    Alert.alert('Prolonger le plan', 'Choisissez la durée de prolongation :', [
      { text: 'Annuler', style: 'cancel' },
      { text: '+ 15 min', onPress: () => addMinutes(15) },
      { text: '+ 30 min', onPress: () => addMinutes(30) },
      { text: '+ 1 heure', onPress: () => addMinutes(60) },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <GPSStatusBar
          status={gpsStatus}
          pendingCount={pendingCount}
          isSyncing={isSyncing}
          lastPoint={lastPoint}
          isOnline={isOnline}
          onSyncPress={syncNow}
        />

        <View style={[styles.statusBanner, isOverdue ? styles.bannerAlert : styles.bannerOk]}>
          <Text style={[styles.statusLabel, isOverdue ? styles.txtAlert : styles.txtOk]}>
            {isOverdue ? '⚠ Retard signalé' : '● Plan en cours'}
          </Text>
          <Text style={[styles.statusTime, isOverdue ? styles.txtAlert : styles.txtOk]}>
            {isOverdue ? `Dépassement : ${remaining}` : `Arrivée dans : ${remaining}`}
          </Text>
        </View>

        <View style={styles.destCard}>
          <Text style={styles.destLabel}>Destination</Text>
          <Text style={styles.destValue}>{activePlan.destination}</Text>
          <Text style={styles.destSub}>Départ : {fmt(activePlan.departureTime)}</Text>
          <Text style={styles.destSub}>Arrivée prévue : {fmt(activePlan.expectedArrivalTime)}</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Détails du plan</Text>
          <InfoRow label="Origine" value={activePlan.origin} />
          <InfoRow label="Véhicule" value={`${activePlan.vehicleNumber} · ${activePlan.vehicleLicensePlate}`} />
          <InfoRow label="Gestionnaire" value={`${activePlan.managerName} · ${activePlan.managerPhone}`} />
          {activePlan.secondaryManagerName ? (
            <InfoRow
              label="Gestionnaire secondaire"
              value={`${activePlan.secondaryManagerName}${activePlan.secondaryManagerPhone ? ` · ${activePlan.secondaryManagerPhone}` : ''}`}
            />
          ) : null}
          {activePlan.notes ? <InfoRow label="Notes" value={activePlan.notes} /> : null}
        </View>

        {!isOnline ? (
          <View style={styles.offlineBox}>
            <Text style={styles.offlineTxt}>
              Vous êtes hors réseau. Votre position GPS continue d&apos;être enregistrée localement (
              {pendingCount} points stockés). Elle sera envoyée automatiquement au retour en zone couverte.
            </Text>
          </View>
        ) : null}

        <TouchableOpacity style={styles.extendBtn} onPress={handleExtend} activeOpacity={0.85}>
          <Text style={styles.extendTxt}>⏱ Prolonger mon plan de route</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.arrivalBtn, isLoading && styles.arrivalBtnDisabled]}
          onPress={handleClose}
          disabled={isLoading}
          activeOpacity={0.9}
        >
          {isLoading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <Text style={styles.arrivalIcon}>✓</Text>
              <Text style={styles.arrivalTxt}>Je suis arrivé</Text>
              <Text style={styles.arrivalSub}>Appuyez pour fermer le plan</Text>
            </>
          )}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 20, paddingBottom: 48 },
  statusBanner: {
    borderRadius: RADIUS.md,
    padding: 14,
    marginBottom: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  bannerOk: { backgroundColor: COLORS.successLight },
  bannerAlert: { backgroundColor: COLORS.warningLight },
  statusLabel: { fontSize: 13, fontWeight: '700' },
  statusTime: { fontSize: 14, fontWeight: '700', fontVariant: ['tabular-nums'] },
  txtOk: { color: COLORS.success },
  txtAlert: { color: COLORS.warning },
  destCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 0.5,
    borderColor: COLORS.primary + '44',
    padding: 18,
    marginBottom: 14,
  },
  destLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  destValue: { fontSize: 20, fontWeight: '700', color: COLORS.text, marginBottom: 8 },
  destSub: { fontSize: 13, color: COLORS.textSecondary, marginTop: 2 },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 0.5,
    borderColor: COLORS.border,
    padding: 16,
    marginBottom: 14,
  },
  cardTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingVertical: 8,
    borderBottomWidth: 0.5,
    borderBottomColor: COLORS.border,
  },
  infoLabel: { fontSize: 13, color: COLORS.textSecondary, flex: 1 },
  infoValue: { fontSize: 13, color: COLORS.text, fontWeight: '500', flex: 2, textAlign: 'right' },
  offlineBox: {
    backgroundColor: COLORS.warningLight,
    borderRadius: RADIUS.md,
    padding: 12,
    marginBottom: 14,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.warning,
  },
  offlineTxt: { fontSize: 12, color: COLORS.warning, lineHeight: 18 },
  extendBtn: {
    borderRadius: RADIUS.md,
    borderWidth: 0.5,
    borderColor: COLORS.primary,
    padding: 13,
    alignItems: 'center',
    marginBottom: 16,
  },
  extendTxt: { fontSize: 14, color: COLORS.primary, fontWeight: '600' },
  arrivalBtn: {
    backgroundColor: COLORS.success,
    borderRadius: RADIUS.xl,
    paddingVertical: 28,
    alignItems: 'center',
    marginTop: 4,
  },
  arrivalBtnDisabled: { opacity: 0.6 },
  arrivalIcon: { fontSize: 40, color: '#fff', marginBottom: 6 },
  arrivalTxt: { fontSize: 22, fontWeight: '800', color: '#fff' },
  arrivalSub: { fontSize: 13, color: 'rgba(255,255,255,0.75)', marginTop: 4 },
});
