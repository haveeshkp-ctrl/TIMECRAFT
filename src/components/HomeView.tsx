import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Clock,
  Compass,
  Cpu,
  FileText,
  History,
  Landmark,
  MessageSquare,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {
  GLOBAL_TIMELINE_ERAS,
  HERO_PHOTO,
  LOCATIONS,
  computeEvidenceSummary,
} from '../data/locations';
import type {
  EraName,
  LocationEntry,
  LocationId,
  PageRoute,
} from '../types/history';
import { ArchivalPhoto } from './ArchivalPhoto';

interface HomeViewProps {
  onExploreHistory: () => void;
  onSelectLocation: (id: LocationId) => void;
  onSelectEra: (era: EraName) => void;
  onNavigate: (route: PageRoute) => void;
  onOpenGuide: () => void;
  onAskGuide: (question: string, locationId?: LocationId) => void;
}

const FEATURED_PROMPTS: Array<{ label: string; locationId: LocationId }> = [
  {
    label: 'What archaeological evidence confirms the Sangam-era brick wharf at Poompuhar?',
    locationId: 'poompuhar',
  },
  {
    label: 'How was the 80-tonne monolithic granite capstone placed atop Thanjavur’s Sri Vimana?',
    locationId: 'thanjavur',
  },
  {
    label: 'Why do Keeladi’s AMS radiocarbon dates push Sangam literacy back to c. 6th century BCE?',
    locationId: 'keeladi',
  },
];

const AGENT_HIGHLIGHTS: Array<{
  title: string;
  status: 'Active' | 'Scheduled';
  roleSummary: string;
  Icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    title: 'AI Orchestrator',
    status: 'Active',
    roleSummary: 'Analyzes research requests, plans structured task graphs, and delegates work across specialist agents.',
    Icon: Cpu,
  },
  {
    title: 'Historical Research Agent',
    status: 'Active',
    roleSummary: 'Compiles primary Sangam texts, royal inscriptions, and excavated material artifact inventories.',
    Icon: BookOpen,
  },
  {
    title: 'Evidence Verification Agent',
    status: 'Active',
    roleSummary: 'Separates attested field archaeology from historical estimates and reconstruction hypotheses.',
    Icon: ShieldCheck,
  },
  {
    title: 'Timeline Research Agent',
    status: 'Active',
    roleSummary: 'Synthesizes dynastic transitions, regional continuity, and radiocarbon-dated chronological anchors.',
    Icon: History,
  },
  {
    title: 'Architecture Analysis Agent',
    status: 'Scheduled',
    roleSummary: 'Planned specialist module for stone masonry classification, temple vimana styles, and structural lineage.',
    Icon: Landmark,
  },
  {
    title: 'Report Generation Agent',
    status: 'Scheduled',
    roleSummary: 'Planned synthesis module to compile verified multi-agent findings into citable research dossiers.',
    Icon: FileText,
  },
];

