import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import Constants from 'expo-constants';
import { Platform } from 'react-native';

// Configuration globale du comportement des notifications
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export type PushToken = string | null;

// Demander la permission et obtenir le token push
export async function registerForPushNotifications(): Promise<PushToken> {
  if (!Device.isDevice) {
    console.warn('[Notifs] Push non disponible sur simulateur');
    return null;
  }

  const { status: existing } = await Notifications.getPermissionsAsync();
  let finalStatus = existing;

  if (existing !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== 'granted') {
    console.warn('[Notifs] Permission refusée');
    return null;
  }

  // Sur Android, créer le canal de notification
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('plans-de-route', {
      name: 'Plans de route',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#185FA5',
      sound: 'default',
    });

    await Notifications.setNotificationChannelAsync('alertes-urgence', {
      name: 'Alertes d\'urgence',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 500, 200, 500],
      lightColor: '#A32D2D',
      sound: 'default',
    });
  }

  try {
    const projectId =
      Constants.expoConfig?.extra?.eas?.projectId ??
      // fallback pour certains contextes EAS
      (Constants as any).easConfig?.projectId;

    const token = projectId
      ? await Notifications.getExpoPushTokenAsync({ projectId })
      : await Notifications.getExpoPushTokenAsync();

    return token.data;
  } catch (e) {
    console.warn('[Notifs] Impossible d\'obtenir le token push :', e);
    return null;
  }
}

// ── Notifications locales (pour les tests sans backend) ──────────────

// Rappel avant l'heure d'arrivée prévue
export async function scheduleArrivalReminder(
  planId: string,
  destination: string,
  arrivalTime: Date,
  minutesBefore: number = 5
): Promise<string | null> {
  const triggerDate = new Date(arrivalTime.getTime() - minutesBefore * 60_000);

  if (triggerDate <= new Date()) return null; // Déjà dépassé

  const id = await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Rappel — Plan de route',
      body: `Vous arrivez dans ${minutesBefore} min à ${destination}. Pensez à fermer votre plan.`,
      data: { planId, type: 'arrival_reminder' },
      sound: 'default',
    },
    trigger: { date: triggerDate, channelId: 'plans-de-route' } as Notifications.NotificationTriggerInput,
  });

  return id;
}

// Annuler un rappel planifié (à la fermeture du plan)
export async function cancelReminder(notifId: string): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync(notifId);
}

// Notification immédiate — alerte déclenchée (simulée localement)
export async function sendAlertNotification(destination: string): Promise<void> {
  await Notifications.scheduleNotificationAsync({
    content: {
      title: '⚠ Alerte — Plan de route',
      body: `Vous n'avez pas confirmé votre arrivée à ${destination}. Le central Ascam a été notifié.`,
      data: { type: 'alert' },
      sound: 'default',
    },
    trigger: { seconds: 1, channelId: 'alertes-urgence' },
  });
}

// Notification de confirmation (retour d'info)
export async function sendConfirmationNotification(destination: string): Promise<void> {
  await Notifications.scheduleNotificationAsync({
    content: {
      title: '✓ Arrivée confirmée',
      body: `Votre plan de route vers ${destination} a été fermé avec succès.`,
      data: { type: 'confirmation' },
      sound: 'default',
    },
    trigger: { seconds: 1, channelId: 'plans-de-route' },
  });
}

// Annuler toutes les notifications planifiées
export async function cancelAllReminders(): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();
}

// Récupérer les notifications planifiées (pour debug)
export async function getScheduledNotifications() {
  return Notifications.getAllScheduledNotificationsAsync();
}
