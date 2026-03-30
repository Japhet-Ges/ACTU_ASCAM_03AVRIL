import React, { useState } from 'react';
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
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';

import { DateTimePicker } from '../components/DateTimePicker';
import { FormField } from '../components/FormField';
import { COLORS, RADIUS } from '../constants/theme';
import type { RootStackParamList } from '../navigation/RootNavigator';
import { useAuthStore } from '../store/authStore';
import type { CreatePlanInput } from '../store/planStore';
import { usePlanStore } from '../store/planStore';

type OpenPlanNavProp = NativeStackNavigationProp<RootStackParamList, 'OpenPlan'>;

interface Errors {
  origin?: string;
  destination?: string;
  departureTime?: string;
  expectedArrivalTime?: string;
  managerName?: string;
  managerPhone?: string;
}

export function OpenPlanScreen() {
  const navigation = useNavigation<OpenPlanNavProp>();
  const user = useAuthStore((s) => s.user);
  const openPlan = usePlanStore((s) => s.openPlan);
  const isLoading = usePlanStore((s) => s.isLoading);

  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');
  const [departureTime, setDepartureTime] = useState(new Date());
  const [expectedArrivalTime, setExpectedArrivalTime] = useState<Date | null>(null);
  const [vehicleNumber, setVehicleNumber] = useState(user?.vehicleNumber ?? '');
  const [vehicleLicensePlate, setVehicleLicensePlate] = useState(user?.vehicleLicensePlate ?? '');
  const [managerName, setManagerName] = useState('');
  const [managerPhone, setManagerPhone] = useState('');
  const [secondaryManagerName, setSecondaryManagerName] = useState('');
  const [secondaryManagerPhone, setSecondaryManagerPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [showSecondary, setShowSecondary] = useState(false);
  const [errors, setErrors] = useState<Partial<Errors>>({});

  const validate = (): boolean => {
    const e: Partial<Errors> = {};
    if (!origin.trim()) e.origin = 'Le point de départ est requis.';
    if (!destination.trim()) e.destination = 'La destination est requise.';
    if (!expectedArrivalTime) e.expectedArrivalTime = "L'heure d'arrivée est requise.";
    else if (expectedArrivalTime.getTime() <= departureTime.getTime()) {
      e.expectedArrivalTime = "L'heure d'arrivée doit être après le départ.";
    }
    if (!managerName.trim()) e.managerName = 'Le nom du gestionnaire est requis.';
    if (!managerPhone.trim()) e.managerPhone = 'Le téléphone du gestionnaire est requis.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate() || !user || !expectedArrivalTime) return;

    const input: CreatePlanInput = {
      origin: origin.trim(),
      destination: destination.trim(),
      departureTime: departureTime.toISOString(),
      expectedArrivalTime: expectedArrivalTime.toISOString(),
      vehicleNumber: vehicleNumber.trim(),
      vehicleLicensePlate: vehicleLicensePlate.trim(),
      managerName: managerName.trim(),
      managerPhone: managerPhone.trim(),
      ...(showSecondary && secondaryManagerName.trim()
        ? {
            secondaryManagerName: secondaryManagerName.trim(),
            secondaryManagerPhone: secondaryManagerPhone.trim(),
          }
        : {}),
      ...(notes.trim() ? { notes: notes.trim() } : {}),
    };

    try {
      const plan = await openPlan(user.id, input);
      if (plan) {
        navigation.goBack();
      } else {
        Alert.alert('Erreur', "Impossible d'ouvrir le plan. Veuillez réessayer.");
      }
    } catch {
      Alert.alert('Erreur', "Impossible d'ouvrir le plan. Veuillez réessayer.");
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn} hitSlop={12}>
          <Text style={styles.backTxt}>✕</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Nouveau plan de route</Text>
        <View style={styles.backBtn} />
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.warningBox}>
          <Text style={styles.warningTxt}>
            En ouvrant ce plan, vous acceptez d&apos;être géolocalisé pendant la durée du trajet. Si vous ne
            confirmez pas votre arrivée à temps, le central Ascam Sécurité déclenchera automatiquement la
            procédure de suivi.
          </Text>
        </View>

        <Text style={styles.section}>Trajet</Text>
        <FormField
          label="Point de départ"
          required
          value={origin}
          onChangeText={setOrigin}
          error={errors.origin}
          placeholder="Adresse ou lieu"
        />
        <FormField
          label="Destination"
          required
          value={destination}
          onChangeText={setDestination}
          error={errors.destination}
          placeholder="Adresse ou lieu"
        />
        <DateTimePicker
          label="Heure de départ"
          required
          value={departureTime}
          onChange={setDepartureTime}
          error={errors.departureTime}
        />
        <DateTimePicker
          label="Arrivée prévue"
          required
          value={expectedArrivalTime}
          onChange={setExpectedArrivalTime}
          minDate={departureTime}
          error={errors.expectedArrivalTime}
        />

        <Text style={styles.section}>Véhicule</Text>
        <View style={styles.row2}>
          <View style={[styles.half, { marginRight: 5 }]}>
            <FormField
              label="N° véhicule"
              value={vehicleNumber}
              onChangeText={setVehicleNumber}
              placeholder="VH-…"
            />
          </View>
          <View style={[styles.half, { marginLeft: 5 }]}>
            <FormField
              label="Plaque"
              value={vehicleLicensePlate}
              onChangeText={setVehicleLicensePlate}
              placeholder="ABC 123"
            />
          </View>
        </View>

        <Text style={styles.section}>Gestionnaire sur place</Text>
        <FormField
          label="Nom complet"
          required
          value={managerName}
          onChangeText={setManagerName}
          error={errors.managerName}
        />
        <FormField
          label="Téléphone"
          required
          keyboardType="phone-pad"
          value={managerPhone}
          onChangeText={setManagerPhone}
          error={errors.managerPhone}
          placeholder="514 555-0101"
        />

        {showSecondary ? (
          <>
            <Text style={styles.section}>Gestionnaire secondaire</Text>
            <FormField label="Nom" value={secondaryManagerName} onChangeText={setSecondaryManagerName} />
            <FormField
              label="Téléphone"
              keyboardType="phone-pad"
              value={secondaryManagerPhone}
              onChangeText={setSecondaryManagerPhone}
            />
            <TouchableOpacity onPress={() => setShowSecondary(false)} style={styles.linkBtn}>
              <Text style={styles.linkTxt}>— Retirer le gestionnaire secondaire</Text>
            </TouchableOpacity>
          </>
        ) : (
          <TouchableOpacity onPress={() => setShowSecondary(true)} style={styles.linkBtn}>
            <Text style={styles.linkTxt}>+ Ajouter un gestionnaire secondaire</Text>
          </TouchableOpacity>
        )}

        <Text style={styles.section}>Notes</Text>
        <FormField
          label="Remarques (optionnel)"
          value={notes}
          onChangeText={setNotes}
          placeholder="Accès, contraintes…"
          multiline
        />

        <TouchableOpacity
          style={[styles.submitBtn, isLoading && styles.submitDisabled]}
          onPress={handleSubmit}
          disabled={isLoading}
          activeOpacity={0.9}
        >
          {isLoading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.submitTxt}>Ouvrir le plan de route</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 0.5,
    borderBottomColor: COLORS.border,
  },
  backBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  backTxt: { fontSize: 18, color: COLORS.textSecondary },
  title: { fontSize: 16, fontWeight: '600', color: COLORS.text },
  scroll: { flex: 1 },
  content: { padding: 20, paddingBottom: 40 },
  warningBox: {
    backgroundColor: COLORS.warningLight,
    borderRadius: RADIUS.md,
    padding: 12,
    marginBottom: 24,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.warning,
  },
  warningTxt: { fontSize: 12, color: COLORS.warning, lineHeight: 18 },
  section: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 14,
    marginTop: 8,
  },
  row2: { flexDirection: 'row' },
  half: { flex: 1, minWidth: 0 },
  linkBtn: { marginBottom: 16, marginTop: -4 },
  linkTxt: { fontSize: 13, color: COLORS.primary, fontWeight: '500' },
  submitBtn: {
    backgroundColor: COLORS.success,
    borderRadius: RADIUS.lg,
    padding: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  submitDisabled: { opacity: 0.6 },
  submitTxt: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
