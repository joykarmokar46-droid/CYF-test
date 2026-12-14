import { useUiStrings } from '../context/UiLanguageContext';
import type { AppLanguage, LevelId, UserProgress } from '../types/learning';
import type { SpeakingTestResultDetails } from '../utils/progression';
import { SpeakingTestStudio } from './SpeakingTestStudio';

interface SpeakingLabProps {
  activeLevel: LevelId;
  language?: AppLanguage;
  selectedCountry?: string;
  selectedLanguageName?: string;
  progress: UserProgress;
  onLogSpeakingSession?: (minutes?: number) => void;
  onRecordSpeakingTestResult: (
    testId: string,
    scorePercent: number,
    details: SpeakingTestResultDetails
  ) => void;
}

export function SpeakingLab({
  activeLevel,
  progress,
  onRecordSpeakingTestResult,
}: SpeakingLabProps) {
  const t = useUiStrings();

  return (
    <div className="mx-auto max-w-[1200px] space-y-8 px-4 py-8 sm:px-6">
      <div className="border-b border-slate-200 pb-6">
        <p className="text-xs font-medium text-slate-500">
          {t.speaking.eyebrow}
        </p>
        <h1 className="mt-1 font-display text-3xl font-semibold text-slate-900">
          {t.speaking.title}
        </h1>
      </div>

      <SpeakingTestStudio
        initialLevel={activeLevel}
        progress={progress}
        onRecordSpeakingTestResult={onRecordSpeakingTestResult}
      />
    </div>
  );
}
