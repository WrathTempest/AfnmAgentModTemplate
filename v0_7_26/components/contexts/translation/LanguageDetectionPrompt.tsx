import { PropsWithChildren, useContext, useEffect, useState } from 'react';
import { Box, Typography } from '@mui/material';
import { GameButton } from '../../mui/GameButton';
import { GameDialog } from '../../game/GameDialog';
import { TranslationContext, SteamLanguageCode } from './translationContext';
import { useStickyState } from '../../hooks/useStickyState';
import { steamService } from '../../../util/steamAPI';
import { IsDebugContext } from '../isDebug/IsDebugContext';

/**
 * Maps ALL Steam API language codes (from currentGameLanguage()) to game language codes.
 * The prompt will only appear for languages that exist in availableLanguages,
 * but having the full mapping future-proofs us when new translations are added.
 */
const STEAM_LANGUAGE_MAP: Record<string, SteamLanguageCode> = {
  arabic: 'ar',
  bulgarian: 'bg',
  schinese: 'zh-CN',
  tchinese: 'zh-TW',
  czech: 'cs',
  danish: 'da',
  dutch: 'nl',
  french: 'fr',
  german: 'de',
  greek: 'el',
  hungarian: 'hu',
  indonesian: 'id',
  italian: 'it',
  japanese: 'ja',
  koreana: 'ko',
  norwegian: 'no',
  polish: 'po',
  portuguese: 'pt',
  brazilian: 'pt-BR',
  romanian: 'ro',
  russian: 'ru',
  spanish: 'es',
  latam: 'es',
  swedish: 'sv',
  thai: 'th',
  turkish: 'tr',
  ukrainian: 'uk',
  vietnamese: 'vi',
};

/**
 * Maps BCP-47 locale prefixes (from navigator.language / Electron getLocale) to game language codes.
 * All keys must be lowercase. Checked exact-match first, then primary subtag.
 */
const LOCALE_PREFIX_MAP: Record<string, SteamLanguageCode> = {
  ar: 'ar',
  bg: 'bg',
  'zh-cn': 'zh-CN',
  'zh-hans': 'zh-CN',
  'zh-tw': 'zh-TW',
  'zh-hant': 'zh-TW',
  zh: 'zh-CN',
  cs: 'cs',
  da: 'da',
  nl: 'nl',
  fr: 'fr',
  de: 'de',
  el: 'el',
  hu: 'hu',
  id: 'id',
  it: 'it',
  ja: 'ja',
  ko: 'ko',
  no: 'no',
  nb: 'no',
  nn: 'no',
  pl: 'po',
  'pt-br': 'pt-BR',
  pt: 'pt',
  ro: 'ro',
  ru: 'ru',
  es: 'es',
  sv: 'sv',
  th: 'th',
  tr: 'tr',
  uk: 'uk',
  vi: 'vi',
};

/** Native display names for all language codes (used in the prompt buttons) */
const LANGUAGE_DISPLAY_NAMES: Record<SteamLanguageCode, string> = {
  en: 'English',
  ar: 'العربية',
  bg: 'Български',
  'zh-CN': '中文 (简体)',
  'zh-TW': '中文 (繁體)',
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
  'pt-BR': 'Português (Brasil)',
  ro: 'Română',
  ru: 'Русский',
  es: 'Español',
  sv: 'Svenska',
  th: 'ไทย',
  tr: 'Türkçe',
  uk: 'Українська',
  vi: 'Tiếng Việt',
  debug: 'Debug',
};

interface PromptStrings {
  title: string;
  body: string;
  switchButton: string;
  keepButton: string;
}

/**
 * Hardcoded prompt strings in each language.
 * Since translations aren't loaded yet when this prompt shows, we inline them here.
 * 'en' and 'debug' entries exist for type completeness but are never shown.
 */
