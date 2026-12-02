import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Crown,
  ExternalLink,
  Landmark,
  Layers,
  MapPin,
  X,
} from 'lucide-react';
import {
  GLOBAL_TIMELINE_ERAS,
  LOCATIONS,
  getPeriodPhotos,
} from '../data/locations';
import type {
  EraName,
  LocationEntry,
  LocationId,
  MonumentEntry,
  PhotoEntry,
} from '../types/history';
import { ArchivalPhoto, EvidenceTag } from './ArchivalPhoto';

interface GlobalTimelineViewProps {
  selectedEra: EraName;
  onSelectEra: (era: EraName) => void;
  onOpenDestination: (id: LocationId) => void;
}

export const GlobalTimelineView: React.FC<GlobalTimelineViewProps> = ({
  selectedEra,
  onSelectEra,
  onOpenDestination,
}) => {
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [lightboxPhoto, setLightboxPhoto] = useState<PhotoEntry | null>(null);

  const activeEraObj = useMemo(
    () =>
      GLOBAL_TIMELINE_ERAS.find((e) => e.id === selectedEra) ??
      GLOBAL_TIMELINE_ERAS[0],
    [selectedEra]
  );

  const matchingLocations = useMemo(
    () => LOCATIONS.filter((loc) => loc.eras.includes(selectedEra)),
    [selectedEra]
  );

  const periodMonuments = useMemo(() => {
    const items: Array<{ location: LocationEntry; monument: MonumentEntry }> = [];
    for (const loc of LOCATIONS) {
      for (const m of loc.monuments) {
        if (m.era === selectedEra) {
          items.push({ location: loc, monument: m });
        }
      }
    }
    return items;
  }, [selectedEra]);

  const periodPhotos = useMemo(() => getPeriodPhotos(selectedEra), [selectedEra]);

  useEffect(() => {
    if (!lightboxPhoto) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxPhoto(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxPhoto]);

  const handleKeyDown = (e: React.KeyboardEvent, idx: number) => {
    const count = GLOBAL_TIMELINE_ERAS.length;
    let nextIdx = -1;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % count;
    else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + count) % count;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = count - 1;

    if (nextIdx >= 0) {
      e.preventDefault();
      onSelectEra(GLOBAL_TIMELINE_ERAS[nextIdx].id);
      tabRefs.current[nextIdx]?.focus();
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      {/* Header */}
      <div className="border-b border-white/[0.08] pb-6 space-y-2">
        <div className="text-xs font-medium tracking-[0.14em] uppercase text-[#D6AD60]">
          Chronological Horizon
        </div>
        <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#F5F0E6]">
          South Indian Historical Timeline
        </h1>
        <p className="text-sm sm:text-base text-[#A5A5A5] max-w-3xl leading-relaxed">
          Explore six distinct eras from Sangam brick ports to Vijayanagara and Nayak temple cities. Approximate ranges are marked clearly, and monuments are separated strictly by architectural period.
        </p>
      </div>

      {/* Horizontal Interactive Timeline Rail with Gold Markers */}
      <section aria-label="Historical Timeline Controls" className="relative">
        {/* Horizontal Gold Track Line (Desktop) */}
        <div
          aria-hidden="true"
          className="hidden lg:block absolute left-8 right-8 top-[27px] h-[2px] bg-gradient-to-r from-[#D6AD60]/25 via-[#D6AD60]/70 to-[#D6AD60]/25 pointer-events-none"
        />

        <div
          role="tablist"
          aria-label="Historical Periods"
          className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5 relative z-10"
        >
          {GLOBAL_TIMELINE_ERAS.map((era, idx) => {
            const active = era.id === selectedEra;
            return (
              <button
                key={era.id}
                ref={(el) => {
                  tabRefs.current[idx] = el;
                }}
                type="button"
                role="tab"
                aria-selected={active}
                tabIndex={active ? 0 : -1}
                onClick={() => onSelectEra(era.id)}
                onKeyDown={(e) => handleKeyDown(e, idx)}
                className={`text-left rounded-xl p-4 border transition-all duration-200 focus-visible:outline-2 focus-visible:outline-[#D6AD60] ${
                  active
                    ? 'bg-[#111827] border-[#D6AD60] shadow-lg'
                    : 'bg-[#080D19] border-white/[0.1] hover:border-[#D6AD60]/45 hover:bg-[#111827]/70'
                }`}
              >
                {/* Gold Chronological Node Marker */}
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span
                    className={`w-3.5 h-3.5 rounded-full border-2 transition-colors ${
                      active
                        ? 'bg-[#D6AD60] border-[#F5F0E6]'
                        : 'bg-[#080D19] border-[#D6AD60]/60'
                    }`}
                    aria-hidden="true"
                  />
                  <span className="font-mono text-[11px] text-[#A5A5A5] tabular-nums">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                </div>

                <div
                  className={`font-display text-xl font-semibold transition-colors ${
                    active ? 'text-[#D6AD60]' : 'text-[#F5F0E6]'
                  }`}
                >
                  {era.name} Period
                </div>

                <div className="mt-1 font-mono text-[11px] text-[#A5A5A5] tabular-nums">
                  {era.years}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Active Period Dossier */}
      <div
        role="tabpanel"
        aria-label={`${activeEraObj.name} Period Dossier`}
        className="space-y-12 transition-opacity duration-200"
      >
        {/* Overview, Major Dynasties & Architectural Signature */}
        <section className="rounded-xl bg-[#111827] border border-white/[0.1] p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 space-y-5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#A5A5A5]">
              <span className="font-mono text-[#D6AD60] tabular-nums">
                {activeEraObj.years}
              </span>
              <span aria-hidden="true">·</span>
              <span>{activeEraObj.tamilName}</span>
            </div>

            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#F5F0E6]">
              {activeEraObj.name} Period
            </h2>

            <p className="text-base text-[#F5F0E6]/90 leading-relaxed max-w-prose">
              {activeEraObj.overview}
            </p>

            {/* Major Dynasties */}
            <div className="pt-4 border-t border-white/[0.08] space-y-2">
              <div className="text-xs font-semibold text-[#D6AD60] flex items-center gap-1.5">
                <Crown className="w-4 h-4" aria-hidden="true" />
                <span>Major Dynasties</span>
              </div>
              <ul className="space-y-1 text-sm text-[#F5F0E6]/85">
                {activeEraObj.majorDynasties.map((dyn) => (
                  <li key={dyn}>• {dyn}</li>
                ))}
              </ul>
            </div>

            {/* Architectural Signature */}
            <div className="pt-4 border-t border-white/[0.08] space-y-2">
              <div className="text-xs font-semibold text-[#D6AD60] flex items-center gap-1.5">
                <Layers className="w-4 h-4" aria-hidden="true" />
                <span>Period Architectural Signature</span>
              </div>
              <p className="text-sm text-[#A5A5A5] leading-relaxed">
                {activeEraObj.architecturalSignature}
              </p>
            </div>
          </div>

          {/* Important Historical Developments (Documented vs Estimated) */}
          <div className="lg:col-span-5 rounded-xl bg-[#080D19] border border-white/[0.08] p-5 sm:p-6 space-y-4">
            <h3 className="text-xs font-semibold tracking-[0.08em] uppercase text-[#D6AD60]">
              Historical Developments & Evidence
            </h3>
            <div className="space-y-4 divide-y divide-white/[0.07]">
              {activeEraObj.developments.map((dev, idx) => (
                <div key={idx} className={idx > 0 ? 'pt-4 space-y-2' : 'space-y-2'}>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs text-[#A5A5A5] tabular-nums">
                      0{idx + 1}
                    </span>
                    <EvidenceTag level={dev.evidence} />
                  </div>
                  <p className="text-sm text-[#F5F0E6]/90 leading-relaxed">
                    {dev.text}
                  </p>
                  {dev.basis && (
                    <div className="text-xs text-[#A5A5A5]">
                      Basis: {dev.basis}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Period-Specific Photographs */}
        {periodPhotos.length > 0 && (
          <section className="space-y-5">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#F5F0E6]">
                Archival Photographs — {activeEraObj.name} Period
              </h2>
              <p className="text-sm text-[#A5A5A5] mt-1">
                Verified photographs documenting architectural remains specifically from the {activeEraObj.name} horizon. Click any plate to enlarge.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {periodPhotos.map((photo, idx) => (
                <ArchivalPhoto
                  key={`${selectedEra}-photo-${idx}`}
                  photo={photo}
                  onOpenLightbox={(p) => setLightboxPhoto(p)}
                />
              ))}
            </div>
          </section>
        )}

        {/* Important Monuments Built in This Period */}
        {periodMonuments.length > 0 && (
          <section className="space-y-5 pt-4 border-t border-white/[0.08]">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#F5F0E6] flex items-center gap-2.5">
                <Landmark className="w-6 h-6 text-[#D6AD60]" aria-hidden="true" />
                <span>Important Monuments ({activeEraObj.name} Period)</span>
              </h2>
              <p className="text-sm text-[#A5A5A5] mt-1">
                Monuments and excavated structures strictly attributed to the {activeEraObj.name} chronological phase.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {periodMonuments.map(({ location, monument }) => (
                <article
                  key={monument.id}
                  className="rounded-xl bg-[#111827] border border-white/[0.08] p-5 flex flex-col justify-between gap-4 hover:border-[#D6AD60]/40 transition-colors"
                >
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs text-[#D6AD60] font-medium">
                        <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{location.name}</span>
                      </span>
                      <EvidenceTag level={monument.evidence} />
                    </div>

                    <h3 className="font-display text-xl font-semibold text-[#F5F0E6]">
                      {monument.name}
                    </h3>
                    <p className="text-sm text-[#F5F0E6]/85 leading-relaxed">
                      {monument.description}
                    </p>
                    {monument.sourceNote && (
                      <div className="text-xs text-[#A5A5A5]">
                        Reference: {monument.sourceNote}
                      </div>
                    )}
                  </div>

                  <div className="pt-3 border-t border-white/[0.07] flex justify-end">
                    <button
                      type="button"
                      onClick={() => onOpenDestination(location.id)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D6AD60] hover:text-[#E3BE76]"
                    >
                      <span>View in {location.name} Dossier</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* Related Historical Destinations */}
        <section className="space-y-5 pt-4 border-t border-white/[0.08]">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#F5F0E6]">
              Related Historical Destinations ({matchingLocations.length})
            </h2>
            <p className="text-sm text-[#A5A5A5] mt-1">
              Heritage sites preserving major archaeological or monumental layers from the {activeEraObj.name} period.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {matchingLocations.map((loc) => {
              const eraEvents = loc.timeline.filter((t) => t.era === selectedEra);
              return (
                <article
                  key={loc.id}
                  className="rounded-xl bg-[#111827] border border-white/[0.08] p-5 space-y-4 flex flex-col justify-between hover:border-[#D6AD60]/45 transition-colors"
                >
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                      <div className="sm:col-span-5">
                        <ArchivalPhoto
                          photo={loc.images[0]}
                          aspectClass="aspect-[4/3]"
                          compactAttribution
                          onOpenLightbox={() => onOpenDestination(loc.id)}
                        />
                      </div>
                      <div className="sm:col-span-7 space-y-1.5">
                        <div className="text-xs text-[#A5A5A5]">{loc.region}</div>
                        <h3 className="font-display text-2xl font-semibold text-[#F5F0E6]">
                          {loc.name}
                        </h3>
                        <p className="text-sm text-[#F5F0E6]/80 leading-relaxed line-clamp-3">
                          {loc.summary}
                        </p>
                      </div>
                    </div>

                    {eraEvents.length > 0 && (
                      <div className="pt-3 border-t border-white/[0.07] space-y-1.5">
                        <div className="text-xs font-medium text-[#D6AD60]">
                          {selectedEra} Events at {loc.name}
                        </div>
                        {eraEvents.map((ev, i) => (
                          <div key={i} className="text-xs text-[#F5F0E6]/85 leading-relaxed">
                            <span className="font-mono text-[#A5A5A5] tabular-nums mr-2">
                              {ev.years}:
                            </span>
                            <span>{ev.event}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="pt-3 border-t border-white/[0.07] flex items-center justify-between">
                    <span className="font-mono text-xs text-[#A5A5A5] tabular-nums">
                      {loc.periodLabel}
                    </span>
                    <button
                      type="button"
                      onClick={() => onOpenDestination(loc.id)}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#D6AD60] hover:text-[#E3BE76] shrink-0"
                    >
                      <span>Explore Details</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Period Sources & References */}
        {activeEraObj.sources.length > 0 && (
          <section className="space-y-4 pt-4 border-t border-white/[0.08]">
            <h2 className="font-display text-2xl font-semibold text-[#F5F0E6] flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-[#D6AD60]" aria-hidden="true" />
              <span>Period Sources & References</span>
            </h2>
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {activeEraObj.sources.map((src) => (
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
      </div>

      {/* Period Photograph Lightbox */}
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
                {activeEraObj.name} Period Archival Plate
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
