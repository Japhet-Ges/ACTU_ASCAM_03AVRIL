import React, { useMemo, useState } from 'react';
import {
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuthStore } from '../store/authStore';
import { Plan, usePlanStore } from '../store/planStore';
import { PlanDetailModal } from '../components/PlanDetailModal';
import { COLORS, RADIUS } from '../constants/theme';

type FilterStatus = 'ALL' | 'CLOSED' | 'ALERT' | 'TRANSFERRED';

const FILTERS: { key: FilterStatus; label: string }[] = [
  { key: 'ALL', label: 'Tous' },
  { key: 'CLOSED', label: 'Fermés' },
  { key: 'ALERT', label: 'Alertes' },
  { key: 'TRANSFERRED', label: 'Transférés' },
];

const STATUS_COLOR: Record<Plan['status'], string> = {
  ACTIVE: COLORS.success,
  ALERT: COLORS.warning,
  TRANSFERRED: COLORS.danger,
  CLOSED: COLORS.textTertiary,
};

const STATUS_LABEL: Record<Plan['status'], string> = {
  ACTIVE: 'En cours',
  ALERT: 'En alerte',
  TRANSFERRED: 'Transféré',
  CLOSED: 'Fermé',
};

function fmtDate(iso: string): string {
  return new Date(iso).toLocaleDateString('fr-CA', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
}

function duration(start: string, end?: string): string {
  if (!end) return '';
  const ms = new Date(end).getTime() - new Date(start).getTime();
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  return h > 0 ? `${h}h ${m}min` : `${m} min`;
}

function PlanCard({ plan, onPress }: { plan: Plan; onPress: () => void }) {
  const color = STATUS_COLOR[plan.status];
  const dur = duration(plan.departureTime, plan.actualArrivalTime);

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.85}>
      <View style={styles.cardTop}>
        <Text style={styles.dest}>{plan.destination}</Text>
        <View style={[styles.badge, { backgroundColor: color + '22' }]}>
          <Text style={[styles.badgeTxt, { color }]}>{STATUS_LABEL[plan.status]}</Text>
        </View>
      </View>

      <View style={styles.cardBottom}>
        <View style={{ flex: 1 }}>
          <Text style={styles.origin}>De : {plan.origin}</Text>
          <Text style={styles.meta}>{fmtDate(plan.createdAt)} · {plan.vehicleNumber}</Text>
        </View>
        <Text style={styles.meta}>{dur ? dur : ''}</Text>
      </View>

      {plan.status === 'ALERT' ? (
        <View style={styles.alertStrip}>
          <Text style={styles.alertStripTxt}>⚠ Procédure d'alerte déclenchée</Text>
        </View>
      ) : null}
    </TouchableOpacity>
  );
}

export function HistoryScreen() {
  const { user } = useAuthStore();
  const { plans, isLoading, fetchMyPlans } = usePlanStore();

  const [filter, setFilter] = useState<FilterStatus>('ALL');
  const [search, setSearch] = useState('');
  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);

  const history = useMemo(() => {
    return plans
      .filter((p) => p.status !== 'ACTIVE')
      .filter((p) => (filter === 'ALL' ? true : p.status === filter))
      .filter((p) => {
        if (!search.trim()) return true;
        const q = search.toLowerCase();
        return (
          p.destination.toLowerCase().includes(q) ||
          p.origin.toLowerCase().includes(q) ||
          p.vehicleNumber.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [plans, filter, search]);

  const onRefresh = () => {
    if (!user) return;
    void fetchMyPlans(user.id);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <FlatList
        data={history}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <PlanCard
            plan={item}
            onPress={() => {
              setSelectedPlan(item);
            }}
          />
        )}
        refreshControl={<RefreshControl refreshing={isLoading} onRefresh={onRefresh} tintColor={COLORS.primary} />}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <View>
            <View style={styles.header}>
              <Text style={styles.title}>Historique</Text>
              <Text style={styles.count}>{history.length} plan{history.length > 1 ? 's' : ''}</Text>
            </View>

            <View style={styles.searchWrap}>
              <TextInput
                style={styles.searchInput}
                placeholder="Rechercher (destination, origine, véhicule)"
                placeholderTextColor={COLORS.textTertiary}
                value={search}
                onChangeText={setSearch}
              />
            </View>

            <View style={styles.filterRow}>
              {FILTERS.map((f) => {
                const active = f.key === filter;
                return (
                  <TouchableOpacity
                    key={f.key}
                    onPress={() => setFilter(f.key)}
                    activeOpacity={0.85}
                    style={[styles.filterBtn, active && styles.filterBtnActive]}
                  >
                    <Text style={[styles.filterTxt, active && styles.filterTxtActive]}>{f.label}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>📋</Text>
            <Text style={styles.emptyTitle}>Aucun plan trouvé</Text>
            <Text style={styles.emptyTxt}>
              {search ? 'Essayez un autre terme de recherche.' : 'Votre historique apparaîtra ici.'}
            </Text>
          </View>
        }
      />

      <PlanDetailModal
        plan={selectedPlan}
        visible={!!selectedPlan}
        onClose={() => setSelectedPlan(null)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 4,
  },
  title: { fontSize: 22, fontWeight: '700', color: COLORS.text },
  count: { fontSize: 13, color: COLORS.textSecondary },
  searchWrap: { paddingHorizontal: 16, paddingVertical: 10 },
  searchInput: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    borderWidth: 0.5,
    borderColor: COLORS.border,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
    color: COLORS.text,
  },
  filterRow: { flexDirection: 'row', gap: 6, paddingHorizontal: 16, marginBottom: 6 },
  filterBtn: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 0.5,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  filterBtnActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  filterTxt: { fontSize: 12, color: COLORS.textSecondary, fontWeight: '500' },
  filterTxtActive: { color: '#fff' },
  list: { padding: 16, paddingTop: 8, paddingBottom: 24 },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 0.5,
    borderColor: COLORS.border,
    marginBottom: 10,
    overflow: 'hidden',
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
    paddingBottom: 6,
  },
  dest: { fontSize: 14, fontWeight: '600', color: COLORS.text, flex: 1, marginRight: 8 },
  badge: { paddingHorizontal: 9, paddingVertical: 3, borderRadius: 20 },
  badgeTxt: { fontSize: 11, fontWeight: '600' },
  origin: { fontSize: 12, color: COLORS.textSecondary, paddingHorizontal: 14, marginBottom: 8 },
  cardBottom: {
    flexDirection: 'row',
    gap: 14,
    paddingHorizontal: 14,
    paddingBottom: 12,
  },
  meta: { fontSize: 11, color: COLORS.textTertiary },
  alertStrip: {
    backgroundColor: COLORS.warningLight,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  alertStripTxt: { fontSize: 11, color: COLORS.warning, fontWeight: '600' },
  empty: { alignItems: 'center', paddingTop: 60, paddingHorizontal: 32 },
  emptyIcon: { fontSize: 40, marginBottom: 16 },
  emptyTitle: { fontSize: 16, fontWeight: '600', color: COLORS.text, marginBottom: 8 },
  emptyTxt: { fontSize: 13, color: COLORS.textSecondary, textAlign: 'center', lineHeight: 20 },
});