const PROMPT_STRINGS: Record<SteamLanguageCode, PromptStrings> = {
  en: {
    title: 'Language',
    body: 'Would you like to change your language?',
    switchButton: 'Switch Language',
    keepButton: 'Keep English',
  },
  debug: {
    title: 'Debug',
    body: 'Debug language prompt',
    switchButton: 'Switch',
    keepButton: 'Keep English',
  },
  ru: {
    title: 'Язык / Language',
    body: 'Мы обнаружили, что ваш язык — Русский. Хотите играть на русском?',
    switchButton: 'Играть на русском',
    keepButton: 'Play in English',
  },
  'zh-CN': {
    title: '语言 / Language',
    body: '我们检测到您的语言为简体中文。您想使用中文进行游戏吗？',
    switchButton: '使用中文',
    keepButton: 'Play in English',
  },
  'zh-TW': {
    title: '語言 / Language',
    body: '我們偵測到您的語言為繁體中文。您想使用中文進行遊戲嗎？',
    switchButton: '使用中文',
    keepButton: 'Play in English',
  },
  es: {
    title: 'Idioma / Language',
    body: 'Hemos detectado que tu idioma es Español. ¿Te gustaría jugar en español?',
    switchButton: 'Jugar en español',
    keepButton: 'Play in English',
  },
  de: {
    title: 'Sprache / Language',
    body: 'Wir haben erkannt, dass deine Sprache Deutsch ist. Möchtest du auf Deutsch spielen?',
    switchButton: 'Auf Deutsch spielen',
    keepButton: 'Play in English',
  },
  fr: {
    title: 'Langue / Language',
    body: 'Nous avons détecté que votre langue est le Français. Souhaitez-vous jouer en français\u00a0?',
    switchButton: 'Jouer en français',
    keepButton: 'Play in English',
  },
  ja: {
    title: '言語 / Language',
    body: 'お使いの言語が日本語であることを検出しました。日本語でプレイしますか？',
    switchButton: '日本語でプレイ',
    keepButton: 'Play in English',
  },
  'pt-BR': {
    title: 'Idioma / Language',
    body: 'Detectamos que seu idioma é Português. Gostaria de jogar em português?',
    switchButton: 'Jogar em português',
    keepButton: 'Play in English',
  },
  pt: {
    title: 'Idioma / Language',
    body: 'Detectámos que o seu idioma é Português. Gostaria de jogar em português?',
    switchButton: 'Jogar em português',
    keepButton: 'Play in English',
  },
  th: {
    title: 'ภาษา / Language',
    body: 'เราตรวจพบว่าภาษาของคุณคือภาษาไทย คุณต้องการเล่นเป็นภาษาไทยหรือไม่?',
    switchButton: 'เล่นเป็นภาษาไทย',
    keepButton: 'Play in English',
  },
  ko: {
    title: '언어 / Language',
    body: '사용 언어가 한국어로 감지되었습니다. 한국어로 플레이하시겠습니까?',
    switchButton: '한국어로 플레이',
    keepButton: 'Play in English',
  },
  po: {
    title: 'Język / Language',
    body: 'Wykryliśmy, że Twoim językiem jest Polski. Czy chcesz grać po polsku?',
    switchButton: 'Graj po polsku',
    keepButton: 'Play in English',
  },
  ar: {
    title: 'اللغة / Language',
    body: 'اكتشفنا أن لغتك هي العربية. هل تريد اللعب باللغة العربية؟',
    switchButton: 'العب بالعربية',
    keepButton: 'Play in English',
  },
  bg: {
    title: 'Език / Language',
    body: 'Открихме, че вашият език е Български. Искате ли да играете на български?',
    switchButton: 'Играй на български',
    keepButton: 'Play in English',
  },
  cs: {
    title: 'Jazyk / Language',
    body: 'Zjistili jsme, že váš jazyk je Čeština. Chcete hrát v češtině?',
    switchButton: 'Hrát v češtině',
    keepButton: 'Play in English',
  },
  da: {
    title: 'Sprog / Language',
    body: 'Vi har registreret, at dit sprog er Dansk. Vil du spille på dansk?',
    switchButton: 'Spil på dansk',
    keepButton: 'Play in English',
  },
  nl: {
    title: 'Taal / Language',
    body: 'We hebben gedetecteerd dat je taal Nederlands is. Wil je in het Nederlands spelen?',
    switchButton: 'Speel in het Nederlands',
    keepButton: 'Play in English',
  },
  el: {
    title: 'Γλώσσα / Language',
    body: 'Εντοπίσαμε ότι η γλώσσα σας είναι τα Ελληνικά. Θέλετε να παίξετε στα ελληνικά;',
    switchButton: 'Παίξε στα ελληνικά',
    keepButton: 'Play in English',
  },
  hu: {
    title: 'Nyelv / Language',
    body: 'Észleltük, hogy a nyelved Magyar. Szeretnél magyarul játszani?',
    switchButton: 'Játék magyarul',
    keepButton: 'Play in English',
  },
  id: {
    title: 'Bahasa / Language',
    body: 'Kami mendeteksi bahwa bahasa Anda adalah Bahasa Indonesia. Apakah Anda ingin bermain dalam Bahasa Indonesia?',
    switchButton: 'Main dalam Bahasa Indonesia',
    keepButton: 'Play in English',
  },
  it: {
    title: 'Lingua / Language',
    body: 'Abbiamo rilevato che la tua lingua è Italiano. Vuoi giocare in italiano?',
    switchButton: 'Gioca in italiano',
    keepButton: 'Play in English',
  },
  no: {
    title: 'Språk / Language',
    body: 'Vi oppdaget at språket ditt er Norsk. Vil du spille på norsk?',
    switchButton: 'Spill på norsk',
    keepButton: 'Play in English',
  },
  ro: {
    title: 'Limbă / Language',
    body: 'Am detectat că limba dvs. este Română. Doriți să jucați în română?',
    switchButton: 'Joacă în română',
    keepButton: 'Play in English',
  },
  sv: {
    title: 'Språk / Language',
    body: 'Vi upptäckte att ditt språk är Svenska. Vill du spela på svenska?',
    switchButton: 'Spela på svenska',
    keepButton: 'Play in English',
  },
  tr: {
    title: 'Dil / Language',
    body: 'Dilinizin Türkçe olduğunu tespit ettik. Türkçe oynamak ister misiniz?',
    switchButton: 'Türkçe oyna',
    keepButton: 'Play in English',
  },
  uk: {
    title: 'Мова / Language',
    body: 'Ми виявили, що ваша мова — Українська. Бажаєте грати українською?',
    switchButton: 'Грати українською',
    keepButton: 'Play in English',
  },
  vi: {
    title: 'Ngôn ngữ / Language',
    body: 'Chúng tôi phát hiện ngôn ngữ của bạn là Tiếng Việt. Bạn có muốn chơi bằng Tiếng Việt không?',
    switchButton: 'Chơi bằng Tiếng Việt',
    keepButton: 'Play in English',
  },
};

