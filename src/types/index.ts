export type ServiceType = 'ride' | 'errand';
export type TimeType = 'now' | 'scheduled';
export type DayNight = 'day' | 'night';
export type RequestStatus = 'new' | 'confirmed' | 'assigned' | 'completed' | 'cancelled';
export type RiderAvailability = 'available' | 'busy';

export interface ServiceRequest {
  id: string;
  fullName: string;
  phoneNumber: string;
  serviceType: ServiceType;
  pickupLocation: string;
  destination: string;
  timeType: TimeType;
  scheduledTime?: string;
  dayNight: DayNight;
  notes?: string;
  status: RequestStatus;
  assignedRiderId?: string;
  adminNotes?: string;
  createdAt: string;
  completedAt?: string;
  serviceFee?: number;
}

export interface Rider {
  id: string;
  name: string;
  phoneNumber: string;
  assignedRoutes: string[];
  availability: RiderAvailability;
  createdAt: string;
}

export interface EarningsEntry {
  id: string;
  requestId: string;
  amount: number;
  description: string;
  createdAt: string;
}

export const LOCATIONS = [
  // Campus locations
  'Main Gate',
  'Student Center',
  'Library',
  'Engineering Block',
  'Science Complex',
  'Arts Faculty',
  'Sports Complex',
  'Cafeteria',
  'Admin Building',
  'Hostel A',
  'Hostel B',
  'Hostel C',
  // Town locations
  'Town Center',
  'Shopping Mall',
  'Bus Station',
  'Train Station',
  'Market Square',
  'Hospital',
  'Bank Street',
  'Post Office',
] as const;

export const PRICING = {
  ride: {
    day: 200,
    night: 300,
  },
  errand: {
    day: 150,
    night: 250,
  },
} as const;
