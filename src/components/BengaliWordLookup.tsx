import { BookMarked, Search, Volume2, X } from 'lucide-react';
import { useCallback, useState } from 'react';
import { useUiStrings } from '../context/UiLanguageContext';
import { cleanEnglishToken, getLocalBengaliMeaning } from '../data/bengaliVocabDict';
import {
  getNativeDisplayName,
  isBengaliLanguageName,
} from '../data/worldLanguages';
import { playPronunciationAudio } from '../utils/audioClient';
import { getFriendlyErrorMessage } from '../utils/contentTranslator';
import {
  isStaticHostHttpResponse,
  isStaticLiveServerMode,
} from '../utils/localSpeechFallback';

export interface WordLookupResult {
  query: string;
  meaning: string;
  partOfSpeechLocal?: string;
  pronunciationGuide?: string;
  simpleExplanation?: string;
  exampleLocal?: string;
  source: 'local' | 'ai';
}

const CLIENT_CACHE_KEY = 'cyf_world_lookup_cache_v3';

function readClientCache(): Record<string, WordLookupResult> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(CLIENT_CACHE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, WordLookupResult>) : {};
  } catch {
    return {};
  }
}

function writeClientCache(key: string, value: WordLookupResult) {
  if (typeof window === 'undefined') return;
  try {
    const current = readClientCache();
    current[key] = value;
    window.localStorage.setItem(CLIENT_CACHE_KEY, JSON.stringify(current));
  } catch {
    // ignore storage errors
  }
}

function buildLocalBengaliGloss(phrase: string): string | null {
  const words = phrase.match(/[A-Za-z]+(?:'[A-Za-z]+)?/g) ?? [];
  const pairs: string[] = [];
  const seen = new Set<string>();
  for (const w of words) {
    const key = w.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    const bn = getLocalBengaliMeaning(w);
    if (bn) {
      pairs.push(`${w}: ${bn.split('/')[0].trim()}`);
    }
  }
  return pairs.length > 0 ? pairs.join(' · ') : null;
}

export function useBengaliWordLookup(
  targetLanguageName: string = 'Bengali',
  countryName: string = 'Bangladesh'
) {
  const [lookupResult, setLookupResult] = useState<WordLookupResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);

  const t = useUiStrings();
  const isBengali = isBengaliLanguageName(targetLanguageName);
  const displayLang = getNativeDisplayName(targetLanguageName);

  const lookup = useCallback(
    async (rawQuery: string, context?: string) => {
      const cleanQuery = rawQuery.trim();
      if (!cleanQuery) return;

      setLookupError(null);
      const isSingleWord = !/\s/.test(cleanQuery);
      const cacheKey = `${targetLanguageName.trim().toLowerCase()}:${cleanQuery.toLowerCase()}`;

      // 1. Instant offline lookup for Bengali vocabulary
      if (isBengali && isSingleWord) {
        const localMeaning = getLocalBengaliMeaning(cleanQuery);
        if (localMeaning) {
          const displayWord = cleanEnglishToken(cleanQuery) || cleanQuery;
          setLookupResult({
            query: displayWord,
            meaning: localMeaning,
            source: 'local',
          });
          return;
        }
      }

      // 2. Client cache lookup keyed by targetLanguageName
      const cached = readClientCache()[cacheKey];
      if (cached) {
        setLookupResult(cached);
        return;
      }

      // 3. Local fallback in static Live Server mode, or server AI lookup
      if (isStaticLiveServerMode()) {
        const bnFallback = buildLocalBengaliGloss(cleanQuery);
        setLookupResult({
          query: cleanQuery,
          meaning: isBengali && bnFallback ? bnFallback : cleanQuery,
          simpleExplanation:
            isBengali && bnFallback
              ? 'শব্দভিত্তিক তাৎক্ষণিক বাংলা অর্থ'
              : 'Audio playback is ready—click Listen to hear pronunciation.',
          source: 'local',
        });
        return;
      }

      setLoading(true);
      setLookupResult({
        query: cleanQuery,
        meaning: t.lesson.lookingUp(displayLang),
        source: 'ai',
      });

      try {
        const resp = await fetch('/api/translate-word', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            query: cleanQuery,
            context,
            targetLanguageName,
            countryName,
          }),
        });
        if (isStaticHostHttpResponse(resp)) {
          const bnFallback = buildLocalBengaliGloss(cleanQuery);
          setLookupResult({
            query: cleanQuery,
            meaning: isBengali && bnFallback ? bnFallback : cleanQuery,
            simpleExplanation:
              isBengali && bnFallback
                ? 'শব্দভিত্তিক তাৎক্ষণিক বাংলা অর্থ'
                : 'Audio playback is ready—click Listen to hear pronunciation.',
            source: 'local',
          });
          return;
        }
        const data = await resp.json();
        if (!resp.ok) {
          const bnFallback = isBengali ? buildLocalBengaliGloss(cleanQuery) : null;
          if (bnFallback) {
            setLookupResult({
              query: cleanQuery,
              meaning: bnFallback,
              simpleExplanation:
                'শব্দভিত্তিক তাৎক্ষণিক বাংলা অর্থ (পূর্ণ AI অনুবাদের জন্য একটু পর আবার চেষ্টা করুন)',
              source: 'local',
            });
          } else {
            setLookupError(
              getFriendlyErrorMessage(data, t.errors.translationFailed(displayLang), t)
            );
            setLookupResult(null);
          }
        } else {
          const result: WordLookupResult = {
            query: data.query || cleanQuery,
            meaning: data.meaning || data.bengaliMeaning || '',
            partOfSpeechLocal: data.partOfSpeechLocal || data.partOfSpeechBn,
            pronunciationGuide: data.pronunciationGuide || data.pronunciationBn,
            simpleExplanation: data.simpleExplanation || data.simpleExplanationBn,
            exampleLocal: data.exampleLocal || data.exampleBn,
            source: 'ai',
          };
          writeClientCache(cacheKey, result);
          setLookupResult(result);
        }
      } catch {
        const bnFallback = isBengali ? buildLocalBengaliGloss(cleanQuery) : null;
        if (bnFallback) {
          setLookupResult({
            query: cleanQuery,
            meaning: bnFallback,
            source: 'local',
          });
        } else {
          setLookupError(t.errors.networkError);
          setLookupResult(null);
        }
      } finally {
        setLoading(false);
      }
    },
    [targetLanguageName, countryName, isBengali, displayLang, t]
  );

  const clearLookup = useCallback(() => {
    setLookupResult(null);
    setLookupError(null);
  }, []);

  return {
    lookupResult,
    loading,
    lookupError,
    lookup,
    clearLookup,
  };
}

