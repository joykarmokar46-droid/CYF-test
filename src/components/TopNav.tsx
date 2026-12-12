import { Menu, Settings, X } from 'lucide-react';
import { useState } from 'react';
import { useUiStrings } from '../context/UiLanguageContext';
import type { AppLanguage } from '../types/learning';

export type AppView =
  | 'roadmap'
  | 'curriculum'
  | 'lesson'
  | 'speaking'
  | 'exams'
  | 'certificate';

interface TopNavProps {
  activeView: AppView;
  language: AppLanguage;
  onNavigate: (view: AppView) => void;
  onContinueLearning: () => void;
  onOpenSettings: () => void;
}

export function TopNav({
  activeView,
  onNavigate,
  onContinueLearning,
  onOpenSettings,
}: TopNavProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const t = useUiStrings();

  const navItems: { id: AppView; label: string }[] = [
    { id: 'roadmap', label: t.nav.roadmap },
    { id: 'curriculum', label: t.nav.curriculum },
    { id: 'speaking', label: t.nav.speaking },
    { id: 'exams', label: t.nav.exams },
    { id: 'certificate', label: t.nav.certificate },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-2 lg:gap-4 px-4 py-3.5 sm:px-6">
        <button
          type="button"
          onClick={() => {
            onNavigate('roadmap');
            setMobileMenuOpen(false);
          }}
          className="font-display text-base xl:text-lg font-semibold tracking-tight text-slate-900 truncate max-w-[220px] xl:max-w-[260px] shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-700"
        >
          {t.nav.brand}
        </button>

        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-3 lg:gap-4 xl:gap-5 text-[13px] xl:text-sm font-medium text-slate-600"
        >
          {navItems.map((item) => {
            const isActive =
              activeView === item.id ||
              (item.id === 'curriculum' && activeView === 'lesson');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-700 ${
                  isActive
                    ? 'text-blue-700 font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[15px] h-0.5 bg-blue-700"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            data-testid="open-settings-btn"
            onClick={() => {
              onOpenSettings();
              setMobileMenuOpen(false);
            }}
            aria-label={t.nav.settings}
            title={t.nav.settings}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-2.5 sm:px-3 text-xs font-semibold text-slate-800 transition-colors hover:border-blue-600 hover:bg-blue-50 hover:text-blue-700 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
          >
            <Settings className="h-4 w-4 text-slate-600 shrink-0" />
            <span className="max-w-[115px] truncate sm:max-w-none">{t.nav.settings}</span>
          </button>

          <button
            type="button"
            onClick={onContinueLearning}
            className="hidden lg:inline-flex items-center justify-center rounded-lg bg-blue-700 px-3.5 xl:px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-800 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
          >
            {t.nav.continueLearning}
          </button>

          <button
            type="button"
            aria-label={mobileMenuOpen ? t.nav.closeMenu : t.nav.openMenu}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-700 md:hidden hover:bg-slate-100"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-slate-200 bg-white px-4 py-3 md:hidden"
        >
          <div className="flex flex-col gap-1">
            {navItems.map((item) => {
              const isActive =
                activeView === item.id ||
                (item.id === 'curriculum' && activeView === 'lesson');
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onNavigate(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`flex min-h-[44px] items-center rounded-lg px-3 text-left text-sm font-medium ${
                    isActive
                      ? 'bg-blue-50 text-blue-700 font-semibold'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => {
                onOpenSettings();
                setMobileMenuOpen(false);
              }}
              className="flex min-h-[44px] items-center gap-2 rounded-lg px-3 text-left text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              <Settings className="h-4 w-4 text-slate-600" />
              <span>{t.nav.settings}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onContinueLearning();
                setMobileMenuOpen(false);
              }}
              className="mt-2 flex min-h-[44px] items-center justify-center rounded-lg bg-blue-700 px-4 text-sm font-semibold text-white hover:bg-blue-800"
            >
              {t.nav.continueLearning}
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}
