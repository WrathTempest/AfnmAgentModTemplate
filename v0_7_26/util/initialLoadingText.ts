import { getStickyValue } from './stickyState';
import type { SteamLanguageCode } from '../components/contexts/translation/translationContext';

const LOADING_TRANSLATIONS: Record<SteamLanguageCode, string> = {
  en: 'Loading...',
  debug: '-------...',
  ru: 'Загрузка...',
  'zh-CN': '加载中...',
  'zh-TW': '載入中...',
  es: 'Cargando...',
  de: 'Wird geladen...',
  fr: 'Chargement...',
  ja: '読み込み中...',
  'pt-BR': 'Carregando...',
  th: 'กำลังโหลด...',
  ko: '로딩 중...',
  po: 'Ładowanie...',
  vi: 'Đang tải...',
  ar: 'Loading...',
  bg: 'Loading...',
  cs: 'Loading...',
  da: 'Loading...',
  nl: 'Loading...',
  el: 'Loading...',
  hu: 'Loading...',
  id: 'Loading...',
  it: 'Loading...',
  no: 'Loading...',
  pt: 'Loading...',
  ro: 'Loading...',
  sv: 'Loading...',
  tr: 'Loading...',
  uk: 'Loading...',
};

/** Returns the "Loading..." splash text in the player's selected language. */
export function getInitialLoadingText(): string {
  const language = getStickyValue<SteamLanguageCode>('GameLanguage', 'en');
  return LOADING_TRANSLATIONS[language] ?? LOADING_TRANSLATIONS.en;
}
