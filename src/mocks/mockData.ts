import type { User } from '../store/authStore';
import type { Plan } from '../store/planStore';

// ── Utilisateurs de test ──────────────────────────────────────────
export const MOCK_USERS: User[] = [
  {
    id: 'user-001',
    matricule: 'HQ-104572',
    email: 'employe@hydroquebec.com',
    firstName: 'Jean-François',
    lastName: 'Tremblay',
    phone: '514 555-0198',
    pagerNumber: '88-4572',
    vehicleNumber: 'VH-2248',
    vehicleLicensePlate: 'HQ-D-114',
    businessUnit: 'Distribution — Montérégie',
    role: 'EMPLOYEE',
  },
  {
    id: 'user-002',
    matricule: 'AS-001',
    email: 'agent@ascam.com',
    firstName: 'Marie',
    lastName: 'Bouchard',
    phone: '450 555-0321',
    pagerNumber: '',
    vehicleNumber: '',
    vehicleLicensePlate: '',
    businessUnit: 'Ascam Sécurité — Central',
    role: 'AGENT_ASCAM',
  },
  {
    id: 'user-003',
    matricule: 'HQ-098341',
    email: 'gestionnaire@hydroquebec.com',
    firstName: 'Sophie',
    lastName: 'Lapointe',
    phone: '450 555-0187',
    pagerNumber: '88-3341',
    vehicleNumber: 'VH-1190',
    vehicleLicensePlate: 'HQ-D-089',
    businessUnit: 'Distribution — Montérégie',
    role: 'MANAGER',
  },
];

// ── Plans de route de test ────────────────────────────────────────
const now = new Date();
const minus30m = new Date(now.getTime() - 30 * 60 * 1000).toISOString();
const plus45m = new Date(now.getTime() + 45 * 60 * 1000).toISOString();
const minus3d = new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000).toISOString();
const minus5d = new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000).toISOString();

export const MOCK_PLANS: Plan[] = [
  {
    id: 'plan-001',
    userId: 'user-001',
    origin: 'Centre de services — Brossard',
    destination: 'Poste Roussillon, Sainte-Catherine',
    departureTime: minus30m,
    expectedArrivalTime: plus45m,
    status: 'ACTIVE',
    vehicleNumber: 'VH-2248',
    vehicleLicensePlate: 'HQ-D-114',
    managerName: 'Marie Bouchard',
    managerPhone: '450 555-0321',
    createdAt: minus30m,
  },
  {
    id: 'plan-002',
    userId: 'user-001',
    origin: 'Centre de services — Brossard',
    destination: 'Sous-station Châteauguay',
    departureTime: minus3d,
    expectedArrivalTime: new Date(new Date(minus3d).getTime() + 90 * 60 * 1000).toISOString(),
    actualArrivalTime: new Date(new Date(minus3d).getTime() + 95 * 60 * 1000).toISOString(),
    status: 'CLOSED',
    vehicleNumber: 'VH-2248',
    vehicleLicensePlate: 'HQ-D-114',
    managerName: 'Louis Côté',
    managerPhone: '450 555-0187',
    createdAt: minus3d,
  },
  {
    id: 'plan-003',
    userId: 'user-001',
    origin: 'Centre de services — Brossard',
    destination: 'Ligne 735 kV — secteur Hertel',
    departureTime: minus5d,
    expectedArrivalTime: new Date(new Date(minus5d).getTime() + 100 * 60 * 1000).toISOString(),
    status: 'CLOSED',
    vehicleNumber: 'VH-2248',
    vehicleLicensePlate: 'HQ-D-114',
    managerName: 'Marie Bouchard',
    managerPhone: '450 555-0321',
    notes: 'Zone partiellement hors réseau.',
    createdAt: minus5d,
  },
];