interface ClickableEnglishTextProps {
  text: string;
  enabled: boolean;
  onLookupWord: (word: string, context?: string) => void;
  className?: string;
}

export function ClickableEnglishText({
  text,
  enabled,
  onLookupWord,
  className,
}: ClickableEnglishTextProps) {
  if (!enabled) {
    return (
      <span dir="ltr" className={className}>
        {text}
      </span>
    );
  }

  const parts = text.split(/([A-Za-z]+(?:'[A-Za-z]+)?)/g);

  return (
    <span dir="ltr" className={className}>
      {parts.map((part, idx) => {
        if (/^[A-Za-z]+(?:'[A-Za-z]+)?$/.test(part)) {
          return (
            <button
              key={`${idx}-${part}`}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onLookupWord(part, text);
              }}
              title={`See meaning of "${part}"`}
              className="inline cursor-pointer rounded-sm underline decoration-slate-300/80 decoration-dotted underline-offset-[5px] transition-colors hover:bg-blue-50 hover:text-blue-800 hover:decoration-blue-600 focus-visible:outline-2 focus-visible:outline-blue-700"
            >
              {part}
            </button>
          );
        }
        return <span key={idx}>{part}</span>;
      })}
    </span>
  );
}

interface BengaliDictionaryPanelProps {
  targetLanguageName?: string;
  lookupResult: WordLookupResult | null;
  loading: boolean;
  lookupError: string | null;
  onSearch: (query: string) => void;
  onClear: () => void;
}

export function BengaliDictionaryPanel({
  targetLanguageName = 'Bengali',
  lookupResult,
  loading,
  lookupError,
  onSearch,
  onClear,
}: BengaliDictionaryPanelProps) {
  const [searchInput, setSearchInput] = useState('');
  const t = useUiStrings();
  const isBengali = isBengaliLanguageName(targetLanguageName);
  const displayLang = getNativeDisplayName(targetLanguageName);
  const meaningPrefix = isBengali ? 'বাংলা অর্থ' : t.lesson.dictMeaningPrefix;

  return (
    <section
      data-testid="bengali-dictionary-panel"
      aria-label={`${targetLanguageName} dictionary`}
      className="rounded-xl border border-blue-200 bg-blue-50/60 p-4 space-y-3"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2 text-xs font-semibold text-blue-900">
          <BookMarked className="h-4 w-4 text-blue-700 shrink-0" />
          <span>{t.lesson.dictPrompt(displayLang)}</span>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (searchInput.trim()) {
              onSearch(searchInput.trim());
            }
          }}
          className="flex w-full items-center gap-2 sm:w-auto sm:min-w-[320px]"
        >
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <label htmlFor="bn-word-search-input" className="sr-only">
              {t.lesson.dictPlaceholder}
            </label>
            <input
              id="bn-word-search-input"
              type="text"
              dir="ltr"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder={t.lesson.dictPlaceholder}
              className="w-full rounded-lg border border-slate-300 bg-white py-1.5 pl-8 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={!searchInput.trim() || loading}
            className="rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-50 whitespace-nowrap"
          >
            {t.lesson.dictSearchBtn}
          </button>
        </form>
      </div>

      {lookupError && (
        <p role="alert" className="text-xs font-medium text-rose-700">
          {lookupError}
        </p>
      )}

      {lookupResult && (
        <div
          data-testid="bengali-lookup-result"
          className="flex flex-col justify-between gap-3 rounded-lg border border-blue-200 bg-white p-3.5 sm:flex-row sm:items-start"
        >
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <strong dir="ltr" className="text-sm font-semibold text-slate-900">
                {lookupResult.query}
              </strong>
              {lookupResult.pronunciationGuide && (
                <span className="text-xs text-slate-500">
                  ({lookupResult.pronunciationGuide})
                </span>
              )}
              {lookupResult.partOfSpeechLocal && (
                <span className="text-xs font-medium text-blue-700">
                  · {lookupResult.partOfSpeechLocal}
                </span>
              )}
            </div>
            <p className="text-sm font-semibold text-emerald-800">
              {meaningPrefix}: {lookupResult.meaning}
            </p>
            {lookupResult.simpleExplanation && (
              <p className="text-xs text-slate-600">{lookupResult.simpleExplanation}</p>
            )}
            {lookupResult.exampleLocal && (
              <p className="text-xs text-slate-600">{lookupResult.exampleLocal}</p>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => playPronunciationAudio(lookupResult.query)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Volume2 className="h-3.5 w-3.5 text-blue-700" />
              {t.lesson.listen}
            </button>
            <button
              type="button"
              onClick={onClear}
              aria-label={t.lesson.closeMeaningLabel}
              className="inline-flex h-7 w-7 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
