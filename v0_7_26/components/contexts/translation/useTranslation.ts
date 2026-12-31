import { useContext } from 'react';
import { TranslationContext, TranslationContextProps } from './translationContext';

/**
 * Hook to access translation functions and language settings.
 *
 * @example
 * const { t, language, setLanguage } = useTranslation();
 * return <div>{t("Settings")}</div>;
 */
export function useTranslation(): TranslationContextProps {
  return useContext(TranslationContext);
}

/**
 * Convenience hook that just returns the t() function.
 *
 * @example
 * const t = useT();
 * return <div>{t("Settings")}</div>;
 */
export function useT(): TranslationContextProps['t'] {
  return useContext(TranslationContext).t;
}
