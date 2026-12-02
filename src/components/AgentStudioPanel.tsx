import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Compass,
  Cpu,
  ExternalLink,
  FileText,
  History,
  Landmark,
  Loader2,
  MapPin,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { LOCATIONS, computeEvidenceSummary } from '../data/locations';
import type {
  AgentRole,
  EraName,
  ExplorationAgentOutput,
  FutureAgentRole,
  HistoryAgentOutput,
  LocationEntry,
  LocationId,
  MonumentEntry,
  OrchestratorPlanOutput,
  ResearchAgentOutput,
  VerificationAgentOutput,
} from '../types/history';
import { EvidenceTag } from './ArchivalPhoto';

export interface AgentResultsState {
  orchestrator?: OrchestratorPlanOutput;
  history?: HistoryAgentOutput;
  research?: ResearchAgentOutput;
  verification?: VerificationAgentOutput;
  exploration?: ExplorationAgentOutput;
}

export type AgentStatus = 'idle' | 'queued' | 'running' | 'complete' | 'error';

interface AgentStudioPanelProps {
  activeLocation: LocationEntry;
  activeEra: EraName;
  selectedMonument: MonumentEntry | null;
  results: AgentResultsState;
  statuses: Record<AgentRole, AgentStatus>;
  error: string | null;
  isRateLimited?: boolean;
  cooldownSeconds?: number;
  retryUsed?: boolean;
  hasRetryAction?: boolean;
  onSelectLocation: (id: LocationId) => void;
  onSelectMonument: (monument: MonumentEntry | null) => void;
  onOrchestrateResearch: (customQuery: string) => Promise<void>;
  onRunAgent: (role: AgentRole, customQuery: string) => Promise<void>;
  onRunAllAgents: (customQuery: string) => Promise<void>;
  onRetryAgentAction?: () => Promise<void>;
  onOpenDestination: (id: LocationId) => void;
  onAskGuide: (question: string) => void;
}

const ACTIVE_AGENT_DEFS: Array<{
  role: AgentRole;
  title: string;
  task: string;
  Icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    role: 'orchestrator',
    title: 'AI Orchestrator',
    task: 'Understands user research requests, plans structured task graphs, and delegates work to specialist agents.',
    Icon: Cpu,
  },
  {
    role: 'research',
    title: 'Historical Research Agent',
    task: 'Compiles epigraphic citations, Sangam literary texts, and excavated material artifacts.',
    Icon: BookOpen,
  },
  {
    role: 'verification',
    title: 'Evidence Verification Agent',
    task: 'Audits documented archaeological facts against estimated ranges and speculative reconstructions.',
    Icon: ShieldCheck,
  },
  {
    role: 'history',
    title: 'Timeline Research Agent',
    task: 'Organizes chronological anchors, dynastic transitions, and regional historical continuity.',
    Icon: History,
  },
  {
    role: 'exploration',
    title: 'Site Exploration Agent',
    task: 'Assembles structured monument itineraries anchored to verified archaeological features.',
    Icon: Compass,
  },
];

const SCHEDULED_AGENT_DEFS: Array<{
  role: FutureAgentRole;
  title: string;
  task: string;
  Icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    role: 'architecture',
    title: 'Architecture Analysis Agent',
    task: 'Planned specialist for structural morphology, stone masonry classification, and temple style lineage.',
    Icon: Landmark,
  },
  {
    role: 'report',
    title: 'Report Generation Agent',
    task: 'Planned synthesis module to compile verified multi-agent findings into citable scholarly dossiers.',
    Icon: FileText,
  },
];

function statusLabel(st: AgentStatus): string {
  if (st === 'running') return 'Running';
  if (st === 'queued') return 'Queued';
  if (st === 'complete') return 'Completed';
  if (st === 'error') return 'Error';
  return 'Ready';
}

function statusClass(st: AgentStatus): string {
  if (st === 'complete') return 'text-emerald-400';
  if (st === 'running') return 'text-[#D6AD60]';
  if (st === 'queued') return 'text-sky-300';
  if (st === 'error') return 'text-red-400';
  return 'text-[#A5A5A5]';
}

