import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import InboxPage from '../page';
import { workspaceApi } from '../../../lib/workspaceApi';
import { useAuthStore } from '../../../store/authStore';

jest.mock('../../../lib/workspaceApi', () => ({
  workspaceApi: {
    notifications: jest.fn(),
    updateNotification: jest.fn(),
    notificationPreferences: jest.fn(),
    saveNotificationPreferences: jest.fn(),
  },
}));
jest.mock('../../../components/layout/WorkspaceLayout', () => ({
  __esModule: true,
  default: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));
jest.mock('../../../components/workbench/NotificationChannels', () => ({
  __esModule: true,
  default: () => <div data-testid="channels" />,
}));
jest.mock('../../../lib/i18n', () => ({ useT: () => (key: string) => key }));

function mount() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={qc}><InboxPage /></QueryClientProvider>);
}

beforeEach(() => {
  jest.clearAllMocks();
  useAuthStore.getState().login({
    id: 'u1',
    name: 'Analyst',
    email: 'analyst@platform.io',
    role: 'analyst',
    clearance: 'SECRET',
  });
});

afterEach(() => {
  useAuthStore.getState().logout();
});

it('displays unread notifications and marks them read', async () => {
  jest.mocked(workspaceApi.notifications).mockResolvedValue([
    {
      id: 'n-1',
      kind: 'mention',
      case_id: 'c-1',
      subject_id: 'cmt-1',
      title: 'Mentioned in review',
      created_at: '2026-12-18T09:00:00Z',
      read: false,
      delivery_status: 'delivered',
    },
  ]);
  jest.mocked(workspaceApi.updateNotification).mockResolvedValue({
    id: 'n-1',
    kind: 'mention',
    case_id: 'c-1',
    subject_id: 'cmt-1',
    title: 'Mentioned in review',
    created_at: '2026-12-18T09:00:00Z',
    read: true,
    delivery_status: 'delivered',
  });

  mount();
  expect(await screen.findByText('Mentioned in review')).toBeInTheDocument();
  await userEvent.click(screen.getByRole('button', { name: 'wb_mark_read' }));
  await waitFor(() => expect(workspaceApi.updateNotification).toHaveBeenCalledWith('n-1', { read: true }));
});
