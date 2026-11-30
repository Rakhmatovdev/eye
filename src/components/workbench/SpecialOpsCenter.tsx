'use client';
import React, { useState, useEffect, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Coins,
  Radio,
  Pin,
  Mic,
  Globe2,
  ShieldAlert,
  Plane,
  Search,
  AlertTriangle,
  CheckCircle,
  Users,
  Terminal,
  Layers,
  TrendingUp,
  Play,
  Pause,
  Plus,
  Crosshair,
  Volume2,
  Database,
  Save,
  Trash2,
  Link2,
  FilePlus2,
  RefreshCw,
} from 'lucide-react';
import {
  workspaceApi,
  type CaseWorkspace,
  type WarRoomPin,
  type WarRoomString,
  type WarRoomBoard,
} from '../../lib/workspaceApi';
import { casesApi } from '../../lib/api';
import { apiErrorMessage } from '../../lib/apiClient';
import { useAuthStore } from '../../store/authStore';

export default function SpecialOpsCenter({
  caseId,
  context,
}: {
  caseId: string;
  context: CaseWorkspace;
}) {
  const [activeSubTab, setActiveSubTab] = useState<
    'warroom' | 'crypto' | 'telecom' | 'voice' | 'osint' | 'field' | 'flights'
  >('warroom');

  return (
    <div className="wb-special-ops bg-[#080d18] border border-cyan-900/40 rounded-xl p-5 text-slate-200 shadow-2xl backdrop-blur-md">
      <div className="flex flex-wrap items-center justify-between border-b border-cyan-900/40 pb-4 mb-5 gap-3">
        <div className="flex items-center gap-3">
          <div className="relative">
            <Terminal className="text-cyan-400 w-7 h-7" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-500 rounded-full animate-ping" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-500 rounded-full" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold tracking-wider text-cyan-300 uppercase">
                KO&apos;Z SPECIAL OPS &amp; INTELLIGENCE SUITE
              </h2>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-950 text-cyan-400 border border-cyan-800/60 font-semibold">
                LIVE C4ISR / SOC
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Jonli detektiv doskasi, kripto oqimlar, telekom CDR/BTS, ovoz biometriyasi, OSINT va havo radari
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 bg-[#0f172a] p-1.5 rounded-lg border border-cyan-800/50 text-xs overflow-x-auto shadow-inner">
          <button
            type="button"
            onClick={() => setActiveSubTab('warroom')}
            className={`px-3 py-1.5 rounded-md flex items-center gap-1.5 font-medium transition ${
              activeSubTab === 'warroom'
                ? 'bg-gradient-to-r from-red-600 to-rose-700 text-white shadow-lg'
                : 'hover:text-cyan-300 text-slate-400'
            }`}
          >
            <Pin size={14} className="text-red-300" /> War Room
          </button>
          <button
            type="button"
            onClick={() => setActiveSubTab('crypto')}
            className={`px-3 py-1.5 rounded-md flex items-center gap-1.5 font-medium transition ${
              activeSubTab === 'crypto'
                ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-lg'
                : 'hover:text-cyan-300 text-slate-400'
            }`}
          >
            <Coins size={14} /> Kripto Forensika
          </button>
          <button
            type="button"
            onClick={() => setActiveSubTab('telecom')}
            className={`px-3 py-1.5 rounded-md flex items-center gap-1.5 font-medium transition ${
              activeSubTab === 'telecom'
                ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-lg'
                : 'hover:text-cyan-300 text-slate-400'
            }`}
          >
            <Radio size={14} /> Telekom CDR &amp; BTS
          </button>
          <button
            type="button"
            onClick={() => setActiveSubTab('voice')}
            className={`px-3 py-1.5 rounded-md flex items-center gap-1.5 font-medium transition ${
              activeSubTab === 'voice'
                ? 'bg-gradient-to-r from-teal-600 to-emerald-600 text-white shadow-lg'
                : 'hover:text-cyan-300 text-slate-400'
            }`}
          >
            <Mic size={14} /> Ovoz / Steno
          </button>
          <button
            type="button"
            onClick={() => setActiveSubTab('osint')}
            className={`px-3 py-1.5 rounded-md flex items-center gap-1.5 font-medium transition ${
              activeSubTab === 'osint'
                ? 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-lg'
                : 'hover:text-cyan-300 text-slate-400'
            }`}
          >
            <Globe2 size={14} /> Deep OSINT
          </button>
          <button
            type="button"
            onClick={() => setActiveSubTab('field')}
            className={`px-3 py-1.5 rounded-md flex items-center gap-1.5 font-medium transition ${
              activeSubTab === 'field'
                ? 'bg-gradient-to-r from-emerald-600 to-green-700 text-white shadow-lg'
                : 'hover:text-cyan-300 text-slate-400'
            }`}
          >
            <ShieldAlert size={14} /> Field Patrol HUD
          </button>
          <button
            type="button"
            onClick={() => setActiveSubTab('flights')}
            className={`px-3 py-1.5 rounded-md flex items-center gap-1.5 font-medium transition ${
              activeSubTab === 'flights'
                ? 'bg-gradient-to-r from-sky-600 to-blue-700 text-white shadow-lg'
                : 'hover:text-cyan-300 text-slate-400'
            }`}
          >
            <Plane size={14} /> ADS-B Radar
          </button>
        </div>
      </div>

      {activeSubTab === 'warroom' && <InteractiveWarRoom caseId={caseId} canWrite={context.can_write} />}
      {activeSubTab === 'crypto' && <InteractiveCryptoTab />}
      {activeSubTab === 'telecom' && <InteractiveTelecomTab />}
      {activeSubTab === 'voice' && <InteractiveVoiceTab />}
      {activeSubTab === 'osint' && <InteractiveOSINTTab caseId={caseId} canWrite={context.can_write} />}
      {activeSubTab === 'field' && <InteractiveFieldHUD />}
      {activeSubTab === 'flights' && <InteractiveRadarTab />}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 1. INTERACTIVE WAR ROOM (LIVE PERSISTENT DETECTIVE CORKBOARD)
// ─────────────────────────────────────────────────────────────────────────────
function InteractiveWarRoom({ caseId, canWrite }: { caseId: string; canWrite: boolean }) {
  const qc = useQueryClient();
  const user = useAuthStore((s) => s.user);
  const canvasRef = useRef<HTMLDivElement | null>(null);

  const [pins, setPins] = useState<WarRoomPin[]>([]);
  const [strings, setStrings] = useState<WarRoomString[]>([]);
  const [boardVersion, setBoardVersion] = useState<number>(1);
  const [dirty, setDirty] = useState(false);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [selectedPinId, setSelectedPinId] = useState<string | null>(null);
  const [error, setError] = useState('');

  // New pin & yarn form state
  const [newPinTitle, setNewPinTitle] = useState('');
  const [newPinContent, setNewPinContent] = useState('');
  const [newPinType, setNewPinType] = useState<WarRoomPin['type']>('STICKY_NOTE');
  const [selectedEntityId, setSelectedEntityId] = useState('');
  const [yarnFrom, setYarnFrom] = useState('');
  const [yarnTo, setYarnTo] = useState('');
  const [yarnLabel, setYarnLabel] = useState('Operativ aloqa');

  const boardQuery = useQuery({
    queryKey: ['warroom-board', caseId],
    queryFn: () => workspaceApi.getWarRoomBoard(caseId),
  });

  const caseEntitiesQuery = useQuery({
    queryKey: ['case-entities', caseId],
    queryFn: () => casesApi.entities(caseId),
  });

  const presenceQuery = useQuery({
    queryKey: ['warroom-presence', caseId],
    queryFn: () => workspaceApi.getWarRoomPresence(caseId),
    refetchInterval: 10000,
  });

  useEffect(() => {
    if (boardQuery.data && !dirty) {
      setPins(boardQuery.data.pins || []);
      setStrings(boardQuery.data.strings || []);
      setBoardVersion(boardQuery.data.version || 1);
    }
  }, [boardQuery.data, dirty]);

  useEffect(() => {
    if (!user?.id) return;
    workspaceApi
      .updateWarRoomPresence(caseId, {
        user_id: user.id,
        user_name: user.name || user.email,
        cursor_x: 50,
        cursor_y: 50,
        active_pin: selectedPinId || undefined,
      })
      .catch(() => {});
  }, [caseId, user?.id, user?.name, user?.email, selectedPinId]);

  const saveMutation = useMutation({
    mutationFn: (payload: WarRoomBoard) => workspaceApi.saveWarRoomBoard(caseId, payload),
    onSuccess: (saved) => {
      setDirty(false);
      setError('');
      if (saved?.version) setBoardVersion(saved.version);
      qc.invalidateQueries({ queryKey: ['warroom-board', caseId] });
    },
    onError: (e) => setError(apiErrorMessage(e, 'Doskani saqlashda xatolik')),
  });

  const persistBoard = (nextPins: WarRoomPin[], nextStrings: WarRoomString[]) => {
    setPins(nextPins);
    setStrings(nextStrings);
    if (!canWrite) return;
    saveMutation.mutate({
      case_id: caseId,
      title: boardQuery.data?.title || 'Tergov Doskasi (War Room)',
      pins: nextPins,
      strings: nextStrings,
      version: boardVersion,
    });
  };

  const handleAddPin = () => {
    const chosenEnt = caseEntitiesQuery.data?.find((e) => e.id === selectedEntityId);
    const title = chosenEnt ? chosenEnt.name : newPinTitle.trim();
    if (!title) return;
    const nextPin: WarRoomPin = {
      id: `pin-${Date.now()}`,
      type: chosenEnt ? 'ENTITY' : newPinType,
      title,
      content: chosenEnt ? `${chosenEnt.type.toUpperCase()} · ${chosenEnt.classification}` : newPinContent.trim() || 'Operativ qayd',
      entity_id: chosenEnt?.id,
      pos_x: 22 + ((pins.length * 17) % 58),
      pos_y: 24 + ((pins.length * 19) % 52),
      author_id: user?.id || '',
    };
    const nextPins = [...pins, nextPin];
    setNewPinTitle('');
    setNewPinContent('');
    setSelectedEntityId('');
    persistBoard(nextPins, strings);
  };

  const handleAddYarn = () => {
    if (!yarnFrom || !yarnTo || yarnFrom === yarnTo) return;
    const nextYarn: WarRoomString = {
      id: `str-${Date.now()}`,
      from_pin_id: yarnFrom,
      to_pin_id: yarnTo,
      label: yarnLabel.trim() || 'Bog‘lanish',
      confidence: 0.9,
      color: '#ef4444',
    };
    persistBoard(pins, [...strings, nextYarn]);
  };

  const handleRemovePin = (pinId: string) => {
    const nextPins = pins.filter((p) => p.id !== pinId);
    const nextStrings = strings.filter((s) => s.from_pin_id !== pinId && s.to_pin_id !== pinId);
    if (selectedPinId === pinId) setSelectedPinId(null);
    persistBoard(nextPins, nextStrings);
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingId || !canWrite || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const xPct = Math.min(92, Math.max(8, ((e.clientX - rect.left) / rect.width) * 100));
    const yPct = Math.min(88, Math.max(12, ((e.clientY - rect.top) / rect.height) * 100));
    setDirty(true);
    setPins((prev) =>
      prev.map((p) => (p.id === draggingId ? { ...p, pos_x: Math.round(xPct * 10) / 10, pos_y: Math.round(yPct * 10) / 10 } : p))
    );
  };

  const handleCanvasPointerUp = () => {
    if (draggingId && dirty && canWrite) {
      setDraggingId(null);
      persistBoard(pins, strings);
    } else {
      setDraggingId(null);
    }
  };

  const activeUsers = presenceQuery.data?.active_users || [];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs bg-[#111827] px-4 py-2.5 rounded-lg border border-red-950/70">
        <div className="flex items-center gap-2 text-red-400 font-semibold">
          <Pin className="text-red-500" size={16} />
          <span>JONLI DETEKTIV DOSKASI — COLLABORATIVE WAR ROOM (v{boardVersion})</span>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-xs font-mono">
          <span className="flex items-center gap-1.5 text-emerald-400">
            <Users size={14} /> {activeUsers.length || 1} Tahlilchi Jonli
            {activeUsers.length > 0 && ` (${activeUsers.map((u) => u.user_name).join(', ')})`}
          </span>
          {canWrite && dirty && (
            <button
              type="button"
              disabled={saveMutation.isPending}
              onClick={() => persistBoard(pins, strings)}
              className="bg-emerald-700 hover:bg-emerald-600 text-white px-2.5 py-1 rounded flex items-center gap-1 transition"
            >
              <Save size={13} /> Saqlash
            </button>
          )}
        </div>
      </div>

      {error && <p role="alert" className="text-xs text-red-400 bg-red-950/40 border border-red-800/50 rounded p-2">{error}</p>}

      {canWrite && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 bg-[#0d1527] p-3 rounded-lg border border-cyan-900/50 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selectedEntityId}
              onChange={(e) => setSelectedEntityId(e.target.value)}
              className="bg-[#060911] border border-cyan-800/60 rounded px-2.5 py-1.5 text-cyan-200 max-w-[190px]"
            >
              <option value="">+ Erkin Qayd / Dalil</option>
              {(caseEntitiesQuery.data || []).map((ent) => (
                <option key={ent.id} value={ent.id}>
                  Obyekt: {ent.name} ({ent.type})
                </option>
              ))}
            </select>
            {!selectedEntityId && (
              <>
                <select
                  value={newPinType}
                  onChange={(e) => setNewPinType(e.target.value as WarRoomPin['type'])}
                  className="bg-[#060911] border border-cyan-800/60 rounded px-2 py-1.5 text-slate-200"
                >
                  <option value="STICKY_NOTE">Qayd</option>
                  <option value="DOCUMENT_SNIPPET">Hujjat</option>
                  <option value="PHOTO_EVIDENCE">Foto dalil</option>
                </select>
                <input
                  type="text"
                  value={newPinTitle}
                  onChange={(e) => setNewPinTitle(e.target.value)}
                  placeholder="Kartochka sarlavhasi..."
                  className="flex-1 min-w-[130px] bg-[#060911] border border-cyan-800/60 rounded px-2.5 py-1.5 text-slate-100 outline-none"
                />
                <input
                  type="text"
                  value={newPinContent}
                  onChange={(e) => setNewPinContent(e.target.value)}
                  placeholder="Izoh..."
                  className="flex-1 min-w-[110px] bg-[#060911] border border-cyan-800/60 rounded px-2.5 py-1.5 text-slate-300 outline-none"
                />
              </>
            )}
            <button
              type="button"
              onClick={handleAddPin}
              className="bg-red-700 hover:bg-red-600 text-white px-3 py-1.5 rounded flex items-center gap-1 font-semibold transition"
            >
              <Plus size={13} /> Pin Qo‘shish
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={yarnFrom}
              onChange={(e) => setYarnFrom(e.target.value)}
              className="bg-[#060911] border border-red-900/60 rounded px-2 py-1.5 text-red-200 max-w-[150px]"
            >
              <option value="">1-Pin tanlang</option>
              {pins.map((p) => (
                <option key={p.id} value={p.id}>{p.title}</option>
              ))}
            </select>
            <select
              value={yarnTo}
              onChange={(e) => setYarnTo(e.target.value)}
              className="bg-[#060911] border border-red-900/60 rounded px-2 py-1.5 text-red-200 max-w-[150px]"
            >
              <option value="">2-Pin tanlang</option>
              {pins.map((p) => (
                <option key={p.id} value={p.id}>{p.title}</option>
              ))}
            </select>
            <input
              type="text"
              value={yarnLabel}
              onChange={(e) => setYarnLabel(e.target.value)}
              placeholder="Aloqa nomi"
              className="flex-1 min-w-[100px] bg-[#060911] border border-red-900/60 rounded px-2 py-1.5 text-red-100 outline-none"
            />
            <button
              type="button"
              onClick={handleAddYarn}
              disabled={!yarnFrom || !yarnTo || yarnFrom === yarnTo}
              className="bg-rose-800 hover:bg-rose-700 disabled:opacity-40 text-white px-3 py-1.5 rounded flex items-center gap-1 font-semibold transition"
            >
              <Link2 size={13} /> Ip Tortish
            </button>
          </div>
        </div>
      )}

      <div
        ref={canvasRef}
        onPointerMove={handleCanvasPointerMove}
        onPointerUp={handleCanvasPointerUp}
        onPointerLeave={handleCanvasPointerUp}
        className="relative w-full h-[460px] bg-[#1a1410] border-4 border-[#3e2c20] rounded-xl overflow-hidden shadow-2xl p-4 select-none touch-none"
      >
        <div className="absolute inset-0 opacity-15 pointer-events-none bg-[radial-gradient(#d97706_1px,transparent_1px)] [background-size:16px_16px]" />

        {pins.length === 0 && !boardQuery.isPending && (
          <div className="h-full flex flex-col items-center justify-center text-center text-amber-200/70 gap-2 relative z-20">
            <Pin size={28} className="text-red-400" />
            <p className="text-sm font-semibold">Tergov doskasi hozircha bo‘sh</p>
            <p className="text-xs text-slate-400 max-w-md">
              Yuqoridagi paneldan ishdagi obyektlarni yoki operativ qaydlarni doskaga qadab, qizil ip bilan bog‘lang. Har bir o‘zgarish bazada saqlanadi.
            </p>
          </div>
        )}

        <svg className="absolute inset-0 w-full h-full pointer-events-none z-10">
          {strings.map((str) => {
            const from = pins.find((p) => p.id === str.from_pin_id);
            const to = pins.find((p) => p.id === str.to_pin_id);
            if (!from || !to) return null;
            const midX = (from.pos_x + to.pos_x) / 2;
            const midY = (from.pos_y + to.pos_y) / 2 + 4;
            return (
              <g key={str.id}>
                <path
                  d={`M ${from.pos_x}% ${from.pos_y}% Q ${midX}% ${midY}% ${to.pos_x}% ${to.pos_y}%`}
                  fill="none"
                  stroke={str.color || '#ef4444'}
                  strokeWidth="2.5"
                  strokeDasharray={(str.confidence || 0.9) < 0.8 ? '5,5' : 'none'}
                />
                <text
                  x={`${midX}%`}
                  y={`${midY - 1}%`}
                  fontSize="10"
                  fontFamily="monospace"
                  textAnchor="middle"
                  className="font-bold fill-red-200"
                >
                  {str.label || 'Aloqa'} ({Math.round((str.confidence || 0.9) * 100)}%)
                </text>
              </g>
            );
          })}
        </svg>

        {pins.map((pin) => {
          const isSelected = selectedPinId === pin.id;
          return (
            <div
              key={pin.id}
              onPointerDown={() => {
                setSelectedPinId(pin.id);
                if (canWrite) setDraggingId(pin.id);
              }}
              style={{
                left: `${pin.pos_x}%`,
                top: `${pin.pos_y}%`,
                transform: 'translate(-50%, -50%)',
              }}
              className={`absolute z-20 cursor-grab active:cursor-grabbing transition-shadow ${
                isSelected ? 'ring-2 ring-red-400 z-30' : ''
              }`}
            >
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-4 h-4 bg-red-600 rounded-full shadow-md border-2 border-white flex items-center justify-center z-30">
                <div className="w-1.5 h-1.5 bg-red-950 rounded-full" />
              </div>

              <div
                className={`w-48 p-2.5 rounded-lg shadow-2xl border text-xs ${
                  pin.type === 'ENTITY'
                    ? 'bg-[#2a1315] border-red-800 text-red-100'
                    : pin.type === 'PHOTO_EVIDENCE'
                    ? 'bg-[#291e12] border-amber-800 text-amber-100'
                    : 'bg-[#1c1c1f] border-slate-700 text-slate-100'
                }`}
              >
                <div className="flex items-center justify-between mb-1 gap-1">
                  <span className="text-[9px] uppercase tracking-wider font-mono font-bold text-slate-400">
                    {pin.type}
                  </span>
                  {canWrite && (
                    <button
                      type="button"
                      aria-label={`Delete ${pin.title}`}
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRemovePin(pin.id);
                      }}
                      className="text-slate-400 hover:text-red-400"
                    >
                      <Trash2 size={11} />
                    </button>
                  )}
                </div>
                <div className="font-bold text-xs leading-tight">{pin.title}</div>
                {pin.content && (
                  <p className="text-[10px] text-slate-300 mt-1 opacity-85 leading-normal">{pin.content}</p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 2. CRYPTO FORENSICS MULTI-HOP LIVE GRAPH
// ─────────────────────────────────────────────────────────────────────────────
function InteractiveCryptoTab() {
  const [address, setAddress] = useState('0x71C8363837918a710182823812841092');
  const [network, setNetwork] = useState('ETH');
  const [hops, setHops] = useState(3);
  const [error, setError] = useState('');

  const query = useQuery({
    queryKey: ['crypto-trace', address, network, hops],
    queryFn: () => workspaceApi.traceCrypto(address, network, hops),
    enabled: !!address.trim(),
  });

  const seedMutation = useMutation({
    mutationFn: () => workspaceApi.seedCryptoDemo(),
    onSuccess: () => {
      setError('');
      setAddress('0x71C8363837918a710182823812841092');
      setNetwork('ETH');
      void query.refetch();
    },
    onError: (e) => setError(apiErrorMessage(e, 'Kripto ssenariyni yuklashda xatolik')),
  });

  const trace = query.data;
  const txs = trace?.transactions || [];
  const wallets = trace?.wallets_found || [];
  const highestWallet = [...wallets].sort((a, b) => b.risk_score - a.risk_score)[0];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2.5 items-center bg-[#0d1527] p-3 rounded-lg border border-cyan-900/50">
        <input
          type="text"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="Hamyon manzili (0x..., T..., bc1...)"
          className="flex-1 min-w-[260px] bg-[#060911] border border-cyan-800/60 rounded px-3 py-1.5 text-xs font-mono text-cyan-200 outline-none focus:border-cyan-400"
        />
        <select
          value={network}
          onChange={(e) => setNetwork(e.target.value)}
          className="bg-[#060911] border border-cyan-800/60 rounded px-3 py-1.5 text-xs text-cyan-200"
        >
          <option value="ETH">Ethereum (ERC-20)</option>
          <option value="BTC">Bitcoin</option>
          <option value="TRON_TRC20">Tron (TRC-20 USDT)</option>
          <option value="TON">The Open Network (TON)</option>
        </select>
        <select
          value={hops}
          onChange={(e) => setHops(Number(e.target.value))}
          className="bg-[#060911] border border-cyan-800/60 rounded px-2 py-1.5 text-xs text-cyan-200"
        >
          <option value={2}>2 Hop</option>
          <option value={3}>3 Hop</option>
          <option value={4}>4 Hop</option>
        </select>
        <button
          type="button"
          onClick={() => void query.refetch()}
          className="bg-cyan-600 hover:bg-cyan-500 text-white text-xs px-4 py-1.5 rounded flex items-center gap-1.5 font-medium transition"
        >
          <Search size={14} /> Multi-Hop Kuzatuv
        </button>
        <button
          type="button"
          disabled={seedMutation.isPending}
          onClick={() => seedMutation.mutate()}
          className="bg-purple-900/70 hover:bg-purple-800 border border-purple-700/60 text-purple-200 text-xs px-3 py-1.5 rounded flex items-center gap-1 font-medium transition"
        >
          <Database size={13} /> Ssenariy Yuklash
        </button>
      </div>

      {error && <p role="alert" className="text-xs text-red-400">{error}</p>}

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
        <div className="bg-[#0c1322] p-3 rounded-lg border border-cyan-900/40">
          <span className="text-slate-400">Jami Aniqlangan Aylanma</span>
          <div className="text-xl font-bold text-cyan-400 mt-1 font-mono">
            ${(trace?.total_volume_usd || 0).toLocaleString()} USD
          </div>
        </div>
        <div className="bg-[#0c1322] p-3 rounded-lg border border-cyan-900/40">
          <span className="text-slate-400">Maksimal Hamyon Xavfi</span>
          <div className="text-xl font-bold text-red-400 mt-1 font-mono">
            {Math.round(trace?.overall_risk || 0)}%
          </div>
        </div>
        <div className="bg-[#0c1322] p-3 rounded-lg border border-cyan-900/40">
          <span className="text-slate-400">Peeling Zanjirlar</span>
          <div className="text-xl font-bold text-amber-400 mt-1 font-mono">
            {trace?.peeling_chains?.length || 0} ta
          </div>
        </div>
        <div className="bg-[#0c1322] p-3 rounded-lg border border-cyan-900/40">
          <span className="text-slate-400">Eng Xavfli Klaster</span>
          <div className="text-sm font-bold text-emerald-400 mt-1.5 font-mono truncate">
            {highestWallet?.cluster_tag || highestWallet?.label || 'Ma’lumot yo‘q'}
          </div>
        </div>
      </div>

      <div className="bg-[#0b1120] p-4 rounded-xl border border-cyan-900/40 space-y-3">
        <h4 className="text-xs font-semibold text-cyan-300 flex items-center gap-1.5">
          <TrendingUp size={15} /> JONLI TRANZAKSIYALAR ZANJIRI ({txs.length} ta o‘tkazma)
        </h4>

        {txs.length === 0 ? (
          <div className="text-xs text-slate-400 py-6 text-center">
            Ushbu manzil bo‘yicha bazada tranzaksiyalar topilmadi. Namunaviy mikser zanjirini sinash uchun &ldquo;Ssenariy Yuklash&rdquo; tugmasini bosing.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {txs.map((tx) => (
              <div
                key={tx.tx_hash}
                className={`p-3 rounded-lg border space-y-1.5 text-xs ${
                  tx.is_peeling
                    ? 'bg-[#241014] border-red-800/80'
                    : 'bg-[#11192b] border-cyan-800/60'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-cyan-950 text-cyan-300">
                    Hop #{tx.hop_level || 1} · {tx.asset}
                  </span>
                  {tx.is_peeling && (
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-red-950 text-red-300 font-bold">
                      PEELING
                    </span>
                  )}
                </div>
                <div className="font-mono text-[11px] text-slate-300 truncate">From: {tx.from_address}</div>
                <div className="font-mono text-[11px] text-cyan-200 truncate">To: {tx.to_address}</div>
                <div className="font-bold text-amber-300 pt-1">
                  {tx.amount} {tx.asset} (${tx.usd_value.toLocaleString()})
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 3. TELECOM CDR, SIM-SWAP & BTS GEO-FENCE LIVE VISUALIZER
// ─────────────────────────────────────────────────────────────────────────────
function InteractiveTelecomTab() {
  const [msisdn, setMsisdn] = useState('+998901234567');
  const [lat, setLat] = useState(41.327);
  const [lon, setLon] = useState(69.238);
  const [radius, setRadius] = useState(5000);
  const [error, setError] = useState('');

  const topContacts = useQuery({
    queryKey: ['telecom-contacts', msisdn],
    queryFn: () => workspaceApi.topContacts(msisdn, 8),
    enabled: !!msisdn.trim(),
  });

  const simSwaps = useQuery({
    queryKey: ['telecom-simswaps', msisdn],
    queryFn: () => workspaceApi.simSwaps(msisdn),
    enabled: !!msisdn.trim(),
  });

  const geoDumpMutation = useMutation({
    mutationFn: () => workspaceApi.geoFenceDump({ latitude: lat, longitude: lon, radius_meters: radius }),
    onError: (e) => setError(apiErrorMessage(e, 'BTS Geo-fence qidiruvida xatolik')),
  });

  const seedMutation = useMutation({
    mutationFn: () => workspaceApi.seedTelecomDemo(),
    onSuccess: () => {
      setError('');
      void topContacts.refetch();
      void simSwaps.refetch();
      geoDumpMutation.mutate();
    },
    onError: (e) => setError(apiErrorMessage(e, 'Telekom namunani yuklashda xatolik')),
  });

  const contacts = topContacts.data?.contacts || [];
  const anomalies = simSwaps.data?.anomalies || [];
  const dumpRecords = geoDumpMutation.data?.records || [];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2.5 items-center bg-[#0d1527] p-3 rounded-lg border border-cyan-900/50 text-xs">
        <input
          type="text"
          value={msisdn}
          onChange={(e) => setMsisdn(e.target.value)}
          placeholder="+99890XXXXXXX"
          className="flex-1 min-w-[180px] bg-[#060911] border border-cyan-800/60 rounded px-3 py-1.5 font-mono text-cyan-200 outline-none"
        />
        <div className="flex items-center gap-2 text-slate-400">
          <span>Radius: {radius}m</span>
          <input
            type="range"
            min={500}
            max={15000}
            step={500}
            value={radius}
            onChange={(e) => setRadius(Number(e.target.value))}
            className="w-24 accent-cyan-500"
          />
        </div>
        <button
          type="button"
          onClick={() => {
            void topContacts.refetch();
            void simSwaps.refetch();
            geoDumpMutation.mutate();
          }}
          className="bg-indigo-600 hover:bg-indigo-500 text-white px-3.5 py-1.5 rounded flex items-center gap-1.5 font-medium transition"
        >
          <Search size={14} /> CDR &amp; BTS Tahlil
        </button>
        <button
          type="button"
          disabled={seedMutation.isPending}
          onClick={() => seedMutation.mutate()}
          className="bg-purple-900/70 hover:bg-purple-800 border border-purple-700/60 text-purple-200 px-3 py-1.5 rounded flex items-center gap-1 font-medium transition"
        >
          <Database size={13} /> Toshkent BTS Namuna
        </button>
      </div>

      {error && <p role="alert" className="text-xs text-red-400">{error}</p>}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
        <div className="bg-[#0d1629] border border-cyan-900/50 rounded-lg p-3.5 space-y-2">
          <h4 className="font-bold text-cyan-300">Eng Ko‘p Bog‘lanilgan Abonentlar ({contacts.length})</h4>
          {contacts.length === 0 ? (
            <p className="text-slate-400 py-3">Qo‘ng‘iroq yozuvlari topilmadi. &ldquo;Toshkent BTS Namuna&rdquo; tugmasini bosing.</p>
          ) : (
            <div className="space-y-1.5">
              {contacts.map((c) => (
                <div key={c.partner_msisdn} className="flex items-center justify-between bg-[#070b14] p-2 rounded font-mono">
                  <span className="text-cyan-200 font-semibold">{c.partner_msisdn}</span>
                  <span className="text-slate-300">{c.call_count} marta · {c.total_duration_sec}s</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-[#1b1118] border border-red-900/50 rounded-lg p-3.5 space-y-2">
          <h4 className="font-bold text-red-300">IMEI / SIM Swap Anomaliyalari ({anomalies.length})</h4>
          {anomalies.length === 0 ? (
            <p className="text-slate-400 py-3">Ushbu raqam bo‘yicha shubhali SIM/IMEI almashtirish aniqlanmadi.</p>
          ) : (
            <div className="space-y-2">
              {anomalies.map((a, idx) => (
                <div key={idx} className="bg-red-950/50 border border-red-800/60 p-2.5 rounded space-y-1">
                  <div className="flex justify-between font-mono">
                    <span className="font-bold text-red-300">{a.anomaly_type}</span>
                    <span className="text-amber-300">{a.severity}</span>
                  </div>
                  <div className="font-mono text-[11px] text-slate-200">
                    IMEI/SIM: {(a.associated_ids || []).join(', ')}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {dumpRecords.length > 0 && (
        <div className="bg-[#0b1120] border border-cyan-900/40 rounded-lg p-3.5 space-y-2 text-xs">
          <div className="flex items-center justify-between">
            <h4 className="font-bold text-emerald-300">BTS Geo-Fence Sector Dump ({dumpRecords.length} ta signal)</h4>
            <div className="flex gap-2 text-[11px] text-slate-400 font-mono">
              <span>Lat: <input type="number" step="0.01" value={lat} onChange={(e) => setLat(Number(e.target.value))} className="w-20 bg-slate-900 border border-slate-700 rounded px-1" /></span>
              <span>Lon: <input type="number" step="0.01" value={lon} onChange={(e) => setLon(Number(e.target.value))} className="w-20 bg-slate-900 border border-slate-700 rounded px-1" /></span>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
            {dumpRecords.slice(0, 6).map((r) => (
              <div key={r.record_id} className="p-2.5 bg-[#070b14] border border-cyan-900/40 rounded font-mono space-y-1">
                <div className="flex justify-between text-cyan-300 font-bold">
                  <span>{r.cell_id}</span>
                  <span>Azimut: {r.azimuth}°</span>
                </div>
                <div className="text-slate-200">{r.caller_msisdn} → {r.callee_msisdn}</div>
                <div className="text-[10px] text-slate-400">IMEI: {r.imei} · {r.duration_sec}s</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 4. BIOMETRIC VOICE & SPEECH-TO-TEXT STUDIO
// ─────────────────────────────────────────────────────────────────────────────
function InteractiveVoiceTab() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(14.2);
  const [text, setText] = useState(
    "Ertaga soat 22:00 da uchrashuv bo'ladi, qotil va qurol masalasini hal qilamiz. Summa 50,000 dollar naqd."
  );
  const [voiceMode, setVoiceMode] = useState<'same' | 'different'>('same');

  useEffect(() => {
    if (!isPlaying) return;
    const id = setInterval(() => {
      setCurrentTime((t) => (t >= 85 ? 0 : Math.round((t + 0.3) * 10) / 10));
    }, 250);
    return () => clearInterval(id);
  }, [isPlaying]);

  const scanMutation = useMutation({
    mutationFn: (val: string) => workspaceApi.scanVoiceKeywords(val),
  });

  const voiceMatchMutation = useMutation({
    mutationFn: (mode: 'same' | 'different') => {
      const s1 = [0.82, 0.44, 0.61, 0.19, 0.77, 0.53, 0.38, 0.91];
      const s2 = mode === 'same' ? [0.81, 0.46, 0.6, 0.21, 0.76, 0.52, 0.39, 0.89] : [0.11, -0.52, 0.24, 0.88, -0.31, 0.12, -0.64, 0.05];
      return workspaceApi.matchVoiceprint(s1, s2);
    },
  });

  return (
    <div className="space-y-4">
      <div className="p-4 bg-[#0a0f1d] border border-teal-900/50 rounded-xl space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-semibold text-teal-300">
            <Volume2 size={16} />
            <span>INTERAKTIV OVOZ TO&apos;LQINI VA BIOMETRIK VOICEPRINT</span>
          </div>
          <span className="text-xs font-mono text-teal-400 font-bold">
            00:{currentTime.toFixed(1)} / 01:25.0
          </span>
        </div>

        <div className="h-16 flex items-center gap-1 px-2 bg-[#050811] rounded-lg overflow-hidden border border-slate-800">
          {Array.from({ length: 48 }).map((_, i) => {
            const h = Math.abs(Math.sin((i + currentTime) * 0.4)) * 48 + 8;
            const isHighlight = i >= 18 && i <= 26;
            return (
              <div
                key={i}
                style={{ height: `${h}px` }}
                className={`flex-1 rounded-full transition-all duration-150 ${
                  isHighlight ? 'bg-red-500 shadow-lg shadow-red-500/50' : 'bg-teal-500/60'
                }`}
              />
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-1">
          <button
            type="button"
            onClick={() => setIsPlaying(!isPlaying)}
            className="bg-teal-600 hover:bg-teal-500 text-white px-3.5 py-1.5 rounded flex items-center gap-1.5 font-medium transition"
          >
            {isPlaying ? <Pause size={14} /> : <Play size={14} />} {isPlaying ? 'To‘xtatish' : 'O‘ynatish'}
          </button>

          <div className="flex items-center gap-2">
            <select
              value={voiceMode}
              onChange={(e) => setVoiceMode(e.target.value as 'same' | 'different')}
              className="bg-[#060911] border border-teal-800/60 rounded px-2 py-1 text-xs text-teal-200"
            >
              <option value="same">Gumonlanuvchi A namunasi bilan solishtirish</option>
              <option value="different">Begona ovoz namunasi bilan solishtirish</option>
            </select>
            <button
              type="button"
              onClick={() => voiceMatchMutation.mutate(voiceMode)}
              className="bg-cyan-800 hover:bg-cyan-700 text-white px-3 py-1 rounded font-semibold transition"
            >
              Voiceprint Solishtirish
            </button>
          </div>
        </div>

        {voiceMatchMutation.data && (
          <div className="text-xs font-mono p-2.5 rounded bg-[#06131a] border border-cyan-800/50 flex items-center justify-between">
            <span>Kosinus biometrik o‘xshashlik: {(voiceMatchMutation.data.similarity * 100).toFixed(1)}%</span>
            <span className={voiceMatchMutation.data.is_match ? 'text-emerald-400 font-bold' : 'text-amber-400 font-bold'}>
              {voiceMatchMutation.data.is_match ? 'OVOZ MOS KELDI (MATCH)' : 'MOS EMAS (NO MATCH)'}
            </span>
          </div>
        )}
      </div>

      <div className="space-y-2">
        <label className="text-xs text-slate-400 font-semibold">Tergov Audio Transkripsiyasi:</label>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={3}
          className="w-full bg-[#060911] border border-teal-800/50 rounded-lg p-3 text-xs text-teal-200 outline-none focus:border-teal-400 font-mono"
        />
        <button
          type="button"
          onClick={() => scanMutation.mutate(text)}
          className="bg-teal-700 hover:bg-teal-600 text-white text-xs px-4 py-2 rounded-lg flex items-center gap-1.5 font-medium transition"
        >
          <Mic size={14} /> Kriminalistik Kalit So‘zlarni Topish
        </button>

        {scanMutation.data?.hits && (
          <div className="p-3 bg-[#170e12] border border-red-800/60 rounded-lg text-xs space-y-2">
            <span className="font-bold text-red-400 flex items-center gap-1.5">
              <AlertTriangle size={15} /> {scanMutation.data.count} ta Xavfli Operativ Kalit So‘z Aniqlangan:
            </span>
            <div className="flex flex-wrap gap-2 pt-1">
              {scanMutation.data.hits.map((h, i) => (
                <span
                  key={i}
                  className="bg-red-950 border border-red-700 text-red-200 px-2.5 py-1 rounded text-xs font-mono font-bold"
                >
                  [{h.category}] &ldquo;{h.keyword}&rdquo;
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 5. DEEP OSINT & DIGITAL FOOTPRINT PROFILER (LIVE API + SAVE TO EVIDENCE)
// ─────────────────────────────────────────────────────────────────────────────
function InteractiveOSINTTab({ caseId, canWrite }: { caseId: string; canWrite: boolean }) {
  const qc = useQueryClient();
  const [query, setQuery] = useState('+998901234567');
  const [savedNotice, setSavedNotice] = useState('');

  const osintMutation = useMutation({
    mutationFn: (q: string) => workspaceApi.osintProfile(q),
    onSuccess: () => setSavedNotice(''),
  });

  useEffect(() => {
    osintMutation.mutate('+998901234567');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const saveEvidenceMutation = useMutation({
    mutationFn: () => {
      const fp = osintMutation.data;
      if (!fp) throw new Error('OSINT ma’lumoti yo‘q');
      return workspaceApi.addEvidence(caseId, {
        title: `OSINT Raqamli Iz: ${fp.query} (${fp.query_type})`,
        source: 'ko-z-deep-osint',
        conclusion: `Risk: ${fp.risk_score}%. Operator: ${fp.carrier_info?.carrier || 'N/A'}. Telegram: ${fp.telegram_profile?.username || 'N/A'}. Sizdirishlar: ${fp.leaked_databases.map((b) => b.breach_name).join(', ') || 'Yo‘q'}.`,
        reliability: 'medium',
        assessment: 'observation',
        attachment_ids: [],
      });
    },
    onSuccess: () => {
      setSavedNotice('OSINT profili ish dalillariga muvaffaqiyatli saqlandi!');
      qc.invalidateQueries({ queryKey: ['case-evidence', caseId] });
    },
  });

  const fp = osintMutation.data;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2.5 items-center bg-[#0d1527] p-3 rounded-lg border border-blue-900/50">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Telefon (+998...), Email yoki Telegram username..."
          className="flex-1 min-w-[240px] bg-[#060911] border border-blue-800/60 rounded px-3 py-1.5 text-xs text-blue-200 outline-none"
        />
        <button
          type="button"
          disabled={osintMutation.isPending || !query.trim()}
          onClick={() => osintMutation.mutate(query)}
          className="bg-blue-600 hover:bg-blue-500 text-white text-xs px-4 py-1.5 rounded flex items-center gap-1.5 font-medium transition"
        >
          <Globe2 size={14} /> Raqamli Profilni Yig‘ish
        </button>
        {fp && canWrite && (
          <button
            type="button"
            disabled={saveEvidenceMutation.isPending}
            onClick={() => saveEvidenceMutation.mutate()}
            className="bg-emerald-700 hover:bg-emerald-600 text-white text-xs px-3.5 py-1.5 rounded flex items-center gap-1.5 font-medium transition"
          >
            <FilePlus2 size={14} /> Dalillarga Saqlash
          </button>
        )}
      </div>

      {savedNotice && <p className="text-xs text-emerald-400 font-mono">{savedNotice}</p>}

      {fp && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="p-3.5 bg-[#0b1326] border border-blue-900/50 rounded-lg space-y-2">
            <span className="text-[10px] uppercase font-mono text-slate-400">Turi va Aloqa Operatori</span>
            <div className="text-base font-bold text-blue-300">
              {fp.carrier_info?.carrier || fp.query_type}
            </div>
            <p className="text-slate-400 font-mono">
              {fp.carrier_info ? `${fp.carrier_info.format_e164} · ${fp.carrier_info.country}` : fp.query}
            </p>
            <div className="text-amber-300 font-mono font-bold">OSINT Risk Balli: {fp.risk_score}%</div>
          </div>

          <div className="p-3.5 bg-[#0b1326] border border-blue-900/50 rounded-lg space-y-2">
            <span className="text-[10px] uppercase font-mono text-slate-400">Telegram va Ijtimoiy Tarmoqlar</span>
            {fp.telegram_profile ? (
              <>
                <div className="text-base font-bold text-cyan-300">@{fp.telegram_profile.username}</div>
                <p className="text-slate-400">
                  Guruhlar: {(fp.telegram_profile.known_groups || []).join(', ')}
                </p>
              </>
            ) : (
              <div className="space-y-1">
                {(fp.social_media_hits || []).map((s, i) => (
                  <div key={i} className="text-cyan-300 font-mono truncate">
                    {s.platform}: {s.url}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="p-3.5 bg-[#261017] border border-red-800/60 rounded-lg space-y-2">
            <span className="text-[10px] uppercase font-mono text-red-400 font-bold">
              Darknet Sizdirishlar ({fp.leaked_databases?.length || 0} ta)
            </span>
            {!fp.leaked_databases?.length ? (
              <div className="text-emerald-300 font-semibold">Sizdirilgan bazalarda topilmadi</div>
            ) : (
              fp.leaked_databases.map((b, i) => (
                <div key={i} className="space-y-0.5">
                  <div className="font-bold text-red-200">{b.breach_name}</div>
                  <p className="text-red-300/80 font-mono text-[11px]">Maska: {b.sample_mask}</p>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 6. FIELD PATROL NIGHT-VISION TACTICAL HUD (LIVE FAST-CHECK & OFFLINE BUNDLE)
// ─────────────────────────────────────────────────────────────────────────────
function InteractiveFieldHUD() {
  const [plate, setPlate] = useState('01A777AA');
  const [pinfl, setPinfl] = useState('');
  const [passport, setPassport] = useState('');

  const bundleQuery = useQuery({
    queryKey: ['field-sync-bundle'],
    queryFn: () => workspaceApi.fieldSyncBundle(),
  });

  const checkMutation = useMutation({
    mutationFn: () =>
      workspaceApi.fieldFastCheck({
        officer_id: 'patrol-01',
        terminal_id: 'TERM-04',
        latitude: 41.311,
        longitude: 69.2797,
        vehicle_plate: plate.trim() || undefined,
        pinfl: pinfl.trim() || undefined,
        passport_num: passport.trim() || undefined,
      }),
  });

  const result = checkMutation.data;
  const bundle = bundleQuery.data?.bundle;

  return (
    <div className="space-y-4">
      <div className="relative min-h-[256px] bg-[#031109] border-2 border-emerald-600/70 rounded-xl overflow-hidden p-4 shadow-2xl flex flex-col justify-between font-mono gap-4">
        <div className="absolute inset-0 pointer-events-none opacity-20 bg-[linear-gradient(rgba(16,185,129,0.3)_1px,transparent_1px),linear-gradient(90deg,rgba(16,185,129,0.3)_1px,transparent_1px)] [background-size:24px_24px]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-28 h-28 border border-emerald-500/30 rounded-full flex items-center justify-center pointer-events-none">
          <Crosshair className="text-emerald-400 w-8 h-8 opacity-50" />
        </div>

        <div className="relative z-10 flex flex-wrap justify-between gap-2 text-xs text-emerald-400">
          <span>FIELD-PATROL // TERM-04 (REAL-TIME DB CHECK)</span>
          <span>GPS: 41.3110 N, 69.2797 E [LIVE]</span>
        </div>

        <div className="relative z-10 flex flex-wrap gap-2 items-center justify-center">
          <input
            type="text"
            value={plate}
            onChange={(e) => setPlate(e.target.value)}
            placeholder="Avtoraqam (01A777AA)"
            className="bg-[#052112]/90 border border-emerald-500 text-emerald-200 px-3 py-1.5 rounded text-xs text-center font-bold tracking-widest outline-none"
          />
          <input
            type="text"
            value={pinfl}
            onChange={(e) => setPinfl(e.target.value)}
            placeholder="JSHSHIR / PINFL (14 xona)"
            className="bg-[#052112]/90 border border-emerald-500 text-emerald-200 px-3 py-1.5 rounded text-xs text-center font-bold tracking-widest outline-none"
          />
          <input
            type="text"
            value={passport}
            onChange={(e) => setPassport(e.target.value)}
            placeholder="Pasport (AA1234567)"
            className="bg-[#052112]/90 border border-emerald-500 text-emerald-200 px-3 py-1.5 rounded text-xs text-center font-bold tracking-widest outline-none"
          />
          <button
            type="button"
            disabled={checkMutation.isPending || (!plate.trim() && !pinfl.trim() && !passport.trim())}
            onClick={() => checkMutation.mutate()}
            className="bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-black px-4 py-1.5 rounded font-bold text-xs uppercase tracking-wider transition"
          >
            {checkMutation.isPending ? 'Tekshirilmoqda...' : '1-Sekundlik Tekshirish'}
          </button>
        </div>

        <div className="relative z-10 flex flex-wrap justify-between gap-2 text-[11px] text-emerald-400/80">
          <span>
            OFLAYN PAKET: {bundle ? `${bundle.version_id} (${bundle.record_count} yozuv · SHA-256: ${bundle.signature_sha256.slice(0, 12)}…)` : 'Yuklanmoqda...'}
          </span>
          <button
            type="button"
            onClick={() => void bundleQuery.refetch()}
            className="underline hover:text-emerald-200 flex items-center gap-1"
          >
            <RefreshCw size={11} /> Sinxronlash
          </button>
        </div>
      </div>

      {result && (
        <div
          className={`p-4 rounded-xl border text-xs font-mono transition-all duration-300 ${
            result.threat_code === 'RED_WANTED'
              ? 'bg-red-950/90 border-red-600 text-red-200 shadow-2xl'
              : result.threat_code === 'AMBER_WATCHLIST'
              ? 'bg-amber-950/80 border-amber-600 text-amber-200'
              : 'bg-emerald-950/80 border-emerald-600 text-emerald-200'
          }`}
        >
          <div className="font-extrabold text-base tracking-wider flex items-center gap-2">
            {result.threat_code === 'GREEN_CLEAR' ? <CheckCircle size={20} /> : <AlertTriangle size={20} />}
            {result.status_message}
          </div>
          {result.target_name && <div className="text-sm font-semibold mt-1 text-white">{result.target_name}</div>}
          {result.reason_for_alert && <p className="mt-1 text-xs opacity-90">Sabab: {result.reason_for_alert}</p>}
          <p className="mt-1 text-xs font-bold">{result.recommended_action}</p>
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 7. ADS-B RADAR & DRONE FLIGHT SCOPE (LIVE TELEMETRY PROJECTION)
// ─────────────────────────────────────────────────────────────────────────────
function InteractiveRadarTab() {
  const query = useQuery({
    queryKey: ['live-flights'],
    queryFn: () => workspaceApi.liveFlights(),
  });

  const seedMutation = useMutation({
    mutationFn: () => workspaceApi.seedFlightsDemo(),
    onSuccess: () => void query.refetch(),
  });

  const flights = query.data?.flights || [];

  // Project Tashkent/Uzbekistan coordinates onto radar % box (center ~ 41.31N, 69.28E)
  const projectFlight = (lat: number, lon: number) => {
    const x = 50 + (lon - 69.28) * 95;
    const y = 50 - (lat - 41.31) * 95;
    return {
      left: `${Math.min(86, Math.max(14, x))}%`,
      top: `${Math.min(86, Math.max(14, y))}%`,
    };
  };

  return (
    <div className="space-y-4">
      <div className="relative h-80 bg-[#020b14] border-2 border-sky-800/80 rounded-xl overflow-hidden p-4 shadow-2xl flex items-center justify-center font-mono">
        <div className="absolute w-72 h-72 border border-sky-600/30 rounded-full" />
        <div className="absolute w-52 h-52 border border-sky-600/30 rounded-full" />
        <div className="absolute w-32 h-32 border border-sky-600/30 rounded-full" />
        <div className="absolute w-full h-[1px] bg-sky-600/20" />
        <div className="absolute h-full w-[1px] bg-sky-600/20" />

        <div className="absolute w-72 h-72 rounded-full overflow-hidden pointer-events-none">
          <div className="w-full h-full bg-gradient-to-r from-transparent via-sky-500/10 to-sky-400/30 origin-center animate-[spin_4s_linear_infinite]" />
        </div>

        <div className="absolute w-2 h-2 bg-sky-400 rounded-full" />

        {flights.length === 0 && !query.isPending && (
          <div className="relative z-20 text-xs text-sky-300/80 bg-[#041122]/90 border border-sky-800 px-4 py-2 rounded">
            Aktiv ADS-B parvozlar yo‘q — pastdagi yangilash tugmasini bosing.
          </div>
        )}

        {flights.map((f) => {
          const pos = projectFlight(f.latitude, f.longitude);
          const isDroneOrEmergency = f.altitude_baro < 500 || f.squawk === '7700' || f.icao24.includes('drone');
          return (
            <div
              key={`${f.icao24}-${f.callsign}`}
              style={pos}
              className={`absolute -translate-x-1/2 -translate-y-1/2 flex items-center gap-1.5 z-10 text-[10px] ${
                isDroneOrEmergency ? 'text-amber-300' : 'text-sky-300'
              }`}
            >
              {isDroneOrEmergency ? (
                <Layers size={14} className="text-amber-400 animate-pulse" />
              ) : (
                <Plane size={14} className="text-sky-400" style={{ transform: `rotate(${f.heading}deg)` }} />
              )}
              <div
                className={`px-1.5 py-0.5 rounded leading-tight border whitespace-nowrap ${
                  isDroneOrEmergency
                    ? 'bg-[#1f1309]/90 border-amber-600'
                    : 'bg-[#041122]/90 border-sky-700'
                }`}
              >
                <span className="font-bold text-white">{f.callsign}</span> | {Math.round(f.altitude_baro)}m |{' '}
                {Math.round(f.velocity_mps * 3.6)}km/h
                {f.squawk === '7700' && ' [7700 SOS!]'}
              </div>
            </div>
          );
        })}

        <div className="absolute top-3 left-3 text-xs text-sky-400/80">
          RADAR SCOPE // UZ-AIRSPACE ADS-B 1090MHz ({flights.length} ta nishon)
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-xs text-slate-400 font-mono">
          {flights.map((f) => `${f.callsign} (${f.origin_country})`).join(' · ')}
        </div>
        <button
          type="button"
          disabled={seedMutation.isPending}
          onClick={() => seedMutation.mutate()}
          className="bg-sky-800 hover:bg-sky-700 text-white text-xs px-3.5 py-1.5 rounded flex items-center gap-1.5 transition font-medium"
        >
          <Database size={13} /> Aviatsiya Ma&apos;lumotlarini Yangilash
        </button>
      </div>
    </div>
  );
}
