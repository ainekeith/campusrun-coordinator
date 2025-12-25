export type ServiceType = 'passenger' | 'errand';
export type TimeType = 'now' | 'scheduled';
export type DayNight = 'day' | 'night';
export type RequestStatus = 'new' | 'confirmed' | 'assigned' | 'completed' | 'cancelled';
export type RiderStatus = 'available' | 'busy';

export interface ServiceRequest {
  id: string;
  full_name: string;
  phone_number: string;
  service_type: ServiceType;
  pickup_location: string;
  destination: string;
  time_type: TimeType;
  scheduled_time?: string | null;
  period: DayNight;
  notes?: string | null;
  status: RequestStatus;
  assigned_rider_id?: string | null;
  admin_notes?: string | null;
  created_at: string;
}

export interface Rider {
  id: string;
  name: string;
  phone: string;
  assigned_routes: string[] | null;
  status: RiderStatus;
  created_at: string;
}

export interface EarningsEntry {
  id: string;
  request_id: string | null;
  amount: number;
  description: string;
  created_at: string;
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
  passenger: {
    day: 200,
    night: 300,
  },
  errand: {
    day: 150,
    night: 250,
  },
} as const;
