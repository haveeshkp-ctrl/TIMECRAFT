import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  Clock,
  Compass,
  Cpu,
  ExternalLink,
  History,
  Loader2,
  MapPin,
  MessageSquare,
  PanelLeftOpen,
  Plus,
  RotateCcw,
  Send,
  Trash2,
  X,
} from 'lucide-react';
import {
  GLOBAL_TIMELINE_ERAS,
  LOCATIONS,
  getLocationById,
} from '../data/locations';
import type {
  EraName,
  GuideConversation,
  GuideMessage,
  LocationEntry,
  LocationId,
  MonumentEntry,
  SavedResearchItem,
} from '../types/history';
import { EvidenceTag } from './ArchivalPhoto';

export interface AIGuideViewProps {
  activeLocation: LocationEntry;
  activeEra: EraName;
  selectedMonument: MonumentEntry | null;
  messages: GuideMessage[];
  conversations: GuideConversation[];
  activeConversationId: string;
  savedResearch: SavedResearchItem[];
  lastFailedPrompt: string | null;
  isLoading: boolean;
  error: string | null;
  isRateLimited: boolean;
  cooldownSeconds: number;
  retryUsed: boolean;
  offlineMode: boolean;
  onToggleOfflineMode: (enabled: boolean) => void;
  onSelectLocation: (id: LocationId) => void;
  onSelectEra: (era: EraName) => void;
  onSelectMonument: (monument: MonumentEntry | null) => void;
  onSendMessage: (
    text: string,
    overrideLocId?: LocationId,
    overrideMonument?: MonumentEntry | null,
    overrideEra?: EraName
  ) => Promise<void>;
  onRetryLastPrompt: () => Promise<void>;
  onRunLocalArchiveSearch: () => void;
  onNewResearch: () => void;
  onSelectConversation: (conversationId: string) => void;
  onDeleteConversation: (conversationId: string) => void;
  onToggleSaveResearch: (assistantMessage: GuideMessage, questionText: string) => void;
  onRemoveSavedResearch: (savedId: string) => void;
  onOpenDestination: (id: LocationId) => void;
  onOpenTimeline: (era: EraName) => void;
  onOpenAgents: () => void;
}

interface ExamplePromptItem {
  label: string;
  locationId: LocationId;
  era: EraName;
  monumentId?: string;
}

const EXAMPLE_PROMPTS: ExamplePromptItem[] = [
  {
    label: 'Explain the history of Poompuhar.',
    locationId: 'poompuhar',
    era: 'Sangam',
  },
  {
    label: 'Compare Pallava and Chola architecture.',
    locationId: 'mahabalipuram',
    era: 'Pallava',
  },
  {
    label: 'Research Brihadisvara Temple.',
    locationId: 'thanjavur',
    era: 'Imperial Chola',
    monumentId: 'brihadisvara-vimana',
  },
  {
    label: 'What archaeological evidence exists at Keeladi?',
    locationId: 'keeladi',
    era: 'Sangam',
  },
];

function renderInlineMarkdown(text: string): React.ReactNode[] {
  const tokens = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g);
  return tokens.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-[#F5F0E6]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <em key={idx} className="italic text-[#F5F0E6]/95">
          {part.slice(1, -1)}
        </em>
      );
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={idx}
          className="px-1.5 py-0.5 rounded bg-[#080D19] border border-white/[0.1] font-mono text-[12px] text-[#D6AD60]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

