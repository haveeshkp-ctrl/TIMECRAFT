export type EvidenceLevel = 'documented' | 'estimated' | 'speculative';

export type EraName =
  | 'Sangam'
  | 'Pallava'
  | 'Imperial Chola'
  | 'Pandya'
  | 'Vijayanagara'
  | 'Nayak';

export type LocationId =
  | 'poompuhar'
  | 'thanjavur'
  | 'mahabalipuram'
  | 'madurai'
  | 'gangaikonda-cholapuram'
  | 'hampi'
  | 'keeladi'
  | 'kanchipuram';

export type PageRoute =
  | 'home'
  | 'map'
  | 'timeline'
  | 'destination'
  | 'agents'
  | 'guide';

export type AgentRole =
  | 'orchestrator'
  | 'history'
  | 'research'
  | 'verification'
  | 'exploration';

export type FutureAgentRole = 'architecture' | 'report';

export interface OrchestratorTaskPlan {
  agentRole: 'history' | 'research' | 'verification' | 'exploration';
  agentLabel: string;
  taskFocus: string;
  rationale: string;
}

export interface OrchestratorPlanOutput {
  researchObjective: string;
  scopeSummary: string;
  delegatedTasks: OrchestratorTaskPlan[];
  plannedCapabilitiesNote: string;
}

export interface MonumentEntry {
  id: string;
  name: string;
  description: string;
  evidence: EvidenceLevel;
  era?: EraName;
  coordinates?: [number, number];
  sourceNote?: string;
}

export interface TimelineEntry {
  era: EraName;
  years: string;
  event: string;
}

export interface PhotoEntry {
  src: string | null;
  neededSubject?: string;
  alt: string;
  caption: string;
  credit: string;
  licence: string;
  sourceUrl: string;
}

export interface SourceEntry {
  title: string;
  url: string;
}

export interface LocationEntry {
  id: LocationId;
  name: string;
  tamilName: string;
  region: string;
  coordinates: [number, number]; // [lat, lng]
  type: string;
  eras: EraName[];
  primaryEra: EraName;
  periodLabel: string;
  summary: string;
  overview: string;
  significance: string;
  architecture: string;
  monuments: MonumentEntry[];
  timeline: TimelineEntry[];
  images: PhotoEntry[];
  sources: SourceEntry[];
  quickPrompts: string[];
}

export interface EraDevelopment {
  text: string;
  evidence: EvidenceLevel;
  basis?: string;
}

export interface GlobalEraEntry {
  id: EraName;
  name: EraName;
  years: string;
  tamilName: string;
  color: string;
  overview: string;
  majorDynasties: string[];
  architecturalSignature: string;
  keyDevelopments: string[];
  developments: EraDevelopment[];
  sources: SourceEntry[];
}

export interface GuideMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  evidenceLevel?: EvidenceLevel | 'mixed';
  sources?: SourceEntry[];
  usedLocalFallback?: boolean;
  contextLabel?: string;
  locationId?: LocationId;
  era?: EraName;
  monumentName?: string;
  executedBackend?: 'guide';
  timestamp: string;
}

export interface GuideConversation {
  id: string;
  title: string;
  locationId: LocationId;
  era: EraName;
  monumentId: string | null;
  messages: GuideMessage[];
  updatedAt: string;
}

export interface SavedResearchItem {
  id: string;
  question: string;
  answer: string;
  evidenceLevel?: EvidenceLevel | 'mixed';
  sources: SourceEntry[];
  locationId: LocationId;
  locationName: string;
  era: EraName;
  monumentName?: string;
  savedAt: string;
}

export interface HistoryAgentOutput {
  headline: string;
  historicalContext: string;
  chronologicalAnchors: Array<{
    period: string;
    detail: string;
    evidence: EvidenceLevel;
  }>;
  continuityNote: string;
}

export interface ResearchAgentOutput {
  headline: string;
  historicalSummary: string;
  primarySources: Array<{
    source: string;
    citation: string;
    relevance: string;
  }>;
  keyArtifacts: string[];
}

export interface VerificationAgentOutput {
  verdict: 'Attested' | 'Partially Attested' | 'Hypothetical Reconstruction';
  confidenceScore: number;
  verifiedFacts: string[];
  speculativeElements: string[];
  methodologyNote: string;
}

export interface ExplorationAgentOutput {
  narrativeTitle: string;
  itineraryIntro: string;
  guidedStops: Array<{
    monumentName: string;
    locationId: string;
    observationPrompt: string;
  }>;
  suggestedFollowUpQuestion: string;
}
