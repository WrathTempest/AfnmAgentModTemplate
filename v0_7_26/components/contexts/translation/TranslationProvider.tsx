import { flattenTranslations } from '../../../../shared/translations/format';
import { loadTranslationFile } from '../../../util/translationFiles';
import { PropsWithChildren, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useStickyState } from '../../hooks/useStickyState';
import {
  TranslationContext,
  TranslationContextProps,
  SteamLanguageCode,
  BASE_LANGUAGES,
} from './translationContext';
import { setGlobalTranslations, setGlobalLanguage } from '../../../util/translation';
import { IsDebugContext } from '../isDebug/IsDebugContext';
import { modTranslationsRegistry } from '../../../mod/modTranslationsRegistry';

type Translations = Record<string, string>;

const DEBUG_LANGUAGES: SteamLanguageCode[] = ['debug'];

export const TranslationProvider: React.FC<PropsWithChildren> = ({ children }) => {
  const [language, setLanguageState] = useStickyState<SteamLanguageCode>('en', 'GameLanguage');
  const [languageManuallySet, setLanguageManuallySet] = useStickyState<boolean>(
    false,
    'languageManuallySet',
  );
  const [translations, setTranslations] = useState<Translations>({});
  const [isLoading, setIsLoading] = useState(false);
  const [initialTranslationsReady, setInitialTranslationsReady] = useState(false);
  const [modLanguages, setModLanguages] = useState<SteamLanguageCode[]>([]);
  const [modTranslationsVersion, setModTranslationsVersion] = useState(0);
  // Version counter that increments only after translations are fully loaded
  const [translationVersion, setTranslationVersion] = useState(0);

  // Get debug mode state
  const { isDebug, isDebugOverride } = useContext(IsDebugContext);
  const isInDebugMode = isDebug || isDebugOverride;

  // Subscribe to mod translations registry changes
  useEffect(() => {
    const unsubscribe = modTranslationsRegistry.subscribe((addedLanguage) => {
      setModLanguages(modTranslationsRegistry.getModLanguages() as SteamLanguageCode[]);
      setModTranslationsVersion((v) => v + 1);

      // Auto-switch to the language when a mod adds translations
      if (addedLanguage) {
        setLanguageState(addedLanguage as SteamLanguageCode);
      }
    });

    // Initialize with current mod languages
    setModLanguages(modTranslationsRegistry.getModLanguages() as SteamLanguageCode[]);

    return unsubscribe;
  }, [setLanguageState]);

  // Compute available languages based on debug mode and mod languages
  const availableLanguages: SteamLanguageCode[] = useMemo(() => {
    const baseList: SteamLanguageCode[] = isInDebugMode
      ? [...BASE_LANGUAGES, ...DEBUG_LANGUAGES]
      : [...BASE_LANGUAGES];

    // Add mod languages that aren't already in the base list
    const allLanguages = new Set<SteamLanguageCode>(baseList);
    for (const modLang of modLanguages) {
      allLanguages.add(modLang);
    }

    return Array.from(allLanguages);
  }, [isInDebugMode, modLanguages]);

  // Load translations when language changes or mod translations update
  useEffect(() => {
    const loadTranslations = async () => {
      // English is the fallback, no need to load translations
      if (language === 'en') {
        // Still check for mod translations for English
        const modTranslations = modTranslationsRegistry.getMergedTranslations('en');
        if (modTranslations) {
          const flattenedMod = flattenTranslations(modTranslations);
          setTranslations(flattenedMod);
          setGlobalTranslations(flattenedMod);
        } else {
          setTranslations({});
          setGlobalTranslations({});
        }
        setGlobalLanguage('en');
        setTranslationVersion((v) => v + 1);
        setInitialTranslationsReady(true);
        return;
      }

      setIsLoading(true);
      try {
        let baseTranslations: Translations = {};

        // Try to load base game translations
        const isBaseLanguage =
          BASE_LANGUAGES.includes(language) || DEBUG_LANGUAGES.includes(language);
        if (isBaseLanguage) {
          try {
            baseTranslations = flattenTranslations(await loadTranslationFile(language));
          } catch {
            // Base translation file doesn't exist for this language
            console.warn(`No base translation file for language: ${language}`);
          }
        }

        // Get mod translations for this language
        const modTranslations = modTranslationsRegistry.getMergedTranslations(language);
        let mergedTranslations = baseTranslations;

        if (modTranslations) {
          const flattenedMod = flattenTranslations(modTranslations);
          // Merge with mod translations taking precedence
          mergedTranslations = { ...baseTranslations, ...flattenedMod };
        }

        setTranslations(mergedTranslations);
        setGlobalTranslations(mergedTranslations);
        setGlobalLanguage(language);
      } catch (error) {
        console.warn(`Failed to load translations for language: ${language}`, error);
        setTranslations({});
        setGlobalTranslations({});
      } finally {
        setIsLoading(false);
        setTranslationVersion((v) => v + 1);
        setInitialTranslationsReady(true);
      }
    };

    loadTranslations();
  }, [language, modTranslationsVersion]);

  // Fallback debug language if not in debug mode
  useEffect(() => {
    if (language === 'debug' && !isInDebugMode) {
      setLanguageState('en');
    }
  }, [language, isInDebugMode, setLanguageState]);

  // Fallback if current language is no longer available (mod unloaded)
  useEffect(() => {
    if (!availableLanguages.includes(language)) {
      setLanguageState('en');
    }
  }, [availableLanguages, language, setLanguageState]);

  // Translation function
  const t = useCallback(
    (english: string, variables?: Record<string, string | number>, context?: string): string => {
      // If context provided, try contextual key first (e.g., "Manual:speed")
      let result: string | undefined;
      if (context) {
        const contextualKey = `${english}:${context}`;
        result = translations[contextualKey];
      }

      // Fall back to non-contextual lookup
      if (result === undefined) {
        result = translations[english] ?? english;
      }

      // Substitute variables if provided
      if (variables) {
        for (const [key, value] of Object.entries(variables)) {
          result = result.replaceAll(`{${key}}`, String(value));
        }
      }

      return result;
    },
    [translations],
  );

  // Set language and update global state (automatic change, e.g. from the Steam client).
  // Clears the manual-override flag so future Steam changes are applied automatically.
  const setLanguage = useCallback(
    (newLanguage: SteamLanguageCode) => {
      if (availableLanguages.includes(newLanguage)) {
        setLanguageState(newLanguage);
        setLanguageManuallySet(false);
      } else {
        console.warn(
          `Language '${newLanguage}' is not available. Available: ${availableLanguages.join(', ')}`,
        );
      }
    },
    [setLanguageState, setLanguageManuallySet, availableLanguages],
  );

  // Set language as an explicit player choice. Marks it manual so future Steam language
  // changes prompt the player instead of silently overriding their selection.
  const setLanguageManual = useCallback(
    (newLanguage: SteamLanguageCode) => {
      if (availableLanguages.includes(newLanguage)) {
        setLanguageState(newLanguage);
        setLanguageManuallySet(true);
      } else {
        console.warn(
          `Language '${newLanguage}' is not available. Available: ${availableLanguages.join(', ')}`,
        );
      }
    },
    [setLanguageState, setLanguageManuallySet, availableLanguages],
  );

  const contextValue: TranslationContextProps = useMemo(
    () => ({
      t,
      language,
      setLanguage,
      setLanguageManual,
      languageManuallySet,
      availableLanguages,
      isLoading,
      translationVersion,
    }),
    [
      t,
      language,
      setLanguage,
      setLanguageManual,
      languageManuallySet,
      isLoading,
      availableLanguages,
      translationVersion,
    ],
  );

  return (
    <TranslationContext.Provider value={contextValue}>
      {initialTranslationsReady ? children : null}
    </TranslationContext.Provider>
  );
};
