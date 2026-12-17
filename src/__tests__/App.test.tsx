import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import App from '../App';
import { loadApplications, saveApplications } from '../utils/storage';

describe('Job Application Tracker', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('renders the main heading and empty state initially', () => {
    render(<App />);
    expect(
      screen.getByRole('heading', { name: /job application tracker/i })
    ).toBeInTheDocument();
    expect(
      screen.getByText(/no job applications match the current filter/i)
    ).toBeInTheDocument();
    expect(screen.getByTestId('total-count')).toHaveTextContent('0');
  });

  it('shows a validation alert when submitting empty company or role', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /add application/i }));

    expect(screen.getByRole('alert')).toHaveTextContent(
      /please enter both a company name and a job role/i
    );
    expect(screen.getByTestId('total-count')).toHaveTextContent('0');
  });

  it('adds a new job application and updates summary counts', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByLabelText(/^company/i), 'TechCorp');
    await user.type(screen.getByLabelText(/^role/i), 'Junior Frontend Developer');
    await user.selectOptions(screen.getByLabelText(/^status$/i), 'Interview');
    await user.type(screen.getByLabelText(/notes/i), 'React & TypeScript test');
    await user.click(screen.getByRole('button', { name: /add application/i }));

    expect(
      screen.getByRole('heading', {
        name: /junior frontend developer at techcorp/i,
      })
    ).toBeInTheDocument();
    expect(screen.getByText(/react & typescript test/i)).toBeInTheDocument();
    expect(screen.getByTestId('total-count')).toHaveTextContent('1');
    expect(screen.getByTestId('interview-count')).toHaveTextContent('1');
  });

  it('clears form inputs after a valid submission', async () => {
    const user = userEvent.setup();
    render(<App />);

    const companyInput = screen.getByLabelText(/^company/i);
    const roleInput = screen.getByLabelText(/^role/i);

    await user.type(companyInput, 'VNG');
    await user.type(roleInput, 'Frontend Engineer');
    await user.click(screen.getByRole('button', { name: /add application/i }));

    expect(companyInput).toHaveValue('');
    expect(roleInput).toHaveValue('');
  });

  it('updates an existing application status and recalculates offer count', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByLabelText(/^company/i), 'Shopee');
    await user.type(screen.getByLabelText(/^role/i), 'Frontend Dev');
    await user.click(screen.getByRole('button', { name: /add application/i }));

    const statusDropdown = screen.getByLabelText(/status for shopee/i);
    await user.selectOptions(statusDropdown, 'Offer');

    expect(statusDropdown).toHaveValue('Offer');
    expect(screen.getByTestId('offer-count')).toHaveTextContent('1');
  });

  it('deletes a job application from the list', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByLabelText(/^company/i), 'Grab');
    await user.type(screen.getByLabelText(/^role/i), 'Web Developer');
    await user.click(screen.getByRole('button', { name: /add application/i }));

    await user.click(
      screen.getByRole('button', { name: /delete web developer at grab/i })
    );

    expect(screen.queryByText(/at grab/i)).not.toBeInTheDocument();
    expect(screen.getByTestId('total-count')).toHaveTextContent('0');
  });

  it('filters applications by status', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByLabelText(/^company/i), 'AlphaTech');
    await user.type(screen.getByLabelText(/^role/i), 'Frontend Dev');
    await user.selectOptions(screen.getByLabelText(/^status$/i), 'Applied');
    await user.click(screen.getByRole('button', { name: /add application/i }));

    await user.type(screen.getByLabelText(/^company/i), 'BetaLabs');
    await user.type(screen.getByLabelText(/^role/i), 'React Engineer');
    await user.selectOptions(screen.getByLabelText(/^status$/i), 'Interview');
    await user.click(screen.getByRole('button', { name: /add application/i }));

    await user.selectOptions(
      screen.getByLabelText(/filter by status/i),
      'Interview'
    );

    expect(
      screen.getByRole('heading', { name: /react engineer at betalabs/i })
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('heading', { name: /frontend dev at alphatech/i })
    ).not.toBeInTheDocument();
  });

  it('searches applications by company name or role', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByLabelText(/^company/i), 'FPT Software');
    await user.type(screen.getByLabelText(/^role/i), 'React Developer');
    await user.click(screen.getByRole('button', { name: /add application/i }));

    await user.type(screen.getByLabelText(/^company/i), 'Viettel');
    await user.type(screen.getByLabelText(/^role/i), 'UI Engineer');
    await user.click(screen.getByRole('button', { name: /add application/i }));

    await user.type(screen.getByPlaceholderText(/search company or role/i), 'react');

    expect(
      screen.getByRole('heading', { name: /react developer at fpt software/i })
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('heading', { name: /ui engineer at viettel/i })
    ).not.toBeInTheDocument();
  });

  it('persists applications to localStorage across re-renders', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);

    await user.type(screen.getByLabelText(/^company/i), 'Momo');
    await user.type(screen.getByLabelText(/^role/i), 'Junior Frontend');
    await user.click(screen.getByRole('button', { name: /add application/i }));

    unmount();
    render(<App />);

    expect(
      screen.getByRole('heading', { name: /junior frontend at momo/i })
    ).toBeInTheDocument();
    expect(screen.getByTestId('total-count')).toHaveTextContent('1');
  });

  it('handles corrupted localStorage data safely in storage utility', () => {
    window.localStorage.setItem('job_tracker_applications_v1', '{invalid-json');
    expect(loadApplications()).toEqual([]);

    saveApplications([
      {
        id: '1',
        company: 'TestCo',
        role: 'FE Dev',
        status: 'Applied',
        dateApplied: '2026-12-01',
      },
    ]);
    expect(loadApplications()).toHaveLength(1);
  });
});