const MarkdownContent: React.FC<{ content: string }> = ({ content }) => {
  const lines = content.replace(/\r\n/g, '\n').split('\n');
  const blocks: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i].trim();
    if (!line) {
      i += 1;
      continue;
    }

    if (line.startsWith('### ')) {
      blocks.push(
        <h4
          key={`h3-${i}`}
          className="font-display text-lg font-semibold text-[#D6AD60] pt-1"
        >
          {renderInlineMarkdown(line.slice(4))}
        </h4>
      );
      i += 1;
      continue;
    }

    if (line.startsWith('## ') || line.startsWith('# ')) {
      const headingText = line.startsWith('## ') ? line.slice(3) : line.slice(2);
      blocks.push(
        <h3
          key={`h2-${i}`}
          className="font-display text-xl font-semibold text-[#D6AD60] pt-1"
        >
          {renderInlineMarkdown(headingText)}
        </h3>
      );
      i += 1;
      continue;
    }

    if (line.startsWith('> ')) {
      blocks.push(
        <blockquote
          key={`bq-${i}`}
          className="px-3.5 py-2 rounded-md bg-[#080D19] border border-white/[0.08] text-sm italic text-[#F5F0E6]/85"
        >
          {renderInlineMarkdown(line.slice(2))}
        </blockquote>
      );
      i += 1;
      continue;
    }

    if (/^[-*•]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*•]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*•]\s+/, ''));
        i += 1;
      }
      blocks.push(
        <ul key={`ul-${i}`} className="list-disc pl-5 space-y-1.5 text-sm text-[#F5F0E6]/90 leading-relaxed">
          {items.map((item, idx) => (
            <li key={idx}>{renderInlineMarkdown(item)}</li>
          ))}
        </ul>
      );
      continue;
    }

    if (/^\d+\.\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ''));
        i += 1;
      }
      blocks.push(
        <ol key={`ol-${i}`} className="list-decimal pl-5 space-y-1.5 text-sm text-[#F5F0E6]/90 leading-relaxed">
          {items.map((item, idx) => (
            <li key={idx}>{renderInlineMarkdown(item)}</li>
          ))}
        </ol>
      );
      continue;
    }

    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^(#{1,3}\s+|>\s+|[-*•]\s+|\d+\.\s+)/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i].trim());
      i += 1;
    }
    blocks.push(
      <p key={`p-${i}`} className="text-sm sm:text-[15px] text-[#F5F0E6]/90 leading-relaxed">
        {renderInlineMarkdown(paraLines.join(' '))}
      </p>
    );
  }

  return <div className="space-y-3">{blocks}</div>;
};

