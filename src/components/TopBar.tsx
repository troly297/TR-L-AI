import { useState } from 'react';
import { Atom, Download, Loader2, Menu, WifiOff, X } from 'lucide-react';
import type { WorkspaceTab } from '../types/lessonPlan';

interface TopBarProps {
  activeTab: WorkspaceTab;
  onSelectTab: (tab: WorkspaceTab) => void;
  savedCount: number;
  isOnline: boolean;
  onExportWord: () => void;
  isExportingWord: boolean;
}

const NAV_ITEMS: Array<{ id: WorkspaceTab; label: string }> = [
  { id: 'plan', label: 'Tiến trình 5512' },
  { id: 'input', label: 'Soạn bài AI' },
  { id: 'worksheets', label: 'Phiếu học tập' },
  { id: 'assessment', label: 'Đánh giá' },
  { id: 'simulations', label: 'Mô phỏng' },
];

export function TopBar({
  activeTab,
  onSelectTab,
  savedCount,
  isOnline,
  onExportWord,
  isExportingWord,
}: TopBarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="no-print sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-sky-200/90 shadow-[0_4px_20px_-6px_rgba(14,165,233,0.18)]">
      <div
        aria-hidden="true"
        className="h-1 w-full bg-gradient-to-r from-cyan-400 via-sky-500 to-emerald-400"
      />
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => onSelectTab('plan')}
          className="inline-flex items-center gap-2.5 text-base sm:text-lg font-bold tracking-tight text-slate-900 hover:text-sky-700 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 rounded-lg"
        >
          <span
            aria-hidden="true"
            className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-500 via-sky-500 to-blue-600 text-white shadow-sm shadow-sky-500/30"
          >
            <Atom className="w-5 h-5" />
          </span>
          <span>Vật lí THPT 5512</span>
        </button>

        {/* Zone 2: 5 crisp single-line text nav links visible starting md (768px+) */}
        <nav
          className="hidden md:flex items-center gap-1.5 lg:gap-2.5"
          aria-label="Điều hướng chính"
        >
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`relative px-3.5 py-2 text-sm transition-all whitespace-nowrap shrink-0 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                  active
                    ? 'text-sky-900 bg-gradient-to-r from-sky-100 via-cyan-50 to-teal-50 font-bold shadow-2xs'
                    : 'text-slate-700 font-medium hover:text-sky-800 hover:bg-sky-50/80'
                }`}
              >
                {item.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-3 -bottom-[11px] h-[3px] rounded-full bg-gradient-to-r from-cyan-500 via-sky-500 to-teal-500"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary CTA (Download Word .docx) + mobile menu toggle */}
        <div className="flex items-center gap-2.5 shrink-0">
          {!isOnline && (
            <span className="hidden sm:inline-flex items-center gap-1 text-xs font-semibold text-amber-800 whitespace-nowrap">
              <WifiOff className="w-3.5 h-3.5" />
              Offline
            </span>
          )}

          <button
            type="button"
            disabled={isExportingWord}
            onClick={onExportWord}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-sky-500 via-blue-600 to-teal-500 hover:from-sky-600 hover:via-blue-700 hover:to-teal-600 disabled:opacity-60 rounded-xl shadow-sm shadow-sky-500/30 transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
          >
            {isExportingWord ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Download className="w-4 h-4" />
            )}
            {isExportingWord ? 'Đang xuất...' : 'Tải file Word (.docx)'}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={mobileMenuOpen ? 'Đóng menu' : 'Mở menu'}
            className="md:hidden p-2 text-slate-700 hover:bg-sky-50 rounded-lg transition-colors"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer (< 768px only) */}
      {mobileMenuOpen && (
        <nav
          className="md:hidden border-t border-slate-200 bg-white px-4 py-3 grid grid-cols-2 gap-1.5"
          aria-label="Điều hướng di động"
        >
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  active
                    ? 'bg-sky-50 text-sky-800 border border-sky-200'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => {
              onSelectTab('saved');
              setMobileMenuOpen(false);
            }}
            className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors tabular-nums ${
              activeTab === 'saved'
                ? 'bg-sky-50 text-sky-800 border border-sky-200'
                : 'text-slate-700 hover:bg-slate-50'
            }`}
          >
            Đã lưu ({savedCount})
          </button>
        </nav>
      )}
    </header>
  );
}
