import { ArrowRight, Globe2, Search, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { EN_STRINGS, type UiStrings } from '../data/i18n';
import {
  getNativeDisplayName,
  searchWorldCountries,
  WORLD_COUNTRIES,
} from '../data/worldLanguages';

interface LanguageGateProps {
  currentCountry?: string;
  currentLanguageName?: string;
  uiStrings?: UiStrings;
  onSelectLanguage: (country: string, languageName: string) => void;
  onClose?: () => void;
}

const POPULAR_PICKS: { country: string; language: string }[] = [
  { country: 'Bangladesh', language: 'Bengali' },
  { country: 'India', language: 'Hindi' },
  { country: 'Pakistan', language: 'Urdu' },
  { country: 'Saudi Arabia', language: 'Arabic' },
  { country: 'Spain', language: 'Spanish' },
  { country: 'Japan', language: 'Japanese' },
];

export function LanguageGate({
  currentCountry,
  currentLanguageName,
  uiStrings,
  onSelectLanguage,
  onClose,
}: LanguageGateProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const strings = uiStrings ?? EN_STRINGS;

  const filteredCountries = useMemo(
    () => searchWorldCountries(searchQuery),
    [searchQuery]
  );

  return (
    <div className="min-h-screen flex flex-col justify-center bg-slate-50 px-4 py-8 sm:px-6">
      <div className="mx-auto w-full max-w-[920px] rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2 text-xs font-semibold tracking-wide text-blue-700">
            <Globe2 className="h-4 w-4 shrink-0" />
            <span>{strings.languageGate.eyebrow(WORLD_COUNTRIES.length)}</span>
          </div>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label={strings.languageGate.close}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <h1 className="mt-3 font-display text-2xl font-semibold leading-tight text-slate-900 sm:text-3xl">
          {strings.languageGate.title}
        </h1>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
          {strings.languageGate.subtitle}
        </p>

        {/* Quick Featured Picks */}
        <div className="mt-5">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
            {strings.languageGate.quickStart}
          </p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
            {POPULAR_PICKS.map((pick) => {
              const isSelected =
                currentCountry === pick.country && currentLanguageName === pick.language;
              return (
                <button
                  key={`${pick.country}-${pick.language}`}
                  type="button"
                  data-testid={`quick-lang-${pick.country.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
                  onClick={() => onSelectLanguage(pick.country, pick.language)}
                  className={`flex flex-col rounded-xl border px-3 py-2.5 text-left transition-colors ${
                    isSelected
                      ? 'border-blue-700 bg-blue-50 text-blue-900'
                      : 'border-slate-200 bg-white text-slate-900 hover:border-blue-600 hover:bg-blue-50/40'
                  }`}
                >
                  <span className="truncate text-xs font-semibold">{pick.country}</span>
                  <span className="truncate text-[11px] text-slate-500">
                    {getNativeDisplayName(pick.language)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Search Input */}
        <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <label htmlFor="world-country-search" className="sr-only">
              {strings.languageGate.searchPlaceholder}
            </label>
            <input
              id="world-country-search"
              data-testid="country-search-input"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={strings.languageGate.searchPlaceholder}
              className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-9 pr-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label={strings.languageGate.close}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
          <span
            data-testid="country-count-label"
            className="text-xs font-mono tabular-nums text-slate-500 shrink-0"
          >
            {strings.languageGate.countriesCount(filteredCountries.length, WORLD_COUNTRIES.length)}
          </span>
        </div>

        {/* Scrollable 195-Country Directory */}
        <div
          data-testid="world-country-list"
          className="mt-3 max-h-[380px] divide-y divide-slate-100 overflow-y-auto rounded-xl border border-slate-200 bg-white"
        >
          {filteredCountries.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              {strings.languageGate.noMatches(searchQuery)}
            </div>
          ) : (
            filteredCountries.map((entry) => {
              const countrySlug = entry.country
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/(^-|-$)/g, '');
              return (
                <div
                  key={entry.country}
                  data-testid={`country-row-${countrySlug}`}
                  className="flex flex-col justify-between gap-2 px-4 py-3 sm:flex-row sm:items-center"
                >
                  <span className="text-sm font-semibold text-slate-900">
                    {entry.country}
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    {entry.languages.map((lang) => {
                      const active =
                        currentCountry === entry.country && currentLanguageName === lang;
                      return (
                        <button
                          key={`${entry.country}-${lang}`}
                          type="button"
                          data-testid={`select-country-${countrySlug}-${lang
                            .toLowerCase()
                            .replace(/[^a-z0-9]+/g, '-')}`}
                          onClick={() => onSelectLanguage(entry.country, lang)}
                          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                            active
                              ? 'border-blue-700 bg-blue-700 text-white'
                              : 'border-slate-300 bg-slate-50 text-slate-800 hover:border-blue-600 hover:bg-blue-50 hover:text-blue-900'
                          }`}
                        >
                          <span>{getNativeDisplayName(lang)}</span>
                          <ArrowRight className="h-3 w-3 opacity-70" />
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
