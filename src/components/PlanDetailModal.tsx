import React from 'react';
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import { Plan } from '../store/planStore';
import { COLORS, RADIUS } from '../constants/theme';

interface PlanDetailModalProps {
  plan: Plan | null;
  visible: boolean;
  onClose: () => void;
}

const STATUS_CONFIG: Record<Plan['status'], { label: string; color: string; bg: string }> = {
  ACTIVE: { label: 'En cours', color: COLORS.success, bg: COLORS.successLight },
  ALERT: { label: 'En alerte', color: COLORS.warning, bg: COLORS.warningLight },
  TRANSFERRED: { label: 'Transféré', color: COLORS.danger, bg: COLORS.dangerLight },
  CLOSED: { label: 'Fermé', color: COLORS.textSecondary, bg: COLORS.background },
};

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value || '—'}</Text>
    </View>
  );
}

function fmtDate(iso: string) {
  return new Date(iso).toLocaleString('fr-CA', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function duration(start: string, end?: string): string {
  if (!end) return '—';
  const ms = new Date(end).getTime() - new Date(start).getTime();
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  if (h > 0) return `${h}h ${m}min`;
  return `${m}min`;
}

export function PlanDetailModal({ plan, visible, onClose }: PlanDetailModalProps) {
  if (!plan) return null;
  const cfg = STATUS_CONFIG[plan.status] ?? STATUS_CONFIG.CLOSED;

  const durActual = duration(plan.departureTime, plan.actualArrivalTime);
  const durPlanned = duration(plan.departureTime, plan.expectedArrivalTime);

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={styles.container}>
        <View style={[styles.header, { backgroundColor: cfg.bg }]}>
          <View style={styles.headerLeft}>
            <View style={styles.badge}>
              <Text style={[styles.badgeTxt, { color: cfg.color }]}>{cfg.label}</Text>
            </View>
          </View>
          <TouchableOpacity onPress={onClose} style={styles.closeBtn} hitSlop={10}>
            <Text style={[styles.closeTxt]}>{'Fermer'}</Text>
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <Text style={styles.destination}>{plan.destination}</Text>
          <Text style={styles.origin}>Depuis : {plan.origin}</Text>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{'Chronologie'}</Text>
            <Row label="Départ" value={fmtDate(plan.departureTime)} />
            <Row label="Arrivée prévue" value={fmtDate(plan.expectedArrivalTime)} />
            <Row label="Arrivée réelle" value={plan.actualArrivalTime ? fmtDate(plan.actualArrivalTime) : '—'} />
            <Row
              label="Durée"
              value={plan.actualArrivalTime ? `Réelle : ${durActual}` : `Prévue : ${durPlanned}`}
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{'Véhicule'}</Text>
            <Row label="Numéro" value={plan.vehicleNumber} />
            <Row label="Plaque" value={plan.vehicleLicensePlate} />
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{'Contacts d\'urgence'}</Text>
            <Row label="Gestionnaire" value={`${plan.managerName} (${plan.managerPhone})`} />
            {plan.secondaryManagerName ? (
              <Row
                label="Secondaire"
                value={`${plan.secondaryManagerName}${plan.secondaryManagerPhone ? ` (${plan.secondaryManagerPhone})` : ''}`}
              />
            ) : null}
          </View>

          {plan.notes ? (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>{'Notes'}</Text>
              <Text style={styles.notes}>{plan.notes}</Text>
            </View>
          ) : null}

          <Text style={styles.planId}>ID : {plan.id}</Text>
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 0.5,
    borderBottomColor: COLORS.border,
  },
  headerLeft: { flex: 1 },
  badge: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20, backgroundColor: COLORS.surface },
  badgeTxt: { fontSize: 12, fontWeight: '600' },
  closeBtn: { paddingHorizontal: 4, paddingVertical: 4 },
  closeTxt: { fontSize: 14, color: COLORS.primary, fontWeight: '500' },
  content: { padding: 20, paddingBottom: 40 },
  destination: { fontSize: 22, fontWeight: '700', color: COLORS.text, marginBottom: 4 },
  origin: { fontSize: 13, color: COLORS.textSecondary, marginBottom: 24 },
  section: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 0.5,
    borderColor: COLORS.border,
    padding: 16,
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 12,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingVertical: 8,
    borderBottomWidth: 0.5,
    borderBottomColor: COLORS.border,
  },
  rowLabel: { fontSize: 13, color: COLORS.textSecondary, flex: 1 },
  rowValue: { fontSize: 13, color: COLORS.text, fontWeight: '500', flex: 2, textAlign: 'right' },
  notes: { fontSize: 13, color: COLORS.text, lineHeight: 20, marginTop: -2 },
  planId: {
    fontSize: 10,
    color: COLORS.textTertiary,
    textAlign: 'center',
    fontFamily: 'monospace',
    marginTop: 8,
  },
});

