import { getToken } from '../store/tokenStore';

export const API_BASE = process.env.EXPO_PUBLIC_API_URL ?? 'http://192.168.1.42:3000/api/v1';

async function parseJsonSafe(res: Response) {
  try {
    return await res.json();
  } catch {
    return null;
  }
}

async function authFetch(path: string, options: RequestInit = {}): Promise<Response> {
  const token = getToken();
  return fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
}

export const apiLogin = async (email: string, password: string) => {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) {
    const body = await parseJsonSafe(res);
    throw new Error(body?.message ?? 'Connexion impossible');
  }
  return res.json();
};

export const apiRegister = async (data: Record<string, any>) => {
  const res = await fetch(`${API_BASE}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const body = await parseJsonSafe(res);
    throw new Error(body?.message ?? 'Inscription impossible');
  }
  return res.json();
};

export const apiSavePushToken = async (token: string) => {
  const res = await authFetch('/auth/push-token', {
    method: 'PATCH',
    body: JSON.stringify({ token }),
  });
  if (!res.ok) {
    const body = await parseJsonSafe(res);
    throw new Error(body?.message ?? 'Impossible d’enregistrer le token push');
  }
};

export const apiCreatePlan = async (data: Record<string, any>) => {
  const res = await authFetch('/plans', { method: 'POST', body: JSON.stringify(data) });
  if (!res.ok) {
    const body = await parseJsonSafe(res);
    throw new Error(body?.message ?? 'Impossible de créer le plan');
  }
  return res.json();
};

export const apiGetMyPlans = async () => {
  const res = await authFetch('/plans/my');
  if (!res.ok) {
    const body = await parseJsonSafe(res);
    throw new Error(body?.message ?? 'Impossible de récupérer les plans');
  }
  return res.json();
};

export const apiClosePlan = async (planId: string, reason = 'self') => {
  const res = await authFetch(`/plans/${planId}/close`, {
    method: 'PATCH',
    body: JSON.stringify({ reason }),
  });
  if (!res.ok) {
    const body = await parseJsonSafe(res);
    throw new Error(body?.message ?? 'Impossible de fermer le plan');
  }
  return res.json();
};

export const apiExtendPlan = async (planId: string, newArrivalTime: string) => {
  const res = await authFetch(`/plans/${planId}/extend`, {
    method: 'PATCH',
    body: JSON.stringify({ newArrivalTime }),
  });
  if (!res.ok) {
    const body = await parseJsonSafe(res);
    throw new Error(body?.message ?? 'Impossible de prolonger le plan');
  }
  return res.json();
};

export const apiSendGpsPoint = async (data: {
  planId: string;
  latitude: number;
  longitude: number;
  accuracy?: number | null;
  time: string;
}) => {
  const res = await authFetch('/gps/points', { method: 'POST', body: JSON.stringify(data) });
  if (!res.ok) {
    const body = await parseJsonSafe(res);
    throw new Error(body?.message ?? 'Impossible d\'envoyer le point GPS');
  }
  return parseJsonSafe(res);
};

export const apiSyncGpsBatch = async (planId: string, points: unknown[]) => {
  const res = await authFetch('/gps/sync', {
    method: 'POST',
    body: JSON.stringify({ planId, points }),
  });
  if (!res.ok) {
    const body = await parseJsonSafe(res);
    throw new Error(body?.message ?? 'Sync GPS échouée');
  }
  return res.json();
};

