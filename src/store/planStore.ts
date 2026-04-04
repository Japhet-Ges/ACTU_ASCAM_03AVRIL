import { create } from 'zustand';

import { cleanSyncedPoints } from '../local-db/gpsDb';
import { apiClosePlan, apiCreatePlan, apiExtendPlan, apiGetMyPlans } from '../services/api.service';
import { stopTracking } from '../services/gps.service';

export type PlanStatus = 'ACTIVE' | 'ALERT' | 'TRANSFERRED' | 'CLOSED';

export interface Plan {
  id: string;
  userId: string;
  origin: string;
  destination: string;
  departureTime: string;
  expectedArrivalTime: string;
  actualArrivalTime?: string;
  status: PlanStatus;
  vehicleNumber: string;
  vehicleLicensePlate: string;
  managerName: string;
  managerPhone: string;
  secondaryManagerName?: string;
  secondaryManagerPhone?: string;
  notes?: string;
  createdAt: string;
}

export interface CreatePlanInput {
  origin: string;
  destination: string;
  departureTime: string;
  expectedArrivalTime: string;
  vehicleNumber: string;
  vehicleLicensePlate: string;
  managerName: string;
  managerPhone: string;
  secondaryManagerName?: string;
  secondaryManagerPhone?: string;
  notes?: string;
}

interface PlanState {
  plans: Plan[];
  activePlan: Plan | null;
  isLoading: boolean;
  error: string | null;
  fetchMyPlans: (userId: string) => Promise<void>;
  openPlan: (userId: string, input: CreatePlanInput) => Promise<Plan>;
  closePlan: (planId: string) => Promise<boolean>;
  extendPlan: (planId: string, newArrivalTime: string) => Promise<boolean>;
  updatePlanFromSocket: (plan: Plan) => void;
}

function normalizePlan(p: any): Plan {
  return {
    id: String(p.id),
    userId: String(p.userId ?? ''),
    origin: p.origin ?? '',
    destination: p.destination ?? '',
    departureTime: p.departureTime ?? '',
    expectedArrivalTime: p.expectedArrivalTime ?? '',
    actualArrivalTime: p.actualArrivalTime ?? '',
    status: p.status as PlanStatus,
    vehicleNumber: p.vehicleNumber ?? '',
    vehicleLicensePlate: p.vehicleLicensePlate ?? '',
    managerName: p.managerName ?? '',
    managerPhone: p.managerPhone ?? '',
    secondaryManagerName: p.secondaryManagerName ?? '',
    secondaryManagerPhone: p.secondaryManagerPhone ?? '',
    notes: p.notes ?? '',
    createdAt: p.createdAt ?? '',
  };
}

export const usePlanStore = create<PlanState>((set, get) => ({
  plans: [],
  activePlan: null,
  isLoading: false,
  error: null,

  fetchMyPlans: async (userId) => {
    set({ isLoading: true, error: null });
    try {
      // L'API renvoie déjà uniquement les plans de l'utilisateur courant (via JWT)
      const rawPlans = await apiGetMyPlans();
      const plans: Plan[] = (rawPlans ?? []).map(normalizePlan);
      const active = plans.find((p) => p.status === 'ACTIVE' || p.status === 'ALERT') ?? null;
      set({ plans, activePlan: active, isLoading: false });
    } catch (e: any) {
      set({ isLoading: false, error: e?.message ?? 'Impossible de charger les plans.' });
    }
  },

  openPlan: async (userId, input) => {
    set({ isLoading: true, error: null });
    try {
      void userId; // le backend utilise le JWT, pas besoin de l'userId ici
      const created = await apiCreatePlan(input as any);
      const plan = normalizePlan(created);
      set((s) => ({
        plans: [plan, ...s.plans],
        activePlan: plan,
        isLoading: false,
      }));
      return plan;
    } catch (e: any) {
      set({ isLoading: false, error: e?.message ?? 'Impossible de créer le plan.' });
      // en cas d'échec on retourne un plan "factice" pour respecter la signature, mais jamais utilisé
      return {
        id: '',
        userId,
        origin: '',
        destination: '',
        departureTime: '',
        expectedArrivalTime: '',
        actualArrivalTime: '',
        status: 'ACTIVE',
        vehicleNumber: '',
        vehicleLicensePlate: '',
        managerName: '',
        managerPhone: '',
        secondaryManagerName: '',
        secondaryManagerPhone: '',
        notes: '',
        createdAt: '',
      };
    }
  },

  closePlan: async (planId) => {
    set({ isLoading: true, error: null });
    try {
      const updated = await apiClosePlan(planId, 'self');
      const plan = normalizePlan(updated);

      await stopTracking();
      cleanSyncedPoints(planId);

      set((s) => ({
        plans: s.plans.map((p) => (p.id === planId ? plan : p)),
        activePlan: null,
        isLoading: false,
      }));
      return true;
    } catch (e: any) {
      set({ isLoading: false, error: e?.message ?? 'Impossible de fermer le plan.' });
      return false;
    }
  },

  extendPlan: async (planId, newArrivalTime) => {
    try {
      const updated = await apiExtendPlan(planId, newArrivalTime);
      const plan = normalizePlan(updated);
      set((s) => ({
        plans: s.plans.map((p) => (p.id === planId ? plan : p)),
        activePlan: s.activePlan?.id === planId ? plan : s.activePlan,
      }));
      return true;
    } catch (e: any) {
      set({ error: e?.message ?? 'Impossible de prolonger le plan.' });
      return false;
    }
  },

   updatePlanFromSocket: (incoming) => {
    const plan = normalizePlan(incoming);
    set((s) => {
      const exists = s.plans.some((p) => p.id === plan.id);
      const plans = exists
        ? s.plans.map((p) => (p.id === plan.id ? plan : p))
        : [plan, ...s.plans];

      const activePlan =
        s.activePlan?.id === plan.id
          ? plan.status === 'CLOSED'
            ? null
            : plan
          : s.activePlan;

      return { plans, activePlan };
    });
  },
}));
