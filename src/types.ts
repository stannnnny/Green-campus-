export type UserRole = 'Admin' | 'Faculty' | 'Student';

export type HealthStatus =
  | 'Healthy'
  | 'Needs Water'
  | 'Attention Required'
  | 'Critical';

export type NavTabId =
  | 'dashboard'
  | 'trees'
  | 'qrcode'
  | 'monitoring'
  | 'watering'
  | 'adoption'
  | 'reports'
  | 'setup';

export type ActivityType = 'water' | 'monitor' | 'adopt' | 'alert';

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  department: string;
  badge: string;
}

export interface TreeRecord {
  id: string;
  name: string;
  species: string;
  plantingDate: string;
  location: string;
  healthStatus: HealthStatus;
  waterFrequencyDays: number;
  lastWatered: string;
  adoptedBy: string;
  adopterDept: string;
  photo: string;
  notes: string;
}

export interface MonitoringLog {
  id: string;
  treeId: string;
  treeName: string;
  date: string;
  status: HealthStatus;
  remarks: string;
  updatedBy: string;
  role: UserRole;
  photo: string;
}

export interface ActivityEntry {
  id: string;
  type: ActivityType;
  title: string;
  detail: string;
  user: string;
  time: string;
}

export interface CampusStats {
  total: number;
  healthy: number;
  needsCare: number;
  adopted: number;
  pendingWatering: number;
  survivalRate: number;
}

export interface ToastMessage {
  message: string;
  type: 'success' | 'error';
  id: number;
}
