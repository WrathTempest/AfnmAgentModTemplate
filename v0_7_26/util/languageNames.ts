import { SteamLanguageCode } from '../components/contexts/translation/translationContext';

/**
 * Maps language codes to their native display names
 * Used in the language selector dropdown in settings
 */
export const languageNames: Record<SteamLanguageCode, string> = {
  en: 'English',
  ar: 'العربية',
  bg: 'Български',
  'zh-CN': '简体中文',
  'zh-TW': '繁體中文',
  cs: 'Čeština',
  da: 'Dansk',
  nl: 'Nederlands',
  fr: 'Français',
  de: 'Deutsch',
  el: 'Ελληνικά',
  hu: 'Magyar',
  id: 'Bahasa Indonesia',
  it: 'Italiano',
  ja: '日本語',
  ko: '한국어',
  no: 'Norsk',
  po: 'Polski',
  pt: 'Português',
  'pt-BR': 'Português-Brasil',
  ro: 'Română',
  ru: 'Русский',
  es: 'Español',
  sv: 'Svenska',
  th: 'ไทย',
  tr: 'Türkçe',
  uk: 'Українська',
  vi: 'Tiếng Việt',
  debug: 'Debug (---)',
};
