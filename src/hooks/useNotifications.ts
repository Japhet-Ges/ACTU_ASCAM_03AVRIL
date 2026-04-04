import { useEffect, useRef, useState } from 'react';
import * as Notifications from 'expo-notifications';

import {
  cancelReminder,
  PushToken,
  registerForPushNotifications,
  scheduleArrivalReminder,
} from '../services/notifications.service';

import { usePlanStore } from '../store/planStore';

export function useNotifications() {
  const [pushToken, setPushToken] = useState<PushToken>(null);
  const reminderIdRef = useRef<string | null>(null);
  const activePlan = usePlanStore((s) => s.activePlan);

  // Enregistrement au démarrage
  useEffect(() => {
    void registerForPushNotifications()
      .then((token) => {
        setPushToken(token);
        console.log('[Notifs] Push token:', token);
      })
      .catch((e) => {
        console.warn('[Notifs] Erreur enregistrement token push :', e);
      });
  }, []);

  // Planifier un rappel quand un plan devient actif
  useEffect(() => {
    // Plan fermé — annuler le rappel en cours
    if (!activePlan) {
      if (reminderIdRef.current) {
        void cancelReminder(reminderIdRef.current);
        reminderIdRef.current = null;
      }
      return;
    }

    // Plan ouvert — annuler l'ancien rappel puis en reprogrammer un
    if (reminderIdRef.current) {
      void cancelReminder(reminderIdRef.current);
      reminderIdRef.current = null;
    }

    const arrivalDate = new Date(activePlan.expectedArrivalTime);
    void scheduleArrivalReminder(activePlan.id, activePlan.destination, arrivalDate, 5).then((id) => {
      reminderIdRef.current = id;
      if (id) console.log('[Notifs] Rappel planifié (id):', id);
    });

    return () => {
      // Nettoyage si le plan change pendant le replanification
      if (reminderIdRef.current) {
        void cancelReminder(reminderIdRef.current);
        reminderIdRef.current = null;
      }
    };
  }, [activePlan?.id, activePlan?.expectedArrivalTime]);

  // Écouter les notifications reçues pendant que l'app est ouverte
  useEffect(() => {
    const sub = Notifications.addNotificationReceivedListener((notif) => {
      const data = notif.request.content.data as Record<string, unknown>;
      console.log('[Notif reçue]', data?.type, (data?.planId ?? '') as string);
    });

    // Écouter les taps sur notification (app en arrière-plan)
    const tapSub = Notifications.addNotificationResponseReceivedListener((response) => {
      const data = response.notification.request.content.data as Record<string, unknown>;
      console.log('[Notif tappée]', data?.type);
      // Ici on pourrait naviguer vers l'écran du plan actif
    });

    return () => {
      sub.remove();
      tapSub.remove();
    };
  }, []);

  return { pushToken };
}