/**
 * Maps a BCP-47 locale string to a game language code.
 * Tries exact match first (e.g. "zh-cn"), then prefix (e.g. "zh").
 */
function localeToGameLanguage(locale: string): SteamLanguageCode | undefined {
  const lower = locale.toLowerCase();

  // Try exact match first
  if (LOCALE_PREFIX_MAP[lower]) {
    return LOCALE_PREFIX_MAP[lower];
  }

  // Try with just the primary subtag (e.g. "fr" from "fr-FR")
  const primary = lower.split('-')[0];
  return LOCALE_PREFIX_MAP[primary];
}

/**
 * Maps a raw Steam language name (from currentGameLanguage(), e.g. "french", "english")
 * to a game language code. Steam's "english" maps to 'en' so that a change back to
 * English can be detected and applied like any other language change.
 */
function steamRawToGameLanguage(raw: string): SteamLanguageCode | undefined {
  const lower = raw.toLowerCase();
  if (lower === 'english') return 'en';
  return STEAM_LANGUAGE_MAP[lower];
}

/**
 * Reads the current Steam client game language, mapped to a game language code.
 * Returns null when Steam is unavailable or the language is not recognised.
 */
async function getSteamGameLanguage(): Promise<SteamLanguageCode | null> {
  try {
    const steamReady = await steamService.isReady();
    if (!steamReady) return null;
    const steamLang = await steamService.getGameLanguage();
    if (!steamLang) return null;
    return steamRawToGameLanguage(steamLang) ?? null;
  } catch {
    return null;
  }
}

/**
 * Detects the user's preferred language from system locale (Electron / navigator).
 * Returns the detected language, or null if English/undetectable.
 */
