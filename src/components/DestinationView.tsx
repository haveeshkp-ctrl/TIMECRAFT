import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Compass,
  ExternalLink,
  Landmark,
  Layers,
  MapPin,
  MessageSquare,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { LOCATIONS, computeEvidenceSummary } from '../data/locations';
import type {
  LocationEntry,
  LocationId,
  MonumentEntry,
  PhotoEntry,
} from '../types/history';
import { ArchivalPhoto, EvidenceTag } from './ArchivalPhoto';

interface DestinationViewProps {
  location: LocationEntry;
  selectedMonument: MonumentEntry | null;
  onSelectLocation: (id: LocationId) => void;
  onSelectMonument: (monument: MonumentEntry | null) => void;
  onBackToMap: () => void;
  onAskGuide: (monument?: MonumentEntry) => void;
  onOpenAgents: (monument?: MonumentEntry) => void;
}

export const DestinationView: React.FC<DestinationViewProps> = ({
  location,
  selectedMonument,
  onSelectLocation,
  onSelectMonument,
  onBackToMap,
  onAskGuide,
  onOpenAgents,
}) => {
  const [lightboxPhoto, setLightboxPhoto] = useState<PhotoEntry | null>(null);
  const evidenceSummary = computeEvidenceSummary(location);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxPhoto(null);
    };
    if (lightboxPhoto) {
      window.addEventListener('keydown', onKeyDown);
      return () => window.removeEventListener('keydown', onKeyDown);
    }
  }, [lightboxPhoto]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
      {/* Destination Switcher Strip */}
      <div className="flex flex-col gap-4 border-b border-white/[0.08] pb-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBackToMap}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#D6AD60] hover:text-[#E3BE76] focus-visible:outline-2 focus-visible:outline-[#D6AD60]"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to Explore History</span>
          </button>

          <div className="flex items-center gap-2 overflow-x-auto max-w-full pb-1">
            {LOCATIONS.map((loc) => {
              const active = loc.id === location.id;
              return (
                <button
                  key={loc.id}
                  type="button"
                  onClick={() => onSelectLocation(loc.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'bg-[#D6AD60] text-[#080D19] font-semibold'
                      : 'bg-[#111827] text-[#F5F0E6]/85 hover:text-[#F5F0E6] border border-white/[0.08]'
                  }`}
                >
                  {loc.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Title & Key Metadata */}
        <div className="pt-2 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-2 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#A5A5A5]">
              <span className="text-[#D6AD60] font-medium">{location.type}</span>
              <span aria-hidden="true">·</span>
              <span>{location.eras.join(' / ')}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                {location.coordinates[0].toFixed(3)}° N, {location.coordinates[1].toFixed(3)}° E
              </span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#F5F0E6]">
              {location.name}
            </h1>
            <div className="text-sm text-[#A5A5A5]">
              {location.tamilName} · {location.region} · {location.periodLabel}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onAskGuide(selectedMonument ?? undefined)}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#080D19] bg-[#D6AD60] hover:bg-[#E3BE76] rounded-md transition-colors"
            >
              <MessageSquare className="w-4 h-4" aria-hidden="true" />
              <span>Ask AI Guide</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenAgents(selectedMonument ?? undefined)}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-medium text-[#F5F0E6] bg-[#111827] hover:bg-[#192236] border border-white/[0.12] rounded-md transition-colors"
            >
              <Sparkles className="w-4 h-4 text-[#D6AD60]" aria-hidden="true" />
              <span>Analyze in Agent Studio</span>
            </button>
          </div>
        </div>
      </div>

      {/* Historical Overview & Evidence Classification Gazetteer */}
      {location.overview && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-4">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#F5F0E6]">
              Historical Overview
            </h2>
            <p className="text-base text-[#F5F0E6]/90 leading-relaxed max-w-prose">
              {location.overview}
            </p>
          </div>

          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-xl bg-[#111827] border border-white/[0.08] p-5 space-y-3">
              <div className="text-xs font-semibold tracking-wide text-[#D6AD60]">
                Site Gazetteer
              </div>
              <dl className="divide-y divide-white/[0.06] text-sm">
                <div className="py-2 flex justify-between gap-4">
                  <dt className="text-[#A5A5A5]">Region</dt>
                  <dd className="text-right text-[#F5F0E6]">{location.region}</dd>
                </div>
                <div className="py-2 flex justify-between gap-4">
                  <dt className="text-[#A5A5A5]">Primary Period</dt>
                  <dd className="text-right text-[#D6AD60] font-medium">{location.primaryEra}</dd>
                </div>
                <div className="py-2 flex justify-between gap-4">
                  <dt className="text-[#A5A5A5]">Span</dt>
                  <dd className="text-right text-[#F5F0E6]">{location.periodLabel}</dd>
                </div>
                <div className="py-2 flex justify-between gap-4">
                  <dt className="text-[#A5A5A5]">Coordinates</dt>
                  <dd className="text-right font-mono text-xs text-[#F5F0E6]/85 tabular-nums">
                    {location.coordinates[0].toFixed(4)}° N, {location.coordinates[1].toFixed(4)}° E
                  </dd>
                </div>
              </dl>
            </div>

            {/* Site-Wide Evidence Classification */}
            <div className="rounded-xl bg-[#111827] border border-white/[0.08] p-5 space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold tracking-wide text-[#D6AD60]">
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                <span>Evidence Classification</span>
              </div>
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="rounded-lg bg-[#080D19] p-3 border border-white/[0.06]">
                  <div className="font-mono text-xl font-semibold text-emerald-400 tabular-nums">
                    {evidenceSummary.documented}
                  </div>
                  <div className="text-[11px] text-[#A5A5A5] mt-0.5">Documented</div>
                </div>
                <div className="rounded-lg bg-[#080D19] p-3 border border-white/[0.06]">
                  <div className="font-mono text-xl font-semibold text-amber-300 tabular-nums">
                    {evidenceSummary.estimated}
                  </div>
                  <div className="text-[11px] text-[#A5A5A5] mt-0.5">Estimated</div>
                </div>
                <div className="rounded-lg bg-[#080D19] p-3 border border-white/[0.06]">
                  <div className="font-mono text-xl font-semibold text-sky-300 tabular-nums">
                    {evidenceSummary.speculative}
                  </div>
                  <div className="text-[11px] text-[#A5A5A5] mt-0.5">Speculative</div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Photo Gallery with Lightbox & Attribution */}
      {location.images.length > 0 && (
        <section className="space-y-5 pt-4 border-t border-white/[0.08]">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#F5F0E6]">
              Photograph Gallery & Attribution
            </h2>
            <p className="text-sm text-[#A5A5A5] mt-1">
              Click any verified photograph to enlarge with full Wikimedia Commons attribution, licence, and source record.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {location.images.map((img, idx) => (
              <ArchivalPhoto
                key={`${location.id}-img-${idx}`}
                photo={img}
                onOpenLightbox={(p) => setLightboxPhoto(p)}
              />
            ))}
          </div>
        </section>
      )}

      {/* Important Monuments with Evidence Badges */}
      {location.monuments.length > 0 && (
        <section className="space-y-5 pt-4 border-t border-white/[0.08]">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#F5F0E6] flex items-center gap-2.5">
              <Landmark className="w-6 h-6 text-[#D6AD60]" aria-hidden="true" />
              <span>Important Monuments & Excavated Features</span>
            </h2>
            <p className="text-sm text-[#A5A5A5] mt-1">
              Each monument records whether its form is physically documented, estimated from archaeological context, or a speculative reconstruction.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {location.monuments.map((m) => {
              const isSelected = selectedMonument?.id === m.id;
              return (
                <div
                  key={m.id}
                  className={`rounded-xl p-5 border transition-colors flex flex-col justify-between gap-4 ${
                    isSelected
                      ? 'bg-[#172033] border-[#D6AD60]/60'
                      : 'bg-[#111827] border-white/[0.08]'
                  }`}
                >
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <EvidenceTag level={m.evidence} />
                      {m.coordinates && (
                        <span className="font-mono text-[11px] text-[#A5A5A5] tabular-nums inline-flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-[#D6AD60]" aria-hidden="true" />
                          {m.coordinates[0].toFixed(4)}° N, {m.coordinates[1].toFixed(4)}° E
                        </span>
                      )}
                    </div>

                    <h3 className="font-display text-xl font-semibold text-[#F5F0E6]">
                      {m.name}
                    </h3>
                    <p className="text-sm text-[#F5F0E6]/85 leading-relaxed">
                      {m.description}
                    </p>
                    {m.sourceNote && (
                      <div className="text-xs text-[#A5A5A5]">
                        Basis: {m.sourceNote}
                      </div>
                    )}
                  </div>

                  <div className="pt-3 border-t border-white/[0.07] flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        onSelectMonument(m);
                        onAskGuide(m);
                      }}
                      className="text-xs font-semibold text-[#D6AD60] hover:text-[#E3BE76]"
                    >
                      Ask AI Guide about this monument
                    </button>
                    <span aria-hidden="true" className="text-white/20">·</span>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectMonument(m);
                        onOpenAgents(m);
                      }}
                      className="text-xs font-medium text-[#F5F0E6]/85 hover:text-[#F5F0E6]"
                    >
                      Run 4-Agent Verification
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Historical Significance & Architecture */}
      {(location.significance || location.architecture) && (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-white/[0.08]">
          {location.significance && (
            <div className="rounded-xl bg-[#111827] border border-white/[0.08] p-6 space-y-3">
              <h2 className="font-display text-2xl font-semibold text-[#F5F0E6] flex items-center gap-2">
                <Compass className="w-5 h-5 text-[#D6AD60]" aria-hidden="true" />
                <span>Historical Significance</span>
              </h2>
              <p className="text-sm sm:text-base text-[#F5F0E6]/85 leading-relaxed">
                {location.significance}
              </p>
            </div>
          )}

          {location.architecture && (
            <div className="rounded-xl bg-[#111827] border border-white/[0.08] p-6 space-y-3">
              <h2 className="font-display text-2xl font-semibold text-[#F5F0E6] flex items-center gap-2">
                <Layers className="w-5 h-5 text-[#D6AD60]" aria-hidden="true" />
                <span>Architecture & Materials</span>
              </h2>
              <p className="text-sm sm:text-base text-[#F5F0E6]/85 leading-relaxed">
                {location.architecture}
              </p>
            </div>
          )}
        </section>
      )}

      {/* Per-Place Historical Timeline */}
      {location.timeline.length > 0 && (
        <section className="space-y-5 pt-4 border-t border-white/[0.08]">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#F5F0E6]">
            Historical Timeline
          </h2>

          <div className="divide-y divide-white/[0.07] rounded-xl bg-[#111827] border border-white/[0.08]">
            {location.timeline.map((item, idx) => (
              <div
                key={`${item.years}-${idx}`}
                className="p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-4 items-baseline"
              >
                <div className="sm:col-span-3 font-mono text-xs font-medium text-[#D6AD60] tabular-nums">
                  {item.years}
                </div>
                <div className="sm:col-span-2 text-xs font-medium text-[#A5A5A5]">
                  {item.era}
                </div>
                <div className="sm:col-span-7 text-sm text-[#F5F0E6]/90 leading-relaxed">
                  {item.event}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Sources & References */}
      {location.sources.length > 0 && (
        <section className="space-y-4 pt-4 border-t border-white/[0.08]">
          <h2 className="font-display text-2xl font-semibold text-[#F5F0E6] flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#D6AD60]" aria-hidden="true" />
            <span>Sources & References</span>
          </h2>
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {location.sources.map((src) => (
              <li key={src.title}>
                <a
                  href={src.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between gap-3 p-4 rounded-lg bg-[#111827] hover:bg-[#172033] border border-white/[0.08] text-sm text-[#F5F0E6]/90 hover:text-[#D6AD60] transition-colors"
                >
                  <span>{src.title}</span>
                  <ExternalLink className="w-4 h-4 text-[#D6AD60] shrink-0" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Photo Lightbox Modal */}
      {lightboxPhoto && lightboxPhoto.src && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lightboxPhoto.alt}
          onClick={() => setLightboxPhoto(null)}
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4 sm:p-8"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-4xl w-full bg-[#111827] border border-white/[0.14] rounded-xl overflow-hidden shadow-2xl"
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.08]">
              <span className="text-xs font-medium text-[#D6AD60]">
                Archival Lightbox
              </span>
              <button
                type="button"
                onClick={() => setLightboxPhoto(null)}
                aria-label="Close photograph lightbox"
                className="p-1.5 rounded text-[#A5A5A5] hover:text-[#F5F0E6]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="bg-[#080D19] flex items-center justify-center max-h-[68vh] overflow-hidden">
              <img
                src={lightboxPhoto.src}
                alt={lightboxPhoto.alt}
                referrerPolicy="no-referrer"
                className="max-h-[68vh] w-auto object-contain"
              />
            </div>
            <div className="p-4 space-y-1.5 text-xs border-t border-white/[0.08]">
              <p className="text-sm text-[#F5F0E6]">{lightboxPhoto.caption}</p>
              <div className="flex flex-wrap items-center gap-2 text-[#A5A5A5]">
                <span>Credit: {lightboxPhoto.credit}</span>
                <span aria-hidden="true">·</span>
                <span>Licence: {lightboxPhoto.licence}</span>
                {lightboxPhoto.sourceUrl && (
                  <>
                    <span aria-hidden="true">·</span>
                    <a
                      href={lightboxPhoto.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[#D6AD60] hover:text-[#E3BE76] underline"
                    >
                      <span>View Wikimedia Commons Source</span>
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </a>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
