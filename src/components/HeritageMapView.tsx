import React, { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import {
  AlertTriangle,
  ArrowRight,
  LayoutGrid,
  Map as MapIcon,
  MapPin,
  Search,
  X,
} from 'lucide-react';
import { GLOBAL_TIMELINE_ERAS, LOCATIONS, getEraColor } from '../data/locations';
import type { EraName, LocationEntry, LocationId } from '../types/history';
import { ArchivalPhoto } from './ArchivalPhoto';

interface HeritageMapViewProps {
  onOpenDestination: (id: LocationId) => void;
}

type LocationTypeFilter =
  | 'all'
  | 'archaeology-port'
  | 'temple-heritage'
  | 'imperial-capital';

const LOCATION_TYPE_OPTIONS: Array<{ id: LocationTypeFilter; label: string }> = [
  { id: 'all', label: 'All Location Types' },
  { id: 'temple-heritage', label: 'Temples & Sacred Architecture' },
  { id: 'archaeology-port', label: 'Ports & Excavations' },
  { id: 'imperial-capital', label: 'Imperial Capitals' },
];

function classifyLocationType(loc: LocationEntry): LocationTypeFilter[] {
  const lower = `${loc.type} ${loc.summary}`.toLowerCase();
  const categories: LocationTypeFilter[] = [];
  if (lower.includes('temple') || lower.includes('monolithic') || lower.includes('rock-cut')) {
    categories.push('temple-heritage');
  }
  if (lower.includes('port') || lower.includes('excavation') || lower.includes('archaeological')) {
    categories.push('archaeology-port');
  }
  if (lower.includes('capital')) {
    categories.push('imperial-capital');
  }
  return categories;
}

const DESTINATION_TAGLINES: Record<LocationId, string> = {
  poompuhar: 'Ancient Tamil port city',
  thanjavur: 'Brihadisvara Temple and Chola heritage',
  mahabalipuram: 'Pallava rock-cut architecture',
  madurai: 'Meenakshi Amman Temple and Pandya heritage',
  'gangaikonda-cholapuram': 'Chola capital',
  hampi: 'Vijayanagara heritage',
  keeladi: 'Sangam-era archaeological settlement',
  kanchipuram: 'Ancient temple city',
};

export const HeritageMapView: React.FC<HeritageMapViewProps> = ({
  onOpenDestination,
}) => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);

  const [viewMode, setViewMode] = useState<'grid' | 'map'>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedEra, setSelectedEra] = useState<'all' | EraName>('all');
  const [selectedType, setSelectedType] = useState<LocationTypeFilter>('all');
  const [activeLoc, setActiveLoc] = useState<LocationEntry>(LOCATIONS[0]);
  const [useSvgFallback, setUseSvgFallback] = useState(false);

  const filteredLocations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return LOCATIONS.filter((loc) => {
      const nameOk =
        !q ||
        loc.name.toLowerCase().includes(q) ||
        loc.tamilName.toLowerCase().includes(q) ||
        loc.region.toLowerCase().includes(q) ||
        DESTINATION_TAGLINES[loc.id].toLowerCase().includes(q);
      const eraOk = selectedEra === 'all' || loc.eras.includes(selectedEra);
      const typeOk =
        selectedType === 'all' || classifyLocationType(loc).includes(selectedType);
      return nameOk && eraOk && typeOk;
    });
  }, [searchQuery, selectedEra, selectedType]);

  // Keep activeLoc synced to filter results
  useEffect(() => {
    if (
      filteredLocations.length > 0 &&
      !filteredLocations.some((l) => l.id === activeLoc.id)
    ) {
      setActiveLoc(filteredLocations[0]);
    }
  }, [filteredLocations, activeLoc.id]);

  // Initialize Leaflet Map only when Map View is active
  useEffect(() => {
    if (viewMode !== 'map' || useSvgFallback || !mapContainerRef.current) return;

    try {
      const map = L.map(mapContainerRef.current, {
        center: [12.1, 78.6],
        zoom: 6,
        minZoom: 5,
        maxZoom: 14,
        scrollWheelZoom: true,
      });

      const tiles = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 18,
      });
      tiles.addTo(map);

      const group = L.layerGroup().addTo(map);
      mapInstanceRef.current = map;
      layerGroupRef.current = group;

      return () => {
        map.remove();
        mapInstanceRef.current = null;
        layerGroupRef.current = null;
      };
    } catch {
      setUseSvgFallback(true);
    }
  }, [viewMode, useSvgFallback]);

  // Update color-coded markers on map
  useEffect(() => {
    const map = mapInstanceRef.current;
    const group = layerGroupRef.current;
    if (viewMode !== 'map' || !map || !group || useSvgFallback) return;

    group.clearLayers();
    filteredLocations.forEach((loc) => {
      const color = getEraColor(loc.primaryEra);
      const isSelected = loc.id === activeLoc.id;
      const marker = L.circleMarker(loc.coordinates, {
        radius: isSelected ? 11 : 8,
        color: '#F5F0E6',
        weight: isSelected ? 2.5 : 1.5,
        fillColor: color,
        fillOpacity: 0.92,
      });

      marker.bindTooltip(`${loc.name} (${loc.primaryEra})`, {
        direction: 'top',
        offset: [0, -8],
      });

      marker.on('click', () => {
        setActiveLoc(loc);
        map.panTo(loc.coordinates, { animate: true });
      });

      marker.addTo(group);
    });
  }, [viewMode, filteredLocations, activeLoc.id, useSvgFallback]);

  const projectSvg = ([lat, lng]: [number, number]): [number, number] => {
    const x = ((lng - 75.2) / (81.2 - 75.2)) * 520;
    const y = ((16.4 - lat) / (16.4 - 8.0)) * 540;
    return [x, y];
  };

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedEra('all');
    setSelectedType('all');
  };

  const hasActiveFilters =
    searchQuery.trim() !== '' || selectedEra !== 'all' || selectedType !== 'all';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header & View Mode Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-white/[0.08] pb-6">
        <div className="space-y-1.5">
          <div className="text-xs font-medium tracking-[0.14em] uppercase text-[#D6AD60]">
            South Indian Heritage Archive
          </div>
          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#F5F0E6]">
            Explore History
          </h1>
          <p className="text-sm sm:text-base text-[#A5A5A5] max-w-2xl leading-relaxed">
            Browse all eight archaeological excavations, maritime ports, and monumental temple cities across South India by name, historical era, or site classification.
          </p>
        </div>

        {/* Directory vs Interactive Map Segmented Control */}
        <div
          role="group"
          aria-label="Explore display mode"
          className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#111827] border border-white/[0.1] shrink-0 self-start lg:self-auto"
        >
          <button
            type="button"
            onClick={() => setViewMode('grid')}
            className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              viewMode === 'grid'
                ? 'bg-[#D6AD60] text-[#080D19] font-semibold'
                : 'text-[#A5A5A5] hover:text-[#F5F0E6]'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Destinations ({filteredLocations.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('map')}
            className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              viewMode === 'map'
                ? 'bg-[#D6AD60] text-[#080D19] font-semibold'
                : 'text-[#A5A5A5] hover:text-[#F5F0E6]'
            }`}
          >
            <MapIcon className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Interactive Map</span>
          </button>
        </div>
      </div>

      {/* Search & Filter Controls */}
      <section
        aria-label="Search and filter heritage destinations"
        className="rounded-xl bg-[#111827] border border-white/[0.08] p-4 sm:p-5 space-y-4"
      >
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          {/* Search by name */}
          <div className="md:col-span-5 relative">
            <Search
              className="w-4 h-4 text-[#A5A5A5] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search destinations by name (e.g., Hampi, Keeladi)..."
              aria-label="Search destinations by name"
              className="w-full bg-[#080D19] border border-white/[0.12] rounded-md pl-10 pr-9 py-2.5 text-sm text-[#F5F0E6] placeholder-[#A5A5A5]/70 focus:outline-none focus:border-[#D6AD60]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search query"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#A5A5A5] hover:text-[#F5F0E6]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Filter by Location Type */}
          <div className="md:col-span-4">
            <select
              aria-label="Filter by location type"
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value as LocationTypeFilter)}
              className="w-full bg-[#080D19] border border-white/[0.12] rounded-md px-3.5 py-2.5 text-sm text-[#F5F0E6] focus:outline-none focus:border-[#D6AD60]"
            >
              {LOCATION_TYPE_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* Result Count + Clear Filters */}
          <div className="md:col-span-3 flex items-center justify-between md:justify-end gap-3 text-xs">
            <span className="font-mono text-[#A5A5A5] tabular-nums">
              Showing {filteredLocations.length} of {LOCATIONS.length} sites
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="text-[#D6AD60] hover:text-[#E3BE76] font-medium underline underline-offset-2 whitespace-nowrap"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Filter by Historical Period */}
        <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-white/[0.07]">
          <span className="text-xs font-medium text-[#A5A5A5] mr-1">
            Historical Period:
          </span>
          <button
            type="button"
            onClick={() => setSelectedEra('all')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              selectedEra === 'all'
                ? 'bg-[#D6AD60] text-[#080D19] font-semibold'
                : 'bg-[#080D19] text-[#F5F0E6]/85 hover:bg-white/[0.06]'
            }`}
          >
            All Periods
          </button>
          {GLOBAL_TIMELINE_ERAS.map((era) => {
            const active = selectedEra === era.id;
            return (
              <button
                key={era.id}
                type="button"
                onClick={() => setSelectedEra(era.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#D6AD60]/20 border border-[#D6AD60]/70 text-[#D6AD60]'
                    : 'bg-[#080D19] text-[#F5F0E6]/85 hover:bg-white/[0.06]'
                }`}
              >
                <span
                  aria-hidden="true"
                  style={{ backgroundColor: era.color }}
                  className="w-2 h-2 rounded-sm shrink-0"
                />
                <span>{era.name}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Empty State */}
      {filteredLocations.length === 0 ? (
        <div className="rounded-xl bg-[#111827] border border-white/[0.08] py-16 px-6 text-center space-y-3">
          <p className="font-display text-2xl text-[#F5F0E6]">
            No destinations match your current filters
          </p>
          <p className="text-sm text-[#A5A5A5]">
            Adjust your search term, historical period, or location type filter to view the heritage sites.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-2 inline-flex items-center px-4 py-2 text-xs font-semibold text-[#080D19] bg-[#D6AD60] hover:bg-[#E3BE76] rounded-md transition-colors"
          >
            Show all {LOCATIONS.length} destinations
          </button>
        </div>
      ) : viewMode === 'grid' ? (
        /* Responsive 8-Destination Grid */
        <section aria-label="Heritage destinations directory">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredLocations.map((loc) => (
              <article
                key={loc.id}
                className="group flex flex-col rounded-xl bg-[#111827] border border-white/[0.08] overflow-hidden hover:border-[#D6AD60]/50 hover:-translate-y-0.5 transition-all duration-200"
              >
                <div className="p-3.5 pb-0">
                  <ArchivalPhoto
                    photo={loc.images[0]}
                    aspectClass="aspect-[16/10]"
                    compactAttribution
                    onOpenLightbox={() => onOpenDestination(loc.id)}
                  />
                </div>

                <div className="p-4 pt-3.5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#A5A5A5]">
                      <span className="text-[#D6AD60] font-medium">
                        {loc.primaryEra}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{loc.region.split(',')[0]}</span>
                    </div>

                    <h2 className="font-display text-2xl font-semibold text-[#F5F0E6] group-hover:text-[#D6AD60] transition-colors">
                      <button
                        type="button"
                        onClick={() => onOpenDestination(loc.id)}
                        className="text-left focus-visible:outline-2 focus-visible:outline-[#D6AD60]"
                      >
                        {loc.name}
                      </button>
                    </h2>

                    <div className="text-xs font-medium text-[#F5F0E6]/85">
                      {DESTINATION_TAGLINES[loc.id]}
                    </div>

                    <div className="font-mono text-[11px] text-[#A5A5A5] tabular-nums">
                      {loc.periodLabel}
                    </div>

                    <p className="pt-1 text-xs text-[#A5A5A5] leading-relaxed line-clamp-3">
                      {loc.summary}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-white/[0.07] flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] text-[#A5A5A5] tabular-nums">
                      {loc.monuments.length} features
                    </span>
                    <button
                      type="button"
                      onClick={() => onOpenDestination(loc.id)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D6AD60] hover:text-[#E3BE76] focus-visible:outline-2 focus-visible:outline-[#D6AD60]"
                    >
                      <span>Explore Details</span>
                      <ArrowRight
                        className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      ) : (
        /* Interactive Leaflet + OSM / SVG Map Split */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 rounded-xl overflow-hidden border border-white/[0.1] bg-[#111827]">
            <div className="px-4 py-2.5 border-b border-white/[0.08] flex items-center justify-between text-xs text-[#A5A5A5]">
              <span>Colour-coded by primary dynastic period</span>
              <button
                type="button"
                onClick={() => setUseSvgFallback((v) => !v)}
                className="text-[#D6AD60] hover:text-[#E3BE76] font-medium"
              >
                {useSvgFallback ? 'Use OpenStreetMap' : 'Use Offline Vector Map'}
              </button>
            </div>

            {!useSvgFallback ? (
              <div className="relative h-[440px] sm:h-[520px] w-full">
                <div
                  ref={mapContainerRef}
                  aria-label="Interactive OpenStreetMap of South Indian heritage sites"
                  className="w-full h-full z-0 [&_.leaflet-tile-pane]:brightness-90 [&_.leaflet-tile-pane]:contrast-105 [&_.leaflet-tile-pane]:saturate-75"
                />
              </div>
            ) : (
              <div className="relative h-[440px] sm:h-[520px] w-full bg-[#080D19] p-4 flex flex-col justify-between">
                <div className="flex items-center gap-2 text-xs text-[#A5A5A5]">
                  <AlertTriangle className="w-3.5 h-3.5 text-[#D6AD60]" aria-hidden="true" />
                  <span>Lightweight SVG Cartographic View</span>
                </div>
                <svg
                  viewBox="0 0 520 540"
                  role="img"
                  aria-label="Schematic map of South Indian heritage sites"
                  className="w-full h-full max-h-[450px]"
                >
                  <path
                    d="M 45 40 L 120 40 L 340 160 L 390 250 L 365 340 L 315 415 L 250 510 L 185 450 L 110 310 L 45 140 Z"
                    fill="#111827"
                    stroke="rgba(214,173,96,0.35)"
                    strokeWidth="2"
                  />
                  <text x="385" y="395" fill="#5B9BD5" fontSize="12" opacity="0.65">
                    Bay of Bengal
                  </text>
                  {filteredLocations.map((loc) => {
                    const [cx, cy] = projectSvg(loc.coordinates);
                    const color = getEraColor(loc.primaryEra);
                    const isSelected = loc.id === activeLoc.id;
                    return (
                      <g
                        key={loc.id}
                        onClick={() => setActiveLoc(loc)}
                        className="cursor-pointer"
                      >
                        <circle
                          cx={cx}
                          cy={cy}
                          r={isSelected ? 10 : 7}
                          fill={color}
                          stroke="#F5F0E6"
                          strokeWidth={isSelected ? 2.5 : 1.5}
                        />
                        <text
                          x={cx + 12}
                          y={cy + 4}
                          fill={isSelected ? '#D6AD60' : '#F5F0E6'}
                          fontSize="12"
                          fontWeight={isSelected ? '600' : '400'}
                        >
                          {loc.name}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
            )}
          </div>

          {/* Selected Marker Inspection Card */}
          <div className="lg:col-span-5 rounded-xl bg-[#111827] border border-white/[0.1] p-5 space-y-4">
            <ArchivalPhoto
              photo={activeLoc.images[0]}
              aspectClass="aspect-[16/10]"
              compactAttribution
            />

            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#A5A5A5]">
                <span
                  style={{ color: getEraColor(activeLoc.primaryEra) }}
                  className="font-semibold"
                >
                  {activeLoc.primaryEra}
                </span>
                <span aria-hidden="true">·</span>
                <span>{activeLoc.periodLabel}</span>
              </div>

              <h2 className="font-display text-2xl font-semibold text-[#F5F0E6]">
                {activeLoc.name}
              </h2>
              <div className="text-xs text-[#A5A5A5] flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#D6AD60]" aria-hidden="true" />
                <span>{activeLoc.region}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  {activeLoc.coordinates[0].toFixed(2)}° N, {activeLoc.coordinates[1].toFixed(2)}° E
                </span>
              </div>

              <p className="text-sm text-[#F5F0E6]/85 leading-relaxed pt-1">
                {activeLoc.summary}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onOpenDestination(activeLoc.id)}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#080D19] bg-[#D6AD60] hover:bg-[#E3BE76] rounded-md transition-colors focus-visible:outline-2 focus-visible:outline-[#D6AD60]"
            >
              <span>Explore Details</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>

            <div className="pt-4 border-t border-white/[0.08]">
              <div className="text-xs font-medium text-[#A5A5A5] mb-2">
                Matching Destinations ({filteredLocations.length})
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {filteredLocations.map((loc) => {
                  const isSel = loc.id === activeLoc.id;
                  return (
                    <button
                      key={loc.id}
                      type="button"
                      onClick={() => {
                        setActiveLoc(loc);
                        if (!useSvgFallback && mapInstanceRef.current) {
                          mapInstanceRef.current.panTo(loc.coordinates, { animate: true });
                        }
                      }}
                      className={`text-left px-2.5 py-2 rounded-md text-xs transition-colors flex items-center gap-2 ${
                        isSel
                          ? 'bg-[#D6AD60]/15 text-[#D6AD60] border border-[#D6AD60]/40'
                          : 'bg-[#080D19] text-[#F5F0E6]/85 hover:bg-white/[0.06]'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        style={{ backgroundColor: getEraColor(loc.primaryEra) }}
                        className="w-2 h-2 rounded-sm shrink-0"
                      />
                      <span className="truncate">{loc.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
