import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import SpecialOpsCenter from '../SpecialOpsCenter';
import { workspaceApi } from '../../../lib/workspaceApi';
import { casesApi } from '../../../lib/api';

jest.mock('../../../lib/workspaceApi', () => ({
  workspaceApi: {
    getWarRoomBoard: jest.fn(),
    saveWarRoomBoard: jest.fn(),
    getWarRoomPresence: jest.fn(),
    updateWarRoomPresence: jest.fn(),
    traceCrypto: jest.fn(),
    seedCryptoDemo: jest.fn(),
    fieldFastCheck: jest.fn(),
    fieldSyncBundle: jest.fn(),
    liveFlights: jest.fn(),
    seedFlightsDemo: jest.fn(),
    osintProfile: jest.fn(),
    addEvidence: jest.fn(),
    topContacts: jest.fn(),
    simSwaps: jest.fn(),
    geoFenceDump: jest.fn(),
    seedTelecomDemo: jest.fn(),
    scanVoiceKeywords: jest.fn(),
    matchVoiceprint: jest.fn(),
  },
}));

jest.mock('../../../lib/api', () => ({
  casesApi: {
    entities: jest.fn(),
  },
}));

const mockContext = {
  case_id: 'case-1',
  role: 'owner',
  can_write: true,
  can_review: true,
  evidence_count: 1,
  comment_count: 0,
  report_version_count: 0,
  graph_view_count: 0,
};

function renderSuite() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <SpecialOpsCenter caseId="case-1" context={mockContext as any} />
    </QueryClientProvider>
  );
}

describe('SpecialOpsCenter live API integration', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (workspaceApi.getWarRoomBoard as jest.Mock).mockResolvedValue({
      case_id: 'case-1',
      title: 'Tergov Doskasi',
      pins: [{ id: 'p1', type: 'ENTITY', title: 'Karimov Jasur', content: 'Asosiy subyekt', pos_x: 35, pos_y: 45 }],
      strings: [],
      version: 3,
    });
    (workspaceApi.getWarRoomPresence as jest.Mock).mockResolvedValue({
      active_users: [{ user_id: 'u1', user_name: 'Aliyev A.', cursor_x: 20, cursor_y: 30 }],
    });
    (workspaceApi.updateWarRoomPresence as jest.Mock).mockResolvedValue({ status: 'ok' });
    (casesApi.entities as jest.Mock).mockResolvedValue([]);
    (workspaceApi.fieldSyncBundle as jest.Mock).mockResolvedValue({
      bundle: {
        version_id: '20261126-160000',
        generated_at: '2026-11-26T16:00:00Z',
        signature_sha256: 'abcdef1234567890abcdef',
        wanted_plates: ['01A777AA'],
        wanted_pinfls: [],
        record_count: 1,
      },
    });
    (workspaceApi.fieldFastCheck as jest.Mock).mockResolvedValue({
      threat_code: 'RED_WANTED',
      status_message: 'DIQQAT! SHAXS / TRANSPORT QIDIRUVDA!',
      target_name: 'Chevrolet Malibu (01 A 777 AA)',
      recommended_action: 'Zudlik bilan to‘xtatish!',
      checked_at: '2026-11-26T16:01:00Z',
    });
  });

  it('loads persistent War Room pins and live analyst presence from API', async () => {
    renderSuite();
    const matches = await screen.findAllByText('Karimov Jasur');
    expect(matches.length).toBeGreaterThanOrEqual(1);
    expect(await screen.findByText('Asosiy subyekt')).toBeInTheDocument();
    expect(await screen.findByText(/Aliyev A\./)).toBeInTheDocument();
  });

  it('executes live Field Patrol FastCheck and displays offline bundle metadata', async () => {
    renderSuite();
    fireEvent.click(screen.getByText('Field Patrol HUD'));
    expect(await screen.findByText(/20261126-160000/)).toBeInTheDocument();

    fireEvent.click(screen.getByText('1-Sekundlik Tekshirish'));
    await waitFor(() => expect(workspaceApi.fieldFastCheck).toHaveBeenCalled());
    expect(await screen.findByText('Chevrolet Malibu (01 A 777 AA)')).toBeInTheDocument();
  });
});
