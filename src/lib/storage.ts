import { ServiceRequest, Rider, EarningsEntry } from '@/types';

const STORAGE_KEYS = {
  REQUESTS: 'campusrun_requests',
  RIDERS: 'campusrun_riders',
  EARNINGS: 'campusrun_earnings',
  ADMIN_AUTH: 'campusrun_admin_auth',
} as const;

// Requests
export const getRequests = (): ServiceRequest[] => {
  const data = localStorage.getItem(STORAGE_KEYS.REQUESTS);
  return data ? JSON.parse(data) : [];
};

export const saveRequest = (request: ServiceRequest): void => {
  const requests = getRequests();
  requests.unshift(request);
  localStorage.setItem(STORAGE_KEYS.REQUESTS, JSON.stringify(requests));
};

export const updateRequest = (id: string, updates: Partial<ServiceRequest>): void => {
  const requests = getRequests();
  const index = requests.findIndex(r => r.id === id);
  if (index !== -1) {
    requests[index] = { ...requests[index], ...updates };
    localStorage.setItem(STORAGE_KEYS.REQUESTS, JSON.stringify(requests));
  }
};

// Riders
export const getRiders = (): Rider[] => {
  const data = localStorage.getItem(STORAGE_KEYS.RIDERS);
  return data ? JSON.parse(data) : [];
};

export const saveRider = (rider: Rider): void => {
  const riders = getRiders();
  riders.push(rider);
  localStorage.setItem(STORAGE_KEYS.RIDERS, JSON.stringify(riders));
};

export const updateRider = (id: string, updates: Partial<Rider>): void => {
  const riders = getRiders();
  const index = riders.findIndex(r => r.id === id);
  if (index !== -1) {
    riders[index] = { ...riders[index], ...updates };
    localStorage.setItem(STORAGE_KEYS.RIDERS, JSON.stringify(riders));
  }
};

export const deleteRider = (id: string): void => {
  const riders = getRiders().filter(r => r.id !== id);
  localStorage.setItem(STORAGE_KEYS.RIDERS, JSON.stringify(riders));
};

// Earnings
export const getEarnings = (): EarningsEntry[] => {
  const data = localStorage.getItem(STORAGE_KEYS.EARNINGS);
  return data ? JSON.parse(data) : [];
};

export const saveEarning = (entry: EarningsEntry): void => {
  const earnings = getEarnings();
  earnings.unshift(entry);
  localStorage.setItem(STORAGE_KEYS.EARNINGS, JSON.stringify(earnings));
};

// Admin Auth (simple password protection for MVP)
const ADMIN_PASSWORD = 'campusrun2024';

export const checkAdminAuth = (): boolean => {
  return localStorage.getItem(STORAGE_KEYS.ADMIN_AUTH) === 'authenticated';
};

export const loginAdmin = (password: string): boolean => {
  if (password === ADMIN_PASSWORD) {
    localStorage.setItem(STORAGE_KEYS.ADMIN_AUTH, 'authenticated');
    return true;
  }
  return false;
};

export const logoutAdmin = (): void => {
  localStorage.removeItem(STORAGE_KEYS.ADMIN_AUTH);
};
