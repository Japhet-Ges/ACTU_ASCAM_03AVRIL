import React from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { COLORS, RADIUS } from '../constants/theme';
import { useAuthStore } from '../store/authStore';

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value || '—'}</Text>
    </View>
  );
}

export function ProfileScreen() {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);

  const handleLogout = () => {
    Alert.alert('Déconnexion', 'Voulez-vous vous déconnecter ?', [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Se déconnecter', style: 'destructive', onPress: logout },
    ]);
  };

  if (!user) return null;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.pageTitle}>Mon profil</Text>

        <View style={styles.avatarSection}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {user.firstName[0]}
              {user.lastName[0]}
            </Text>
          </View>
          <Text style={styles.name}>
            {user.firstName} {user.lastName}
          </Text>
          <Text style={styles.role}>
            {user.role} · {user.businessUnit}
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.section}>Informations personnelles</Text>
          <InfoRow label="Courriel" value={user.email} />
          <InfoRow label="Téléphone" value={user.phone} />
          <InfoRow label="Matricule" value={user.matricule} />
          <InfoRow label="Téléavertisseur" value={user.pagerNumber} />
        </View>

        <View style={styles.card}>
          <Text style={styles.section}>Véhicule assigné</Text>
          <InfoRow label="Numéro" value={user.vehicleNumber} />
          <InfoRow label="Plaque" value={user.vehicleLicensePlate} />
        </View>

        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout} activeOpacity={0.85}>
          <Text style={styles.logoutText}>Se déconnecter</Text>
        </TouchableOpacity>

        <Text style={styles.version}>Version 1.0.0 (Étape 1 — données fictives)</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 20, paddingBottom: 40 },
  pageTitle: { fontSize: 22, fontWeight: '700', color: COLORS.text, marginBottom: 24 },
  avatarSection: { alignItems: 'center', marginBottom: 28 },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: COLORS.primary + '22',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  avatarText: { fontSize: 26, fontWeight: '700', color: COLORS.primary },
  name: { fontSize: 18, fontWeight: '600', color: COLORS.text },
  role: { fontSize: 12, color: COLORS.textSecondary, marginTop: 4 },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 0.5,
    borderColor: COLORS.border,
    padding: 16,
    marginBottom: 14,
  },
  section: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 0.5,
    borderBottomColor: COLORS.border,
  },
  infoLabel: { fontSize: 13, color: COLORS.textSecondary },
  infoValue: {
    fontSize: 13,
    color: COLORS.text,
    fontWeight: '500',
    textAlign: 'right',
    flex: 1,
    marginLeft: 12,
  },
  logoutBtn: {
    backgroundColor: COLORS.danger + '15',
    borderRadius: RADIUS.md,
    padding: 14,
    alignItems: 'center',
    borderWidth: 0.5,
    borderColor: COLORS.danger + '40',
    marginTop: 8,
    marginBottom: 16,
  },
  logoutText: { color: COLORS.danger, fontSize: 14, fontWeight: '600' },
  version: { textAlign: 'center', fontSize: 11, color: COLORS.textTertiary },
});
