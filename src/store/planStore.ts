import { create } from 'zustand';

import { cleanSyncedPoints } from '../local-db/gpsDb';
import { MOCK_PLANS } from '../mocks/mockData';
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
}

export const usePlanStore = create<PlanState>((set) => ({
  plans: [],
  activePlan: null,
  isLoading: false,
  error: null,

  fetchMyPlans: async (userId) => {
    set({ isLoading: true });
    await new Promise((r) => setTimeout(r, 600));
    const myPlans = MOCK_PLANS.filter((p) => p.userId === userId);
    const active = myPlans.find((p) => p.status === 'ACTIVE' || p.status === 'ALERT') ?? null;
    set({ plans: myPlans, activePlan: active, isLoading: false });
  },

  openPlan: async (userId, input) => {
    set({ isLoading: true });
    await new Promise((r) => setTimeout(r, 800));
    const newPlan: Plan = {
      id: 'plan-' + Date.now(),
      userId,
      ...input,
      status: 'ACTIVE',
      createdAt: new Date().toISOString(),
    };
    set((s) => ({
      plans: [newPlan, ...s.plans],
      activePlan: newPlan,
      isLoading: false,
    }));
    return newPlan;
  },

  closePlan: async (planId) => {
    set({ isLoading: true });
    await new Promise((r) => setTimeout(r, 600));

    await stopTracking();
    cleanSyncedPoints(planId);

    set((s) => ({
      plans: s.plans.map((p) =>
        p.id === planId
          ? { ...p, status: 'CLOSED' as PlanStatus, actualArrivalTime: new Date().toISOString() }
          : p
      ),
      activePlan: null,
      isLoading: false,
    }));
    return true;
  },

  extendPlan: async (planId, newArrivalTime) => {
    set((s) => ({
      plans: s.plans.map((p) =>
        p.id === planId ? { ...p, expectedArrivalTime: newArrivalTime } : p
      ),
      activePlan:
        s.activePlan?.id === planId
          ? { ...s.activePlan, expectedArrivalTime: newArrivalTime }
          : s.activePlan,
    }));
    return true;
  },
}));
