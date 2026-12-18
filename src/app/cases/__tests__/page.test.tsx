import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import CasesPage from '../page';
import { casesApi } from '../../../lib/api';

jest.mock('../../../lib/api', () => ({
  casesApi: { listPaged: jest.fn(), update: jest.fn(), remove: jest.fn() },
  reportsApi: { case: jest.fn() },
}));
jest.mock('../../../components/layout/WorkspaceLayout', () => ({
  __esModule: true,
  default: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));
jest.mock('../../../lib/i18n', () => ({ useT: () => (key: string) => key }));

function mount() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={qc}><CasesPage /></QueryClientProvider>);
}

beforeEach(() => {
  jest.clearAllMocks();
});

it('renders paged cases from the backend without mock fallback data', async () => {
  jest.mocked(casesApi.listPaged).mockResolvedValue({
    cases: [
      {
        id: 'c-101',
        title: 'Border Trade Probe',
        description: 'Investigation details',
        status: 'open',
        priority: 'high',
        assignee: 'analyst@platform.io',
        entityCount: 5,
        created_at: '2026-12-01T10:00:00Z',
      },
    ],
    total: 1,
  });

  mount();
  expect(await screen.findByText('Border Trade Probe')).toBeInTheDocument();
  expect(screen.queryByText('Silk Road Customs Ingest Correlator')).not.toBeInTheDocument();
});

it('surfaces API failures via DataBoundary and recovers on retry', async () => {
  jest.mocked(casesApi.listPaged)
    .mockRejectedValueOnce(new Error('network error'))
    .mockResolvedValueOnce({ cases: [], total: 0 });

  mount();
  expect(await screen.findByRole('alert')).toHaveTextContent('common_load_error');
  await userEvent.click(screen.getByRole('button', { name: 'common_retry' }));
  await waitFor(() => expect(screen.queryByRole('alert')).not.toBeInTheDocument());
});
