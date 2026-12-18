import React from 'react';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import CommandPage from '../page';
import { militaryApi, sensorsApi } from '../../../lib/api';

jest.mock('next/dynamic', () => () => function MockMap() { return <div data-testid="cop-map" />; });
jest.mock('../../../lib/api', () => ({
  militaryApi: { units: jest.fn(), threats: jest.fn(), missions: jest.fn(), stats: jest.fn() },
  sensorsApi: { list: jest.fn() },
}));
jest.mock('../../../components/layout/WorkspaceLayout', () => ({
  __esModule: true,
  default: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));
jest.mock('../../../lib/i18n', () => ({ useT: () => (key: string) => key }));

function mount() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={qc}><CommandPage /></QueryClientProvider>);
}

beforeEach(() => {
  jest.clearAllMocks();
});

it('renders COP units, threats, and missions from backend APIs', async () => {
  jest.mocked(militaryApi.units).mockResolvedValue([
    {
      id: 'u-1',
      callsign: 'ALPHA-1',
      name: 'Alpha Recon',
      type: 'recon',
      domain: 'land',
      status: 'deployed',
      readiness: 'green',
      lat: 41.3,
      lng: 69.2,
      strength: 12,
      heading: 90,
      speed: 30,
      updated_at: '2026-12-18T10:00:00Z',
    },
  ]);
  jest.mocked(militaryApi.threats).mockResolvedValue([
    {
      id: 't-1',
      designation: 'TRACK-09',
      type: 'uav',
      classification: 'secret',
      threat_level: 'critical',
      lat: 41.4,
      lng: 69.3,
      heading: 180,
      speed: 65,
      confidence: 0.9,
      entity_id: 'ent-9',
      last_seen: '2026-12-18T10:00:00Z',
    },
  ]);
  jest.mocked(militaryApi.missions).mockResolvedValue([
    {
      id: 'm-1',
      name: 'Perimeter Watch',
      status: 'active',
      priority: 'immediate',
      objective: 'Secure northern corridor',
      area: 'Sector North',
      assigned_units: ['u-1'],
      progress: 60,
      starts_at: '2026-12-18T08:00:00Z',
      updated_at: '2026-12-18T10:00:00Z',
    },
  ]);
  jest.mocked(militaryApi.stats).mockResolvedValue({
    units: 1,
    units_ready: 1,
    threats: 1,
    critical_threats: 1,
    active_missions: 1,
  });
  jest.mocked(sensorsApi.list).mockResolvedValue([]);

  mount();
  expect(await screen.findByText('TRACK-09')).toBeInTheDocument();
  expect(await screen.findByText('Perimeter Watch')).toBeInTheDocument();
  expect(screen.getByTestId('cop-map')).toBeInTheDocument();
});

it('displays DataBoundary error when military API rejects', async () => {
  jest.mocked(militaryApi.units).mockRejectedValue(new Error('offline'));
  jest.mocked(militaryApi.threats).mockResolvedValue([]);
  jest.mocked(militaryApi.missions).mockResolvedValue([]);
  jest.mocked(militaryApi.stats).mockResolvedValue({
    units: 0,
    units_ready: 0,
    threats: 0,
    critical_threats: 0,
    active_missions: 0,
  });
  jest.mocked(sensorsApi.list).mockResolvedValue([]);
  mount();
  expect(await screen.findByRole('alert')).toHaveTextContent('common_load_error');
});
