import { useCallback, useEffect, useRef, useState } from 'react';
import { Globe2 } from 'lucide-react';
import { CertificateView } from './components/CertificateView';
import { CurriculumView } from './components/CurriculumView';
import { ExamCenter } from './components/ExamCenter';
import { LanguageGate } from './components/LanguageGate';
import { LessonStudio } from './components/LessonStudio';
import { RoadmapOverview } from './components/RoadmapOverview';
import { SettingsModal } from './components/SettingsModal';
import { SpeakingLab } from './components/SpeakingLab';
import { TopNav, type AppView } from './components/TopNav';
import { VocabularyHub } from './components/VocabularyHub';
import { UiLanguageProvider } from './context/UiLanguageContext';
import { getLessonById, getLessonsByLevel } from './data/curriculum';
import { EN_STRINGS, type UiStrings } from './data/i18n';
import {
  getBcp47Locale,
  getNativeDisplayName,
  isBengaliLanguageName,
  isEnglishLanguageName,
  isRtlLanguage,
} from './data/worldLanguages';
import type {
  ExamAttemptResult,
  Lesson,
  LevelId,
  SavedAppView,
  UserProgress,
} from './types/learning';
import { getFriendlyErrorMessage } from './utils/contentTranslator';
import { isStaticLiveServerMode } from './utils/localSpeechFallback';
import {
  clearDeviceProgress,
  hydrateProgressFromIndexedDbIfEmpty,
  loadProgressFromDevice,
  saveProgressToDevice,
} from './utils/deviceStorage';
import {
  createInitialProgress,
  getResumeLessonId,
  isLevelUnlocked,
  recordExamAttempt,
  recordLessonCompletion,
  recordPracticeExamAttempt,
  recordSpeakingPractice,
  recordSpeakingTestAttempt,
  recordVocabularyQuizCompletion,
  toggleVocabularyWordMastered,
} from './utils/progression';
import {
  EN_UI_TEMPLATE,
  fetchStaticUiPack,
  getImmediateUiStrings,
  getPriorityUiTemplate,
  getRemainingUiTemplate,
  hydrateUiStrings,
  saveCachedUiPack,
} from './utils/uiTranslator';

function isAutostartMode(): boolean {
  if (typeof window === 'undefined') return false;
  return new URLSearchParams(window.location.search).get('autostart') === '1';
}

