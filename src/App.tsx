import React, { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import {
  LOCATIONS,
  getLocationById,
  searchLocalHistoricalData,
} from './data/locations';
import type {
  AgentRole,
  EraName,
  EvidenceLevel,
  GuideConversation,
  GuideMessage,
  LocationEntry,
  LocationId,
  MonumentEntry,
  OrchestratorPlanOutput,
  PageRoute,
  SavedResearchItem,
} from './types/history';
import { TopBar } from './components/TopBar';
import { HomeView } from './components/HomeView';
import { SiteFooter } from './components/SiteFooter';
import type {
  AgentResultsState,
  AgentStatus,
} from './components/AgentStudioPanel';

const AIGuidePanel = lazy(() =>
  import('./components/AIGuidePanel').then((m) => ({
    default: m.AIGuidePanel,
  }))
);

const HeritageMapView = lazy(() =>
  import('./components/HeritageMapView').then((m) => ({
    default: m.HeritageMapView,
  }))
);
const DestinationView = lazy(() =>
  import('./components/DestinationView').then((m) => ({
    default: m.DestinationView,
  }))
);
const GlobalTimelineView = lazy(() =>
  import('./components/GlobalTimelineView').then((m) => ({
    default: m.GlobalTimelineView,
  }))
);
const AgentStudioPanel = lazy(() =>
  import('./components/AgentStudioPanel').then((m) => ({
    default: m.AgentStudioPanel,
  }))
);

const INITIAL_STATUSES: Record<AgentRole, AgentStatus> = {
  orchestrator: 'idle',
  history: 'idle',
  research: 'idle',
  verification: 'idle',
  exploration: 'idle',
};

const CONVERSATIONS_STORAGE_KEY = 'timecraft.guide.conversations.v1';
const SAVED_RESEARCH_STORAGE_KEY = 'timecraft.guide.saved.v1';

class ApiRequestError extends Error {
  status: number;
  code?: string;
  retryAfterSeconds?: number;

  constructor(
    message: string,
    status: number,
    code?: string,
    retryAfterSeconds?: number
  ) {
    super(message);
    this.name = 'ApiRequestError';
    this.status = status;
    this.code = code;
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

function loadStoredJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed as T;
  } catch {
    return fallback;
  }
}

function parseHashState(): { route: PageRoute; locationId?: LocationId } {
  const raw = window.location.hash.replace(/^#/, '').trim().toLowerCase();
  if (!raw || raw === 'home') return { route: 'home' };
  if (raw === 'explore' || raw === 'map') return { route: 'map' };
  if (raw === 'timeline') return { route: 'timeline' };
  if (raw === 'agents') return { route: 'agents' };
  if (raw === 'guide') return { route: 'guide' };
  if (raw.startsWith('destination')) {
    const parts = raw.split('/');
    const maybeId = parts[1] as LocationId | undefined;
    if (maybeId && LOCATIONS.some((l) => l.id === maybeId)) {
      return { route: 'destination', locationId: maybeId };
    }
    return { route: 'destination' };
  }
  return { route: 'home' };
}

export default function App() {
  const initialHash = parseHashState();
  const [activeRoute, setActiveRoute] = useState<PageRoute>(initialHash.route);
  const [activeLocationId, setActiveLocationId] = useState<LocationId>(
    initialHash.locationId ?? 'poompuhar'
  );
  const [activeEra, setActiveEra] = useState<EraName>('Sangam');
  const [selectedMonument, setSelectedMonument] = useState<MonumentEntry | null>(
    null
  );

  // AI Research Guide workspace state
  const [conversations, setConversations] = useState<GuideConversation[]>(() =>
    loadStoredJson<GuideConversation[]>(CONVERSATIONS_STORAGE_KEY, [])
  );
  const [activeConversationId, setActiveConversationId] = useState<string>(
    () => `conv-${Date.now()}`
  );
  const [guideMessages, setGuideMessages] = useState<GuideMessage[]>([]);
  const [savedResearch, setSavedResearch] = useState<SavedResearchItem[]>(() =>
    loadStoredJson<SavedResearchItem[]>(SAVED_RESEARCH_STORAGE_KEY, [])
  );
  const [guideLoading, setGuideLoading] = useState(false);
  const [guideError, setGuideError] = useState<string | null>(null);
  const [guideIsRateLimited, setGuideIsRateLimited] = useState(false);
  const [guideCooldownSeconds, setGuideCooldownSeconds] = useState(0);
  const [guideRetryUsed, setGuideRetryUsed] = useState(false);
  const [guideOfflineMode, setGuideOfflineMode] = useState(false);
  const [lastFailedRequest, setLastFailedRequest] = useState<{
    text: string;
    locId: LocationId;
    era: EraName;
    monument: MonumentEntry | null;
  } | null>(null);

  // Multi-Agent Studio state
  const [agentResults, setAgentResults] = useState<AgentResultsState>({});
  const [agentStatuses, setAgentStatuses] =
    useState<Record<AgentRole, AgentStatus>>(INITIAL_STATUSES);
  const [agentError, setAgentError] = useState<string | null>(null);
  const [agentIsRateLimited, setAgentIsRateLimited] = useState(false);
  const [agentCooldownSeconds, setAgentCooldownSeconds] = useState(0);
  const [agentRetryUsed, setAgentRetryUsed] = useState(false);
  const [lastFailedAgentAction, setLastFailedAgentAction] = useState<{
    type: 'single' | 'all' | 'orchestrate';
    role?: AgentRole;
    query: string;
  } | null>(null);

  const activeLocation: LocationEntry = getLocationById(activeLocationId);

  useEffect(() => {
    if (guideCooldownSeconds <= 0) return;
    const timer = window.setInterval(() => {
      setGuideCooldownSeconds((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [guideCooldownSeconds]);

  useEffect(() => {
    if (agentCooldownSeconds <= 0) return;
    const timer = window.setInterval(() => {
      setAgentCooldownSeconds((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [agentCooldownSeconds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        CONVERSATIONS_STORAGE_KEY,
        JSON.stringify(conversations.slice(0, 20))
      );
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [conversations]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        SAVED_RESEARCH_STORAGE_KEY,
        JSON.stringify(savedResearch.slice(0, 40))
      );
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [savedResearch]);

  const navigateTo = useCallback(
    (route: PageRoute, locationId?: LocationId) => {
      const targetLocId = locationId ?? activeLocationId;
      if (locationId && locationId !== activeLocationId) {
        const nextLoc = getLocationById(locationId);
        setActiveLocationId(locationId);
        setActiveEra(nextLoc.primaryEra);
        setSelectedMonument(null);
        setAgentResults({});
        setAgentStatuses(INITIAL_STATUSES);
        setAgentError(null);
      }
      setActiveRoute(route);

      const hash =
        route === 'map'
          ? '#explore'
          : route === 'destination'
            ? `#destination/${targetLocId}`
            : `#${route}`;
      if (window.location.hash !== hash) {
        window.history.replaceState(null, '', hash);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [activeLocationId]
  );

  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseHashState();
      setActiveRoute(parsed.route);
      if (parsed.locationId) {
        setActiveLocationId(parsed.locationId);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const handleSelectLocation = (id: LocationId) => {
    navigateTo('destination', id);
  };

  const handleSelectLocationInPlace = (id: LocationId) => {
    if (id === activeLocationId) return;
    const nextLoc = getLocationById(id);
    setActiveLocationId(id);
    setActiveEra(nextLoc.primaryEra);
    setSelectedMonument(null);
    setAgentResults({});
    setAgentStatuses(INITIAL_STATUSES);
    setAgentError(null);
  };

  const buildLocationPayload = (loc: LocationEntry) => ({
    id: loc.id,
    name: loc.name,
    region: loc.region,
    type: loc.type,
    periodLabel: loc.periodLabel,
    summary: loc.summary,
    overview: loc.overview,
    architecture: loc.architecture,
    monuments: loc.monuments.map((m) => ({
      name: m.name,
      evidence: m.evidence,
      description: m.description,
      sourceNote: m.sourceNote,
    })),
    sources: loc.sources,
  });

  const syncConversation = useCallback(
    (
      convId: string,
      nextMessages: GuideMessage[],
      locId: LocationId,
      era: EraName,
      monument: MonumentEntry | null
    ) => {
      if (nextMessages.length === 0) return;
      const firstUser = nextMessages.find((m) => m.role === 'user');
      const rawTitle = firstUser?.content.trim() || `${getLocationById(locId).name} Research`;
      const title = rawTitle.length > 64 ? `${rawTitle.slice(0, 61)}...` : rawTitle;
      const updatedAt = new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      });

      setConversations((prev) => {
        const filtered = prev.filter((c) => c.id !== convId);
        return [
          {
            id: convId,
            title,
            locationId: locId,
            era,
            monumentId: monument?.id ?? null,
            messages: nextMessages,
            updatedAt,
          },
          ...filtered,
        ].slice(0, 20);
      });
    },
    []
  );

  const appendLocalArchiveReply = (
    queryText: string,
    targetLocation: LocationEntry,
    targetEra: EraName,
    targetMonument: MonumentEntry | null,
    baseMessages: GuideMessage[]
  ) => {
    const fallback = searchLocalHistoricalData(
      queryText,
      targetLocation,
      targetEra
    );
    const contextLabel = `${targetLocation.name} · ${targetEra}${
      targetMonument ? ` · ${targetMonument.name}` : ''
    }`;
    const fallbackMsg: GuideMessage = {
      id: `a-local-${Date.now()}`,
      role: 'assistant',
      content: fallback.reply,
      evidenceLevel: fallback.evidenceLevel,
      sources: fallback.sources,
      usedLocalFallback: true,
      contextLabel,
      locationId: targetLocation.id,
      era: targetEra,
      monumentName: targetMonument?.name,
      timestamp: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };
    const nextMessages = [...baseMessages, fallbackMsg];
    setGuideMessages(nextMessages);
    syncConversation(
      activeConversationId,
      nextMessages,
      targetLocation.id,
      targetEra,
      targetMonument
    );
    setGuideError(null);
    setGuideIsRateLimited(false);
    setLastFailedRequest(null);
  };

  const executeGuideRequest = async (
    text: string,
    targetLocation: LocationEntry,
    targetEra: EraName,
    targetMonument: MonumentEntry | null,
    historyMessages: GuideMessage[],
    appendUserMessage: boolean,
    isControlledRetry: boolean
  ) => {
    if (guideLoading) return;

    const nowLabel = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });

    const contextLabel = `${targetLocation.name} · ${targetEra}${
      targetMonument ? ` · ${targetMonument.name}` : ''
    }`;

    let workingMessages = historyMessages;
    if (appendUserMessage) {
      const userMsg: GuideMessage = {
        id: `u-${Date.now()}`,
        role: 'user',
        content: text,
        contextLabel,
        locationId: targetLocation.id,
        era: targetEra,
        monumentName: targetMonument?.name,
        timestamp: nowLabel,
      };
      workingMessages = [...historyMessages, userMsg];
      setGuideMessages(workingMessages);
      syncConversation(
        activeConversationId,
        workingMessages,
        targetLocation.id,
        targetEra,
        targetMonument
      );
    }

    setGuideError(null);
    setGuideIsRateLimited(false);
    setLastFailedRequest(null);
    setGuideLoading(true);

    try {
      const res = await fetch('/api/guide', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          history: historyMessages.slice(-8).map((m) => ({
            role: m.role,
            content: m.content,
          })),
          activeLocation: buildLocationPayload(targetLocation),
          activeEra: targetEra,
          selectedMonument: targetMonument
            ? {
                name: targetMonument.name,
                evidence: targetMonument.evidence,
                description: targetMonument.description,
                sourceNote: targetMonument.sourceNote,
              }
            : null,
        }),
      });

      let payload: {
        reply?: string;
        evidenceLevel?: string;
        error?: string;
        code?: string;
        retryAfterSeconds?: number;
      } = {};
      try {
        payload = await res.json();
      } catch {
        throw new ApiRequestError(
          `Invalid response format from /api/guide (${res.status}).`,
          res.status
        );
      }

      if (!res.ok || !payload?.reply) {
        const retryHeader = Number(res.headers.get('Retry-After'));
        const retrySeconds =
          Number(payload?.retryAfterSeconds) ||
          (Number.isFinite(retryHeader) && retryHeader > 0 ? retryHeader : 15);
        throw new ApiRequestError(
          payload?.error || `AI Guide request failed with status ${res.status}.`,
          res.status,
          payload?.code,
          retrySeconds
        );
      }

      const validLevel = (
        ['documented', 'estimated', 'speculative', 'mixed'] as const
      ).includes(payload.evidenceLevel as EvidenceLevel | 'mixed')
        ? (payload.evidenceLevel as EvidenceLevel | 'mixed')
        : 'mixed';

      const assistantMsg: GuideMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        content: payload.reply,
        evidenceLevel: validLevel,
        sources: targetLocation.sources,
        contextLabel,
        locationId: targetLocation.id,
        era: targetEra,
        monumentName: targetMonument?.name,
        executedBackend: 'guide',
        timestamp: new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        }),
      };

      const finalMessages = [...workingMessages, assistantMsg];
      setGuideMessages(finalMessages);
      syncConversation(
        activeConversationId,
        finalMessages,
        targetLocation.id,
        targetEra,
        targetMonument
      );
      setGuideRetryUsed(false);
      setGuideCooldownSeconds(0);
      setGuideOfflineMode(false);
    } catch (err: unknown) {
      const apiErr = err instanceof ApiRequestError ? err : null;
      const isRateLimit =
        apiErr?.status === 429 || apiErr?.code === 'RATE_LIMIT';

      setGuideIsRateLimited(isRateLimit);
      setGuideError(
        err instanceof Error
          ? err.message
          : 'Unable to reach /api/guide. Please check your connection or search the local archive offline.'
      );
      setLastFailedRequest({
        text,
        locId: targetLocation.id,
        era: targetEra,
        monument: targetMonument,
      });

      if (isRateLimit) {
        if (isControlledRetry) {
          setGuideCooldownSeconds(apiErr?.retryAfterSeconds || 15);
        }
      }
    } finally {
      setGuideLoading(false);
    }
  };

  // Grounded AI Guide request using existing /api/guide schema or explicit Offline Archive Mode
  const sendGuideMessage = async (
    text: string,
    overrideLocId?: LocationId,
    overrideMonument?: MonumentEntry | null,
    overrideEra?: EraName
  ) => {
    if (guideLoading) return;

    const targetLocation = overrideLocId
      ? getLocationById(overrideLocId)
      : activeLocation;
    const targetEra =
      overrideEra ?? (overrideLocId ? targetLocation.primaryEra : activeEra);
    const targetMonument =
      overrideMonument !== undefined ? overrideMonument : selectedMonument;

    if (overrideLocId && overrideLocId !== activeLocationId) {
      handleSelectLocationInPlace(overrideLocId);
    }
    if (overrideEra && overrideEra !== activeEra) {
      setActiveEra(overrideEra);
    }
    if (overrideMonument !== undefined) {
      setSelectedMonument(overrideMonument);
    }

    const contextLabel = `${targetLocation.name} · ${targetEra}${
      targetMonument ? ` · ${targetMonument.name}` : ''
    }`;

    if (guideOfflineMode) {
      const userMsg: GuideMessage = {
        id: `u-${Date.now()}`,
        role: 'user',
        content: text,
        contextLabel,
        locationId: targetLocation.id,
        era: targetEra,
        monumentName: targetMonument?.name,
        timestamp: new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        }),
      };
      const working = [...guideMessages, userMsg];
      setGuideMessages(working);
      appendLocalArchiveReply(
        text,
        targetLocation,
        targetEra,
        targetMonument,
        working
      );
      return;
    }

    if (guideCooldownSeconds > 0) {
      const userMsg: GuideMessage = {
        id: `u-${Date.now()}`,
        role: 'user',
        content: text,
        contextLabel,
        locationId: targetLocation.id,
        era: targetEra,
        monumentName: targetMonument?.name,
        timestamp: new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        }),
      };
      const working = [...guideMessages, userMsg];
      setGuideMessages(working);
      syncConversation(
        activeConversationId,
        working,
        targetLocation.id,
        targetEra,
        targetMonument
      );
      setGuideIsRateLimited(true);
      setGuideError(
        `Live AI requests are paused for ${guideCooldownSeconds}s after an HTTP 429 rate limit. Wait for the cooldown or search the local historical archive offline.`
      );
      setLastFailedRequest({
        text,
        locId: targetLocation.id,
        era: targetEra,
        monument: targetMonument,
      });
      return;
    }

    setGuideRetryUsed(false);
    await executeGuideRequest(
      text,
      targetLocation,
      targetEra,
      targetMonument,
      guideMessages,
      true,
      false
    );
  };

  const handleRetryLastPrompt = async () => {
    if (
      !lastFailedRequest ||
      guideLoading ||
      guideCooldownSeconds > 0 ||
      (guideIsRateLimited && guideRetryUsed)
    ) {
      return;
    }
    setGuideRetryUsed(true);
    const targetLocation = getLocationById(lastFailedRequest.locId);
    const historyPriorToLast =
      guideMessages.length > 0 &&
      guideMessages[guideMessages.length - 1].role === 'user'
        ? guideMessages.slice(0, -1)
        : guideMessages;
    await executeGuideRequest(
      lastFailedRequest.text,
      targetLocation,
      lastFailedRequest.era,
      lastFailedRequest.monument,
      historyPriorToLast,
      false,
      true
    );
  };

  const handleRunLocalArchiveSearch = () => {
    if (!lastFailedRequest) return;
    const targetLocation = getLocationById(lastFailedRequest.locId);
    appendLocalArchiveReply(
      lastFailedRequest.text,
      targetLocation,
      lastFailedRequest.era,
      lastFailedRequest.monument,
      guideMessages
    );
    setGuideOfflineMode(true);
  };

  const handleNewResearch = () => {
    setActiveConversationId(`conv-${Date.now()}`);
    setGuideMessages([]);
    setGuideError(null);
    setGuideIsRateLimited(false);
    setGuideRetryUsed(false);
    setLastFailedRequest(null);
  };

  const handleSelectConversation = (conversationId: string) => {
    const found = conversations.find((c) => c.id === conversationId);
    if (!found) return;
    const loc = getLocationById(found.locationId);
    const monument = found.monumentId
      ? loc.monuments.find((m) => m.id === found.monumentId) ?? null
      : null;
    setActiveConversationId(found.id);
    setGuideMessages(found.messages);
    setActiveLocationId(found.locationId);
    setActiveEra(found.era);
    setSelectedMonument(monument);
    setGuideError(null);
    setLastFailedRequest(null);
  };

  const handleDeleteConversation = (conversationId: string) => {
    setConversations((prev) => prev.filter((c) => c.id !== conversationId));
    if (conversationId === activeConversationId) {
      handleNewResearch();
    }
  };

  const handleToggleSaveResearch = (
    assistantMsg: GuideMessage,
    questionText: string
  ) => {
    setSavedResearch((prev) => {
      if (prev.some((s) => s.id === assistantMsg.id)) {
        return prev.filter((s) => s.id !== assistantMsg.id);
      }
      const locId = assistantMsg.locationId ?? activeLocationId;
      const loc = getLocationById(locId);
      const item: SavedResearchItem = {
        id: assistantMsg.id,
        question: questionText,
        answer: assistantMsg.content,
        evidenceLevel: assistantMsg.evidenceLevel,
        sources: assistantMsg.sources ?? loc.sources,
        locationId: locId,
        locationName: loc.name,
        era: assistantMsg.era ?? activeEra,
        monumentName: assistantMsg.monumentName,
        savedAt: assistantMsg.timestamp,
      };
      return [item, ...prev];
    });
  };

  const handleRemoveSavedResearch = (savedId: string) => {
    setSavedResearch((prev) => prev.filter((s) => s.id !== savedId));
  };

  const invokeAgent = async (
    role: AgentRole,
    customQuery: string,
    priorOutputs?: AgentResultsState
  ) => {
    const res = await fetch('/api/agent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        role,
        activeLocation: buildLocationPayload(activeLocation),
        era: activeEra,
        landmark: selectedMonument
          ? {
              name: selectedMonument.name,
              evidence: selectedMonument.evidence,
              description: selectedMonument.description,
              sourceNote: selectedMonument.sourceNote,
            }
          : null,
        customQuery,
        previousOutputs: priorOutputs ?? agentResults,
      }),
    });
    let payload: { data?: unknown; error?: string; code?: string; retryAfterSeconds?: number } = {};
    try {
      payload = await res.json();
    } catch {
      throw new ApiRequestError(
        `Invalid response format from /api/agent (${res.status}).`,
        res.status
      );
    }
    if (!res.ok) {
      const retryHeader = Number(res.headers.get('Retry-After'));
      const retrySeconds =
        Number(payload?.retryAfterSeconds) ||
        (Number.isFinite(retryHeader) && retryHeader > 0 ? retryHeader : 15);
      throw new ApiRequestError(
        payload?.error || `Agent ${role} failed (${res.status})`,
        res.status,
        payload?.code,
        retrySeconds
      );
    }
    return payload.data;
  };

  const assignRoleResult = (
    target: AgentResultsState,
    role: AgentRole,
    data: unknown
  ) => {
    if (role === 'orchestrator') target.orchestrator = data as OrchestratorPlanOutput;
    if (role === 'history') target.history = data as AgentResultsState['history'];
    if (role === 'research') target.research = data as AgentResultsState['research'];
    if (role === 'verification') target.verification = data as AgentResultsState['verification'];
    if (role === 'exploration') target.exploration = data as AgentResultsState['exploration'];
  };

  const resetQueuedAgentsToIdle = () => {
    setAgentStatuses((prev) => {
      const next = { ...prev };
      (Object.keys(next) as AgentRole[]).forEach((k) => {
        if (next[k] === 'queued') next[k] = 'idle';
      });
      return next;
    });
  };

  const handleAgentError = (
    err: unknown,
    fallbackMsg: string,
    action: { type: 'single' | 'all' | 'orchestrate'; role?: AgentRole; query: string },
    isControlledRetry: boolean
  ) => {
    const apiErr = err instanceof ApiRequestError ? err : null;
    const isRateLimit = apiErr?.status === 429 || apiErr?.code === 'RATE_LIMIT';
    setAgentIsRateLimited(isRateLimit);
    setAgentError(err instanceof Error ? err.message : fallbackMsg);
    setLastFailedAgentAction(action);
    resetQueuedAgentsToIdle();
    if (isRateLimit && isControlledRetry) {
      setAgentCooldownSeconds(apiErr?.retryAfterSeconds || 15);
    }
  };

  const isAgentBusy = Object.values(agentStatuses).some(
    (s) => s === 'running' || s === 'queued'
  );

  const handleRunAgent = async (
    role: AgentRole,
    customQuery: string,
    isControlledRetry = false
  ) => {
    if (isAgentBusy || agentCooldownSeconds > 0) return;
    if (!isControlledRetry) setAgentRetryUsed(false);
    setAgentError(null);
    setAgentIsRateLimited(false);
    setLastFailedAgentAction(null);
    setAgentStatuses((prev) => ({ ...prev, [role]: 'running' }));
    try {
      const data = await invokeAgent(role, customQuery);
      setAgentResults((prev) => ({ ...prev, [role]: data }));
      setAgentStatuses((prev) => ({ ...prev, [role]: 'complete' }));
      setAgentRetryUsed(false);
      setAgentCooldownSeconds(0);
    } catch (err: unknown) {
      setAgentStatuses((prev) => ({ ...prev, [role]: 'error' }));
      handleAgentError(
        err,
        'Agent execution encountered an error.',
        { type: 'single', role, query: customQuery },
        isControlledRetry
      );
    }
  };

  const handleRunAllAgents = async (
    customQuery: string,
    isControlledRetry = false
  ) => {
    if (isAgentBusy || agentCooldownSeconds > 0) return;
    if (!isControlledRetry) setAgentRetryUsed(false);
    setAgentError(null);
    setAgentIsRateLimited(false);
    setLastFailedAgentAction(null);
    const roles: Array<Exclude<AgentRole, 'orchestrator'>> = [
      'research',
      'history',
      'verification',
      'exploration',
    ];
    const accumulated: AgentResultsState = agentResults.orchestrator
      ? { orchestrator: agentResults.orchestrator }
      : {};

    setAgentStatuses((prev) => ({
      ...prev,
      research: 'queued',
      history: 'queued',
      verification: 'queued',
      exploration: 'queued',
    }));

    for (const role of roles) {
      setAgentStatuses((prev) => ({ ...prev, [role]: 'running' }));
      try {
        const data = await invokeAgent(role, customQuery, accumulated);
        assignRoleResult(accumulated, role, data);
        setAgentResults({ ...accumulated });
        setAgentStatuses((prev) => ({ ...prev, [role]: 'complete' }));
      } catch (err: unknown) {
        setAgentStatuses((prev) => ({ ...prev, [role]: 'error' }));
        handleAgentError(
          err,
          'Multi-agent analysis halted due to an error.',
          { type: 'all', query: customQuery },
          isControlledRetry
        );
        break;
      }
    }
  };

  const handleOrchestrateResearch = async (
    customQuery: string,
    isControlledRetry = false
  ) => {
    if (isAgentBusy || agentCooldownSeconds > 0) return;
    if (!isControlledRetry) setAgentRetryUsed(false);
    setAgentError(null);
    setAgentIsRateLimited(false);
    setLastFailedAgentAction(null);
    setAgentResults({});
    setAgentStatuses({
      ...INITIAL_STATUSES,
      orchestrator: 'running',
    });

    const allowedSpecialistRoles = new Set<
      Exclude<AgentRole, 'orchestrator'>
    >(['research', 'verification', 'history', 'exploration']);

    const accumulated: AgentResultsState = {};

    try {
      const rawPlan = (await invokeAgent(
        'orchestrator',
        customQuery,
        {}
      )) as OrchestratorPlanOutput;

      const rawTasks = Array.isArray(rawPlan?.delegatedTasks)
        ? rawPlan.delegatedTasks
        : [];

      const seenRoles = new Set<Exclude<AgentRole, 'orchestrator'>>();
      const delegatedTasks = rawTasks.filter((task) => {
        if (!task || !allowedSpecialistRoles.has(task.agentRole)) return false;
        if (seenRoles.has(task.agentRole)) return false;
        seenRoles.add(task.agentRole);
        return true;
      });

      if (delegatedTasks.length === 0) {
        delegatedTasks.push(
          {
            agentRole: 'research',
            agentLabel: 'Historical Research Agent',
            taskFocus: `Compile primary texts, inscriptions, and material evidence for ${activeLocation.name}.`,
            rationale: 'Establishes primary historical and archaeological baseline.',
          },
          {
            agentRole: 'verification',
            agentLabel: 'Evidence Verification Agent',
            taskFocus: `Audit documented facts versus estimates for ${activeLocation.name}.`,
            rationale: 'Ensures evidentiary classification discipline.',
          },
          {
            agentRole: 'history',
            agentLabel: 'Timeline Research Agent',
            taskFocus: `Organize chronological anchors across eras at ${activeLocation.name}.`,
            rationale: 'Places site findings into historical sequence.',
          }
        );
      }

      const normalizedPlan: OrchestratorPlanOutput = {
        researchObjective:
          rawPlan?.researchObjective ||
          `Structured investigation of ${activeLocation.name}`,
        scopeSummary:
          rawPlan?.scopeSummary ||
          `Coordinating active TIMECRAFT research agents for ${activeLocation.name}.`,
        delegatedTasks,
        plannedCapabilitiesNote:
          rawPlan?.plannedCapabilitiesNote ||
          'Architecture Analysis and Report Generation agents are scheduled in the platform roadmap.',
      };

      accumulated.orchestrator = normalizedPlan;
      setAgentResults({ ...accumulated });

      const nextStatuses: Record<AgentRole, AgentStatus> = {
        ...INITIAL_STATUSES,
        orchestrator: 'complete',
      };
      for (const task of delegatedTasks) {
        nextStatuses[task.agentRole] = 'queued';
      }
      setAgentStatuses(nextStatuses);

      for (const task of delegatedTasks) {
        setAgentStatuses((prev) => ({ ...prev, [task.agentRole]: 'running' }));
        const combinedFocus = [
          customQuery.trim(),
          `Orchestrator Assignment (${task.agentLabel}): ${task.taskFocus}`,
        ]
          .filter(Boolean)
          .join(' — ');

        try {
          const data = await invokeAgent(
            task.agentRole,
            combinedFocus,
            accumulated
          );
          assignRoleResult(accumulated, task.agentRole, data);
          setAgentResults({ ...accumulated });
          setAgentStatuses((prev) => ({
            ...prev,
            [task.agentRole]: 'complete',
          }));
        } catch (err: unknown) {
          setAgentStatuses((prev) => ({ ...prev, [task.agentRole]: 'error' }));
          handleAgentError(
            err,
            `Delegated task for ${task.agentLabel} failed.`,
            { type: 'orchestrate', query: customQuery },
            isControlledRetry
          );
          break;
        }
      }
    } catch (err: unknown) {
      setAgentStatuses((prev) => ({ ...prev, orchestrator: 'error' }));
      handleAgentError(
        err,
        'AI Orchestrator could not formulate a research plan.',
        { type: 'orchestrate', query: customQuery },
        isControlledRetry
      );
    }
  };

  const handleRetryAgentAction = async () => {
    if (
      !lastFailedAgentAction ||
      isAgentBusy ||
      agentCooldownSeconds > 0 ||
      (agentIsRateLimited && agentRetryUsed)
    ) {
      return;
    }
    setAgentRetryUsed(true);
    if (lastFailedAgentAction.type === 'single' && lastFailedAgentAction.role) {
      await handleRunAgent(
        lastFailedAgentAction.role,
        lastFailedAgentAction.query,
        true
      );
    } else if (lastFailedAgentAction.type === 'all') {
      await handleRunAllAgents(lastFailedAgentAction.query, true);
    } else {
      await handleOrchestrateResearch(lastFailedAgentAction.query, true);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#080D19] text-[#F5F0E6]">
      <TopBar
        activeRoute={activeRoute}
        onNavigate={(route) => navigateTo(route)}
        onOpenGuide={() => navigateTo('guide')}
      />

      <main className="flex-1">
        {activeRoute === 'home' && (
          <HomeView
            onExploreHistory={() => navigateTo('map')}
            onSelectLocation={handleSelectLocation}
            onSelectEra={(era) => {
              setActiveEra(era);
              navigateTo('timeline');
            }}
            onNavigate={(route) => navigateTo(route)}
            onOpenGuide={() => navigateTo('guide')}
            onAskGuide={(question, locId) => {
              navigateTo('guide');
              void sendGuideMessage(question, locId, null);
            }}
          />
        )}

        <Suspense
          fallback={
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center text-sm text-[#A5A5A5]">
              Loading archival view...
            </div>
          }
        >
          {activeRoute === 'map' && (
            <HeritageMapView onOpenDestination={handleSelectLocation} />
          )}

          {activeRoute === 'timeline' && (
            <GlobalTimelineView
              selectedEra={activeEra}
              onSelectEra={setActiveEra}
              onOpenDestination={handleSelectLocation}
            />
          )}

          {activeRoute === 'destination' && (
            <DestinationView
              location={activeLocation}
              selectedMonument={selectedMonument}
              onSelectLocation={(id) => navigateTo('destination', id)}
              onSelectMonument={setSelectedMonument}
              onBackToMap={() => navigateTo('map')}
              onAskGuide={(monument) => {
                if (monument) setSelectedMonument(monument);
                navigateTo('guide');
                if (monument) {
                  void sendGuideMessage(
                    `Tell me about ${monument.name} at ${activeLocation.name} and what evidence supports it.`,
                    activeLocation.id,
                    monument
                  );
                }
              }}
              onOpenAgents={(monument) => {
                if (monument) setSelectedMonument(monument);
                navigateTo('agents');
              }}
            />
          )}

          {activeRoute === 'agents' && (
            <AgentStudioPanel
              activeLocation={activeLocation}
              activeEra={activeEra}
              selectedMonument={selectedMonument}
              results={agentResults}
              statuses={agentStatuses}
              error={agentError}
              isRateLimited={agentIsRateLimited}
              cooldownSeconds={agentCooldownSeconds}
              retryUsed={agentRetryUsed}
              hasRetryAction={Boolean(lastFailedAgentAction)}
              onSelectLocation={handleSelectLocationInPlace}
              onSelectMonument={setSelectedMonument}
              onOrchestrateResearch={(q) => handleOrchestrateResearch(q)}
              onRunAgent={(r, q) => handleRunAgent(r, q)}
              onRunAllAgents={(q) => handleRunAllAgents(q)}
              onRetryAgentAction={handleRetryAgentAction}
              onOpenDestination={handleSelectLocation}
              onAskGuide={(question) => {
                navigateTo('guide');
                void sendGuideMessage(question);
              }}
            />
          )}

          {activeRoute === 'guide' && (
            <AIGuidePanel
              activeLocation={activeLocation}
              activeEra={activeEra}
              selectedMonument={selectedMonument}
              messages={guideMessages}
              conversations={conversations}
              activeConversationId={activeConversationId}
              savedResearch={savedResearch}
              lastFailedPrompt={lastFailedRequest?.text ?? null}
              isLoading={guideLoading}
              error={guideError}
              isRateLimited={guideIsRateLimited}
              cooldownSeconds={guideCooldownSeconds}
              retryUsed={guideRetryUsed}
              offlineMode={guideOfflineMode}
              onToggleOfflineMode={(enabled) => {
                setGuideOfflineMode(enabled);
                if (enabled) {
                  setGuideError(null);
                  setGuideIsRateLimited(false);
                }
              }}
              onSelectLocation={handleSelectLocationInPlace}
              onSelectEra={setActiveEra}
              onSelectMonument={setSelectedMonument}
              onSendMessage={sendGuideMessage}
              onRetryLastPrompt={handleRetryLastPrompt}
              onRunLocalArchiveSearch={handleRunLocalArchiveSearch}
              onNewResearch={handleNewResearch}
              onSelectConversation={handleSelectConversation}
              onDeleteConversation={handleDeleteConversation}
              onToggleSaveResearch={handleToggleSaveResearch}
              onRemoveSavedResearch={handleRemoveSavedResearch}
              onOpenDestination={handleSelectLocation}
              onOpenTimeline={(era) => {
                setActiveEra(era);
                navigateTo('timeline');
              }}
              onOpenAgents={() => navigateTo('agents')}
            />
          )}
        </Suspense>
      </main>

      {activeRoute !== 'guide' && (
        <SiteFooter
          onNavigate={(route) => navigateTo(route)}
          onOpenGuide={() => navigateTo('guide')}
        />
      )}
    </div>
  );
}
