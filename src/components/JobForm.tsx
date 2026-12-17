import React, { useState } from 'react';
import {
  APPLICATION_STATUSES,
  ApplicationStatus,
  NewJobInput,
} from '../types';

interface JobFormProps {
  onAddJob: (job: NewJobInput) => void;
}

export const JobForm: React.FC<JobFormProps> = ({ onAddJob }) => {
  const [company, setCompany] = useState('');
  const [role, setRole] = useState('');
  const [status, setStatus] = useState<ApplicationStatus>('Applied');
  const [dateApplied, setDateApplied] = useState(
    () => new Date().toISOString().split('T')[0]
  );
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const trimmedCompany = company.trim();
    const trimmedRole = role.trim();

    if (!trimmedCompany || !trimmedRole) {
      setError('Please enter both a company name and a job role.');
      return;
    }

    onAddJob({
      company: trimmedCompany,
      role: trimmedRole,
      status,
      dateApplied,
      notes: notes.trim() || undefined,
    });

    setCompany('');
    setRole('');
    setStatus('Applied');
    setNotes('');
    setError('');
  };

  return (
    <section aria-labelledby="add-job-heading" className="card">
      <h2 id="add-job-heading">Add New Application</h2>
      <form onSubmit={handleSubmit} noValidate className="job-form">
        {error && (
          <p role="alert" className="error-message">
            {error}
          </p>
        )}

        <div className="form-grid">
          <div className="form-group">
            <label htmlFor="company-input">Company *</label>
            <input
              id="company-input"
              type="text"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              placeholder="e.g. FPT Software"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="role-input">Role *</label>
            <input
              id="role-input"
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="e.g. Junior Frontend Developer"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="status-select">Status</label>
            <select
              id="status-select"
              value={status}
              onChange={(e) => setStatus(e.target.value as ApplicationStatus)}
            >
              {APPLICATION_STATUSES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="date-input">Date Applied</label>
            <input
              id="date-input"
              type="date"
              value={dateApplied}
              onChange={(e) => setDateApplied(e.target.value)}
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="notes-input">Notes (optional)</label>
          <input
            id="notes-input"
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="e.g. React + TypeScript role, technical test next week"
          />
        </div>

        <button type="submit" className="btn-primary">
          Add Application
        </button>
      </form>
    </section>
  );
};
