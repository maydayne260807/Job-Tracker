import React, { useEffect, useMemo, useState } from 'react';
import {
  APPLICATION_STATUSES,
  ApplicationStatus,
  JobApplication,
  NewJobInput,
} from './types';
import { loadApplications, saveApplications } from './utils/storage';
import { JobForm } from './components/JobForm';
import { JobList } from './components/JobList';
import './App.css';

type FilterStatus = 'All' | ApplicationStatus;

export const App: React.FC = () => {
  const [jobs, setJobs] = useState<JobApplication[]>(() => loadApplications());
  const [filter, setFilter] = useState<FilterStatus>('All');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    saveApplications(jobs);
  }, [jobs]);

  const handleAddJob = (input: NewJobInput) => {
    const newJob: JobApplication = {
      ...input,
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    };
    setJobs((prev) => [newJob, ...prev]);
  };

  const handleUpdateStatus = (id: string, status: ApplicationStatus) => {
    setJobs((prev) =>
      prev.map((job) => (job.id === id ? { ...job, status } : job))
    );
  };

  const handleDeleteJob = (id: string) => {
    setJobs((prev) => prev.filter((job) => job.id !== id));
  };

  const filteredJobs = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return jobs.filter((job) => {
      const matchesStatus = filter === 'All' || job.status === filter;
      const matchesQuery =
        !query ||
        job.company.toLowerCase().includes(query) ||
        job.role.toLowerCase().includes(query);
      return matchesStatus && matchesQuery;
    });
  }, [jobs, filter, searchQuery]);

  const counts = useMemo(() => {
    return {
      total: jobs.length,
      interview: jobs.filter((j) => j.status === 'Interview').length,
      offer: jobs.filter((j) => j.status === 'Offer').length,
    };
  }, [jobs]);

  return (
    <div className="container">
      <header className="app-header">
        <h1>Job Application Tracker</h1>
        <p className="subtitle">
          Track frontend developer applications with TypeScript &amp; automated
          testing.
        </p>
      </header>

      <main>
        <section aria-label="Application summary" className="stats-bar">
          <div className="stat-card">
            <span className="stat-label">Total</span>
            <strong className="stat-value" data-testid="total-count">
              {counts.total}
            </strong>
          </div>
          <div className="stat-card">
            <span className="stat-label">Interviews</span>
            <strong className="stat-value" data-testid="interview-count">
              {counts.interview}
            </strong>
          </div>
          <div className="stat-card">
            <span className="stat-label">Offers</span>
            <strong className="stat-value" data-testid="offer-count">
              {counts.offer}
            </strong>
          </div>
        </section>

        <JobForm onAddJob={handleAddJob} />

        <section aria-labelledby="applications-heading" className="card">
          <div className="list-header">
            <h2 id="applications-heading">Your Applications</h2>

            <div className="controls">
              <label htmlFor="search-input" className="sr-only">
                Search by company or role
              </label>
              <input
                id="search-input"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search company or role..."
                className="search-input"
              />

              <label htmlFor="filter-select" className="sr-only">
                Filter by status
              </label>
              <select
                id="filter-select"
                aria-label="Filter by status"
                value={filter}
                onChange={(e) => setFilter(e.target.value as FilterStatus)}
              >
                <option value="All">All Statuses</option>
                {APPLICATION_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <JobList
            jobs={filteredJobs}
            onUpdateStatus={handleUpdateStatus}
            onDeleteJob={handleDeleteJob}
          />
        </section>
      </main>
    </div>
  );
};

export default App;
