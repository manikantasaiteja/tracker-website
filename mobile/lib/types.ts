export type ApplicationStatus =
  | 'Applied'
  | 'Screening'
  | 'Interview'
  | 'Assessment'
  | 'Offer'
  | 'Rejected'
  | 'Withdrawn';

export interface JobApplication {
  id: string;
  user_id: string;
  company: string;
  position: string;
  status: ApplicationStatus;
  applied_date: string;
  notes?: string;
  job_url?: string;
  salary_range?: string;
  location?: string;
  created_at: string;
  updated_at: string;
}

export interface UserProfile {
  id: string;
  email: string;
  full_name?: string;
  avatar_url?: string;
  created_at: string;
}

export const STATUS_COLORS: Record<ApplicationStatus, string> = {
  Applied: '#6366f1',
  Screening: '#f59e0b',
  Interview: '#3b82f6',
  Assessment: '#8b5cf6',
  Offer: '#10b981',
  Rejected: '#ef4444',
  Withdrawn: '#6b7280',
};

export const API_BASE_URL = 'https://trackr.saiteja.cloud';
