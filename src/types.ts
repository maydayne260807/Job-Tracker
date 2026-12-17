export type ApplicationStatus = 'Applied' | 'Interview' | 'Offer' | 'Rejected';

export const APPLICATION_STATUSES: ApplicationStatus[] = [
  'Applied',
  'Interview',
  'Offer',
  'Rejected',
];

export interface JobApplication {
  id: string;
  company: string;
  role: string;
  status: ApplicationStatus;
  dateApplied: string;
  notes?: string;
}

export type NewJobInput = Omit<JobApplication, 'id'>;
