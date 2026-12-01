'use client';
import React, { Suspense, useState } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { useRouter, useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import {
  Columns3,
  FileCheck2,
  Files,
  MessageSquare,
  ArrowUpRight,
  FolderOpen,
  BrainCircuit,
  Activity,
  Compass,
  Sparkles,
  ShieldAlert,
  Clock,
  Lock,
  Scale,
  GitCompare,
  Network,
  Users,
  Search,
  Layers,
  AlertTriangle,
  History,
} from 'lucide-react';
import WorkspaceLayout from '../../components/layout/WorkspaceLayout';
import CasePresence from '../../components/workbench/CasePresence';
import { QueryState } from '../../components/workbench/Shared';
import { casesApi } from '../../lib/api';
import { workspaceApi } from '../../lib/workspaceApi';
import { useAuthStore } from '../../store/authStore';
import { useT, type TKey } from '../../lib/i18n';

const LoadingTab = () => (
  <div className="wb-tab-loading flex items-center justify-center p-12 text-slate-400 text-xs font-mono animate-pulse">
    <span>Yuklanmoqda...</span>
  </div>
);

// High-Performance Dynamic Code Splitting (On-Demand Loading)
const TaskBoard = dynamic(() => import('../../components/workbench/TaskBoard'), { loading: LoadingTab });
const EvidenceCenter = dynamic(() => import('../../components/workbench/EvidenceCenter'), { loading: LoadingTab });
const ReportVersions = dynamic(() => import('../../components/workbench/ReportVersions'), { loading: LoadingTab });
const Discussion = dynamic(() => import('../../components/workbench/Discussion'), { loading: LoadingTab });
const CaseAnalysis = dynamic(() => import('../../components/workbench/CaseAnalysis'), { loading: LoadingTab });
const BriefAnalytics = dynamic(() => import('../../components/workbench/BriefAnalytics'), { loading: LoadingTab });
const ResearchTools = dynamic(() => import('../../components/workbench/ResearchTools'), { loading: LoadingTab });
const CaseTimeline = dynamic(() => import('../../components/workbench/CaseTimeline'), { loading: LoadingTab });
const CaseAccess = dynamic(() => import('../../components/workbench/CaseAccess'), { loading: LoadingTab });
const CaseOperations = dynamic(() => import('../../components/workbench/CaseOperations'), { loading: LoadingTab });
const CaseDiagnostics = dynamic(() => import('../../components/workbench/CaseDiagnostics'), { loading: LoadingTab });
const ACHMatrixComponent = dynamic(() => import('../../components/workbench/ACHMatrix'), { loading: LoadingTab });
const AgentProposals = dynamic(() => import('../../components/workbench/AgentProposals'), { loading: LoadingTab });
const CoTravelAnalysis = dynamic(() => import('../../components/workbench/CoTravelAnalysis'), { loading: LoadingTab });
const SpecialOpsCenter = dynamic(() => import('../../components/workbench/SpecialOpsCenter'), { loading: LoadingTab });
const CrossCaseLinks = dynamic(() => import('../../components/workbench/CrossCaseLinks'), { loading: LoadingTab });
const EntityComparison = dynamic(() => import('../../components/workbench/ComparisonTools').then((m) => m.EntityComparison), { loading: LoadingTab });
const ChangeTracking = dynamic(() => import('../../components/workbench/ComparisonTools').then((m) => m.ChangeTracking), { loading: LoadingTab });
const TeamWorkload = dynamic(() => import('../../components/workbench/ComparisonTools').then((m) => m.TeamWorkload), { loading: LoadingTab });

type TabGroupID = 'ops' | 'intel' | 'research' | 'tz' | 'evidence';

const TAB_GROUPS: { id: 'all' | TabGroupID; labelKey: TKey }[] = [
  { id: 'ops', labelKey: 'wb_group_ops' },
  { id: 'intel', labelKey: 'wb_group_intel' },
  { id: 'research', labelKey: 'wb_group_research' },
  { id: 'tz', labelKey: 'wb_group_tz' },
  { id: 'evidence', labelKey: 'wb_group_evidence' },
  { id: 'all', labelKey: 'wb_group_all' },
];

const tabs = [
  // 1. Operativ & Vazifalar
  { id: 'board', group: 'ops' as TabGroupID, icon: Columns3 },
  { id: 'operations', group: 'ops' as TabGroupID, icon: Activity },
  { id: 'timeline', group: 'ops' as TabGroupID, icon: Clock },
  { id: 'workload', group: 'ops' as TabGroupID, icon: Users },
  { id: 'discussion', group: 'ops' as TabGroupID, icon: MessageSquare },
  // 2. Maxsus Operatsiyalar & AI
  { id: 'special_ops', group: 'intel' as TabGroupID, icon: ShieldAlert },
  { id: 'ai_agents', group: 'intel' as TabGroupID, icon: Sparkles },
  { id: 'analysis', group: 'intel' as TabGroupID, icon: BrainCircuit },
  { id: 'co_travel', group: 'intel' as TabGroupID, icon: Compass },
  // 3. Tadqiqot & Gipotezalar
  { id: 'ach', group: 'research' as TabGroupID, icon: Scale },
  { id: 'hypotheses', group: 'research' as TabGroupID, icon: BrainCircuit },
  { id: 'canvas', group: 'research' as TabGroupID, icon: Layers },
  { id: 'compare_entities', group: 'research' as TabGroupID, icon: GitCompare },
  { id: 'cross_case', group: 'research' as TabGroupID, icon: Network },
  { id: 'templates', group: 'research' as TabGroupID, icon: Files },
  // 4. TZ & Diagnostika
  { id: 'brief_analytics', group: 'tz' as TabGroupID, icon: Activity },
  { id: 'diagnostics', group: 'tz' as TabGroupID, icon: AlertTriangle },
  { id: 'changes', group: 'tz' as TabGroupID, icon: History },
  // 5. Dalillar & Hisobotlar
  { id: 'evidence', group: 'evidence' as TabGroupID, icon: FileCheck2 },
  { id: 'reports', group: 'evidence' as TabGroupID, icon: Files },
  { id: 'access', group: 'evidence' as TabGroupID, icon: Lock },
] as const;

function WorkbenchContent() {
  const t = useT();
  const user = useAuthStore((s) => s.user);
  const authenticated = useAuthStore((s) => s.isAuthenticated);
  const router = useRouter();
  const params = useSearchParams();

  const cases = useQuery({
    queryKey: ['cases', user?.id],
    queryFn: () => casesApi.list(),
    enabled: authenticated,
  });
  const caseId = params.get('case') || cases.data?.[0]?.id || '';
  const activeCase = cases.data?.find((c) => c.id === caseId);
  const activeTabItem = tabs.find((item) => item.id === params.get('tab')) ?? tabs[0];
  const tab = activeTabItem.id;

  const [groupOverride, setGroupOverride] = useState<'all' | TabGroupID | null>(null);
  const [tabQuery, setTabQuery] = useState('');

  const effectiveGroup: 'all' | TabGroupID = tabQuery.trim()
    ? 'all'
    : groupOverride ?? activeTabItem.group;

  const visibleTabs = tabs.filter((item) => {
    if (tabQuery.trim()) {
      const lbl = t(`wb_${item.id}` as TKey).toLowerCase();
      return lbl.includes(tabQuery.trim().toLowerCase()) || item.id.includes(tabQuery.trim().toLowerCase());
    }
    if (effectiveGroup === 'all') return true;
    return item.group === effectiveGroup || item.id === tab;
  });

  const context = useQuery({
    queryKey: ['case-workspace', caseId, user?.id],
    queryFn: () => workspaceApi.context(caseId),
    enabled: !!activeCase && authenticated,
  });

  const navigate = (id: string, nextTab: string = tab) =>
    router.replace(`/workbench?case=${encodeURIComponent(id)}&tab=${nextTab}`, { scroll: false });

  return (
    <div className="dashboard-page h-full overflow-y-auto">
      <div className="dashboard-container wb-container">
        <div className="dashboard-heading">
          <div>
            <p className="dashboard-eyebrow">KO‘Z / {t('workspace_group_workspace')}</p>
            <h1>{t('wb_title')}</h1>
            <p className="dashboard-welcome">{t('wb_subtitle')}</p>
          </div>
          <Link className="dashboard-secondary-button" href="/inbox">
            {t('wb_inbox')}
            <ArrowUpRight size={15} />
          </Link>
        </div>

        <QueryState query={cases} />
        {!cases.isPending && !cases.isError && !cases.data?.length && (
          <div className="wb-empty">
            <FolderOpen size={32} />
            <h2>{t('wb_no_cases')}</h2>
            <Link href="/cases" className="dashboard-primary-button">
              {t('nav_cases')}
            </Link>
          </div>
        )}

        {!!cases.data?.length && (
          <>
            <div className="wb-case-bar">
              <label>
                <FolderOpen size={17} />
                <span>{t('wb_select_case')}</span>
                <select
                  aria-label={t('wb_select_case')}
                  value={activeCase ? caseId : ''}
                  onChange={(e) => navigate(e.target.value)}
                >
                  {!activeCase && <option value="">{t('wb_select_case')}</option>}
                  {cases.data.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </select>
              </label>
              {activeCase && (
                <Link className="dashboard-text-link" href={`/graph/${encodeURIComponent(caseId)}`}>
                  {t('nav_graph')}
                  <ArrowUpRight size={14} />
                </Link>
              )}
            </div>

            {activeCase && (
              <>
                <div className="wb-filter-row mt-4 justify-between">
                  <div className="flex flex-wrap gap-1.5" role="group" aria-label="Workbench categories">
                    {TAB_GROUPS.map((g) => {
                      const count = g.id === 'all' ? tabs.length : tabs.filter((x) => x.group === g.id).length;
                      const isActiveGroup = effectiveGroup === g.id && !tabQuery.trim();
                      return (
                        <button
                          key={g.id}
                          type="button"
                          aria-pressed={isActiveGroup}
                          onClick={() => {
                            setTabQuery('');
                            setGroupOverride(g.id);
                            if (g.id !== 'all') {
                              const firstInGroup = tabs.find((x) => x.group === g.id);
                              if (firstInGroup && activeTabItem.group !== g.id) {
                                navigate(caseId, firstInGroup.id);
                              }
                            }
                          }}
                          className="wb-chip cursor-pointer transition-colors"
                        >
                          <span>{t(g.labelKey)}</span>
                          <span className="text-[10px] opacity-65 font-mono">({count})</span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="wb-search" style={{ width: 240 }}>
                    <Search size={14} />
                    <input
                      type="search"
                      value={tabQuery}
                      onChange={(e) => setTabQuery(e.target.value)}
                      placeholder={t('wb_filter_tabs')}
                      aria-label={t('wb_filter_tabs')}
                    />
                  </div>
                </div>

                <nav className="wb-tabs" aria-label={t('wb_title')}>
                  {visibleTabs.map((item) => (
                    <Link
                      key={item.id}
                      href={`/workbench?case=${encodeURIComponent(caseId)}&tab=${item.id}`}
                      onClick={() => {
                        if (groupOverride && groupOverride !== 'all' && item.group !== groupOverride) {
                          setGroupOverride(item.group);
                        }
                      }}
                      scroll={false}
                      aria-current={tab === item.id ? 'page' : undefined}
                    >
                      <item.icon size={16} />
                      {t(`wb_${item.id}` as TKey)}
                    </Link>
                  ))}
                </nav>

                <QueryState query={context} />
                {context.data && !context.isError && (
                  <div key={`${caseId}-${tab}`} className="wb-tab-content">
                    {!context.data.can_write && <p className="wb-readonly">{t('wb_readonly')}</p>}
                    <CasePresence
                      caseId={caseId}
                      area={
                        ['templates', 'canvas', 'hypotheses'].includes(tab)
                          ? 'research'
                          : ['access', 'timeline', 'compare_entities', 'changes', 'cross_case', 'workload', 'analysis', 'brief_analytics'].includes(tab)
                          ? 'operations'
                          : tab
                      }
                    />
                    {tab === 'operations' && <CaseOperations caseId={caseId} context={context.data} />}
                    {tab === 'diagnostics' && <CaseDiagnostics caseId={caseId} context={context.data} />}
                    {tab === 'access' && <CaseAccess caseId={caseId} />}
                    {tab === 'timeline' && <CaseTimeline caseId={caseId} />}
                    {tab === 'board' && <TaskBoard caseId={caseId} context={context.data} />}
                    {tab === 'evidence' && <EvidenceCenter caseId={caseId} context={context.data} />}
                    {tab === 'reports' && <ReportVersions caseId={caseId} context={context.data} />}
                    {tab === 'analysis' && <CaseAnalysis caseId={caseId} />}
                    {tab === 'brief_analytics' && <BriefAnalytics caseId={caseId} context={context.data} />}
                    {tab === 'special_ops' && <SpecialOpsCenter caseId={caseId} context={context.data} />}
                    {tab === 'ach' && <ACHMatrixComponent caseId={caseId} context={context.data} />}
                    {tab === 'ai_agents' && <AgentProposals caseId={caseId} context={context.data} />}
                    {tab === 'co_travel' && <CoTravelAnalysis caseId={caseId} context={context.data} />}
                    {(tab === 'templates' || tab === 'canvas' || tab === 'hypotheses') && (
                      <ResearchTools caseId={caseId} context={context.data} mode={tab} />
                    )}
                    {tab === 'compare_entities' && <EntityComparison caseId={caseId} />}
                    {tab === 'cross_case' && <CrossCaseLinks caseId={caseId} />}
                    {tab === 'changes' && <ChangeTracking caseId={caseId} context={context.data} />}
                    {tab === 'workload' && <TeamWorkload />}
                    {tab === 'discussion' && <Discussion caseId={caseId} context={context.data} />}
                  </div>
                )}
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default function WorkbenchPage() {
  return (
    <WorkspaceLayout>
      <Suspense fallback={<div className="wb-empty" role="status">…</div>}>
        <WorkbenchContent />
      </Suspense>
    </WorkspaceLayout>
  );
}