export const AgentStudioPanel: React.FC<AgentStudioPanelProps> = ({
  activeLocation,
  activeEra,
  selectedMonument,
  results,
  statuses,
  error,
  isRateLimited = false,
  cooldownSeconds = 0,
  retryUsed = false,
  hasRetryAction = false,
  onSelectLocation,
  onSelectMonument,
  onOrchestrateResearch,
  onRunAgent,
  onRunAllAgents,
  onRetryAgentAction,
  onOpenDestination,
  onAskGuide,
}) => {
  const [customQuery, setCustomQuery] = useState('');
  const [activeTab, setActiveTab] = useState<AgentRole>('orchestrator');

  const isAnyRunning = Object.values(statuses).some(
    (s) => s === 'running' || s === 'queued'
  );
  const actionsDisabled = isAnyRunning || cooldownSeconds > 0;
  const siteCounts = computeEvidenceSummary(activeLocation);
  const archiveCounts = computeEvidenceSummary(null);

  const handleOrchestrateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (actionsDisabled) return;
    setActiveTab('orchestrator');
    void onOrchestrateResearch(customQuery);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Studio Header & Context Selectors */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-white/[0.08] pb-6">
        <div className="space-y-1.5">
          <div className="text-xs font-medium tracking-[0.14em] uppercase text-[#D6AD60]">
            Multi-Agent Historical Research Architecture
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#F5F0E6]">
            TIMECRAFT Agent Studio
          </h1>
          <p className="text-sm text-[#A5A5A5] max-w-2xl leading-relaxed">
            Submit a research question to the AI Orchestrator to plan tasks and delegate real analysis across active specialist agents grounded in{' '}
            <span className="text-[#F5F0E6]">{activeLocation.name}</span>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            aria-label="Select heritage site"
            value={activeLocation.id}
            disabled={isAnyRunning}
            onChange={(e) => onSelectLocation(e.target.value as LocationId)}
            className="bg-[#111827] border border-white/[0.12] rounded-md px-3 py-2 text-xs sm:text-sm text-[#F5F0E6] focus:outline-none focus:border-[#D6AD60] disabled:opacity-60"
          >
            {LOCATIONS.map((loc) => (
              <option key={loc.id} value={loc.id}>
                {loc.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Select monument focus"
            value={selectedMonument?.id ?? ''}
            disabled={isAnyRunning}
            onChange={(e) => {
              const found =
                activeLocation.monuments.find((m) => m.id === e.target.value) ??
                null;
              onSelectMonument(found);
            }}
            className="bg-[#111827] border border-white/[0.12] rounded-md px-3 py-2 text-xs sm:text-sm text-[#F5F0E6] focus:outline-none focus:border-[#D6AD60] disabled:opacity-60"
          >
            <option value="">All {activeLocation.name} Monuments</option>
            {activeLocation.monuments.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* AI Orchestrator Command Desk */}
      <section className="rounded-xl bg-[#111827] border border-[#D6AD60]/30 p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <Cpu className="w-5 h-5 text-[#D6AD60]" aria-hidden="true" />
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#F5F0E6]">
                AI Orchestrator Command
              </h2>
              <p className="text-xs text-[#A5A5A5]">
                Plans task assignments and dispatches active specialist agents sequentially via <span className="font-mono text-[#D6AD60]">/api/agent</span>.
              </p>
            </div>
          </div>
          <span className={`text-xs font-medium ${statusClass(statuses.orchestrator)}`}>
            Orchestrator: {statusLabel(statuses.orchestrator)}
          </span>
        </div>

        <form
          onSubmit={handleOrchestrateSubmit}
          className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center"
        >
          <input
            type="text"
            value={customQuery}
            onChange={(e) => setCustomQuery(e.target.value)}
            placeholder={`Ask the Orchestrator to investigate ${selectedMonument ? selectedMonument.name : activeLocation.name} (e.g., verify inscriptions, maritime trade dates, or brick drainage)...`}
            className="flex-1 bg-[#080D19] border border-white/[0.12] rounded-md px-3.5 py-2.5 text-sm text-[#F5F0E6] placeholder-[#A5A5A5]/70 focus:outline-none focus:border-[#D6AD60]"
          />
          <div className="flex flex-wrap sm:flex-nowrap gap-2.5 shrink-0">
            <button
              type="submit"
              disabled={actionsDisabled}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-md bg-[#D6AD60] hover:bg-[#E3BE76] text-[#080D19] disabled:opacity-50 transition-colors"
            >
              {isAnyRunning ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>Executing Plan...</span>
                </>
              ) : cooldownSeconds > 0 ? (
                <span>Paused ({cooldownSeconds}s)</span>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" aria-hidden="true" />
                  <span>Plan &amp; Delegate Research</span>
                </>
              )}
            </button>

            <button
              type="button"
              disabled={actionsDisabled}
              onClick={() => {
                setActiveTab('research');
                void onRunAllAgents(customQuery);
              }}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium rounded-md bg-[#080D19] hover:bg-[#172033] border border-white/[0.14] text-[#F5F0E6] disabled:opacity-50 transition-colors"
            >
              <Play className="w-3.5 h-3.5 text-[#D6AD60]" aria-hidden="true" />
              <span>Run All Active Agents</span>
            </button>
          </div>
        </form>

        {/* Quick Grounded Prompt Presets */}
        {activeLocation.quickPrompts.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-xs text-[#A5A5A5]">Suggested inquiries:</span>
            {activeLocation.quickPrompts.slice(0, 3).map((prompt) => (
              <button
                key={prompt}
                type="button"
                disabled={isAnyRunning}
                onClick={() => setCustomQuery(prompt)}
                className="text-left text-xs px-2.5 py-1 rounded bg-[#080D19] hover:bg-[#172033] border border-white/[0.08] text-[#F5F0E6]/85 hover:text-[#D6AD60] transition-colors disabled:opacity-50"
              >
                {prompt}
              </button>
            ))}
          </div>
        )}
      </section>

      {error && (
        <div
          role="alert"
          className={`rounded-xl p-4 sm:p-5 space-y-3 text-sm ${
            isRateLimited
              ? 'bg-amber-950/45 border border-amber-400/45 text-amber-100'
              : 'bg-red-950/60 border border-red-500/40 text-red-200'
          }`}
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle
              className={`w-4 h-4 shrink-0 mt-0.5 ${
                isRateLimited ? 'text-amber-300' : 'text-red-400'
              }`}
              aria-hidden="true"
            />
            <div className="space-y-1">
              <div className="font-semibold">
                {isRateLimited
                  ? 'Multi-Agent AI Rate Limit Reached (HTTP 429)'
                  : 'Agent Execution Halted'}
              </div>
              <p className="text-xs leading-relaxed opacity-90">{error}</p>
              {isRateLimited && (
                <p className="text-[11px] text-amber-200/80 leading-relaxed">
                  Sequential agent calls were halted cleanly without fabricating agent outputs. You can browse curated records in the Site Dossier or run one controlled retry{cooldownSeconds > 0 ? ` after ${cooldownSeconds}s` : ''}.
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pl-6">
            {hasRetryAction && onRetryAgentAction && (
              <button
                type="button"
                disabled={
                  actionsDisabled || (isRateLimited && retryUsed)
                }
                onClick={() => void onRetryAgentAction()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded bg-[#080D19] hover:bg-[#172033] border border-white/[0.16] text-[#F5F0E6] disabled:opacity-45 disabled:pointer-events-none transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5 text-[#D6AD60]" aria-hidden="true" />
                <span>
                  {cooldownSeconds > 0
                    ? `Retry Paused (${cooldownSeconds}s)`
                    : isRateLimited && retryUsed
                      ? 'Controlled Retry Used'
                      : 'Retry Once'}
                </span>
              </button>
            )}
            <button
              type="button"
              onClick={() => onOpenDestination(activeLocation.id)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded bg-[#D6AD60] hover:bg-[#E3BE76] text-[#080D19] transition-colors"
            >
              <span>Inspect Curated {activeLocation.name} Archive</span>
            </button>
          </div>
        </div>
      )}

      {/* Multi-Agent Platform Architecture Grid */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-2xl font-semibold text-[#F5F0E6]">
            Platform Agent Architecture
          </h2>
          <span className="text-xs text-[#A5A5A5]">
            5 active agents wired to Gemini · 2 scheduled roadmap modules
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {ACTIVE_AGENT_DEFS.map(({ role, title, task, Icon }) => {
            const st = statuses[role];
            const active = activeTab === role;
            return (
              <div
                key={role}
                className={`rounded-xl p-4 border flex flex-col justify-between gap-4 transition-colors ${
                  active
                    ? 'bg-[#172033] border-[#D6AD60]/70'
                    : 'bg-[#111827] border-white/[0.08]'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <Icon className="w-4 h-4 text-[#D6AD60]" aria-hidden="true" />
                    <span className={`text-xs font-medium inline-flex items-center gap-1.5 ${statusClass(st)}`}>
                      {st === 'running' && (
                        <Loader2 className="w-3 h-3 animate-spin" aria-hidden="true" />
                      )}
                      {st === 'complete' && (
                        <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                      )}
                      {st === 'queued' && (
                        <Clock className="w-3 h-3" aria-hidden="true" />
                      )}
                      <span>{statusLabel(st)}</span>
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab(role)}
                    className="text-left block w-full"
                  >
                    <h3 className="font-display text-xl font-semibold text-[#F5F0E6]">
                      {title}
                    </h3>
                  </button>
                  <p className="text-xs text-[#A5A5A5] leading-relaxed">{task}</p>
                </div>

                <div className="flex items-center justify-between gap-2 pt-3 border-t border-white/[0.07]">
                  <button
                    type="button"
                    onClick={() => setActiveTab(role)}
                    className="text-xs font-medium text-[#F5F0E6]/85 hover:text-[#F5F0E6]"
                  >
                    Inspect Result
                  </button>
                  <button
                    type="button"
                    disabled={actionsDisabled}
                    onClick={() => {
                      setActiveTab(role);
                      if (role === 'orchestrator') {
                        void onOrchestrateResearch(customQuery);
                      } else {
                        void onRunAgent(role, customQuery);
                      }
                    }}
                    className="px-3 py-1.5 text-xs font-medium rounded bg-white/[0.06] hover:bg-white/[0.12] text-[#D6AD60] disabled:opacity-40 transition-colors"
                  >
                    {st === 'running'
                      ? 'Running...'
                      : role === 'orchestrator'
                        ? 'Plan'
                        : 'Run'}
                  </button>
                </div>
              </div>
            );
          })}

          {SCHEDULED_AGENT_DEFS.map(({ role, title, task, Icon }) => (
            <div
              key={role}
              className="rounded-xl p-4 border border-dashed border-white/[0.14] bg-[#0B1120] flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <Icon className="w-4 h-4 text-[#A5A5A5]" aria-hidden="true" />
                  <span className="text-xs font-medium text-[#A5A5A5]">
                    Scheduled Module
                  </span>
                </div>
                <h3 className="font-display text-xl font-semibold text-[#F5F0E6]/80">
                  {title}
                </h3>
                <p className="text-xs text-[#A5A5A5] leading-relaxed">{task}</p>
              </div>
              <div className="pt-3 border-t border-white/[0.06] text-[11px] text-[#A5A5A5]">
                Reserved in architecture · No live endpoint yet
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Inspectable Research Results Workspace */}
      <section className="rounded-xl bg-[#111827] border border-white/[0.1] overflow-hidden">
        {/* Inspector Tabs */}
        <div
          role="tablist"
          aria-label="Inspect agent outputs"
          className="flex flex-wrap border-b border-white/[0.08] bg-[#0B1120]"
        >
          {ACTIVE_AGENT_DEFS.map(({ role, title }) => {
            const isSelected = activeTab === role;
            const st = statuses[role];
            return (
              <button
                key={role}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveTab(role)}
                className={`px-4 py-3 text-xs sm:text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${
                  isSelected
                    ? 'border-[#D6AD60] text-[#D6AD60] bg-[#111827]'
                    : 'border-transparent text-[#A5A5A5] hover:text-[#F5F0E6]'
                }`}
              >
                <span>{title}</span>
                {st === 'complete' && (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                )}
                {st === 'running' && (
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[#D6AD60]" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>

        {/* Output Body */}
        <div className="p-6 sm:p-8 space-y-6">
          {activeTab === 'orchestrator' && (
            results.orchestrator ? (
              <div className="space-y-6">
                <div className="space-y-2">
                  <div className="text-xs font-semibold uppercase tracking-[0.12em] text-[#D6AD60]">
                    Orchestrator Research Plan
                  </div>
                  <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#F5F0E6]">
                    {results.orchestrator.researchObjective}
                  </h2>
                  <p className="text-sm sm:text-base text-[#F5F0E6]/85 leading-relaxed">
                    {results.orchestrator.scopeSummary}
                  </p>
                </div>

                <div className="pt-4 border-t border-white/[0.08] space-y-3">
                  <h3 className="text-xs font-semibold uppercase tracking-[0.1em] text-[#D6AD60]">
                    Delegated Agent Tasks &amp; Live Execution Progress
                  </h3>
                  <div className="space-y-3">
                    {results.orchestrator.delegatedTasks.map((task, idx) => {
                      const taskStatus = statuses[task.agentRole];
                      return (
                        <div
                          key={`${task.agentRole}-${idx}`}
                          className="p-4 rounded-lg bg-[#080D19] border border-white/[0.08] flex flex-col md:flex-row md:items-center justify-between gap-4"
                        >
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2.5">
                              <span className="font-mono text-xs text-[#D6AD60] tabular-nums">
                                0{idx + 1}
                              </span>
                              <span className="text-sm font-semibold text-[#F5F0E6]">
                                {task.agentLabel}
                              </span>
                              <span className={`text-xs font-medium ${statusClass(taskStatus)}`}>
                                · {statusLabel(taskStatus)}
                              </span>
                            </div>
                            <p className="text-sm text-[#F5F0E6]/90 leading-relaxed">
                              {task.taskFocus}
                            </p>
                            <p className="text-xs text-[#A5A5A5]">
                              Rationale: {task.rationale}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => setActiveTab(task.agentRole)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded bg-white/[0.06] hover:bg-white/[0.12] text-[#D6AD60] shrink-0 self-start md:self-center transition-colors"
                          >
                            <span>Inspect Output</span>
                            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-4 border-t border-white/[0.08] text-xs text-[#A5A5A5] leading-relaxed">
                  <strong className="text-[#F5F0E6]">Roadmap Scope Note:</strong>{' '}
                  {results.orchestrator.plannedCapabilitiesNote}
                </div>
              </div>
            ) : (
              <EmptyOutput
                label={
                  statuses.orchestrator === 'running'
                    ? `AI Orchestrator is analyzing ${activeLocation.name} and delegating tasks to specialist agents...`
                    : `Click "Plan & Delegate Research" above to have the AI Orchestrator plan tasks and execute specialist research for ${activeLocation.name}.`
                }
              />
            )
          )}

          {activeTab === 'research' && (
            results.research ? (
              <div className="space-y-5">
                <div>
                  <h2 className="font-display text-2xl font-semibold text-[#D6AD60]">
                    {results.research.headline}
                  </h2>
                  <p className="mt-2 text-sm sm:text-base text-[#F5F0E6]/90 leading-relaxed">
                    {results.research.historicalSummary}
                  </p>
                </div>
                <div className="pt-4 border-t border-white/[0.08] space-y-3">
                  <h3 className="text-xs font-semibold text-[#D6AD60]">
                    Primary Sources &amp; Citations
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {results.research.primarySources.map((src, i) => (
                      <div
                        key={i}
                        className="p-3.5 rounded-lg bg-[#080D19] border border-white/[0.07] space-y-1 text-xs"
                      >
                        <div className="font-semibold text-[#F5F0E6]">
                          {src.source} ·{' '}
                          <span className="text-[#A5A5A5] font-normal">
                            {src.citation}
                          </span>
                        </div>
                        <p className="text-[#F5F0E6]/80 leading-relaxed">
                          {src.relevance}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="pt-4 border-t border-white/[0.08]">
                  <h3 className="text-xs font-semibold text-[#D6AD60] mb-2">
                    Key Material Artifacts
                  </h3>
                  <ul className="space-y-1.5 text-sm text-[#F5F0E6]/85">
                    {results.research.keyArtifacts.map((art, i) => (
                      <li key={i}>• {art}</li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : (
              <EmptyOutput
                label={`Run the Historical Research Agent (directly or via the AI Orchestrator) to gather epigraphic and literary citations for ${activeLocation.name}.`}
              />
            )
          )}

          {activeTab === 'verification' && (
            results.verification ? (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-white/[0.08]">
                  <div>
                    <div className="text-xs text-[#A5A5A5]">
                      Evidentiary Classification
                    </div>
                    <div className="font-display text-2xl font-semibold text-[#D6AD60] mt-0.5">
                      {results.verification.verdict}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-[#A5A5A5]">
                      Evidence Certainty
                    </div>
                    <div className="font-mono text-2xl font-semibold text-[#F5F0E6] tabular-nums">
                      {results.verification.confidenceScore}%
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="text-xs font-semibold text-emerald-400 mb-2">
                      Documented &amp; Attested Facts
                    </h3>
                    <ul className="space-y-2 text-sm text-[#F5F0E6]/85 leading-relaxed">
                      {results.verification.verifiedFacts.map((f, i) => (
                        <li key={i}>• {f}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h3 className="text-xs font-semibold text-amber-300 mb-2">
                      Estimated / Speculative Elements
                    </h3>
                    <ul className="space-y-2 text-sm text-[#F5F0E6]/85 leading-relaxed">
                      {results.verification.speculativeElements.map((s, i) => (
                        <li key={i}>• {s}</li>
                      ))}
                    </ul>
                  </div>
                </div>
                <div className="pt-4 border-t border-white/[0.08] text-xs text-[#A5A5A5] leading-relaxed">
                  {results.verification.methodologyNote}
                </div>
              </div>
            ) : (
              <EmptyOutput
                label={`Run the Evidence Verification Agent to audit excavated facts against estimates at ${activeLocation.name}.`}
              />
            )
          )}

          {activeTab === 'history' && (
            results.history ? (
              <div className="space-y-5">
                <div>
                  <h2 className="font-display text-2xl font-semibold text-[#D6AD60]">
                    {results.history.headline}
                  </h2>
                  <p className="mt-2 text-sm sm:text-base text-[#F5F0E6]/90 leading-relaxed">
                    {results.history.historicalContext}
                  </p>
                </div>
                <div className="pt-4 border-t border-white/[0.08] space-y-3">
                  <h3 className="text-xs font-semibold text-[#D6AD60]">
                    Chronological Anchors
                  </h3>
                  <div className="space-y-2.5">
                    {results.history.chronologicalAnchors.map((a, idx) => (
                      <div
                        key={idx}
                        className="p-3.5 rounded-lg bg-[#080D19] border border-white/[0.07] flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                      >
                        <div>
                          <span className="font-mono text-xs text-[#D6AD60] mr-2 tabular-nums">
                            {a.period}
                          </span>
                          <span className="text-sm text-[#F5F0E6]/85">
                            {a.detail}
                          </span>
                        </div>
                        <EvidenceTag level={a.evidence} />
                      </div>
                    ))}
                  </div>
                </div>
                <div className="pt-4 border-t border-white/[0.08] text-sm text-[#A5A5A5] leading-relaxed">
                  {results.history.continuityNote}
                </div>
              </div>
            ) : (
              <EmptyOutput
                label={`Run the Timeline Research Agent to synthesize dynastic context and chronological anchors for ${activeLocation.name}.`}
              />
            )
          )}

          {activeTab === 'exploration' && (
            results.exploration ? (
              <div className="space-y-5">
                <div>
                  <h2 className="font-display text-2xl font-semibold text-[#D6AD60]">
                    {results.exploration.narrativeTitle}
                  </h2>
                  <p className="mt-2 text-sm sm:text-base text-[#F5F0E6]/90 leading-relaxed">
                    {results.exploration.itineraryIntro}
                  </p>
                </div>
                <div className="pt-4 border-t border-white/[0.08] space-y-3">
                  <h3 className="text-xs font-semibold text-[#D6AD60]">
                    Guided Site Itinerary
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {results.exploration.guidedStops.map((stop, i) => (
                      <button
                        key={`${stop.monumentName}-${i}`}
                        type="button"
                        onClick={() => onOpenDestination(activeLocation.id)}
                        className="text-left p-4 rounded-lg bg-[#080D19] hover:bg-[#172033] border border-white/[0.08] transition-colors space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-[#F5F0E6]">
                            {i + 1}. {stop.monumentName}
                          </span>
                          <MapPin
                            className="w-3.5 h-3.5 text-[#D6AD60] shrink-0"
                            aria-hidden="true"
                          />
                        </div>
                        <p className="text-xs text-[#A5A5A5] leading-relaxed">
                          {stop.observationPrompt}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
                {results.exploration.suggestedFollowUpQuestion && (
                  <button
                    type="button"
                    onClick={() =>
                      onAskGuide(results.exploration!.suggestedFollowUpQuestion)
                    }
                    className="px-4 py-2.5 rounded-lg bg-[#D6AD60]/10 hover:bg-[#D6AD60]/20 border border-[#D6AD60]/40 text-xs text-[#D6AD60] transition-colors"
                  >
                    Ask AI Guide: “{results.exploration.suggestedFollowUpQuestion}”
                  </button>
                )}
              </div>
            ) : (
              <EmptyOutput
                label={`Run the Site Exploration Agent to prepare a curated site itinerary for ${activeLocation.name}.`}
              />
            )
          )}
        </div>
      </section>

      {/* Site Evidence Classifications & Source References */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 rounded-xl bg-[#111827] border border-white/[0.08] p-5 space-y-4">
          <div className="text-xs font-semibold text-[#D6AD60]">
            Evidence Classification — {activeLocation.name} ({activeEra})
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <div className="font-mono text-2xl font-semibold text-emerald-400 tabular-nums">
                {siteCounts.documented}
              </div>
              <div className="text-xs text-[#A5A5A5] mt-0.5">Documented</div>
            </div>
            <div>
              <div className="font-mono text-2xl font-semibold text-amber-300 tabular-nums">
                {siteCounts.estimated}
              </div>
              <div className="text-xs text-[#A5A5A5] mt-0.5">Estimated</div>
            </div>
            <div>
              <div className="font-mono text-2xl font-semibold text-sky-300 tabular-nums">
                {siteCounts.speculative}
              </div>
              <div className="text-xs text-[#A5A5A5] mt-0.5">Speculative</div>
            </div>
          </div>
          <div className="pt-3 border-t border-white/[0.07] text-xs text-[#A5A5A5] flex items-center justify-between gap-2">
            <span>
              Archive-wide ({LOCATIONS.length} sites):{' '}
              <span className="font-mono text-[#F5F0E6] tabular-nums">
                {archiveCounts.documented}D / {archiveCounts.estimated}E /{' '}
                {archiveCounts.speculative}S
              </span>
            </span>
            <button
              type="button"
              onClick={() => onOpenDestination(activeLocation.id)}
              className="text-[#D6AD60] hover:text-[#E3BE76] font-medium shrink-0"
            >
              Open Dossier →
            </button>
          </div>
        </div>

        <div className="lg:col-span-7 rounded-xl bg-[#111827] border border-white/[0.08] p-5 space-y-3">
          <div className="text-xs font-semibold text-[#D6AD60]">
            Verified Grounding Sources — {activeLocation.name}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {activeLocation.sources.map((src) => (
              <a
                key={src.url}
                href={src.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-[#080D19] hover:bg-[#172033] border border-white/[0.07] text-xs text-[#F5F0E6]/85 hover:text-[#D6AD60] transition-colors"
              >
                <span className="truncate">{src.title}</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0 text-[#D6AD60]" aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

const EmptyOutput: React.FC<{ label: string }> = ({ label }) => (
  <div className="py-12 text-center text-sm text-[#A5A5A5] leading-relaxed">
    {label}
  </div>
);