export const AIGuidePanel: React.FC<AIGuideViewProps> = ({
  activeLocation,
  activeEra,
  selectedMonument,
  messages,
  conversations,
  activeConversationId,
  savedResearch,
  lastFailedPrompt,
  isLoading,
  error,
  isRateLimited,
  cooldownSeconds,
  retryUsed,
  offlineMode,
  onToggleOfflineMode,
  onSelectLocation,
  onSelectEra,
  onSelectMonument,
  onSendMessage,
  onRetryLastPrompt,
  onRunLocalArchiveSearch,
  onNewResearch,
  onSelectConversation,
  onDeleteConversation,
  onToggleSaveResearch,
  onRemoveSavedResearch,
  onOpenDestination,
  onOpenTimeline,
  onOpenAgents,
}) => {
  const [input, setInput] = useState('');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [inspectingSaved, setInspectingSaved] = useState<SavedResearchItem | null>(null);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, isLoading, error]);

  const savedAnswerIds = useMemo(
    () => new Set(savedResearch.map((s) => s.id)),
    [savedResearch]
  );

  const followUpPrompts = useMemo(() => {
    const asked = new Set(
      messages
        .filter((m) => m.role === 'user')
        .map((m) => m.content.trim().toLowerCase())
    );
    const pool = [
      ...activeLocation.quickPrompts,
      ...activeLocation.monuments.slice(0, 2).map(
        (m) => `What evidence documents ${m.name} at ${activeLocation.name}?`
      ),
    ];
    return pool.filter((q) => !asked.has(q.trim().toLowerCase())).slice(0, 3);
  }, [activeLocation, messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isLoading) return;
    setInspectingSaved(null);
    setInput('');
    await onSendMessage(trimmed);
  };

  const handleExampleClick = async (example: ExamplePromptItem) => {
    if (isLoading) return;
    setInspectingSaved(null);
    const targetLoc = getLocationById(example.locationId);
    const targetMonument = example.monumentId
      ? targetLoc.monuments.find((m) => m.id === example.monumentId) ?? null
      : null;
    await onSendMessage(
      example.label,
      example.locationId,
      targetMonument,
      example.era
    );
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#0B1120] text-[#F5F0E6]">
      {/* New Research Button */}
      <div className="p-4 border-b border-white/[0.08]">
        <button
          type="button"
          onClick={() => {
            setInspectingSaved(null);
            onNewResearch();
            setMobileSidebarOpen(false);
          }}
          className="w-full min-h-[42px] inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-md bg-[#D6AD60] hover:bg-[#E3BE76] text-[#080D19] transition-colors"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>New Research</span>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        {/* Recent Conversations */}
        <section aria-label="Recent conversations" className="space-y-2">
          <div className="px-2 flex items-center justify-between text-xs font-semibold uppercase tracking-[0.12em] text-[#D6AD60]">
            <span>Recent Conversations</span>
            <span className="font-mono text-[#A5A5A5] tabular-nums">
              {conversations.length}
            </span>
          </div>

          {conversations.length === 0 ? (
            <p className="px-2 text-xs text-[#A5A5A5] leading-relaxed">
              Conversations appear here once you begin a research session.
            </p>
          ) : (
            <div className="space-y-1">
              {conversations.map((conv) => {
                const isActive = conv.id === activeConversationId && !inspectingSaved;
                return (
                  <div
                    key={conv.id}
                    className={`group flex items-center gap-1 rounded-lg transition-colors ${
                      isActive
                        ? 'bg-[#172033] border border-[#D6AD60]/40'
                        : 'hover:bg-white/[0.04] border border-transparent'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setInspectingSaved(null);
                        onSelectConversation(conv.id);
                        setMobileSidebarOpen(false);
                      }}
                      className="flex-1 min-w-0 text-left px-2.5 py-2 space-y-0.5"
                    >
                      <div className="text-xs font-medium text-[#F5F0E6] truncate">
                        {conv.title}
                      </div>
                      <div className="text-[11px] text-[#A5A5A5] truncate">
                        {getLocationById(conv.locationId).name} · {conv.era}
                      </div>
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete conversation ${conv.title}`}
                      onClick={() => onDeleteConversation(conv.id)}
                      className="p-2 text-[#A5A5A5] hover:text-red-400 opacity-75 group-hover:opacity-100 transition-colors shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Saved Research */}
        <section aria-label="Saved research" className="space-y-2 pt-3 border-t border-white/[0.08]">
          <div className="px-2 flex items-center justify-between text-xs font-semibold uppercase tracking-[0.12em] text-[#D6AD60]">
            <span>Saved Research</span>
            <span className="font-mono text-[#A5A5A5] tabular-nums">
              {savedResearch.length}
            </span>
          </div>

          {savedResearch.length === 0 ? (
            <p className="px-2 text-xs text-[#A5A5A5] leading-relaxed">
              Bookmark any historical response to retain citations and evidence notes here.
            </p>
          ) : (
            <div className="space-y-1.5">
              {savedResearch.map((item) => {
                const isSelected = inspectingSaved?.id === item.id;
                return (
                  <div
                    key={item.id}
                    className={`rounded-lg border transition-colors ${
                      isSelected
                        ? 'bg-[#172033] border-[#D6AD60]/50'
                        : 'bg-[#080D19] border-white/[0.06] hover:border-white/[0.14]'
                    }`}
                  >
                    <div className="flex items-start gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setInspectingSaved(item);
                          onSelectLocation(item.locationId);
                          onSelectEra(item.era);
                          setMobileSidebarOpen(false);
                        }}
                        className="flex-1 min-w-0 text-left px-2.5 py-2 space-y-0.5"
                      >
                        <div className="text-xs font-medium text-[#F5F0E6] line-clamp-2">
                          {item.question}
                        </div>
                        <div className="text-[11px] text-[#A5A5A5] truncate">
                          {item.locationName} · {item.era}
                        </div>
                      </button>
                      <button
                        type="button"
                        aria-label="Remove saved research"
                        onClick={() => {
                          if (inspectingSaved?.id === item.id) {
                            setInspectingSaved(null);
                          }
                          onRemoveSavedResearch(item.id);
                        }}
                        className="p-2 text-[#A5A5A5] hover:text-red-400 shrink-0"
                      >
                        <X className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Explore Destinations */}
        <section aria-label="Explore destinations" className="space-y-2 pt-3 border-t border-white/[0.08]">
          <div className="px-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#D6AD60]">
            Explore Destinations
          </div>
          <div className="space-y-1">
            {LOCATIONS.map((loc) => {
              const isSelected = loc.id === activeLocation.id;
              return (
                <div
                  key={loc.id}
                  className={`flex items-center justify-between gap-1 rounded-lg transition-colors ${
                    isSelected
                      ? 'bg-[#172033] border border-[#D6AD60]/40'
                      : 'hover:bg-white/[0.04] border border-transparent'
                  }`}
                >
                  <button
                    type="button"
                    disabled={isLoading}
                    onClick={() => {
                      onSelectLocation(loc.id);
                      setMobileSidebarOpen(false);
                    }}
                    className="flex-1 min-w-0 text-left px-2.5 py-2 flex items-center gap-2"
                  >
                    <MapPin
                      className={`w-3.5 h-3.5 shrink-0 ${
                        isSelected ? 'text-[#D6AD60]' : 'text-[#A5A5A5]'
                      }`}
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-medium text-[#F5F0E6] truncate">
                        {loc.name}
                      </div>
                      <div className="text-[11px] text-[#A5A5A5] truncate">
                        {loc.primaryEra}
                      </div>
                    </div>
                  </button>
                  <button
                    type="button"
                    title={`Open ${loc.name} dossier`}
                    aria-label={`Open ${loc.name} dossier`}
                    onClick={() => onOpenDestination(loc.id)}
                    className="p-2 text-[#A5A5A5] hover:text-[#D6AD60] shrink-0"
                  >
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-[calc(100vh-4rem)] bg-[#080D19] text-[#F5F0E6]">
      {/* Desktop Left Sidebar */}
      <aside
        aria-label="Research workspace sidebar"
        className="hidden lg:block w-80 shrink-0 border-r border-white/[0.08] sticky top-16 h-[calc(100vh-4rem)]"
      >
        {sidebarContent}
      </aside>

      {/* Mobile Left Sidebar Overlay */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            aria-hidden="true"
            onClick={() => setMobileSidebarOpen(false)}
            className="fixed inset-0 bg-black/70"
          />
          <aside className="relative z-10 w-[min(320px,88vw)] h-full border-r border-white/[0.1] shadow-2xl">
            <div className="flex items-center justify-between px-4 py-3 bg-[#080D19] border-b border-white/[0.08]">
              <span className="font-display text-lg font-semibold text-[#D6AD60]">
                Research Workspace
              </span>
              <button
                type="button"
                aria-label="Close research sidebar"
                onClick={() => setMobileSidebarOpen(false)}
                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center text-[#A5A5A5] hover:text-[#F5F0E6]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="h-[calc(100%-57px)]">{sidebarContent}</div>
          </aside>
        </div>
      )}

      {/* Main Research Chat Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Historical Context Selector Bar */}
        <div className="border-b border-white/[0.08] bg-[#111827]/75 px-4 sm:px-6 lg:px-8 py-3.5">
          <div className="max-w-4xl mx-auto flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setMobileSidebarOpen(true)}
                  className="lg:hidden min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#080D19] border border-white/[0.12] text-xs font-medium text-[#F5F0E6]"
                >
                  <PanelLeftOpen className="w-4 h-4 text-[#D6AD60]" aria-hidden="true" />
                  <span>History &amp; Sites</span>
                </button>
                <div className="text-xs font-semibold uppercase tracking-[0.12em] text-[#D6AD60]">
                  Historical Context
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div
                  role="group"
                  aria-label="Research data source mode"
                  className="inline-flex items-center p-0.5 rounded-md bg-[#080D19] border border-white/[0.12]"
                >
                  <button
                    type="button"
                    disabled={isLoading}
                    onClick={() => onToggleOfflineMode(false)}
                    className={`px-2.5 py-1 text-[11px] font-medium rounded transition-colors ${
                      !offlineMode
                        ? 'bg-[#D6AD60] text-[#080D19]'
                        : 'text-[#A5A5A5] hover:text-[#F5F0E6]'
                    }`}
                  >
                    Live AI (/api/guide)
                  </button>
                  <button
                    type="button"
                    disabled={isLoading}
                    onClick={() => onToggleOfflineMode(true)}
                    className={`px-2.5 py-1 text-[11px] font-medium rounded transition-colors ${
                      offlineMode
                        ? 'bg-amber-300 text-[#080D19]'
                        : 'text-[#A5A5A5] hover:text-[#F5F0E6]'
                    }`}
                  >
                    Offline Local Archive
                  </button>
                </div>
              </div>
            </div>

            {offlineMode && (
              <div className="rounded-md bg-amber-950/40 border border-amber-400/35 px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-200">
                <span>
                  Offline Archive Mode active: queries search TIMECRAFT’s curated local historical records directly without calling Gemini.
                </span>
                <button
                  type="button"
                  onClick={() => onToggleOfflineMode(false)}
                  className="text-amber-300 hover:text-amber-100 underline underline-offset-2 font-medium shrink-0"
                >
                  Return to Live AI
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <label className="block space-y-1">
                <span className="text-[11px] text-[#A5A5A5] block">
                  Historical Location
                </span>
                <select
                  aria-label="Historical location"
                  value={activeLocation.id}
                  disabled={isLoading}
                  onChange={(e) => onSelectLocation(e.target.value as LocationId)}
                  className="w-full min-h-[40px] bg-[#080D19] border border-white/[0.12] rounded-md px-3 py-2 text-xs sm:text-sm text-[#F5F0E6] focus:outline-none focus:border-[#D6AD60] disabled:opacity-60"
                >
                  {LOCATIONS.map((loc) => (
                    <option key={loc.id} value={loc.id}>
                      {loc.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1">
                <span className="text-[11px] text-[#A5A5A5] block">
                  Historical Period
                </span>
                <select
                  aria-label="Historical period"
                  value={activeEra}
                  disabled={isLoading}
                  onChange={(e) => onSelectEra(e.target.value as EraName)}
                  className="w-full min-h-[40px] bg-[#080D19] border border-white/[0.12] rounded-md px-3 py-2 text-xs sm:text-sm text-[#F5F0E6] focus:outline-none focus:border-[#D6AD60] disabled:opacity-60"
                >
                  {GLOBAL_TIMELINE_ERAS.map((era) => (
                    <option key={era.id} value={era.id}>
                      {era.name} ({era.years})
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1">
                <span className="text-[11px] text-[#A5A5A5] block">
                  Landmark
                </span>
                <select
                  aria-label="Landmark"
                  value={selectedMonument?.id ?? ''}
                  disabled={isLoading}
                  onChange={(e) => {
                    const found =
                      activeLocation.monuments.find(
                        (m) => m.id === e.target.value
                      ) ?? null;
                    onSelectMonument(found);
                  }}
                  className="w-full min-h-[40px] bg-[#080D19] border border-white/[0.12] rounded-md px-3 py-2 text-xs sm:text-sm text-[#F5F0E6] focus:outline-none focus:border-[#D6AD60] disabled:opacity-60"
                >
                  <option value="">All {activeLocation.name} Landmarks</option>
                  {activeLocation.monuments.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} ({m.evidence})
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>
        </div>

        {/* Scrollable Chat Thread / Welcome State / Saved Inspector */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="max-w-4xl mx-auto space-y-6">
            {inspectingSaved ? (
              <section className="rounded-xl bg-[#111827] border border-[#D6AD60]/40 p-6 sm:p-8 space-y-5">
                <div className="flex items-start justify-between gap-4 border-b border-white/[0.08] pb-4">
                  <div className="space-y-1">
                    <div className="text-xs font-semibold uppercase tracking-[0.12em] text-[#D6AD60]">
                      Saved Research Excerpt
                    </div>
                    <h2 className="font-display text-2xl font-semibold text-[#F5F0E6]">
                      {inspectingSaved.question}
                    </h2>
                    <div className="text-xs text-[#A5A5A5]">
                      {inspectingSaved.locationName} · {inspectingSaved.era}
                      {inspectingSaved.monumentName
                        ? ` · ${inspectingSaved.monumentName}`
                        : ''}{' '}
                      · Saved {inspectingSaved.savedAt}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setInspectingSaved(null)}
                    className="px-3 py-1.5 text-xs font-medium rounded-md bg-[#080D19] hover:bg-[#172033] border border-white/[0.12] text-[#F5F0E6]"
                  >
                    Return to Chat
                  </button>
                </div>

                <MarkdownContent content={inspectingSaved.answer} />

                <div className="pt-4 border-t border-white/[0.08] space-y-3">
                  {inspectingSaved.evidenceLevel &&
                    inspectingSaved.evidenceLevel !== 'mixed' && (
                      <EvidenceTag level={inspectingSaved.evidenceLevel} />
                    )}
                  {inspectingSaved.evidenceLevel === 'mixed' && (
                    <span className="text-xs font-medium text-[#D6AD60]">
                      Evidence Classification: Mixed (Documented &amp; Estimated)
                    </span>
                  )}

                  {inspectingSaved.sources.length > 0 && (
                    <div className="space-y-1.5">
                      <div className="text-xs font-semibold text-[#A5A5A5]">
                        Source References
                      </div>
                      <div className="flex flex-wrap gap-3">
                        {inspectingSaved.sources.map((src) => (
                          <a
                            key={src.url}
                            href={src.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs text-[#D6AD60] hover:text-[#E3BE76] underline underline-offset-2"
                          >
                            <span>{src.title}</span>
                            <ExternalLink className="w-3 h-3" aria-hidden="true" />
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </section>
            ) : messages.length === 0 ? (
              <div className="py-6 sm:py-10 space-y-8">
                <div className="space-y-3 max-w-2xl">
                  <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[#D6AD60]">
                    AI Historical Research Assistant
                  </div>
                  <h1
                    style={{ textWrap: 'balance' }}
                    className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#F5F0E6] leading-tight"
                  >
                    What would you like to discover?
                  </h1>
                  <p className="text-sm sm:text-base text-[#A5A5A5] leading-relaxed">
                    Query TIMECRAFT’s grounded scholarship across Sangam ports, Pallava monoliths, Imperial Chola granite architecture, and Vijayanagara ruins. Responses cite archival sources and classify claims as Documented, Estimated, or Speculative.
                  </p>
                </div>

                {/* Example Prompts */}
                <div className="space-y-3">
                  <div className="text-xs font-semibold uppercase tracking-[0.1em] text-[#D6AD60]">
                    Example Prompts
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {EXAMPLE_PROMPTS.map((item, idx) => {
                      const loc = getLocationById(item.locationId);
                      return (
                        <button
                          key={item.label}
                          type="button"
                          disabled={isLoading}
                          onClick={() => void handleExampleClick(item)}
                          className="text-left p-4 rounded-xl bg-[#111827] hover:bg-[#172033] border border-white/[0.08] hover:border-[#D6AD60]/50 transition-colors flex flex-col justify-between gap-3 group disabled:opacity-50"
                        >
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between text-[11px] text-[#A5A5A5]">
                              <span>
                                0{idx + 1} · {loc.name}
                              </span>
                              <span className="text-[#D6AD60]">{item.era}</span>
                            </div>
                            <div className="text-sm sm:text-base font-medium text-[#F5F0E6] group-hover:text-[#D6AD60] transition-colors">
                              {item.label}
                            </div>
                          </div>
                          <div className="inline-flex items-center gap-1.5 text-xs text-[#D6AD60]">
                            <span>Ask assistant</span>
                            <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Honest Backend Execution Status Note */}
                <div className="rounded-xl bg-[#111827]/70 border border-white/[0.08] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <Cpu className="w-4 h-4 text-[#D6AD60] shrink-0 mt-0.5" aria-hidden="true" />
                    <div className="text-xs text-[#A5A5A5] leading-relaxed">
                      <span className="text-[#F5F0E6] font-medium">
                        Agent Integration Transparency:
                      </span>{' '}
                      Single-turn questions here invoke the grounded{' '}
                      <span className="font-mono text-[#D6AD60]">/api/guide</span>{' '}
                      endpoint directly. Multi-agent task orchestration runs separately in Agent Studio.
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={onOpenAgents}
                    className="text-xs font-medium text-[#D6AD60] hover:text-[#E3BE76] whitespace-nowrap shrink-0"
                  >
                    Open Agent Studio →
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                {messages.map((msg, idx) => {
                  if (msg.role === 'user') {
                    return (
                      <div key={msg.id} className="flex flex-col items-end">
                        <div className="text-[11px] text-[#A5A5A5] mb-1.5 flex items-center gap-1.5">
                          <span>Explorer</span>
                          {msg.contextLabel && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>{msg.contextLabel}</span>
                            </>
                          )}
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">
                            {msg.timestamp}
                          </span>
                        </div>
                        <div className="max-w-[85%] sm:max-w-[75%] rounded-xl px-4 py-3 bg-[#D6AD60] text-[#080D19] text-sm sm:text-[15px] font-medium leading-relaxed">
                          {msg.content}
                        </div>
                      </div>
                    );
                  }

                  const prevUserMessage =
                    messages
                      .slice(0, idx)
                      .reverse()
                      .find((m) => m.role === 'user')?.content ??
                    'Historical Research Note';
                  const msgLoc = getLocationById(
                    msg.locationId ?? activeLocation.id
                  );
                  const msgEra = msg.era ?? activeEra;
                  const relatedDestinations = LOCATIONS.filter(
                    (loc) =>
                      loc.id !== msgLoc.id &&
                      (loc.eras.includes(msgEra) || loc.primaryEra === msgEra)
                  ).slice(0, 3);
                  const relatedPeriods = GLOBAL_TIMELINE_ERAS.filter((e) =>
                    msgLoc.eras.includes(e.id)
                  );
                  const isSaved = savedAnswerIds.has(msg.id);

                  return (
                    <article
                      key={msg.id}
                      className="flex flex-col items-start space-y-2"
                    >
                      <div className="w-full flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#A5A5A5]">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[#D6AD60] font-medium">
                            AI Historical Guide
                          </span>
                          {msg.contextLabel && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>{msg.contextLabel}</span>
                            </>
                          )}
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">
                            {msg.timestamp}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            onToggleSaveResearch(msg, prevUserMessage)
                          }
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded border text-[11px] font-medium transition-colors ${
                            isSaved
                              ? 'bg-[#D6AD60]/15 border-[#D6AD60]/50 text-[#D6AD60]'
                              : 'bg-[#111827] border-white/[0.1] text-[#A5A5A5] hover:text-[#F5F0E6]'
                          }`}
                        >
                          {isSaved ? (
                            <>
                              <BookmarkCheck className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Saved</span>
                            </>
                          ) : (
                            <>
                              <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Save Research</span>
                            </>
                          )}
                        </button>
                      </div>

                      <div className="w-full rounded-xl bg-[#111827] border border-white/[0.1] p-5 sm:p-6 space-y-5">
                        {msg.usedLocalFallback && (
                          <div className="rounded-lg bg-amber-950/40 border border-amber-400/35 px-3.5 py-2.5 text-xs text-amber-200 flex flex-wrap items-center justify-between gap-2">
                            <span className="font-semibold">
                              Offline Local Archive — Curated Data Only (Not a Live AI Response)
                            </span>
                            <span className="text-amber-300/90">
                              Matched from local heritage records
                            </span>
                          </div>
                        )}

                        {/* Historical Explanation (Markdown) */}
                        <MarkdownContent content={msg.content} />

                        {/* Evidence Classification & Sources */}
                        <div className="pt-4 border-t border-white/[0.08] space-y-4">
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="flex flex-wrap items-center gap-3">
                              {msg.evidenceLevel &&
                                msg.evidenceLevel !== 'mixed' && (
                                  <EvidenceTag level={msg.evidenceLevel} />
                                )}
                              {msg.evidenceLevel === 'mixed' && (
                                <span className="text-xs font-medium text-[#D6AD60]">
                                  Evidence: Mixed (Documented &amp; Estimated)
                                </span>
                              )}
                            </div>

                            {/* Agent Integration Execution Disclosure */}
                            <div className="text-[11px] text-[#A5A5A5] flex flex-wrap items-center gap-2">
                              <span>
                                Source Mode:{' '}
                                <span
                                  className={`font-medium ${
                                    msg.usedLocalFallback
                                      ? 'text-amber-300'
                                      : 'text-emerald-400'
                                  }`}
                                >
                                  {msg.usedLocalFallback
                                    ? 'Local Historical Archive (Offline · Live AI Not Executed)'
                                    : 'AI Historical Guide (/api/guide)'}
                                </span>
                              </span>
                              <span aria-hidden="true">·</span>
                              <button
                                type="button"
                                onClick={onOpenAgents}
                                className="text-[#D6AD60] hover:text-[#E3BE76] underline underline-offset-2"
                              >
                                Specialist Agents Standby (Agent Studio)
                              </button>
                            </div>
                          </div>

                          {/* Source References */}
                          {msg.sources && msg.sources.length > 0 && (
                            <div className="space-y-1.5">
                              <div className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#A5A5A5]">
                                Source References
                              </div>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                {msg.sources.map((src) => (
                                  <a
                                    key={src.url}
                                    href={src.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-[#080D19] hover:bg-[#172033] border border-white/[0.07] text-xs text-[#D6AD60] hover:text-[#E3BE76] transition-colors"
                                  >
                                    <span className="truncate">{src.title}</span>
                                    <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                                  </a>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Related Destinations & Related Historical Periods */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-white/[0.06]">
                            <div className="space-y-2">
                              <div className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#A5A5A5] flex items-center gap-1.5">
                                <Compass className="w-3.5 h-3.5 text-[#D6AD60]" aria-hidden="true" />
                                <span>Related Destinations</span>
                              </div>
                              <div className="flex flex-wrap gap-2">
                                <button
                                  type="button"
                                  onClick={() => onOpenDestination(msgLoc.id)}
                                  className="px-2.5 py-1 rounded bg-[#080D19] hover:bg-[#172033] border border-[#D6AD60]/40 text-xs text-[#D6AD60] transition-colors"
                                >
                                  {msgLoc.name} Dossier
                                </button>
                                {relatedDestinations.map((rel) => (
                                  <button
                                    key={rel.id}
                                    type="button"
                                    onClick={() => onSelectLocation(rel.id)}
                                    className="px-2.5 py-1 rounded bg-[#080D19] hover:bg-[#172033] border border-white/[0.08] text-xs text-[#F5F0E6]/85 hover:text-[#D6AD60] transition-colors"
                                  >
                                    {rel.name}
                                  </button>
                                ))}
                              </div>
                            </div>

                            <div className="space-y-2">
                              <div className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#A5A5A5] flex items-center gap-1.5">
                                <History className="w-3.5 h-3.5 text-[#D6AD60]" aria-hidden="true" />
                                <span>Related Historical Periods</span>
                              </div>
                              <div className="flex flex-wrap gap-2">
                                {relatedPeriods.map((period) => (
                                  <button
                                    key={period.id}
                                    type="button"
                                    onClick={() => onOpenTimeline(period.id)}
                                    className="px-2.5 py-1 rounded bg-[#080D19] hover:bg-[#172033] border border-white/[0.08] text-xs text-[#F5F0E6]/85 hover:text-[#D6AD60] transition-colors"
                                  >
                                    {period.name} ({period.years})
                                  </button>
                                ))}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}

                {/* Follow-up Question Suggestions */}
                {!isLoading && !error && followUpPrompts.length > 0 && (
                  <div className="pt-2 space-y-2">
                    <div className="text-xs font-medium text-[#A5A5A5] flex items-center gap-1.5">
                      <MessageSquare className="w-3.5 h-3.5 text-[#D6AD60]" aria-hidden="true" />
                      <span>Suggested Follow-up Questions</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {followUpPrompts.map((prompt) => (
                        <button
                          key={prompt}
                          type="button"
                          onClick={() => void onSendMessage(prompt)}
                          className="text-left px-3 py-2 rounded-lg bg-[#111827] hover:bg-[#172033] border border-white/[0.08] hover:border-[#D6AD60]/45 text-xs text-[#F5F0E6]/90 hover:text-[#D6AD60] transition-colors"
                        >
                          {prompt}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Loading Indicator */}
            {isLoading && (
              <div className="rounded-xl bg-[#111827] border border-[#D6AD60]/35 px-5 py-4 flex items-center gap-3 text-sm text-[#D6AD60]">
                <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
                <span>
                  Consulting historical records for {activeLocation.name} ({activeEra}) via <span className="font-mono">/api/guide</span>...
                </span>
              </div>
            )}

            {/* Explicit Error & HTTP 429 Rate-Limit Fallback Banner */}
            {error && (
              <div
                role="alert"
                className={`rounded-xl p-4 sm:p-5 space-y-3 text-sm ${
                  isRateLimited
                    ? 'bg-amber-950/45 border border-amber-400/45 text-amber-100'
                    : 'bg-red-950/60 border border-red-500/40 text-red-100'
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
                    <div
                      className={`font-semibold ${
                        isRateLimited ? 'text-amber-200' : 'text-red-200'
                      }`}
                    >
                      {isRateLimited
                        ? 'Live AI Rate Limit Reached (HTTP 429)'
                        : 'AI Guide Request Failed'}
                    </div>
                    <p
                      className={`text-xs leading-relaxed ${
                        isRateLimited ? 'text-amber-100/90' : 'text-red-200/90'
                      }`}
                    >
                      {error}
                    </p>
                    {isRateLimited && (
                      <p className="text-[11px] text-amber-200/80 leading-relaxed">
                        Automatic repeated API calls are paused to protect quota. You can search TIMECRAFT’s curated local historical archive offline immediately, or perform one controlled retry{cooldownSeconds > 0 ? ` once the ${cooldownSeconds}s cooldown finishes` : ''}.
                      </p>
                    )}
                  </div>
                </div>

                {lastFailedPrompt && (
                  <div className="flex flex-wrap items-center gap-2.5 pl-6">
                    <button
                      type="button"
                      disabled={
                        isLoading ||
                        cooldownSeconds > 0 ||
                        (isRateLimited && retryUsed)
                      }
                      onClick={() => void onRetryLastPrompt()}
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
                    <button
                      type="button"
                      disabled={isLoading}
                      onClick={onRunLocalArchiveSearch}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded bg-[#D6AD60] hover:bg-[#E3BE76] text-[#080D19] transition-colors"
                    >
                      <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Search Local Historical Archive Offline</span>
                    </button>
                  </div>
                )}
              </div>
            )}

            <div ref={scrollEndRef} />
          </div>
        </div>

        {/* Sticky Composer Bar */}
        <div className="border-t border-white/[0.08] bg-[#0B1120] px-4 sm:px-6 lg:px-8 py-4">
          <form
            onSubmit={handleSubmit}
            className="max-w-4xl mx-auto flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                offlineMode
                  ? `Search offline curated records for ${activeLocation.name}...`
                  : selectedMonument
                    ? `Ask a historical question about ${selectedMonument.name} (${activeLocation.name})...`
                    : `Ask a historical question about ${activeLocation.name} (${activeEra})...`
              }
              aria-label="Ask a historical research question"
              className="flex-1 min-w-0 min-h-[44px] bg-[#080D19] border border-white/[0.14] rounded-md px-4 py-2.5 text-sm text-[#F5F0E6] placeholder-[#A5A5A5]/70 focus:outline-none focus:border-[#D6AD60]"
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim() || (!offlineMode && cooldownSeconds > 0)}
              className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-md bg-[#D6AD60] hover:bg-[#E3BE76] text-[#080D19] text-sm font-semibold disabled:opacity-40 disabled:pointer-events-none transition-colors shrink-0"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>Researching...</span>
                </>
              ) : offlineMode ? (
                <>
                  <Send className="w-4 h-4" aria-hidden="true" />
                  <span>Search Archive</span>
                </>
              ) : cooldownSeconds > 0 ? (
                <span>Paused ({cooldownSeconds}s)</span>
              ) : (
                <>
                  <Send className="w-4 h-4" aria-hidden="true" />
                  <span>Send</span>
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
