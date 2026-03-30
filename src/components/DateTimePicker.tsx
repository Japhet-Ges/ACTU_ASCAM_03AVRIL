import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  ScrollView,
  StyleSheet,
  Pressable,
} from 'react-native';

import { COLORS, RADIUS } from '../constants/theme';

interface DateTimePickerProps {
  label: string;
  value: Date | null;
  onChange: (date: Date) => void;
  minDate?: Date;
  required?: boolean;
  error?: string;
}

const hours = Array.from({ length: 24 }, (_, i) => i);
const minutes = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];

export function DateTimePicker({
  label,
  value,
  onChange,
  minDate,
  required,
  error,
}: DateTimePickerProps) {
  const [open, setOpen] = useState(false);
  const [tempDate, setTempDate] = useState(value ?? new Date());

  useEffect(() => {
    if (open) {
      setTempDate(value ?? new Date());
    }
  }, [open, value]);

  const fmt = (d: Date) =>
    d.toLocaleString('fr-CA', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

  const setH = (h: number) => {
    const d = new Date(tempDate);
    d.setHours(h);
    setTempDate(d);
  };

  const setM = (m: number) => {
    const d = new Date(tempDate);
    d.setMinutes(m);
    setTempDate(d);
  };

  const addDays = (n: number) => {
    const d = new Date(tempDate);
    d.setDate(d.getDate() + n);
    setTempDate(d);
  };

  const confirm = () => {
    let next = new Date(tempDate);
    if (minDate && next < minDate) {
      next = new Date(minDate);
    }
    onChange(next);
    setOpen(false);
  };

  return (
    <View style={styles.wrap}>
      <View style={styles.labelRow}>
        <Text style={styles.label}>
          {label}
          {required ? <Text style={styles.required}> *</Text> : null}
        </Text>
      </View>

      <TouchableOpacity
        style={[styles.btn, error ? styles.btnError : null]}
        onPress={() => {
          setTempDate(value ?? new Date());
          setOpen(true);
        }}
        activeOpacity={0.8}
      >
        <Text style={value ? styles.btnText : styles.btnPlaceholder}>
          {value ? fmt(value) : 'Sélectionner…'}
        </Text>
        <Text style={styles.chevron}>▾</Text>
      </TouchableOpacity>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Modal visible={open} animationType="slide" transparent onRequestClose={() => setOpen(false)}>
        <View style={styles.overlay}>
          <Pressable style={styles.backdrop} onPress={() => setOpen(false)} />
          <View style={styles.sheet}>
            <Text style={styles.sheetTitle}>Choisir la date et l&apos;heure</Text>

            <View style={styles.dayRow}>
              <TouchableOpacity style={styles.dayBtn} onPress={() => addDays(-1)}>
                <Text style={styles.dayBtnTxt}>◀ Jour préc.</Text>
              </TouchableOpacity>
              <Text style={styles.dayLabel}>
                {tempDate.toLocaleDateString('fr-CA', {
                  weekday: 'long',
                  day: 'numeric',
                  month: 'long',
                })}
              </Text>
              <TouchableOpacity style={styles.dayBtn} onPress={() => addDays(1)}>
                <Text style={styles.dayBtnTxt}>Jour suiv. ▶</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.timeRow}>
              <View style={styles.timeCol}>
                <Text style={styles.timeColLabel}>Heure</Text>
                <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
                  {hours.map((h) => (
                    <TouchableOpacity
                      key={h}
                      style={[styles.timeItem, tempDate.getHours() === h ? styles.timeItemActive : null]}
                      onPress={() => setH(h)}
                    >
                      <Text
                        style={[
                          styles.timeItemTxt,
                          tempDate.getHours() === h ? styles.timeItemTxtActive : null,
                        ]}
                      >
                        {String(h).padStart(2, '0')}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>

              <Text style={styles.timeSep}>:</Text>

              <View style={styles.timeCol}>
                <Text style={styles.timeColLabel}>Minute</Text>
                <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
                  {minutes.map((m) => (
                    <TouchableOpacity
                      key={m}
                      style={[styles.timeItem, tempDate.getMinutes() === m ? styles.timeItemActive : null]}
                      onPress={() => setM(m)}
                    >
                      <Text
                        style={[
                          styles.timeItemTxt,
                          tempDate.getMinutes() === m ? styles.timeItemTxtActive : null,
                        ]}
                      >
                        {String(m).padStart(2, '0')}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            </View>

            <View style={styles.preview}>
              <Text style={styles.previewTxt}>{fmt(tempDate)}</Text>
            </View>

            <View style={styles.actions}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setOpen(false)}>
                <Text style={styles.cancelTxt}>Annuler</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.confirmBtn} onPress={confirm}>
                <Text style={styles.confirmTxt}>Confirmer</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: 16 },
  labelRow: { marginBottom: 6 },
  label: { fontSize: 12, fontWeight: '600', color: COLORS.textSecondary },
  required: { color: COLORS.danger },
  btn: {
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.md,
    borderWidth: 0.5,
    borderColor: COLORS.border,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 44,
  },
  btnError: { borderColor: COLORS.danger },
  btnText: { fontSize: 14, color: COLORS.text },
  btnPlaceholder: { fontSize: 14, color: COLORS.textTertiary },
  chevron: { fontSize: 14, color: COLORS.textSecondary },
  error: { fontSize: 11, color: COLORS.danger, marginTop: 4 },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  backdrop: { flex: 1 },
  sheet: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
    padding: 20,
    paddingBottom: 40,
  },
  sheetTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 16,
    textAlign: 'center',
  },
  dayRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  dayBtn: { padding: 8 },
  dayBtnTxt: { fontSize: 12, color: COLORS.primary, fontWeight: '500' },
  dayLabel: {
    fontSize: 13,
    color: COLORS.text,
    fontWeight: '500',
    textAlign: 'center',
    flex: 1,
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'center',
    marginBottom: 16,
  },
  timeCol: { width: 80, alignItems: 'center' },
  timeColLabel: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginBottom: 8,
    fontWeight: '600',
  },
  scroll: { height: 180 },
  timeItem: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: RADIUS.md,
    marginBottom: 2,
  },
  timeItemActive: { backgroundColor: COLORS.primaryLight },
  timeItemTxt: {
    fontSize: 18,
    color: COLORS.textSecondary,
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
  timeItemTxtActive: { color: COLORS.primary, fontWeight: '700' },
  timeSep: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.textSecondary,
    paddingTop: 44,
    marginHorizontal: 8,
  },
  preview: {
    backgroundColor: COLORS.primaryLight,
    borderRadius: RADIUS.md,
    padding: 10,
    alignItems: 'center',
    marginBottom: 16,
  },
  previewTxt: { fontSize: 13, color: COLORS.primary, fontWeight: '600' },
  actions: { flexDirection: 'row' },
  cancelBtn: {
    flex: 1,
    marginRight: 5,
    borderRadius: RADIUS.md,
    borderWidth: 0.5,
    borderColor: COLORS.border,
    padding: 13,
    alignItems: 'center',
  },
  cancelTxt: { fontSize: 14, color: COLORS.textSecondary, fontWeight: '500' },
  confirmBtn: {
    flex: 1,
    marginLeft: 5,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    padding: 13,
    alignItems: 'center',
  },
  confirmTxt: { fontSize: 14, color: '#fff', fontWeight: '600' },
});