async function detectLocaleLanguage(
  availableLanguages: SteamLanguageCode[],
): Promise<SteamLanguageCode | null> {
  // 1. Try Electron system locale via IPC
  try {
    const systemLocale = await window.electronAPI.invoke('getSystemLocale');
    if (systemLocale && typeof systemLocale === 'string') {
      const mapped = localeToGameLanguage(systemLocale);
      if (mapped && availableLanguages.includes(mapped)) {
        return mapped;
      }
    }
  } catch {
    // IPC not available, fall through to navigator
  }

  // 2. Fall back to browser navigator.language
  if (navigator.language && !navigator.language.startsWith('en')) {
    const mapped = localeToGameLanguage(navigator.language);
    if (mapped && availableLanguages.includes(mapped)) {
      return mapped;
    }
  }

  return null;
}

interface SteamChangeStrings {
  title: string;
  body: string;
}

/**
 * Title/body for the "your Steam language changed" popup, shown in the player's
 * CURRENT (manually selected) language. The two choice buttons use the native
 * language display names, so only the title and body need localising here.
 */
const STEAM_CHANGE_STRINGS: Record<SteamLanguageCode, SteamChangeStrings> = {
  en: {
    title: 'Language',
    body: 'Your Steam language has changed. Which language would you like to use?',
  },
  debug: { title: 'Debug', body: 'Steam language changed. Which language would you like to use?' },
  ru: { title: 'Язык', body: 'Язык в Steam изменился. Какой язык вы хотите использовать?' },
  'zh-CN': { title: '语言', body: '您的 Steam 语言已更改。您想使用哪种语言？' },
  'zh-TW': { title: '語言', body: '您的 Steam 語言已變更。您想使用哪種語言？' },
  es: { title: 'Idioma', body: 'Tu idioma de Steam ha cambiado. ¿Qué idioma quieres usar?' },
  de: {
    title: 'Sprache',
    body: 'Deine Steam-Sprache hat sich geändert. Welche Sprache möchtest du verwenden?',
  },
  fr: {
    title: 'Langue',
    body: 'La langue de votre Steam a changé. Quelle langue souhaitez-vous utiliser ?',
  },
  ja: { title: '言語', body: 'Steamの言語が変更されました。どの言語を使用しますか？' },
  'pt-BR': {
    title: 'Idioma',
    body: 'Seu idioma do Steam mudou. Qual idioma você gostaria de usar?',
  },
  pt: { title: 'Idioma', body: 'O seu idioma do Steam mudou. Que idioma gostaria de utilizar?' },
  th: { title: 'ภาษา', body: 'ภาษา Steam ของคุณเปลี่ยนไปแล้ว คุณต้องการใช้ภาษาใด?' },
  ko: { title: '언어', body: 'Steam 언어가 변경되었습니다. 어떤 언어를 사용하시겠습니까?' },
  po: { title: 'Język', body: 'Twój język Steam się zmienił. Którego języka chcesz używać?' },
  ar: { title: 'اللغة', body: 'تغيّرت لغة Steam لديك. ما اللغة التي تريد استخدامها؟' },
  bg: { title: 'Език', body: 'Вашият език в Steam се промени. Кой език искате да използвате?' },
  cs: { title: 'Jazyk', body: 'Váš jazyk Steamu se změnil. Který jazyk chcete použít?' },
  da: { title: 'Sprog', body: 'Dit Steam-sprog er ændret. Hvilket sprog vil du bruge?' },
  nl: { title: 'Taal', body: 'Je Steam-taal is gewijzigd. Welke taal wil je gebruiken?' },
  el: {
    title: 'Γλώσσα',
    body: 'Η γλώσσα του Steam σας άλλαξε. Ποια γλώσσα θέλετε να χρησιμοποιήσετε;',
  },
  hu: { title: 'Nyelv', body: 'A Steam nyelve megváltozott. Melyik nyelvet szeretnéd használni?' },
  id: {
    title: 'Bahasa',
    body: 'Bahasa Steam Anda telah berubah. Bahasa mana yang ingin Anda gunakan?',
  },
  it: { title: 'Lingua', body: 'La lingua di Steam è cambiata. Quale lingua vuoi usare?' },
  no: { title: 'Språk', body: 'Steam-språket ditt har endret seg. Hvilket språk vil du bruke?' },
  ro: { title: 'Limbă', body: 'Limba Steam s-a schimbat. Ce limbă doriți să folosiți?' },
  sv: { title: 'Språk', body: 'Ditt Steam-språk har ändrats. Vilket språk vill du använda?' },
  tr: { title: 'Dil', body: 'Steam diliniz değişti. Hangi dili kullanmak istersiniz?' },
  uk: { title: 'Мова', body: 'Ваша мова в Steam змінилася. Яку мову ви хочете використовувати?' },
  vi: {
    title: 'Ngôn ngữ',
    body: 'Ngôn ngữ Steam của bạn đã thay đổi. Bạn muốn sử dụng ngôn ngữ nào?',
  },
};

