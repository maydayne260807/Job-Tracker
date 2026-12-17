import { JobApplication } from '../types';

const STORAGE_KEY = 'job_tracker_applications_v1';

export function loadApplications(): JobApplication[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as JobApplication[];
  } catch {
    return [];
  }
}

export function saveApplications(applications: JobApplication[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(applications));
  } catch {
    console.error('Failed to save applications to localStorage.');
  }
}
