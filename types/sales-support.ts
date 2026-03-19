export enum ProspectStatus {
  NEW = 'NEW',
  QUALIFIED = 'QUALIFIED',
  CONTACTED = 'CONTACTED',
  REJECTED = 'REJECTED'
}

export enum UserRole {
  ADMIN = 'ADMIN',
  SALES = 'SALES'
}

export interface UserPermissions {
  canSearch: boolean;
  canSave: boolean;
  canEmail: boolean;
  canManageHistory: boolean;
}

export interface User {
  id: string;
  name: string;
  role: UserRole;
  permissions: UserPermissions;
  lastLogin?: string;
}

export interface SystemConfig {
  defaultSegment: string;
  defaultLocation: string;
}

export interface Memo {
  id: string;
  text: string;
  timestamp: string;
}

export interface EmailHistory {
  id: string;
  subject: string;
  body: string;
  timestamp: string;
  status?: 'DRAFT' | 'SENT' | 'FAILED';
  recipient?: string;
}

export interface ContactTracking {
  phone: boolean;
  email: boolean;
  sns: boolean;
  lastContactDate?: string;
}

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface ContactInfo {
  department: string;
  contactPerson: string;
  phoneOrEmail: string;
}

export interface ScoreReference {
  title: string;
  summary: string;
  url?: string;
}

export interface ScoreMetric {
  label: string;
  score: number;
  description: string;
  references?: ScoreReference[];
}

export interface InfoWithSource {
  content: string;
  references?: {
    title: string;
    url: string;
  }[];
}

export interface Prospect {
  id: string;
  companyName: string;
  industry: string;
  continent: string;
  region: string;
  headquarters: string;
  revenue: string;
  fitScore: number;
  fitScoreBreakdown: ScoreMetric[];
  potentialVolume: string;
  keyProducts: string[];
  reasoning: InfoWithSource;
  contactInfo: ContactInfo;
  newStrategicInfo: InfoWithSource;
  recentNews: {
    headline: string;
    summary: string;
    url?: string;
  }[];
  sources: GroundingSource[];
  status: ProspectStatus;
  createdAt: string;
  contactTracking?: ContactTracking;
  memos?: Memo[];
  emails?: EmailHistory[];
}

export interface SavedSession {
  id: string;
  userId: string;
  timestamp: string;
  segment: string;
  location: string;
  prospectCount?: number;
  prospects: Prospect[];
}

export interface SearchState {
  isSearching: boolean;
  query: string;
  results: Prospect[];
  error?: string;
}
