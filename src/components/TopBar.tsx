import React, { useState } from 'react';
import { Menu, MessageSquare, X } from 'lucide-react';
import type { PageRoute } from '../types/history';

interface TopBarProps {
  activeRoute: PageRoute;
  onNavigate: (route: PageRoute) => void;
  onOpenGuide: () => void;
}

const NAV_ITEMS: Array<{ id: PageRoute; label: string }> = [
  { id: 'home', label: 'Home' },
  { id: 'map', label: 'Explore' },
  { id: 'timeline', label: 'Timeline' },
  { id: 'agents', label: 'Agent Studio' },
];

export const TopBar: React.FC<TopBarProps> = ({
  activeRoute,
  onNavigate,
  onOpenGuide,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNav = (route: PageRoute) => {
    onNavigate(route);
    setMobileMenuOpen(false);
  };

  const isNavActive = (id: PageRoute) => {
    if (id === 'map') {
      return activeRoute === 'map' || activeRoute === 'destination';
    }
    return activeRoute === id;
  };

  return (
    <header className="sticky top-0 z-40 bg-[#080D19]/95 border-b border-white/[0.08]">
      <div className="max-w-7xl mx-auto h-16 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            handleNav('home');
          }}
          className="font-display text-2xl font-semibold tracking-[0.14em] text-[#F5F0E6] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#D6AD60]"
        >
          TIME<span className="text-[#D6AD60]">CRAFT</span>
        </a>

        {/* Zone 2: Clean Single-Line Navigation Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7"
        >
          {NAV_ITEMS.map((item) => {
            const active = isNavActive(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`relative py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[#D6AD60] ${
                  active
                    ? 'text-[#D6AD60]'
                    : 'text-[#A5A5A5] hover:text-[#F5F0E6]'
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute left-0 right-0 bottom-0 h-[2px] bg-[#D6AD60] transition-opacity duration-150 ${
                    active ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action + Mobile Menu Trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenGuide}
            aria-current={activeRoute === 'guide' ? 'page' : undefined}
            className={`inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D6AD60] ${
              activeRoute === 'guide'
                ? 'text-[#080D19] bg-[#E3BE76] ring-2 ring-[#D6AD60]/50'
                : 'text-[#080D19] bg-[#D6AD60] hover:bg-[#E3BE76]'
            }`}
          >
            <MessageSquare className="w-4 h-4" aria-hidden="true" />
            <span>AI Guide</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open navigation menu'}
            className="md:hidden min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-md text-[#A5A5A5] hover:text-[#F5F0E6] border border-white/[0.1] focus-visible:outline-2 focus-visible:outline-[#D6AD60]"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-white/[0.08] bg-[#111827] px-4 py-3 flex flex-col gap-1"
        >
          {NAV_ITEMS.map((item) => {
            const active = isNavActive(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`w-full min-h-[44px] text-left px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                  active
                    ? 'bg-[#D6AD60]/15 text-[#D6AD60]'
                    : 'text-[#F5F0E6] hover:bg-white/[0.05]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenGuide();
            }}
            className={`w-full min-h-[44px] text-left px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
              activeRoute === 'guide'
                ? 'bg-[#D6AD60]/15 text-[#D6AD60]'
                : 'text-[#D6AD60] hover:bg-white/[0.05]'
            }`}
          >
            AI Guide
          </button>
        </nav>
      )}
    </header>
  );
};
