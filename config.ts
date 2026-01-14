
import { User } from './types';

export const APP_CONFIG = {
  FARM_NAME: 'KATHEER PARENT',
  FARM_SUBTITLE: 'Farm Manager',
  VERSION: '4.2.1',
  
  // Business Logic
  FEED: {
    DEFAULT_FEED_AVG_GOAL: 160, // standard g/bird
  },
  
  // AI Service Config
  AI: {
    MODEL_NAME: 'gemini-3-pro-preview',
    INSIGHT_DAYS_LOOKBACK: 7,
  },
  
  // UI & Branding
  THEME: {
    PRIMARY_COLOR: 'indigo-600',
    ACCENT_COLOR: 'amber-500',
    ROLES: {
      admin: { color: 'bg-indigo-600', label: 'Primary Administrator' },
      customer: { color: 'bg-emerald-600', label: 'Partner' },
      farmer: { color: 'bg-orange-500', label: 'Field Manager' }
    }
  },

  // Seed Data (Initial Setup)
  DEFAULT_USERS: [
    { id: 'default-admin', name: 'Primary Administrator', username: 'admin', password: 'admin123', role: 'admin' as const },
    { id: 'default-customer', name: 'Katheer Partner', username: 'Katheer', password: '12345', role: 'customer' as const },
    { id: 'default-farmer', name: 'Vasu Field Manager', username: 'Vasu', password: '12345', role: 'farmer' as const }
  ] as User[]
};
