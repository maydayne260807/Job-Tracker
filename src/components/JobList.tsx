import React from 'react';
import {
  APPLICATION_STATUSES,
  ApplicationStatus,
  JobApplication,
} from '../types';

interface JobListProps {
  jobs: JobApplication[];
  onUpdateStatus: (id: string, status: ApplicationStatus) => void;
  onDeleteJob: (id: string) => void;
}

export const JobList: React.FC<JobListProps> = ({
  jobs,
  onUpdateStatus,
  onDeleteJob,
}) => {
  if (jobs.length === 0) {
    return (
      <p className="empty-state">
        No job applications match the current filter.
      </p>
    );
  }

  return (
    <ul className="job-list" aria-label="Job applications list">
      {jobs.map((job) => (
        <li key={job.id} className="job-item">
          <div className="job-info">
            <h3 className="job-title">
              {job.role} <span className="job-company">at {job.company}</span>
            </h3>
            <p className="job-meta">Applied: {job.dateApplied}</p>
            {job.notes && <p className="job-notes">{job.notes}</p>}
          </div>

          <div className="job-actions">
            <label htmlFor={`status-${job.id}`} className="sr-only">
              Update status for {job.role} at {job.company}
            </label>
            <select
              id={`status-${job.id}`}
              aria-label={`Status for ${job.company}`}
              value={job.status}
              onChange={(e) =>
                onUpdateStatus(job.id, e.target.value as ApplicationStatus)
              }
              className={`status-badge status-${job.status.toLowerCase()}`}
            >
              {APPLICATION_STATUSES.map((statusOption) => (
                <option key={statusOption} value={statusOption}>
                  {statusOption}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => onDeleteJob(job.id)}
              aria-label={`Delete ${job.role} at ${job.company}`}
              className="btn-danger"
            >
              Delete
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
};
