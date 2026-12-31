import { createContext } from 'react';

/** All valid game language codes. Single source of truth. */
export type SteamLanguageCode =
  | 'en'
  | 'ar'
  | 'bg'
  | 'zh-CN'
  | 'zh-TW'
  | 'cs'
  | 'da'
  | 'nl'
  | 'fr'
  | 'de'
  | 'el'
  | 'hu'
  | 'id'
  | 'it'
  | 'ja'
  | 'ko'
  | 'no'
  | 'po'
  | 'pt'
  | 'pt-BR'
  | 'ro'
  | 'ru'
  | 'es'
  | 'sv'
  | 'th'
  | 'tr'
  | 'uk'
  | 'vi'
  | 'debug';

/** Base game languages (always available). */
export const BASE_LANGUAGES: SteamLanguageCode[] = [
  'en',
  'ru',
  'zh-CN',
  'es',
  'de',
  'fr',
  'ja',
  'pt-BR',
  'th',
  'ko',
  'po',
  'vi',
  'zh-TW',
];

export interface TranslationContextProps {
  /**
   * Translate a string. Returns the translation if available, otherwise returns the original English text.
   * @param english The English text (also serves as the translation key)
   * @param variables Optional variables to substitute in the translated string
   * @param context Optional context for disambiguation (e.g., 'speed', 'itemKind')
   */
  t: (english: string, variables?: Record<string, string | number>, context?: string) => string;

  /** Current language code */
  language: SteamLanguageCode;

  /**
   * Set the current language. This is treated as a non-manual (automatic) change,
   * e.g. applied from the Steam client language. It clears the manual-override flag.
   */
  setLanguage: (language: SteamLanguageCode) => void;

  /**
   * Set the current language as an explicit user choice (e.g. the options dropdown
   * or a language prompt button). Marks the language as manually set so that future
   * Steam language changes prompt instead of silently overriding the player's choice.
   */
  setLanguageManual: (language: SteamLanguageCode) => void;

  /** Whether the current language was set explicitly by the player. */
  languageManuallySet: boolean;

  /** List of available language codes */
  availableLanguages: SteamLanguageCode[];

  /** Whether translations are still loading */
  isLoading: boolean;

  /**
   * Version counter that increments after translations are fully loaded.
   * Use this as a React key to trigger re-renders only after new translations are ready.
   */
  translationVersion: number;
}

// Default implementation returns English text unchanged
const defaultContext: TranslationContextProps = {
  t: (english: string) => english,
  language: 'en',
  setLanguage: () => {},
  setLanguageManual: () => {},
  languageManuallySet: false,
  availableLanguages: ['en'],
  isLoading: false,
  translationVersion: 0,
};

export const TranslationContext = createContext<TranslationContextProps>(defaultContext);
