const STORAGE_KEYS = {
  ADMIN_AUTH: 'campusrun_admin_auth',
  ADMIN_PASSWORD: 'campusrun_admin_password',
} as const;

// Store password in memory (loaded from database)
let adminPassword = 'campusrun2024';

export const setAdminPassword = (password: string): void => {
  adminPassword = password;
};

// Admin Auth
export const checkAdminAuth = (): boolean => {
  return localStorage.getItem(STORAGE_KEYS.ADMIN_AUTH) === 'authenticated';
};

export const loginAdmin = (password: string): boolean => {
  if (password === adminPassword) {
    localStorage.setItem(STORAGE_KEYS.ADMIN_AUTH, 'authenticated');
    return true;
  }
  return false;
};

export const logoutAdmin = (): void => {
  localStorage.removeItem(STORAGE_KEYS.ADMIN_AUTH);
};
