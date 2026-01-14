
export type UserRole = 'admin' | 'customer' | 'farmer';

export interface User {
  id: string;
  username: string;
  password?: string;
  role: UserRole;
  name: string;
  whatsappNumber?: string;
  reportEmail?: string;
}

export interface Batch {
  id: string;
  name: string;
  initialFemaleCount: number;
  initialMaleCount: number;
  startDate: string;
  isActive: boolean;
}

export interface DailyEntry {
  id: string;
  batchId: string;
  date: string;
  femaleFeed: number; 
  maleFeed: number;   
  eggCount: number;
  damagedEggCount: number;
  mortalityFemale: number;
  mortalityMale: number;
  mortalityReason?: string;
  notes?: string;
}

export interface FeedStock {
  id: string;
  date: string;
  amountKg: number;
  source?: string;
}

export interface EggOutEntry {
  id: string;
  date: string;
  amount: number;
  reason: string;
}

export interface CalculatedDailyStats {
  date: string;
  currentFemaleCount: number;
  currentMaleCount: number;
  totalFeed: number;
  femaleFeed: number;
  maleFeed: number;
  feedAverage: number;
  femaleFeedAverage: number;
  maleFeedAverage: number;
  eggPercentage: number;
  eggCount: number;
  damagedEggCount: number;
  mortalityFemale: number;
  mortalityMale: number;
  notes?: string;
}

export interface AutomationConfig {
  isEnabled: boolean;
  emailRecipients: string[];
  whatsappContacts: string[];
  scheduledTime: string;
}
