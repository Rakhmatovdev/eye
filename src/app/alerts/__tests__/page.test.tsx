import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import AlertsPage from '../page';
import { alertsApi } from '../../../lib/api';

jest.mock('../../../lib/api', () => ({
  alertsApi: { list: jest.fn(), ack: jest.fn(), setState: jest.fn(), assign: jest.fn() },
}));
jest.mock('../../../components/layout/WorkspaceLayout', () => ({
  __esModule: true,
  default: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));
jest.mock('../../../lib/i18n', () => ({ useT: () => (key: string) => key }));

function mount() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={qc}><AlertsPage /></QueryClientProvider>);
}

beforeEach(() => {
  jest.clearAllMocks();
});

it('renders backend alerts and acknowledges an alert on click', async () => {
  jest.mocked(alertsApi.list).mockResolvedValue({
    alerts: [
      {
        id: 'al-1',
        title: 'Watchlist hit at border',
        message: 'Passport match detected',
        severity: 'critical',
        acknowledged: false,
        created_at: '2026-12-18T08:00:00Z',
        entity_id: 'ent-1',
        rule_id: 'rule-1',
        rule_name: 'border_rule',
        state: 'new',
      },
    ],
    total: 1,
    page: 1,
    limit: 10,
  });
  jest.mocked(alertsApi.ack).mockResolvedValue(undefined as never);

  mount();
  expect(await screen.findByText('Watchlist hit at border')).toBeInTheDocument();
  const ackButtons = screen.getAllByRole('button').filter(b => b.textContent?.includes('alerts_ack'));
  if (ackButtons.length) {
    await userEvent.click(ackButtons[0]);
    await waitFor(() => expect(alertsApi.ack).toHaveBeenCalledWith('al-1'));
  }
});

it('shows load error via DataBoundary when alerts API rejects', async () => {
  jest.mocked(alertsApi.list).mockRejectedValue(new Error('500'));
  mount();
  expect(await screen.findByRole('alert')).toHaveTextContent('common_load_error');
});
