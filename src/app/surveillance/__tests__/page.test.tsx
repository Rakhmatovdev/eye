import React from 'react';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import SurveillancePage from '../page';
import { sensorsApi } from '../../../lib/api';

jest.mock('../../../lib/api', () => ({
  sensorsApi: {
    list: jest.fn(),
    detections: jest.fn(),
    stats: jest.fn(),
    recognizePlate: jest.fn(),
    ingestFrame: jest.fn(),
  },
}));
jest.mock('../../../lib/useLiveFeed', () => ({
  useLiveFeed: () => ({ items: [], status: 'live' }),
}));
jest.mock('../../../components/layout/WorkspaceLayout', () => ({
  __esModule: true,
  default: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));
jest.mock('../../../lib/i18n', () => ({ useT: () => (key: string) => key }));

function mount() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={qc}><SurveillancePage /></QueryClientProvider>);
}

beforeEach(() => {
  jest.clearAllMocks();
});

it('renders sensors, live stats, and recent detections from backend APIs', async () => {
  jest.mocked(sensorsApi.list).mockResolvedValue([
    {
      id: 'cam-1',
      name: 'Gate North Camera',
      type: 'camera',
      status: 'online',
      lat: 41.3,
      lng: 69.2,
      area: 'Tashkent North',
      coverage_radius: 250,
      resolution: '1080p',
      classification: 'confidential',
      feed_url: '/api/v1/sensors/cam-1/snapshot',
      last_heartbeat: new Date().toISOString(),
    },
  ]);
  jest.mocked(sensorsApi.detections).mockResolvedValue([
    {
      id: 'det-1',
      sensor_id: 'cam-1',
      sensor_name: 'Gate North Camera',
      entity_id: 'ent-1',
      entity_name: 'Target Vehicle',
      kind: 'plate_match',
      confidence: 0.94,
      lat: 41.3,
      lng: 69.2,
      area: 'Tashkent North',
      timestamp: new Date().toISOString(),
    },
  ]);
  jest.mocked(sensorsApi.stats).mockResolvedValue({
    total: 1,
    online: 1,
    degraded: 0,
    offline: 0,
    detections_24h: 14,
    identified_hits: 3,
  });

  mount();
  expect((await screen.findAllByText('Gate North Camera')).length).toBeGreaterThan(0);
  expect(await screen.findByText('Target Vehicle')).toBeInTheDocument();
});

it('shows load error when sensor endpoints fail', async () => {
  jest.mocked(sensorsApi.list).mockRejectedValue(new Error('503'));
  jest.mocked(sensorsApi.detections).mockResolvedValue([]);
  jest.mocked(sensorsApi.stats).mockRejectedValue(new Error('503'));
  mount();
  expect(await screen.findByRole('alert')).toHaveTextContent('common_load_error');
});