export default function App() {
  const [progress, setProgress] = useState<UserProgress>(() => {
    const loaded = loadProgressFromDevice();
    if (!isAutostartMode() && loaded.languageConfirmed) {
      const resume = getResumeLessonId(loaded);
      return {
        ...loaded,
        activeLevel: resume.levelId,
        activeLessonId: resume.lessonId,
      };
    }
    return loaded;
  });
  const [view, setView] = useState<AppView>(() => {
    if (isAutostartMode()) return 'lesson';
    const initial = loadProgressFromDevice();
    return initial.languageConfirmed ? initial.lastView || 'roadmap' : 'roadmap';
  });
  const [selectedCurriculumLevel, setSelectedCurriculumLevel] = useState<LevelId>(
    () => progress.activeLevel || 'beginner'
  );
  const [examFocusLevel, setExamFocusLevel] = useState<LevelId>('beginner');
  const [examInitialMode, setExamInitialMode] = useState<'gate' | 'practice'>('gate');
  const [examModeNonce, setExamModeNonce] = useState(0);
  const [showLanguagePicker, setShowLanguagePicker] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const [uiStrings, setUiStrings] = useState<UiStrings>(
    () => getImmediateUiStrings(progress.selectedLanguageName).strings
  );
  const [isTranslatingUi, setIsTranslatingUi] = useState(false);
  const [uiTranslationError, setUiTranslationError] = useState<string | null>(null);
  const [uiRetryNonce, setUiRetryNonce] = useState(0);

  const latestProgressRef = useRef(progress);
  latestProgressRef.current = progress;

  const updateProgress = useCallback((updater: (prev: UserProgress) => UserProgress) => {
    setProgress((prev) => {
      const next = updater(prev);
      latestProgressRef.current = next;
      saveProgressToDevice(next);
      return next;
    });
  }, []);

  useEffect(() => {
    saveProgressToDevice(progress);
    if (typeof document !== 'undefined') {
      document.documentElement.lang = getBcp47Locale(progress.selectedLanguageName);
      document.documentElement.dir = 'ltr';
    }
  }, [progress]);

  // Dynamically load & cache full-app UI strings for any of the 195 countries' languages
  useEffect(() => {
    const immediate = getImmediateUiStrings(progress.selectedLanguageName);
    setUiStrings(immediate.strings);
    setUiTranslationError(null);
    if (!immediate.needsRemoteTranslation) {
      setIsTranslatingUi(false);
      return;
    }

    let cancelled = false;
    const controller = new AbortController();
    const mergedMap: Record<string, string> = { ...immediate.cachedMap };

    const translateBatch = async (subset: Record<string, string>, retries = 1) => {
      if (Object.keys(subset).length === 0) return;
      for (let attempt = 0; attempt <= retries; attempt += 1) {
        const resp = await fetch('/api/translate-ui', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            targetLanguageName: progress.selectedLanguageName,
            countryName: progress.selectedCountry,
            stringsMap: subset,
          }),
        });
        if (resp.status === 404 || resp.status === 405) {
          return;
        }
        const contentType = resp.headers.get('content-type') || '';
        if (!contentType.includes('application/json')) {
          return;
        }
        if (resp.ok) {
          const data = (await resp.json()) as { translatedMap?: Record<string, string> };
          if (cancelled || !data?.translatedMap) return;
          Object.assign(mergedMap, data.translatedMap);
          saveCachedUiPack(progress.selectedLanguageName, mergedMap);
          setUiStrings(hydrateUiStrings(mergedMap));
          setUiTranslationError(null);
          return;
        }
        const errPayload = await resp.json().catch(() => null);
        if (attempt < retries && (resp.status === 429 || resp.status === 503)) {
          await new Promise((r) => setTimeout(r, 2200));
          if (cancelled) return;
          continue;
        }
        throw errPayload ?? new Error('UI localization failed');
      }
    };

    const loadLocalization = async () => {
      try {
        const staticPack = await fetchStaticUiPack(
          progress.selectedLanguageName,
          controller.signal
        );
        if (cancelled) return;

        if (staticPack) {
          Object.assign(mergedMap, staticPack);
          saveCachedUiPack(progress.selectedLanguageName, mergedMap);
          setUiStrings(hydrateUiStrings(mergedMap));
          setUiTranslationError(null);
        }

        const totalExpected = Object.keys(EN_UI_TEMPLATE).length;
        if (Object.keys(mergedMap).length >= totalExpected - 5 || isStaticLiveServerMode()) {
          setIsTranslatingUi(false);
          return;
        }

        setIsTranslatingUi(true);
        const priorityTemplate = getPriorityUiTemplate();
        const remainingTemplate = getRemainingUiTemplate(priorityTemplate);

        const missingPriority = Object.fromEntries(
          Object.entries(priorityTemplate).filter(([k]) => !mergedMap[k])
        );
        const missingRemaining = Object.fromEntries(
          Object.entries(remainingTemplate).filter(([k]) => !mergedMap[k])
        );

        await translateBatch(missingPriority);
        if (!cancelled && Object.keys(missingRemaining).length > 0) {
          await translateBatch(missingRemaining);
        }
      } catch (err) {
        if (!cancelled && !(err instanceof DOMException && err.name === 'AbortError')) {
          setUiTranslationError(
            getFriendlyErrorMessage(err, immediate.strings.errors.highDemand, immediate.strings)
          );
        }
      } finally {
        if (!cancelled) {
          setIsTranslatingUi(false);
        }
      }
    };

    void loadLocalization();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [progress.selectedLanguageName, progress.selectedCountry, uiRetryNonce]);

  // Recover from IndexedDB mirror if localStorage was evicted, and flush on tab close
  useEffect(() => {
    let active = true;
    void hydrateProgressFromIndexedDbIfEmpty().then((restored) => {
      if (!active || !restored) return;
      setProgress(restored);
      if (!isAutostartMode() && restored.languageConfirmed) {
        setView(restored.lastView || 'roadmap');
        setSelectedCurriculumLevel(restored.activeLevel || 'beginner');
      }
    });

    const flush = () => {
      saveProgressToDevice(latestProgressRef.current);
    };
    window.addEventListener('pagehide', flush);
    window.addEventListener('beforeunload', flush);
    return () => {
      active = false;
      window.removeEventListener('pagehide', flush);
      window.removeEventListener('beforeunload', flush);
    };
  }, []);

  const navigateTo = useCallback(
    (nextView: SavedAppView) => {
      setView(nextView);
      if (!isAutostartMode()) {
        updateProgress((prev) => ({
          ...prev,
          lastView: nextView,
          lastUpdatedAt: new Date().toISOString(),
        }));
      }
    },
    [updateProgress]
  );

  const handleSelectWorldLanguage = (country: string, languageName: string) => {
    const uiBase = isEnglishLanguageName(languageName)
      ? 'en'
      : isBengaliLanguageName(languageName)
        ? 'bn'
        : 'bn';
    updateProgress((prev) => ({
      ...prev,
      selectedCountry: country,
      selectedLanguageName: languageName,
      language: uiBase,
      motherLanguage: isEnglishLanguageName(languageName) ? 'en' : 'bn',
      languageConfirmed: true,
      lastUpdatedAt: new Date().toISOString(),
    }));
    setShowLanguagePicker(false);
  };

  const handleResetPreview = () => {
    const fresh = createInitialProgress();
    latestProgressRef.current = fresh;
    void clearDeviceProgress().then(() => {
      setProgress(fresh);
      setView('roadmap');
      setSelectedCurriculumLevel('beginner');
      setShowLanguagePicker(false);
      setSettingsOpen(false);
    });
  };

  if ((!progress.languageConfirmed && !isAutostartMode()) || showLanguagePicker) {
    return (
      <LanguageGate
        currentCountry={progress.selectedCountry}
        currentLanguageName={progress.selectedLanguageName}
        uiStrings={progress.languageConfirmed ? uiStrings : EN_STRINGS}
        onSelectLanguage={handleSelectWorldLanguage}
        onClose={progress.languageConfirmed ? () => setShowLanguagePicker(false) : undefined}
      />
    );
  }

  const activeLesson =
    getLessonById(progress.activeLessonId) ?? getLessonsByLevel('beginner')[0];

  const handleOpenLesson = (lesson: Lesson) => {
    updateProgress((prev) => ({
      ...prev,
      activeLevel: lesson.levelId,
      activeLessonId: lesson.id,
      lastView: isAutostartMode() ? prev.lastView : 'lesson',
      lastUpdatedAt: new Date().toISOString(),
    }));
    setView('lesson');
  };

  const handleContinueLearning = () => {
    const target = getResumeLessonId(progress);
    const targetLesson =
      getLessonById(target.lessonId) ?? getLessonsByLevel('beginner')[0];
    if (isLevelUnlocked(targetLesson.levelId, progress)) {
      handleOpenLesson(targetLesson);
    } else {
      setSelectedCurriculumLevel('beginner');
      navigateTo('curriculum');
    }
  };

  const handleCompleteLesson = (lesson: Lesson) => {
    updateProgress((prev) =>
      recordLessonCompletion(prev, lesson.id, lesson.xpReward, lesson.durationMinutes)
    );
  };

  const handleAdjacentLesson = (direction: 'prev' | 'next') => {
    const levelLessons = getLessonsByLevel(activeLesson.levelId);
    const idx = levelLessons.findIndex((l) => l.id === activeLesson.id);
    const target = direction === 'next' ? levelLessons[idx + 1] : levelLessons[idx - 1];
    if (target) {
      handleOpenLesson(target);
    }
  };

  const handleRecordExamResult = (result: ExamAttemptResult) => {
    updateProgress((prev) => recordExamAttempt(prev, result));
  };

  const levelLessons = getLessonsByLevel(activeLesson.levelId);
  const currentIdx = levelLessons.findIndex((l) => l.id === activeLesson.id);
  const rtl = isRtlLanguage(progress.selectedLanguageName);

  return (
    <UiLanguageProvider
      value={{
        strings: uiStrings,
        selectedCountry: progress.selectedCountry,
        selectedLanguageName: progress.selectedLanguageName,
        isRtl: rtl,
        isTranslatingUi,
      }}
    >
      <div
        dir="ltr"
        className="min-h-screen flex flex-col bg-slate-50 text-slate-900"
      >
        <TopNav
          activeView={view}
          activeExamMode={examInitialMode}
          language={progress.language}
          onNavigate={(nextView) => navigateTo(nextView)}
          onOpenPractice={() => {
            setExamFocusLevel(progress.activeLevel || 'beginner');
            setExamInitialMode('practice');
            setExamModeNonce((n) => n + 1);
            navigateTo('exams');
          }}
          onOpenExams={() => {
            setExamFocusLevel(progress.activeLevel || 'beginner');
            setExamInitialMode('gate');
            setExamModeNonce((n) => n + 1);
            navigateTo('exams');
          }}
          onContinueLearning={handleContinueLearning}
          onOpenSettings={() => setSettingsOpen(true)}
        />

        {isTranslatingUi && (
          <div
            data-testid="ui-translating-notice"
            className="border-b border-blue-200 bg-blue-50 px-4 py-2 text-center text-xs font-medium text-blue-800"
          >
            {uiStrings.curriculum.translatingModules(
              `${getNativeDisplayName(progress.selectedLanguageName)} (${progress.selectedCountry})`
            )}
          </div>
        )}

        {uiTranslationError && !isTranslatingUi && (
          <div
            data-testid="ui-translation-error"
            className="flex flex-wrap items-center justify-center gap-3 border-b border-amber-200 bg-amber-50 px-4 py-2 text-xs text-amber-900"
          >
            <span>{uiTranslationError}</span>
            <button
              type="button"
              onClick={() => setUiRetryNonce((n) => n + 1)}
              className="rounded-md border border-amber-300 bg-white px-2.5 py-0.5 font-semibold text-amber-900 hover:bg-amber-100"
            >
              {uiStrings.errors.retryBtn}
            </button>
          </div>
        )}

        <main className="flex-1">
          {view === 'roadmap' && (
            <RoadmapOverview
              progress={progress}
              onUpdateLearnerName={(name) =>
                updateProgress((prev) => ({
                  ...prev,
                  learnerName: name,
                  lastUpdatedAt: new Date().toISOString(),
                }))
              }
              onUpdateDailyGoal={(minutes) =>
                updateProgress((prev) => ({
                  ...prev,
                  dailyGoalMinutes: minutes,
                  lastUpdatedAt: new Date().toISOString(),
                }))
              }
              onOpenLanguagePicker={() => setShowLanguagePicker(true)}
              onOpenLevelCurriculum={(lvl) => {
                setSelectedCurriculumLevel(lvl);
                navigateTo('curriculum');
              }}
              onOpenExam={(lvl) => {
                setExamFocusLevel(lvl);
                setExamInitialMode('gate');
                setExamModeNonce((n) => n + 1);
                navigateTo('exams');
              }}
              onOpenSpeakingLab={() => navigateTo('speaking')}
              onOpenCertificate={() => navigateTo('certificate')}
              onContinueLearning={handleContinueLearning}
            />
          )}

          {view === 'curriculum' && (
            <CurriculumView
              selectedLevel={selectedCurriculumLevel}
              progress={progress}
              onSelectLevel={setSelectedCurriculumLevel}
              onStartLesson={handleOpenLesson}
              onStartExam={(lvl) => {
                setExamFocusLevel(lvl);
                setExamInitialMode('gate');
                setExamModeNonce((n) => n + 1);
                navigateTo('exams');
              }}
            />
          )}

          {view === 'vocabulary' && (
            <VocabularyHub
              initialLevel={progress.activeLevel || 'beginner'}
              progress={progress}
              onToggleMastered={(word) =>
                updateProgress((prev) => toggleVocabularyWordMastered(prev, word))
              }
              onCompleteQuiz={(correctWords, correctCount) =>
                updateProgress((prev) =>
                  recordVocabularyQuizCompletion(prev, correctWords, correctCount)
                )
              }
              onOpenLesson={handleOpenLesson}
            />
          )}

          {view === 'lesson' && (
            <LessonStudio
              lesson={activeLesson}
              language={progress.language}
              selectedCountry={progress.selectedCountry}
              selectedLanguageName={progress.selectedLanguageName}
              isCompleted={progress.completedLessonIds.includes(activeLesson.id)}
              hasPrevLesson={currentIdx > 0}
              hasNextLesson={currentIdx >= 0 && currentIdx < levelLessons.length - 1}
              onBackToCurriculum={() => {
                setSelectedCurriculumLevel(activeLesson.levelId);
                navigateTo('curriculum');
              }}
              onCompleteLesson={handleCompleteLesson}
              onGoToAdjacentLesson={handleAdjacentLesson}
              onRecordSpeakingBonus={() =>
                updateProgress((prev) => recordSpeakingPractice(prev, 3, 25))
              }
            />
          )}

          {view === 'speaking' && (
            <SpeakingLab
              activeLevel={progress.activeLevel}
              language={progress.language}
              selectedCountry={progress.selectedCountry}
              selectedLanguageName={progress.selectedLanguageName}
              progress={progress}
              onLogSpeakingSession={(mins) =>
                updateProgress((prev) => recordSpeakingPractice(prev, mins ?? 5, 35))
              }
              onRecordSpeakingTestResult={(testId, scorePercent, details) =>
                updateProgress((prev) =>
                  recordSpeakingTestAttempt(prev, testId, scorePercent, details)
                )
              }
            />
          )}

          {view === 'exams' && (
            <ExamCenter
              initialLevel={examFocusLevel}
              initialMode={examInitialMode}
              modeNonce={examModeNonce}
              progress={progress}
              onModeChange={setExamInitialMode}
              onRecordExamResult={handleRecordExamResult}
              onRecordPracticeResult={(examId, scorePercent, details) =>
                updateProgress((prev) =>
                  recordPracticeExamAttempt(prev, examId, scorePercent, undefined, details)
                )
              }
              onOpenLevelCurriculum={(lvl) => {
                setSelectedCurriculumLevel(lvl);
                navigateTo('curriculum');
              }}
              onOpenCertificate={() => navigateTo('certificate')}
            />
          )}

          {view === 'certificate' && (
            <CertificateView
              progress={progress}
              onUpdateLearnerName={(name) =>
                updateProgress((prev) => ({
                  ...prev,
                  learnerName: name,
                  lastUpdatedAt: new Date().toISOString(),
                }))
              }
              onStartExam={(lvl) => {
                setExamFocusLevel(lvl);
                navigateTo('exams');
              }}
            />
          )}
        </main>

        <footer className="no-print border-t border-slate-200 bg-white">
          <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-4 py-6 text-xs text-slate-500 sm:px-6">
            <p>{uiStrings.footer.tagline}</p>
            <div className="flex flex-wrap items-center gap-5">
              <button
                type="button"
                data-testid="footer-change-language-btn"
                onClick={() => setShowLanguagePicker(true)}
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-800 hover:border-blue-600 hover:text-blue-700"
              >
                <Globe2 className="h-3.5 w-3.5 text-blue-700" />
                <span>
                  {uiStrings.footer.languageLabel} {progress.selectedCountry} ·{' '}
                  {getNativeDisplayName(progress.selectedLanguageName)}
                </span>
              </button>
              <button
                type="button"
                onClick={() => navigateTo('roadmap')}
                className="hover:text-slate-900"
              >
                {uiStrings.footer.roadmap}
              </button>
              <button
                type="button"
                onClick={() => navigateTo('curriculum')}
                className="hover:text-slate-900"
              >
                {uiStrings.footer.curriculum}
              </button>
              <button
                type="button"
                onClick={() => navigateTo('vocabulary')}
                className="hover:text-slate-900"
              >
                {uiStrings.footer.vocabulary}
              </button>
              <button
                type="button"
                onClick={() => navigateTo('speaking')}
                className="hover:text-slate-900"
              >
                {uiStrings.footer.speaking}
              </button>
              <button
                type="button"
                onClick={() => {
                  setExamFocusLevel(progress.activeLevel || 'beginner');
                  setExamInitialMode('practice');
                  setExamModeNonce((n) => n + 1);
                  navigateTo('exams');
                }}
                className="hover:text-slate-900"
              >
                {uiStrings.footer.practice}
              </button>
              <button
                type="button"
                onClick={() => {
                  setExamFocusLevel(progress.activeLevel || 'beginner');
                  setExamInitialMode('gate');
                  setExamModeNonce((n) => n + 1);
                  navigateTo('exams');
                }}
                className="hover:text-slate-900"
              >
                {uiStrings.footer.exams}
              </button>
              <button
                type="button"
                data-testid="footer-settings-btn"
                onClick={() => setSettingsOpen(true)}
                className="font-medium text-slate-700 hover:text-blue-700"
              >
                {uiStrings.nav.settings}
              </button>
            </div>
          </div>
        </footer>

        <SettingsModal
          open={settingsOpen}
          progress={progress}
          learnerName={progress.learnerName}
          dailyGoalMinutes={progress.dailyGoalMinutes}
          selectedCountry={progress.selectedCountry}
          selectedLanguageName={progress.selectedLanguageName}
          onClose={() => setSettingsOpen(false)}
          onOpenLanguageSelector={() => setShowLanguagePicker(true)}
          onOpenExams={() => {
            setExamFocusLevel(progress.activeLevel || 'beginner');
            setExamInitialMode('gate');
            setExamModeNonce((n) => n + 1);
            navigateTo('exams');
          }}
          onUpdateProfile={(name, minutes) =>
            updateProgress((prev) => ({
              ...prev,
              learnerName: name,
              dailyGoalMinutes: minutes,
              lastUpdatedAt: new Date().toISOString(),
            }))
          }
          onResetPreview={handleResetPreview}
        />
      </div>
    </UiLanguageProvider>
  );
}
