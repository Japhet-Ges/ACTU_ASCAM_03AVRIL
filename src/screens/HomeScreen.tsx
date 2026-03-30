import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';

import { COLORS, RADIUS } from '../constants/theme';
import type { RootStackParamList } from '../navigation/RootNavigator';
import { useAuthStore } from '../store/authStore';
import type { PlanStatus } from '../store/planStore';
import { usePlanStore } from '../store/planStore';
import { ActivePlanScreen } from './ActivePlanScreen';

type Nav = NativeStackNavigationProp<RootStackParamList>;

const STATUS_LABEL: Record<PlanStatus, string> = {
  ACTIVE: 'En cours',
  ALERT: 'En alerte',
  TRANSFERRED: 'Transféré',
  CLOSED: 'Fermé',
};

const STATUS_COLOR: Record<PlanStatus, string> = {
  ACTIVE: COLORS.success,
  ALERT: COLORS.warning,
  TRANSFERRED: COLORS.danger,
  CLOSED: COLORS.textTertiary,
};

export function HomeScreen() {
  const navigation = useNavigation<Nav>();
  const user = useAuthStore((s) => s.user);
  const plans = usePlanStore((s) => s.plans);
  const activePlan = usePlanStore((s) => s.activePlan);
  const fetchMyPlans = usePlanStore((s) => s.fetchMyPlans);

  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(async () => {
    if (!user) return;
    setRefreshing(true);
    await fetchMyPlans(user.id);
    setRefreshing(false);
  }, [user, fetchMyPlans]);

  const history = plans.filter((p) => p.status === 'CLOSED').slice(0, 5);

  if (activePlan) {
    return <ActivePlanScreen />;
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />
        }
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Bonjour, {user?.firstName} 👋</Text>
            <Text style={styles.unit}>{user?.businessUnit}</Text>
          </View>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {(user?.firstName?.[0] ?? '') + (user?.lastName?.[0] ?? '')}
            </Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.openBtn}
          onPress={() => {
            const parent = navigation.getParent();
            if (parent) {
              parent.navigate('OpenPlan' as never);
            } else {
              navigation.navigate('OpenPlan');
            }
          }}
          activeOpacity={0.85}
        >
          <Text style={styles.openBtnIcon}>+</Text>
          <Text style={styles.openBtnText}>Ouvrir un plan de route</Text>
        </TouchableOpacity>

        <Text style={styles.sectionTitle}>Historique récent</Text>
        {history.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyText}>Vous n&apos;avez pas encore de plan de route fermé.</Text>
          </View>
        ) : (
          history.map((plan) => (
            <View key={plan.id} style={styles.histRow}>
              <View style={styles.histLeft}>
                <Text style={styles.histDest}>{plan.destination}</Text>
                <Text style={styles.histDate}>
                  {new Date(plan.createdAt).toLocaleDateString('fr-CA')} · {plan.vehicleNumber}
                </Text>
              </View>
              <View style={[styles.badge, { backgroundColor: STATUS_COLOR[plan.status] + '22' }]}>
                <Text style={[styles.badgeText, { color: STATUS_COLOR[plan.status] }]}>
                  {STATUS_LABEL[plan.status]}
                </Text>
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  scroll: { flex: 1 },
  content: { padding: 20, paddingBottom: 40 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 28,
  },
  greeting: { fontSize: 20, fontWeight: '600', color: COLORS.text },
  unit: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.primary + '22',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: 15, fontWeight: '600', color: COLORS.primary },
  openBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.lg,
    paddingVertical: 22,
    paddingHorizontal: 20,
    alignItems: 'center',
    marginBottom: 32,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
  },
  openBtnIcon: { color: '#fff', fontSize: 22, fontWeight: '300', lineHeight: 26 },
  openBtnText: { color: '#fff', fontSize: 17, fontWeight: '600' },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 12,
  },
  emptyBox: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    padding: 20,
    alignItems: 'center',
    borderWidth: 0.5,
    borderColor: COLORS.border,
  },
  emptyText: { color: COLORS.textSecondary, fontSize: 13, textAlign: 'center' },
  histRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    padding: 12,
    marginBottom: 8,
    borderWidth: 0.5,
    borderColor: COLORS.border,
  },
  histLeft: { flex: 1, marginRight: 10 },
  histDest: { fontSize: 13, fontWeight: '500', color: COLORS.text },
  histDate: { fontSize: 11, color: COLORS.textTertiary, marginTop: 2 },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 20 },
  badgeText: { fontSize: 11, fontWeight: '600' },
});
