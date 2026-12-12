import { createContext, useContext, type ReactNode } from 'react';
import { EN_STRINGS, type UiStrings } from '../data/i18n';

interface UiLanguageContextValue {
  strings: UiStrings;
  selectedCountry: string;
  selectedLanguageName: string;
  isRtl: boolean;
  isTranslatingUi: boolean;
}

const UiLanguageContext = createContext<UiLanguageContextValue>({
  strings: EN_STRINGS,
  selectedCountry: 'Bangladesh',
  selectedLanguageName: 'Bengali',
  isRtl: false,
  isTranslatingUi: false,
});

export function UiLanguageProvider({
  value,
  children,
}: {
  value: UiLanguageContextValue;
  children: ReactNode;
}) {
  return (
    <UiLanguageContext.Provider value={value}>{children}</UiLanguageContext.Provider>
  );
}

export function useUiStrings(): UiStrings {
  return useContext(UiLanguageContext).strings;
}

export function useUiLanguageMeta(): UiLanguageContextValue {
  return useContext(UiLanguageContext);
}
