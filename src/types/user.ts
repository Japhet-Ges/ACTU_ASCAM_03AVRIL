export type UserRole =
  | 'EMPLOYEE'
  | 'MANAGER'
  | 'ADMIN_HQ'
  | 'AGENT_ASCAM'
  | 'SUPER_ADMIN';

export interface User {
  id: string;
  matricule: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
  pagerNumber: string;
  vehicleNumber: string;
  vehicleLicensePlate: string;
  businessUnit: string;
  role: UserRole;
}
