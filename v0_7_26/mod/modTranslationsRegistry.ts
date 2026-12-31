import { flattenTranslations, isTranslationFile } from '../../shared/translations/format';
/**
 * Registry for mod-provided translations.
 * Mods can register translations for existing or new languages.
 * When a language has both base game and mod translations, they are merged
 * with mod translations taking precedence.
 */

type TranslationData = Record<string, unknown>;

type TranslationSource = 'auto' | 'manual';

interface ModTranslationEntry {
  modName: string;
  language: string;
  translations: TranslationData;
  source: TranslationSource;
}

class ModTranslationsRegistry {
  private entries: ModTranslationEntry[] = [];
  private templates: Map<string, TranslationData> = new Map();
  private listeners: Array<(language: string | null) => void> = [];

  /**
   * Register translations from a mod.
   * Manual registrations (via api.addTranslation) override auto-loaded ones
   * from the same mod.
   * @param modName - Name of the mod providing translations
   * @param language - Language code (e.g., 'ru', 'zh', 'es')
   * @param translations - Translation data in the same format as template.json
   * @param source - Whether this was auto-loaded from files or manually registered
   */
  register(
    modName: string,
    language: string,
    translations: TranslationData,
    source: TranslationSource = 'manual',
  ): void {
    this.entries.push({ modName, language, translations, source });
    this.notifyListeners(language);
  }

  /**
   * Get all unique language codes that have mod translations.
   * If modName is provided, returns only languages for that specific mod.
   */
  getModLanguages(modName?: string): string[] {
    const languages = new Set<string>();
    for (const entry of this.entries) {
      if (!modName || entry.modName === modName) {
        languages.add(entry.language);
      }
    }
    return Array.from(languages);
  }

  /**
   * Get merged translations for a specific language.
   * Merge order (each layer overrides the previous):
   *   1. Auto-loaded translations, in mod load order
   *   2. Manual translations (via addTranslation), in mod load order
   * This ensures manual addTranslation() calls override auto-loaded files
   * from the same or earlier mods, and later mods override earlier ones.
   * @param language - Language code to get translations for
   * @returns Merged translation data, or undefined if no mod translations exist for this language
   */
  getMergedTranslations(language: string): TranslationData | undefined {
    const languageEntries = this.entries.filter((e) => e.language === language);
    if (languageEntries.length === 0) {
      return undefined;
    }

    // Apply auto-loaded first, then manual — both in registration order
    const autoEntries = languageEntries.filter((e) => e.source === 'auto');
    const manualEntries = languageEntries.filter((e) => e.source === 'manual');

    let merged: TranslationData = {};
    for (const entry of autoEntries) {
      merged = this.deepMerge(merged, entry.translations);
    }
    for (const entry of manualEntries) {
      merged = this.deepMerge(merged, entry.translations);
    }
    return merged;
  }

  /**
   * Check if any mods have registered translations for a language.
   */
  hasTranslationsFor(language: string): boolean {
    return this.entries.some((e) => e.language === language);
  }

  /**
   * Subscribe to changes in the registry.
   * Listener receives the language that was just added, or null on clear.
   */
  subscribe(listener: (language: string | null) => void): () => void {
    this.listeners.push(listener);
    return () => {
      const index = this.listeners.indexOf(listener);
      if (index > -1) {
        this.listeners.splice(index, 1);
      }
    };
  }

  /**
   * Register a mod's translation template (the blank template.json structure).
   */
  registerTemplate(modName: string, template: TranslationData): void {
    this.templates.set(modName, template);
  }

  /**
   * Get the template for a specific mod, if one was registered.
   */
  getModTemplate(modName: string): TranslationData | undefined {
    return this.templates.get(modName);
  }

  /**
   * Get all mod names that have registered translations or templates.
   */
  getRegisteredModNames(): string[] {
    const names = new Set<string>();
    for (const entry of this.entries) {
      names.add(entry.modName);
    }
    for (const name of this.templates.keys()) {
      names.add(name);
    }
    return Array.from(names);
  }

  /**
   * Get merged translations for a specific mod and language.
   * Auto-loaded translations first, then manual overrides.
   */
  getModTranslations(modName: string, language: string): TranslationData | undefined {
    const modEntries = this.entries.filter((e) => e.modName === modName && e.language === language);
    if (modEntries.length === 0) {
      return undefined;
    }

    const autoEntries = modEntries.filter((e) => e.source === 'auto');
    const manualEntries = modEntries.filter((e) => e.source === 'manual');

    let merged: TranslationData = {};
    for (const entry of autoEntries) {
      merged = this.deepMerge(merged, entry.translations);
    }
    for (const entry of manualEntries) {
      merged = this.deepMerge(merged, entry.translations);
    }
    return merged;
  }

  /**
   * Clear all registered translations (useful for mod reloading).
   */
  clear(): void {
    this.entries = [];
    this.templates.clear();
    this.notifyListeners(null);
  }

  private notifyListeners(language: string | null): void {
    for (const listener of this.listeners) {
      listener(language);
    }
  }

  /**
   * Deep merge two objects, with source taking precedence.
   */
  private deepMerge(target: TranslationData, source: TranslationData): TranslationData {
    const flat = (value: TranslationData) =>
      Object.keys(value).length > 0 &&
      Object.values(value).every((entry) => typeof entry === 'string');
    if (isTranslationFile(target) || isTranslationFile(source) || flat(target) || flat(source)) {
      return { ...flattenTranslations(target), ...flattenTranslations(source) };
    }
    const result: TranslationData = { ...target };

    for (const key of Object.keys(source)) {
      const sourceValue = source[key];
      const targetValue = result[key];

      if (
        typeof sourceValue === 'object' &&
        sourceValue !== null &&
        !Array.isArray(sourceValue) &&
        typeof targetValue === 'object' &&
        targetValue !== null &&
        !Array.isArray(targetValue)
      ) {
        // Both are objects, merge recursively
        result[key] = this.deepMerge(
          targetValue as TranslationData,
          sourceValue as TranslationData,
        );
      } else {
        // Primitive or array, source wins
        result[key] = sourceValue;
      }
    }

    return result;
  }
}

export const modTranslationsRegistry = new ModTranslationsRegistry();
