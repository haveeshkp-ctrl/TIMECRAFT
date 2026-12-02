import React from 'react';
import type { PageRoute } from '../types/history';

interface SiteFooterProps {
  onNavigate: (route: PageRoute) => void;
  onOpenGuide: () => void;
}

export const SiteFooter: React.FC<SiteFooterProps> = ({
  onNavigate,
  onOpenGuide,
}) => {
  return (
    <footer className="border-t border-white/[0.08] bg-[#060A13] mt-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-white/[0.08]">
          <div className="md:col-span-5 space-y-3">
            <div className="font-display text-2xl font-semibold tracking-[0.14em] text-[#F5F0E6]">
              TIME<span className="text-[#D6AD60]">CRAFT</span>
            </div>
            <p className="text-sm text-[#A5A5A5] max-w-sm leading-relaxed">
              Explore the Past. Discover Our Heritage. An AI-powered historical exploration platform dedicated to transparent archaeological documentation across South India.
            </p>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="text-xs font-semibold tracking-[0.12em] uppercase text-[#D6AD60]">
              Navigation
            </h3>
            <nav aria-label="Footer navigation" className="flex flex-col gap-2 text-sm text-[#A5A5A5]">
              {(
                [
                  { id: 'home', label: 'Home' },
                  { id: 'map', label: 'Explore Map' },
                  { id: 'timeline', label: 'Timeline' },
                  { id: 'destination', label: 'Destinations' },
                  { id: 'agents', label: 'Agent Studio' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className="text-left hover:text-[#D6AD60] transition-colors w-fit"
                >
                  {item.label}
                </button>
              ))}
              <button
                type="button"
                onClick={onOpenGuide}
                className="text-left hover:text-[#D6AD60] transition-colors w-fit"
              >
                AI Historical Guide
              </button>
            </nav>
          </div>

          <div className="md:col-span-4 space-y-3">
            <h3 className="text-xs font-semibold tracking-[0.12em] uppercase text-[#D6AD60]">
              Archival Grounding
            </h3>
            <p className="text-xs text-[#A5A5A5] leading-relaxed">
              Historical dossiers synthesize published excavation records from the Archaeological Survey of India, Tamil Nadu State Department of Archaeology, UNESCO World Heritage inscriptions, and attributed Wikimedia Commons photography.
            </p>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#A5A5A5]">
          <span>TIMECRAFT Historical Exploration Platform</span>
          <span>Distinguishing documented evidence, estimates, and reconstruction</span>
        </div>
      </div>
    </footer>
  );
};
