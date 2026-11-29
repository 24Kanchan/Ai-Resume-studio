import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { AppView } from '../types/resume';

interface NavbarProps {
  currentView: AppView;
  onNavigate: (view: AppView, sectionAnchor?: string) => void;
  onCreateNew: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentView,
  onNavigate,
  onCreateNew,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (view: AppView, anchor?: string) => {
    setMobileOpen(false);
    onNavigate(view, anchor);
  };

  return (
    <header className="no-print sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-8 px-6 py-3.5">
        {/* Zone 1: Single-element Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNav('landing')}
          className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-700 rounded"
        >
          AI Resume Studio
        </button>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
        >
          <button
            type="button"
            onClick={() => handleNav('landing')}
            className={`whitespace-nowrap shrink-0 py-1 transition-colors hover:text-indigo-700 border-b-2 ${
              currentView === 'landing'
                ? 'border-indigo-700 text-slate-900 font-semibold'
                : 'border-transparent'
            }`}
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => handleNav('dashboard')}
            className={`whitespace-nowrap shrink-0 py-1 transition-colors hover:text-indigo-700 border-b-2 ${
              currentView === 'dashboard'
                ? 'border-indigo-700 text-slate-900 font-semibold'
                : 'border-transparent'
            }`}
          >
            Dashboard
          </button>
          <button
            type="button"
            onClick={() => handleNav('builder')}
            className={`whitespace-nowrap shrink-0 py-1 transition-colors hover:text-indigo-700 border-b-2 ${
              currentView === 'builder'
                ? 'border-indigo-700 text-slate-900 font-semibold'
                : 'border-transparent'
            }`}
          >
            Builder
          </button>
          <button
            type="button"
            onClick={() => handleNav('landing', 'templates-showcase')}
            className="whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent transition-colors hover:text-indigo-700"
          >
            Templates
          </button>
          <button
            type="button"
            onClick={() => handleNav('landing', 'ai-capabilities')}
            className="whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent transition-colors hover:text-indigo-700"
          >
            AI Tools
          </button>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onCreateNew();
            }}
            className="hidden sm:inline-flex items-center justify-center rounded-lg bg-indigo-700 px-4 py-2 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-indigo-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-700 focus-visible:ring-offset-2 whitespace-nowrap shrink-0"
          >
            Create My Resume
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex md:hidden items-center justify-center rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-50"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-6 py-4 space-y-2">
          <button
            type="button"
            onClick={() => handleNav('landing')}
            className="block w-full text-left py-2 text-sm font-medium text-slate-700 hover:text-indigo-700"
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => handleNav('dashboard')}
            className="block w-full text-left py-2 text-sm font-medium text-slate-700 hover:text-indigo-700"
          >
            Dashboard
          </button>
          <button
            type="button"
            onClick={() => handleNav('builder')}
            className="block w-full text-left py-2 text-sm font-medium text-slate-700 hover:text-indigo-700"
          >
            Builder
          </button>
          <button
            type="button"
            onClick={() => handleNav('landing', 'templates-showcase')}
            className="block w-full text-left py-2 text-sm font-medium text-slate-700 hover:text-indigo-700"
          >
            Templates
          </button>
          <button
            type="button"
            onClick={() => handleNav('landing', 'ai-capabilities')}
            className="block w-full text-left py-2 text-sm font-medium text-slate-700 hover:text-indigo-700"
          >
            AI Tools
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onCreateNew();
            }}
            className="mt-2 w-full rounded-lg bg-indigo-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-800"
          >
            Create My Resume
          </button>
        </div>
      )}
    </header>
  );
};
