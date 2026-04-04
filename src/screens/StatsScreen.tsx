import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { usePlanStore, Plan } from '../store/planStore';
import { COLORS, RADIUS } from '../constants/theme';

function StatCard({
  label,
  value,
  sub,
  color,
}: {
  label: string;
  value: string;
  sub?: string;
  color?: string;
}) {
  return (
    <View style={styles.statCard}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={[styles.statValue, color ? { color } : null]}>{value}</Text>
      {sub ? <Text style={styles.statSub}>{sub}</Text> : null}
    </View>
  );
}

function BarRow({
  label,
  value,
  max,
  color,
}: {
  label: string;
  value: number;
  max: number;
  color: string;
}) {
  const pct = max > 0 ? Math.min((value / max) * 100, 100) : 0;
  return (
    <View style={styles.barRow}>
      <Text style={styles.barLabel}>{label}</Text>
      <View style={styles.barTrack}>
        <View style={[styles.barFill, { width: `${pct}%`, backgroundColor: color }]} />
      </View>
      <Text style={styles.barValue}>{value}</Text>
    </View>
  );
}

function duration(start: string, end?: string): number {
  if (!end) return 0;
  return (new Date(end).getTime() - new Date(start).getTime()) / 60000; // minutes
}

function fmtMonth(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString('fr-CA', { month: 'long', year: 'numeric' });
}

export function StatsScreen() {
  const { plans } = usePlanStore();

  const stats = useMemo(() => {
    const closed = plans.filter((p) => p.status === 'CLOSED');
    const alerts = plans.filter((p) => p.status === 'ALERT' || p.status === 'TRANSFERRED');
    const total = plans.length;

    const durations = closed
      .map((p) => duration(p.departureTime, p.actualArrivalTime))
      .filter((d) => d > 0);
    const avgDur = durations.length ? Math.round(durations.reduce((a, b) => a + b, 0) / durations.length) : 0;

    const complianceRate = total > 0 ? Math.round(((total - alerts.length) / total) * 100) : 100;

    // Top destinations
    const destCount: Record<string, number> = {};
    plans.forEach((p) => {
      const key = p.destination.split(',')[0].trim();
      destCount[key] = (destCount[key] ?? 0) + 1;
    });
    const topDest = Object.entries(destCount)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    // Plans par mois (3 derniers) - on trie par date réelle
    const byMonth: Record<string, { key: string; date: number; count: number }> = {};
    plans.forEach((p) => {
      const d = new Date(p.createdAt);
      const key = fmtMonth(p.createdAt);
      const monthStart = new Date(d.getFullYear(), d.getMonth(), 1).getTime();
      if (!byMonth[key]) byMonth[key] = { key, date: monthStart, count: 0 };
      byMonth[key].count += 1;
    });

    const monthData = Object.values(byMonth)
      .sort((a, b) => a.date - b.date)
      .slice(-3)
      .map((m) => [m.key, m.count] as const);

    return { total, closed: closed.length, alerts: alerts.length, avgDur, complianceRate, topDest, monthData };
  }, [plans]);

  const maxDest = stats.topDest[0]?.[1] ?? 1;
  const maxMonth = Math.max(...stats.monthData.map((m) => m[1]), 1);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Statistiques</Text>

        <View style={styles.grid2}>
          <StatCard
            label="Taux de conformité"
            value={`${stats.complianceRate}%`}
            sub={stats.total > 0 ? `${Math.round((stats.alerts / stats.total) * 100)}% des plans` : undefined}
            color={stats.complianceRate >= 95 ? COLORS.success : COLORS.warning}
          />
          <StatCard
            label="Durée moyenne"
            value={stats.avgDur ? `${stats.avgDur} min` : '—'}
            sub={stats.closed > 0 ? `Sur ${stats.closed} plans fermés` : undefined}
            color={stats.avgDur > 0 ? COLORS.success : COLORS.warning}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Destinations fréquentes</Text>
          {stats.topDest.length === 0 ? (
            <Text style={styles.emptyTxt}>Aucune donnée</Text>
          ) : (
            stats.topDest.map(([dest, count]) => (
              <BarRow key={dest} label={dest} value={count} max={maxDest} color={COLORS.primary} />
            ))
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Plans par mois</Text>
          {stats.monthData.length === 0 ? (
            <Text style={styles.emptyTxt}>Aucune donnée</Text>
          ) : (
            stats.monthData.map(([month, count]) => (
              <BarRow key={month} label={month} value={count} max={maxMonth} color={COLORS.primary} />
            ))
          )}
        </View>

        {stats.total === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>📊</Text>
            <Text style={styles.emptyTitle}>Aucune donnée</Text>
            <Text style={styles.emptyTxt}>Vos statistiques apparaîtront ici après vos premiers plans de route.</Text>
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 20, paddingBottom: 40 },
  title: { fontSize: 22, fontWeight: '700', color: COLORS.text, marginBottom: 20 },
  grid2: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 20 },
  statCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 0.5,
    borderColor: COLORS.border,
    padding: 16,
    width: '48%',
  },
  statLabel: { fontSize: 11, color: COLORS.textSecondary, marginBottom: 6, fontWeight: '500' },
  statValue: { fontSize: 24, fontWeight: '700', color: COLORS.text },
  statSub: { fontSize: 11, color: COLORS.textTertiary, marginTop: 4 },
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
    marginBottom: 14,
  },
  barRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
  barLabel: { fontSize: 12, color: COLORS.text, width: 120 },
  barTrack: { flex: 1, height: 7, backgroundColor: COLORS.background, borderRadius: 4, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 4 },
  barValue: { fontSize: 12, color: COLORS.textTertiary, minWidth: 24, textAlign: 'right' },
  empty: { alignItems: 'center', paddingTop: 60 },
  emptyIcon: { fontSize: 40, marginBottom: 16 },
  emptyTitle: { fontSize: 16, fontWeight: '600', color: COLORS.text, marginBottom: 8 },
  emptyTxt: { fontSize: 13, color: COLORS.textSecondary, textAlign: 'center', lineHeight: 20 },
});

