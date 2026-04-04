import { useEffect } from 'react';
import { io, Socket } from 'socket.io-client';

import { API_BASE } from '../services/api.service';
import { useAuthStore } from '../store/authStore';
import { usePlanStore } from '../store/planStore';

function getSocketBaseUrl(): string {
  return API_BASE.replace('/api/v1', '');
}

export function usePlansSocket() {
  const token = useAuthStore((s) => s.token);
  const updatePlanFromSocket = usePlanStore((s) => s.updatePlanFromSocket);

  useEffect(() => {
    if (!token) return;

    const url = `${getSocketBaseUrl()}/plans`;
    const socket: Socket = io(url, {
      auth: { token },
      transports: ['websocket'],
    });

    const makeHandler =
      (event: string) =>
      (plan: unknown) => {
        if (__DEV__) {
          // eslint-disable-next-line no-console
          console.log(`[WS][${event}]`, plan);
        }
        // Le store se charge de normaliser le plan et d'appliquer les valeurs par défaut
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        updatePlanFromSocket(plan as any);
      };

    socket.on('plan:new', makeHandler('plan:new'));
    socket.on('plan:alert', makeHandler('plan:alert'));
    socket.on('plan:closed', makeHandler('plan:closed'));
    socket.on('plan:status', makeHandler('plan:status'));

    return () => {
      socket.disconnect();
    };
  }, [token, updatePlanFromSocket]);
}

