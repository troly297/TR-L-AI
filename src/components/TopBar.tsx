import { useState } from 'react';
import { Download, Loader2, Menu, WifiOff, X } from 'lucide-react';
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
    <header className="no-print sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => onSelectTab('plan')}
          className="text-base sm:text-lg font-bold tracking-tight text-slate-900 hover:text-sky-700 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 rounded"
        >
          Vật lí THPT 5512
        </button>

        {/* Zone 2: 5 crisp single-line text nav links visible starting md (768px+) */}
        <nav
          className="hidden md:flex items-center gap-6"
          aria-label="Điều hướng chính"
        >
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`relative py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 rounded ${
                  active
                    ? 'text-sky-700 font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[17px] h-0.5 bg-sky-600"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary CTA (Download Word .docx) + mobile menu toggle */}
        <div className="flex items-center gap-2.5 shrink-0">
          {!isOnline && (
            <span className="hidden sm:inline-flex items-center gap-1 text-xs font-medium text-amber-800 whitespace-nowrap">
              <WifiOff className="w-3.5 h-3.5" />
              Offline
            </span>
          )}

          <button
            type="button"
            disabled={isExportingWord}
            onClick={onExportWord}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 disabled:bg-sky-400 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600"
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
            className="md:hidden p-2 text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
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
