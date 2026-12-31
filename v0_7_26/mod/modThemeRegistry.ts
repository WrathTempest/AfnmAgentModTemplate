import { ThemeOptions } from '@mui/material/styles';

/**
 * Registry for mod-provided theme settings.
 * Mods can configure language-specific font sizes, custom fonts, and theme overrides.
 */

export interface LanguageFontConfig {
  /** Font size multiplier for this language (e.g., 0.9 for 90% of base size) */
  fontSizeMultiplier: number;
}

export interface CustomFont {
  /** Font family name to use in CSS */
  fontFamily: string;
  /** URL or data URL of the font file */
  fontUrl: string;
  /** Font format (e.g., 'opentype', 'truetype', 'woff', 'woff2') */
  format: 'opentype' | 'truetype' | 'woff' | 'woff2';
  /** Font weight (default: 400) */
  fontWeight?: number;
  /** Font style (default: 'normal') */
  fontStyle?: 'normal' | 'italic';
}

interface ThemeRegistryState {
  /** Map of language code to font configuration */
  languageFontConfigs: Map<string, LanguageFontConfig>;
  /** Custom fonts to load */
  customFonts: CustomFont[];
  /** Whether custom fonts should replace the default fonts */
  replaceDefaultFonts: boolean;
  /** Custom font family string to use (if replacing defaults) */
  customFontFamily: string | null;
  /** Theme overrides from mods (merged in order) */
  themeOverrides: ThemeOptions[];
}

type ThemeChangeListener = () => void;

class ModThemeRegistry {
  private state: ThemeRegistryState = {
    languageFontConfigs: new Map(),
    customFonts: [],
    replaceDefaultFonts: false,
    customFontFamily: null,
    themeOverrides: [],
  };

  private listeners: ThemeChangeListener[] = [];

  /**
   * Set font size multiplier for a specific language.
   * @param language - Language code (e.g., 'ru', 'zh', 'de')
   * @param multiplier - Font size multiplier (e.g., 0.9 for 90%, 1.1 for 110%)
   */
  setLanguageFontSize(language: string, multiplier: number): void {
    this.state.languageFontConfigs.set(language, { fontSizeMultiplier: multiplier });
    this.notifyListeners();
  }

  /**
   * Get the mod-configured font size multiplier for a language.
   * @param language - Language code
   * @returns The multiplier, or undefined if not configured by a mod
   */
  getLanguageFontMultiplier(language: string): number | undefined {
    return this.state.languageFontConfigs.get(language)?.fontSizeMultiplier;
  }

  /**
   * Add a custom font.
   * @param font - Custom font configuration
   */
  addCustomFont(font: CustomFont): void {
    this.state.customFonts.push(font);
    this.notifyListeners();
  }

  /**
   * Get all custom fonts.
   */
  getCustomFonts(): CustomFont[] {
    return [...this.state.customFonts];
  }

  /**
   * Set the font family to use as the primary font, replacing defaults.
   * @param fontFamily - Font family name (should match a custom font's fontFamily)
   */
  setCustomFontFamily(fontFamily: string): void {
    this.state.replaceDefaultFonts = true;
    this.state.customFontFamily = fontFamily;
    this.notifyListeners();
  }

  /**
   * Get the custom font family if one is set.
   */
  getCustomFontFamily(): string | null {
    return this.state.replaceDefaultFonts ? this.state.customFontFamily : null;
  }

  /**
   * Check if custom fonts should replace defaults.
   */
  shouldReplaceDefaultFonts(): boolean {
    return this.state.replaceDefaultFonts;
  }

  /**
   * Subscribe to theme registry changes.
   */
  subscribe(listener: ThemeChangeListener): () => void {
    this.listeners.push(listener);
    return () => {
      const index = this.listeners.indexOf(listener);
      if (index > -1) {
        this.listeners.splice(index, 1);
      }
    };
  }

  /**
   * Add theme overrides that will be merged with the base theme.
   * Later overrides take precedence over earlier ones.
   * @param overrides - Partial MUI ThemeOptions to merge
   */
  addThemeOverride(overrides: ThemeOptions): void {
    this.state.themeOverrides.push(overrides);
    this.notifyListeners();
  }

  /**
   * Get all theme overrides in order.
   */
  getThemeOverrides(): ThemeOptions[] {
    return [...this.state.themeOverrides];
  }

  /**
   * Clear all registered theme settings (useful for mod reloading).
   */
  clear(): void {
    this.state = {
      languageFontConfigs: new Map(),
      customFonts: [],
      replaceDefaultFonts: false,
      customFontFamily: null,
      themeOverrides: [],
    };
    this.notifyListeners();
  }

  private notifyListeners(): void {
    for (const listener of this.listeners) {
      listener();
    }
  }
}

export const modThemeRegistry = new ModThemeRegistry();