export const HomeView: React.FC<HomeViewProps> = ({
  onExploreHistory,
  onSelectLocation,
  onSelectEra,
  onNavigate,
  onOpenGuide,
  onAskGuide,
}) => {
  const [heroFailed, setHeroFailed] = useState(false);

  const featured: LocationEntry[] = [
    LOCATIONS.find((l) => l.id === 'thanjavur')!,
    LOCATIONS.find((l) => l.id === 'poompuhar')!,
    LOCATIONS.find((l) => l.id === 'mahabalipuram')!,
    LOCATIONS.find((l) => l.id === 'hampi')!,
    LOCATIONS.find((l) => l.id === 'keeladi')!,
    LOCATIONS.find((l) => l.id === 'madurai')!,
  ];

  const evidenceTotals = computeEvidenceSummary(null);

  return (
    <div className="bg-[#080D19] text-[#F5F0E6]">
      {/* 1. Cinematic Hero Section */}
      <section className="relative overflow-hidden border-b border-white/[0.08] bg-[#080D19]">
        <div className="relative min-h-[540px] lg:min-h-[620px] flex items-end">
          {!heroFailed ? (
            <img
              src={HERO_PHOTO.src}
              alt={HERO_PHOTO.alt}
              loading="eager"
              referrerPolicy="no-referrer"
              onError={() => setHeroFailed(true)}
              className="absolute inset-0 w-full h-full object-cover object-center"
            />
          ) : (
            <div className="absolute inset-0 bg-[#111827]" />
          )}

          {/* Editorial Scrim for >= 4.5:1 contrast across luminance */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#080D19] via-[#080D19]/75 to-[#080D19]/30"
          />

          <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
            <div className="max-w-3xl space-y-5">
              <div className="text-xs font-medium tracking-[0.14em] text-[#D6AD60]">
                South Indian Historical & Archaeological Atlas
              </div>

              <h1
                style={{ textWrap: 'balance' }}
                className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold text-[#F5F0E6] leading-[1.08]"
              >
                Explore the Past. Discover Our Heritage.
              </h1>

              <p className="text-base sm:text-lg text-[#F5F0E6]/85 max-w-2xl leading-relaxed">
                TIMECRAFT pairs archival photography, regional cartography, and verified epigraphic scholarship across eight storied South Indian ports, temple capitals, and Sangam excavations—distinguishing documented remains from historical reconstruction.
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={onExploreHistory}
                  className="inline-flex items-center gap-2.5 px-6 py-3 text-sm font-semibold text-[#080D19] bg-[#D6AD60] hover:bg-[#E3BE76] rounded-md transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D6AD60]"
                >
                  <span>Explore History</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('timeline')}
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-[#F5F0E6] bg-[#111827]/90 hover:bg-[#192236] border border-white/15 rounded-md transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[#D6AD60]"
                >
                  <Clock className="w-4 h-4 text-[#D6AD60]" aria-hidden="true" />
                  <span>Browse Historical Eras</span>
                </button>
              </div>

              <div className="pt-3 text-xs text-[#A5A5A5]">
                Featured Plate:{' '}
                <a
                  href={HERO_PHOTO.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#D6AD60] hover:text-[#E3BE76] underline underline-offset-2"
                >
                  {HERO_PHOTO.caption}
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Featured Historical Destinations */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
          <div className="space-y-1.5">
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#F5F0E6]">
              Featured Historical Destinations
            </h2>
            <p className="text-sm sm:text-base text-[#A5A5A5] max-w-2xl leading-relaxed">
              Curated site dossiers uniting documented monuments, primary citations, and verified museum-grade photography.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('map')}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#D6AD60] hover:text-[#E3BE76] transition-colors focus-visible:outline-2 focus-visible:outline-[#D6AD60]"
          >
            <Compass className="w-4 h-4" aria-hidden="true" />
            <span>Open Interactive Map ({LOCATIONS.length} sites)</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {featured.map((loc) => (
            <article
              key={loc.id}
              className="group flex flex-col rounded-xl bg-[#111827] border border-white/[0.08] overflow-hidden hover:border-[#D6AD60]/45 hover:-translate-y-0.5 transition-all duration-200"
            >
              <div className="p-4 pb-0">
                <ArchivalPhoto
                  photo={loc.images[0]}
                  aspectClass="aspect-[16/10]"
                  compactAttribution
                  onOpenLightbox={() => onSelectLocation(loc.id)}
                />
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between gap-5">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#A5A5A5]">
                    <span className="text-[#D6AD60] font-medium">{loc.primaryEra}</span>
                    <span aria-hidden="true">·</span>
                    <span>{loc.region}</span>
                  </div>

                  <h3 className="mt-1.5 font-display text-2xl font-semibold text-[#F5F0E6] group-hover:text-[#D6AD60] transition-colors">
                    <button
                      type="button"
                      onClick={() => onSelectLocation(loc.id)}
                      className="text-left focus-visible:outline-2 focus-visible:outline-[#D6AD60]"
                    >
                      {loc.name}
                    </button>
                  </h3>
                  <div className="text-xs text-[#A5A5A5] mt-0.5">{loc.tamilName}</div>

                  <p className="mt-3 text-sm text-[#F5F0E6]/80 leading-relaxed line-clamp-3">
                    {loc.summary}
                  </p>
                </div>

                <div className="pt-3 border-t border-white/[0.07] flex items-center justify-between">
                  <span className="font-mono text-xs text-[#A5A5A5] tabular-nums">
                    {loc.monuments.length} documented features
                  </span>
                  <button
                    type="button"
                    onClick={() => onSelectLocation(loc.id)}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-[#D6AD60] hover:text-[#E3BE76] focus-visible:outline-2 focus-visible:outline-[#D6AD60]"
                  >
                    <span>Explore dossier</span>
                    <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 3. Historical Timeline Preview */}
      <section className="border-y border-white/[0.08] bg-[#111827]/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-1.5">
              <h2 className="font-display text-3xl font-semibold text-[#F5F0E6]">
                Historical Timeline Preview
              </h2>
              <p className="text-sm sm:text-base text-[#A5A5A5] max-w-2xl">
                Trace South Indian urbanism and stone architecture across six dynastic horizons, from Sangam brick ports to Vijayanagara and Nayak temple cities.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('timeline')}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#D6AD60] hover:text-[#E3BE76] transition-colors"
            >
              <span>Open Full Timeline</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
            {GLOBAL_TIMELINE_ERAS.map((era, index) => (
              <button
                key={era.id}
                type="button"
                onClick={() => onSelectEra(era.id)}
                className="text-left p-4 rounded-xl bg-[#080D19] hover:bg-[#111827] border border-white/[0.08] hover:border-[#D6AD60]/50 transition-all duration-150 group flex flex-col justify-between gap-3 focus-visible:outline-2 focus-visible:outline-[#D6AD60]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-[#A5A5A5]">
                    <span className="font-mono tabular-nums">
                      0{index + 1}
                    </span>
                    <span
                      aria-hidden="true"
                      style={{ backgroundColor: era.color }}
                      className="w-2.5 h-2.5 rounded-sm shrink-0"
                    />
                  </div>
                  <h3 className="mt-2 font-display text-xl font-semibold text-[#F5F0E6] group-hover:text-[#D6AD60] transition-colors">
                    {era.name}
                  </h3>
                  <div className="mt-0.5 font-mono text-[11px] text-[#D6AD60] tabular-nums">
                    {era.years}
                  </div>
                </div>
                <p className="text-xs text-[#A5A5A5] leading-relaxed line-clamp-3">
                  {era.overview}
                </p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 4. AI Guide Promotional Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 border-b border-white/[0.08]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-4">
            <div className="text-xs font-medium tracking-[0.12em] text-[#D6AD60]">
              Grounded Historical Dialogue
            </div>
            <h2
              style={{ textWrap: 'balance' }}
              className="font-display text-3xl sm:text-4xl font-semibold text-[#F5F0E6]"
            >
              Converse with the AI Historical Guide
            </h2>
            <p className="text-sm sm:text-base text-[#A5A5A5] max-w-xl leading-relaxed">
              Ask questions about any excavated wharf, temple vimana, or epigraphic record. The Guide answers strictly from curated sources, flags estimates openly, and switches seamlessly to local archive search when offline.
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={onOpenGuide}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#080D19] bg-[#D6AD60] hover:bg-[#E3BE76] rounded-md transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[#D6AD60]"
              >
                <MessageSquare className="w-4 h-4" aria-hidden="true" />
                <span>Launch AI Guide</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 rounded-xl bg-[#111827] border border-white/[0.08] p-6 space-y-3">
            <div className="text-xs font-medium text-[#D6AD60]">
              Sample Curated Inquiries
            </div>
            <div className="space-y-2.5">
              {FEATURED_PROMPTS.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => onAskGuide(item.label, item.locationId)}
                  className="w-full text-left p-3.5 rounded-lg bg-[#080D19] hover:bg-[#172033] border border-white/[0.08] hover:border-[#D6AD60]/45 transition-colors duration-150 flex items-center justify-between gap-3 group"
                >
                  <span className="text-sm text-[#F5F0E6]/90 group-hover:text-[#F5F0E6] leading-snug">
                    {item.label}
                  </span>
                  <ArrowRight className="w-4 h-4 text-[#D6AD60] shrink-0 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 5. Agent Studio Promotional Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="rounded-2xl bg-[#111827] border border-white/[0.08] p-6 sm:p-10 space-y-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="text-xs font-medium tracking-[0.12em] uppercase text-[#D6AD60]">
                Multi-Agent AI Research Platform
              </div>
              <h2
                style={{ textWrap: 'balance' }}
                className="font-display text-3xl sm:text-4xl font-semibold text-[#F5F0E6]"
              >
                Orchestrate Scholarly Verification in Agent Studio
              </h2>
              <p className="text-sm sm:text-base text-[#A5A5A5] leading-relaxed">
                Delegate historical research through the AI Orchestrator across {LOCATIONS.length} heritage sites—auditing {evidenceTotals.documented} documented, {evidenceTotals.estimated} estimated, and {evidenceTotals.speculative} speculative site features with explicit citations.
              </p>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('agents')}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-[#080D19] bg-[#D6AD60] hover:bg-[#E3BE76] rounded-md transition-colors duration-150 shrink-0 focus-visible:outline-2 focus-visible:outline-[#D6AD60]"
            >
              <Sparkles className="w-4 h-4" aria-hidden="true" />
              <span>Open Agent Studio</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {AGENT_HIGHLIGHTS.map(({ title, status, roleSummary, Icon }) => (
              <div
                key={title}
                className={`rounded-xl bg-[#080D19] p-5 space-y-2.5 border ${
                  status === 'Scheduled'
                    ? 'border-dashed border-white/[0.12]'
                    : 'border-white/[0.08]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <Icon
                    className={`w-5 h-5 ${
                      status === 'Scheduled' ? 'text-[#A5A5A5]' : 'text-[#D6AD60]'
                    }`}
                    aria-hidden="true"
                  />
                  <span
                    className={`text-xs font-medium ${
                      status === 'Active' ? 'text-emerald-400' : 'text-[#A5A5A5]'
                    }`}
                  >
                    {status}
                  </span>
                </div>
                <h3 className="font-display text-xl font-semibold text-[#F5F0E6]">
                  {title}
                </h3>
                <p className="text-xs text-[#A5A5A5] leading-relaxed">
                  {roleSummary}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