export const LanguageDetectionPrompt: React.FC<PropsWithChildren> = ({ children }) => {
  const { setLanguage, setLanguageManual, languageManuallySet, availableLanguages, language } =
    useContext(TranslationContext);
  const { isDebug, isDebugOverride } = useContext(IsDebugContext);
  const isInDebugMode = isDebug || isDebugOverride;
  const [prompted, setPrompted] = useStickyState<boolean>(false, 'languageDetectionPrompted');
  // Track the last Steam language we synced with, so we only react when it changes.
  // Stored as a game language code (including 'en' for Steam's "english").
  const [lastAppliedSteamLanguage, setLastAppliedSteamLanguage] =
    useStickyState<SteamLanguageCode | null>(null, 'lastAppliedSteamLanguage');
  const [detectedLanguage, setDetectedLanguage] = useState<SteamLanguageCode | null>(null);
  const [showPrompt, setShowPrompt] = useState(false);
  // Target language for the "Steam language changed" popup (shown when the player has
  // manually overridden the language and Steam then changes to something different).
  const [steamChangeTarget, setSteamChangeTarget] = useState<SteamLanguageCode | null>(null);
  const [showSteamChangePrompt, setShowSteamChangePrompt] = useState(false);

  useEffect(() => {
    // In debug mode, show the debug language prompt once on startup while still on English,
    // and only if the player hasn't been prompted or made a manual language choice.
    if (isInDebugMode) {
      if (language === 'en' && !prompted && !languageManuallySet) {
        setDetectedLanguage('debug');
        setShowPrompt(true);
      }
      return;
    }

    let cancelled = false;

    const run = async () => {
      const steamLanguage = await getSteamGameLanguage();
      if (cancelled) return;

      if (steamLanguage && availableLanguages.includes(steamLanguage)) {
        const steamChanged = steamLanguage !== lastAppliedSteamLanguage;
        // On a first run with no prior sync, treat Steam=English as "no preference" so we
        // can still fall through to system-locale detection (matching previous behaviour).
        const initialEnglishNoPriorSync =
          lastAppliedSteamLanguage === null && steamLanguage === 'en';

        if (steamChanged && !initialEnglishNoPriorSync) {
          if (!languageManuallySet) {
            // Steam language is new or changed and the player hasn't manually overridden it:
            // apply it automatically.
            console.log(`[LanguageDetection] Auto-applying Steam language: ${steamLanguage}`);
            setLanguage(steamLanguage);
            setLastAppliedSteamLanguage(steamLanguage);
          } else if (steamLanguage !== language) {
            // Player manually chose a language and Steam has since changed to a different one:
            // ask which to use (in the player's current language).
            setSteamChangeTarget(steamLanguage);
            setShowSteamChangePrompt(true);
          } else {
            // Steam matches the player's current manual choice already: just record it.
            setLastAppliedSteamLanguage(steamLanguage);
          }
          return;
        }

        // Steam reported a usable non-English language that we're already synced with:
        // respect it and skip system-locale prompting.
        if (steamLanguage !== 'en') return;
        // Otherwise (Steam=English, no prior sync) fall through to locale detection below.
      }

      // No usable Steam signal: fall back to system-locale detection, but only while the
      // player is still on English and hasn't been prompted or made a manual choice.
      if (language !== 'en' || prompted || languageManuallySet) return;
      const detected = await detectLocaleLanguage(availableLanguages);
      if (cancelled) return;
      if (detected) {
        setDetectedLanguage(detected);
        setShowPrompt(true);
      }
    };

    run();

    return () => {
      cancelled = true;
    };
  }, [
    prompted,
    language,
    availableLanguages,
    isInDebugMode,
    languageManuallySet,
    setLanguage,
    setPrompted,
    lastAppliedSteamLanguage,
    setLastAppliedSteamLanguage,
  ]);

  const handleSwitchLanguage = () => {
    if (detectedLanguage) {
      // Choosing a language from the locale prompt is an explicit player choice.
      setLanguageManual(detectedLanguage);
    }
    setPrompted(true);
    setShowPrompt(false);
  };

  const handleKeepEnglish = () => {
    setPrompted(true);
    setShowPrompt(false);
  };

  // Player accepts the new Steam language: apply it and resync (clears manual override).
  const handleUseSteamLanguage = () => {
    if (steamChangeTarget) {
      setLanguage(steamChangeTarget);
      setLastAppliedSteamLanguage(steamChangeTarget);
    }
    setShowSteamChangePrompt(false);
  };

  // Player keeps their current language: record the Steam value so we don't ask again for it.
  const handleKeepCurrentLanguage = () => {
    if (steamChangeTarget) {
      setLastAppliedSteamLanguage(steamChangeTarget);
    }
    setShowSteamChangePrompt(false);
  };

  const displayName = detectedLanguage ? LANGUAGE_DISPLAY_NAMES[detectedLanguage] : '';
  const strings = detectedLanguage ? PROMPT_STRINGS[detectedLanguage] : undefined;

  const steamChangeStrings = STEAM_CHANGE_STRINGS[language];

  return (
    <>
      {children}
      {showSteamChangePrompt && steamChangeTarget && (
        <GameDialog
          id="steam-language-change-prompt"
          showBackdrop
          width="sm"
          height="50vh"
          allowKeybinding
        >
          <Box
            sx={{
              flexGrow: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 3,
              py: 2,
            }}
          >
            <Typography
              sx={{
                fontFamily: 'fancyFont',
                fontSize: '180%',
                fontWeight: 600,
                textAlign: 'center',
              }}
            >
              {steamChangeStrings.title}
            </Typography>

            <Typography
              sx={{
                fontSize: '115%',
                textAlign: 'center',
              }}
            >
              {steamChangeStrings.body}
            </Typography>

            <Box
              sx={{
                flexGrow: 1,
              }}
            />

            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                gap: 2,
                width: '100%',
                mt: 1,
              }}
            >
              <GameButton
                onClick={handleUseSteamLanguage}
                sx={{
                  fontSize: '180%',
                  py: 2.5,
                  width: '100%',
                }}
              >
                {LANGUAGE_DISPLAY_NAMES[steamChangeTarget]}
              </GameButton>

              <GameButton
                onClick={handleKeepCurrentLanguage}
                sx={{
                  fontSize: '180%',
                  py: 2.5,
                  width: '100%',
                }}
              >
                {LANGUAGE_DISPLAY_NAMES[language]}
              </GameButton>
            </Box>

            <Box
              sx={{
                flexGrow: 1,
              }}
            />
          </Box>
        </GameDialog>
      )}
      {showPrompt && detectedLanguage && strings && (
        <GameDialog
          id="language-detection-prompt"
          showBackdrop
          width="sm"
          height="50vh"
          allowKeybinding
        >
          <Box
            sx={{
              flexGrow: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 3,
              py: 2,
            }}
          >
            <Typography
              sx={{
                fontFamily: 'fancyFont',
                fontSize: '180%',
                fontWeight: 600,
                textAlign: 'center',
              }}
            >
              {strings.title}
            </Typography>

            <Typography
              sx={{
                fontSize: '115%',
                textAlign: 'center',
              }}
            >
              {strings.body}
            </Typography>

            <Box
              sx={{
                flexGrow: 1,
              }}
            />

            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                gap: 2,
                width: '100%',
                mt: 1,
              }}
            >
              <GameButton
                onClick={handleSwitchLanguage}
                sx={{
                  fontSize: '180%',
                  py: 2.5,
                  width: '100%',
                }}
              >
                {displayName}
              </GameButton>

              <GameButton
                onClick={handleKeepEnglish}
                sx={{
                  fontSize: '180%',
                  py: 2.5,
                  width: '100%',
                }}
              >
                English
              </GameButton>
            </Box>

            <Box
              sx={{
                flexGrow: 1,
              }}
            />
          </Box>
        </GameDialog>
      )}
    </>
  );
};
