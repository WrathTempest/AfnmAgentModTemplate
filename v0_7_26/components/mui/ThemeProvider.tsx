/* eslint-disable react-refresh/only-export-components */
/** @jsxImportSource @emotion/react */
import CssBaseline from '@mui/material/CssBaseline';
import { ThemeProvider, createTheme, styled, ThemeOptions } from '@mui/material/styles';
import deepmerge from '@mui/utils/deepmerge';

/**
 * Palette extension for the Pillar Details screen and any other pillar-grid
 * UI that needs the same semantic colors. Both light and dark mode variants
 * are picked to read clearly against the dialog background in that mode.
 */
export interface PillarPalette {
  /** Decorative gold used for titles, dotted leader lines, and baseline values. */
  gold: string;
  /** Positive or good: surplus, "Provided", "Generated", "Tiles". */
  jade: string;
  /** Cost: "Requirement", "Used by", "Spent". */
  ember: string;
  /** Negative: wasted, deficit, critical stability. */
  crimson: string;
  /** Body text color for labels and group meta. */
  parchment: string;
  /** Stability meter color when ratio is in the 0.6 to 1.0 band. */
  stabilityWarn: string;
  /** Stability meter color when ratio is in the 0.4 to 0.6 band. */
  stabilityLow: string;
  /** Background fill for the stability meter track. */
  meterTrack: string;
  /** Border around the stability meter track. */
  meterBorder: string;
  /** Inset shadow inside the stability meter track. */
  meterInsetShadow: string;
  /** Dotted leader line under ledger rows. */
  leaderLine: string;
  /**
   * 2-character hex alpha suffix appended to a color when building text-shadow
   * glow halos (e.g. `0 0 10px ${color}${glowAlpha}`). Lower in light mode so
   * dark text on a light background does not bloom unpleasantly.
   */
  glowAlpha: string;
}

declare module '@mui/material/styles' {
  interface Palette {
    pillar: PillarPalette;
  }
  interface PaletteOptions {
    pillar?: PillarPalette;
  }
}

import normalFont from '../../assets/AfnmNormalFont.ttf';
import fancyFont from '../../assets/AfnmFancyFont.otf';
import playpenSans from '../../assets/PlaypenSans-VariableFont_wght.ttf';
import playpenSansThai from '../../assets/PlaypenSansThai-VariableFont_wght.ttf';
import lxgwWenKai from '../../assets/LXGWWenKai-Regular.ttf';
import lxgwWenKaiTC from '../../assets/LXGWWenKaiTC-Regular.ttf';
import kleeOne from '../../assets/KleeOne-Regular.ttf';
import gowunBatang from '../../assets/GowunBatang-Regular.ttf';

import { Box, Paper } from '@mui/material';
import { useContext, useEffect, useMemo, useRef, useState } from 'react';
import { ThemeContext } from '../contexts/theme/ThemeContext';
import { safeUrlEncode } from '../../util/safeUrlEncode';
import { modThemeRegistry, CustomFont } from '../../mod/modThemeRegistry';
import { getStickyValue, subscribeStickyState } from '../../util/stickyState';
import { observeShardTextFilter } from './observeShardTextFilter';

const oldBackgroundImage =
  'url(data:image/png;base64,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)';

export const OldPaper = styled(Paper)({
  backgroundImage: oldBackgroundImage,
});

/**
 * Default font size multipliers for languages.
 * Some languages render longer than English and need smaller text.
 */
const DEFAULT_LANGUAGE_FONT_SIZES: Record<string, number> = {
  en: 1.0,
  ru: 0.85, // Russian text tends to be longer; PlaypenSans renders larger
  'zh-CN': 0.9, // Chinese glyphs in the fallback UI font are wider/taller than the Latin baseline
  'zh-TW': 0.9,
  es: 1.0,
  de: 1.0,
};

/**
 * Default fonts for languages whose script the built-in AFNM fonts do not
 * cover. The whole UI references the normalFont/fancyFont family names
 * directly, so redefining the faces per-language is the only way to swap the
 * font everywhere. All entries are TTFs and are declared without a
 * unicode-range so they cover all characters.
 *
 * PlaypenSans covers Cyrillic, Latin Extended, and Vietnamese. PlaypenSansThai
 * is its Thai companion by the same foundry. LXGW WenKai (Kai calligraphic
 * style, OFL) covers Simplified Chinese, its TC variant Traditional Chinese.
 * Klee One (the font WenKai derives from) covers Japanese. Gowun Batang is a
 * classical Korean serif.
 */
const LANGUAGE_FONT_URLS: Partial<Record<string, string>> = {
  ru: String(playpenSans),
  po: String(playpenSans),
  vi: String(playpenSans),
  th: String(playpenSansThai),
  'zh-CN': String(lxgwWenKai),
  'zh-TW': String(lxgwWenKaiTC),
  ja: String(kleeOne),
  ko: String(gowunBatang),
};

const GameThemeProvider = ({ children }) => {
  const { fontSize, darkMode } = useContext(ThemeContext);
  const filterRef = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const svg = filterRef.current;
    if (svg) return observeShardTextFilter(svg);
  }, []);

  // Track language from sticky state for font size multiplier.
  const [currentLanguage, setCurrentLanguage] = useState<string>(() =>
    getStickyValue<string>('GameLanguage', 'en'),
  );

  // Track registry version to trigger re-renders when registry changes
  const [registryVersion, setRegistryVersion] = useState(0);

  // Subscribe to registry changes and sticky-state changes
  useEffect(() => {
    // Subscribe to registry changes
    const unsubscribe = modThemeRegistry.subscribe(() => {
      setRegistryVersion((v) => v + 1);
    });

    // Subscribe to sticky-state changes so we react when GameLanguage flips.
    const unsubscribeSticky = subscribeStickyState(() => {
      const next = getStickyValue<string>('GameLanguage', 'en');
      setCurrentLanguage((prev) => (prev !== next ? next : prev));
    });

    return () => {
      unsubscribe();
      unsubscribeSticky();
    };
  }, []);

  // Get font settings - mod overrides take precedence over defaults
  const modFontMultiplier = modThemeRegistry.getLanguageFontMultiplier(currentLanguage);
  const fontMultiplier = modFontMultiplier ?? DEFAULT_LANGUAGE_FONT_SIZES[currentLanguage] ?? 1.0;
  const customFonts = modThemeRegistry.getCustomFonts();
  const customFontFamily = modThemeRegistry.getCustomFontFamily();
  const effectiveFontSize = Math.round(fontSize * fontMultiplier);
  const themeOverrides = modThemeRegistry.getThemeOverrides();

  // Build all font-face CSS declarations
  const fontFacesCss = useMemo(() => {
    // Generated composites are not confined to the Latin blocks. Missing
    // glyphs still fall through to the next font on a per-character basis.
    const latinUnicodeRange = 'U+0000-10FFFF';

    // Helper to generate a @font-face declaration
    const fontFace = (
      family: string,
      src: string,
      format: string,
      options?: { style?: string; weight?: number; unicodeRange?: string },
    ) => `
        @font-face {
          font-family: '${family}';
          font-style: ${options?.style || 'normal'};
          font-display: swap;
          font-weight: ${options?.weight || 400};
          src: url(${src}) format('${format}');
          ${options?.unicodeRange ? `unicode-range: ${options.unicodeRange};` : ''}
        }`;

    // Custom fonts registered by mods
    const customFontFaces = customFonts
      .map((font: CustomFont) =>
        fontFace(font.fontFamily, safeUrlEncode(font.fontUrl), font.format, {
          style: font.fontStyle,
          weight: font.fontWeight,
        }),
      )
      .join('\n');

    // Check if a custom font family override is set
    const primaryFont = customFontFamily
      ? (customFonts.find((f: CustomFont) => f.fontFamily === customFontFamily) ?? customFonts[0])
      : null;

    // Default or override font faces for normalFont and fancyFont
    let baseFontFaces: string;
    if (primaryFont) {
      // Override: use custom font for both normalFont and fancyFont (no unicode-range to cover all characters)
      baseFontFaces = [
        fontFace('normalFont', safeUrlEncode(primaryFont.fontUrl), primaryFont.format, {
          style: primaryFont.fontStyle,
          weight: primaryFont.fontWeight,
        }),
        fontFace('fancyFont', safeUrlEncode(primaryFont.fontUrl), primaryFont.format, {
          style: primaryFont.fontStyle,
          weight: primaryFont.fontWeight,
        }),
      ].join('\n');
    } else if (LANGUAGE_FONT_URLS[currentLanguage]) {
      // Language default: redefine normalFont/fancyFont to a font that covers
      // the language's script (see LANGUAGE_FONT_URLS).
      // Strip any `?t=` HMR cache-busting query: safeUrlEncode percent-encodes the
      // `?`, which would break the asset URL (no-op in production, where the URL is
      // a hashed filename with no query string).
      const languageFontUrl = LANGUAGE_FONT_URLS[currentLanguage].split('?')[0];
      baseFontFaces = [
        fontFace('normalFont', safeUrlEncode(languageFontUrl), 'truetype'),
        fontFace('fancyFont', safeUrlEncode(languageFontUrl), 'truetype'),
      ].join('\n');
    } else {
      // Default: use built-in fonts with Latin unicode range.
      // Strip any `?t=` HMR cache-busting query like the language branch does:
      // safeUrlEncode percent-encodes the `?`, which breaks the asset URL and
      // makes the dev server answer with index.html instead of the font.
      baseFontFaces = [
        fontFace('fancyFont', safeUrlEncode(String(fancyFont).split('?')[0]), 'opentype', {
          unicodeRange: latinUnicodeRange,
        }),
        fontFace('normalFont', safeUrlEncode(String(normalFont).split('?')[0]), 'opentype', {
          unicodeRange: latinUnicodeRange,
        }),
      ].join('\n');
    }

    // Always-registered fallback faces for glyphs outside the active fonts,
    // under one shared family name. Without these, mixed-script text (most
    // notably the native language names in the language selector) falls back
    // to system fonts and clashes with the game's style. Each face is scoped
    // to its script via unicode-range, so a font file is only loaded when a
    // matching character actually renders.
    const languageGlyphFaces = [
      // CJK ideographs, kana, and fullwidth forms
      fontFace('langGlyphs', safeUrlEncode(String(lxgwWenKai).split('?')[0]), 'truetype', {
        unicodeRange: 'U+2E80-9FFF, U+F900-FAFF, U+FF00-FFEF',
      }),
      // Hangul
      fontFace('langGlyphs', safeUrlEncode(String(gowunBatang).split('?')[0]), 'truetype', {
        unicodeRange: 'U+1100-11FF, U+3130-318F, U+AC00-D7AF',
      }),
      // Thai
      fontFace('langGlyphs', safeUrlEncode(String(playpenSansThai).split('?')[0]), 'truetype', {
        unicodeRange: 'U+0E00-0E7F',
      }),
      // Latin Extended (incl. Vietnamese) and Cyrillic
      fontFace('langGlyphs', safeUrlEncode(String(playpenSans).split('?')[0]), 'truetype', {
        unicodeRange: 'U+0100-024F, U+0400-04FF, U+1E00-1EFF',
      }),
    ].join('\n');

    return `${baseFontFaces}\n${languageGlyphFaces}\n${customFontFaces}`;
  }, [customFonts, customFontFamily, currentLanguage, registryVersion]);

  // Determine the font family to use
  // Always use normalFont/fancyFont first (which may be overridden by fontOverrides when customFontFamily is set)
  // Then include all registered custom fonts before PT Serif as fallbacks
  const customFontFamilyNames = customFonts
    .map((font: CustomFont) => `'${font.fontFamily}'`)
    .join(', ');
  const fontFamily = `normalFont, fancyFont${customFontFamilyNames ? `, ${customFontFamilyNames}` : ''}, langGlyphs, PT Serif, sans-serif`;

  // Get the string representation of the font paths and encode them using our safe encoder for CSS urls
  const muiTheme = useMemo(() => {
    const baseTheme: ThemeOptions = {
      breakpoints: {
        values: {
          xs: 0,
          sm: 600,
          md: 960,
          lg: 1280,
          xl: 1920,
        },
      },
      palette: {
        mode: darkMode ? 'dark' : 'light',
        primary: {
          main: '#8B2500', // Deep red-brown, like cinnabar/vermillion - classic Chinese color
          light: '#B8442A',
          dark: '#5C1700',
          contrastText: '#FFFFFF',
        },
        secondary: {
          main: darkMode ? '#e3c27a' : '#6B4423', // Gold for dark mode (avoid red connotation on toggles); rich bronze for light
          light: darkMode ? '#f0d699' : '#8B5A2B',
          dark: darkMode ? '#b8956a' : '#4A2C17',
          contrastText: darkMode ? '#1a1714' : '#FFFFFF',
        },
        background: {
          default: darkMode ? '#1a1714' : '#FFF8F0', // Darker warm brown for better contrast
          paper: darkMode ? '#2a2520' : '#FFFAF5', // Warm dark brown for dialogs
        },
        text: {
          primary: darkMode ? '#e8d4a0' : '#3E2723', // Warm beige for dark mode, dark brown for light mode
          secondary: darkMode ? '#c4b088' : '#5D4037', // Muted gold-beige for secondary text
        },
        error: {
          main: '#D32F2F',
        },
        warning: {
          main: '#F57C00', // Warm orange, like bronze
        },
        info: {
          main: '#0288D1',
        },
        success: {
          main: '#388E3C',
        },
        pillar: {
          gold: darkMode ? '#e3c27a' : '#7a5a10',
          jade: darkMode ? '#54e0a0' : '#1b6c43',
          ember: darkMode ? '#ff9d5c' : '#9a4a14',
          crimson: darkMode ? '#ff5b6e' : '#9c0f03',
          parchment: darkMode ? '#e8dcc0' : '#3e2723',
          stabilityWarn: darkMode ? '#ffb74d' : '#8a5210',
          stabilityLow: darkMode ? '#ff7043' : '#a0381a',
          meterTrack: darkMode ? 'rgba(0,0,0,0.55)' : 'rgba(62,39,35,0.08)',
          meterBorder: darkMode ? 'rgba(227,194,122,0.25)' : 'rgba(122,90,16,0.4)',
          meterInsetShadow: darkMode ? 'rgba(0,0,0,0.6)' : 'rgba(62,39,35,0.2)',
          leaderLine: darkMode ? 'rgba(227,194,122,0.28)' : 'rgba(122,90,16,0.35)',
          glowAlpha: darkMode ? '66' : '22',
        },
      },
      typography: {
        fontFamily: fontFamily,
        fontSize: effectiveFontSize,
      },
      components: {
        MuiIconButton: {
          styleOverrides: {
            root: {
              color: darkMode ? '#e8d4a0' : undefined,
            },
          },
        },
        MuiDivider: {
          styleOverrides: {
            root: {
              borderColor: 'transparent',
              position: 'relative',
              '&:not(.MuiDivider-vertical)': {
                margin: '0',
                borderTop: 'none',
                background: `linear-gradient(
                    to right,
                    transparent 0%,
                    rgba(${darkMode ? '227, 194, 122' : '122, 90, 16'}, 0.2) 10%,
                    rgba(${darkMode ? '227, 194, 122' : '122, 90, 16'}, 0.4) 25%,
                    rgba(${darkMode ? '227, 194, 122' : '122, 90, 16'}, 0.6) 40%,
                    ${darkMode ? '#e3c27a' : '#7a5a10'} 50%,
                    rgba(${darkMode ? '227, 194, 122' : '122, 90, 16'}, 0.6) 60%,
                    rgba(${darkMode ? '227, 194, 122' : '122, 90, 16'}, 0.4) 75%,
                    rgba(${darkMode ? '227, 194, 122' : '122, 90, 16'}, 0.2) 90%,
                    transparent 100%
                  )`,
                height: '2px',
                '&::before, &::after': {
                  display: 'none',
                },
              },
              '&.MuiDivider-vertical': {
                margin: '0',
                borderLeft: 'none',
                borderRight: 'none',
                background: `linear-gradient(
                    to bottom,
                    transparent 0%,
                    rgba(${darkMode ? '227, 194, 122' : '122, 90, 16'}, 0.2) 10%,
                    rgba(${darkMode ? '227, 194, 122' : '122, 90, 16'}, 0.4) 25%,
                    rgba(${darkMode ? '227, 194, 122' : '122, 90, 16'}, 0.6) 40%,
                    ${darkMode ? '#e3c27a' : '#7a5a10'} 50%,
                    rgba(${darkMode ? '227, 194, 122' : '122, 90, 16'}, 0.6) 60%,
                    rgba(${darkMode ? '227, 194, 122' : '122, 90, 16'}, 0.4) 75%,
                    rgba(${darkMode ? '227, 194, 122' : '122, 90, 16'}, 0.2) 90%,
                    transparent 100%
                  )`,
                width: '2px',
                alignSelf: 'stretch',
                height: 'auto',
              },
              '&.MuiDivider-withChildren': {
                borderTop: 'none',
                background: 'transparent',
                '&::before': {
                  borderTop: 'none',
                  borderImage: 'none',
                  background: `linear-gradient(
                      to right,
                      transparent 0%,
                      rgba(${darkMode ? '227, 194, 122' : '122, 90, 16'}, 0.2) 10%,
                      rgba(${darkMode ? '227, 194, 122' : '122, 90, 16'}, 0.4) 30%,
                      rgba(${darkMode ? '227, 194, 122' : '122, 90, 16'}, 0.6) 60%,
                      ${darkMode ? '#e3c27a' : '#7a5a10'} 100%
                    )`,
                  height: '2px',
                },
                '&::after': {
                  borderTop: 'none',
                  borderImage: 'none',
                  background: `linear-gradient(
                      to left,
                      transparent 0%,
                      rgba(${darkMode ? '227, 194, 122' : '122, 90, 16'}, 0.2) 10%,
                      rgba(${darkMode ? '227, 194, 122' : '122, 90, 16'}, 0.4) 30%,
                      rgba(${darkMode ? '227, 194, 122' : '122, 90, 16'}, 0.6) 60%,
                      ${darkMode ? '#e3c27a' : '#7a5a10'} 100%
                    )`,
                  height: '2px',
                },
              },
              '&.MuiDivider-textAlignCenter:not(.MuiDivider-withChildren)': {
                height: '20px',
                background: 'transparent',
                overflow: 'visible',
                '&::before': {
                  content: '""',
                  position: 'absolute',
                  left: 0,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  width: 'calc(50% - 12px)',
                  height: '2px',
                  background: `linear-gradient(
                      to right,
                      transparent 0%,
                      rgba(${darkMode ? '227, 194, 122' : '122, 90, 16'}, 0.2) 10%,
                      rgba(${darkMode ? '227, 194, 122' : '122, 90, 16'}, 0.4) 30%,
                      rgba(${darkMode ? '227, 194, 122' : '122, 90, 16'}, 0.6) 60%,
                      ${darkMode ? '#e3c27a' : '#7a5a10'} 100%
                    )`,
                  borderRadius: '0 1px 1px 0',
                  display: 'block',
                },
                '&::after': {
                  content: '""',
                  position: 'absolute',
                  right: 0,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  width: 'calc(50% - 12px)',
                  height: '2px',
                  background: `linear-gradient(
                      to left,
                      transparent 0%,
                      rgba(${darkMode ? '227, 194, 122' : '122, 90, 16'}, 0.2) 10%,
                      rgba(${darkMode ? '227, 194, 122' : '122, 90, 16'}, 0.4) 30%,
                      rgba(${darkMode ? '227, 194, 122' : '122, 90, 16'}, 0.6) 60%,
                      ${darkMode ? '#e3c27a' : '#7a5a10'} 100%
                    )`,
                  borderRadius: '1px 0 0 1px',
                  display: 'block',
                },
              },
            },
            middle: {
              '&:not(.MuiDivider-withChildren)::after': {
                content: '""',
                position: 'absolute',
                left: '50%',
                top: '50%',
                transform: 'translate(-50%, -50%)',
                width: '16px',
                height: '16px',
                borderRadius: '50%',
                background: `radial-gradient(
                    circle at 30% 30%,
                    ${darkMode ? '#ffd700' : '#a87a18'} 0%,
                    ${darkMode ? '#e3c27a' : '#7a5a10'} 30%,
                    ${darkMode ? '#b8860b' : '#5c4210'} 60%,
                    ${darkMode ? '#8b6914' : '#3e2c08'} 100%
                  )`,
                border: `2px solid ${darkMode ? '#e3c27a' : '#7a5a10'}`,
                boxShadow: `
                    inset -1px -1px 3px rgba(0, 0, 0, 0.3),
                    inset 1px 1px 3px rgba(255, 255, 255, 0.3),
                    0 0 8px rgba(${darkMode ? '227, 194, 122' : '122, 90, 16'}, 0.4),
                    0 2px 4px rgba(0, 0, 0, 0.2)
                  `,
                display: 'block',
              },
            },
          },
        },
        MuiCssBaseline: {
          styleOverrides: `
        ${fontFacesCss}
        ::-webkit-scrollbar {
          width: 14px;
          height: 14px;
        }
        ::-webkit-scrollbar-track {
          background: ${
            darkMode
              ? `linear-gradient(
            to bottom,
            #1a1714 0%,
            #161310 20%,
            #121008 50%,
            #161310 80%,
            #1a1714 100%
          )`
              : `linear-gradient(
            to bottom,
            #f4e4bc 0%,
            #e8d4a0 20%,
            #dcc08c 50%,
            #e8d4a0 80%,
            #f4e4bc 100%
          )`
          };
          border-radius: 7px;
          box-shadow:
            inset 0 0 6px rgba(0, 0, 0, 0.3),
            inset 0 1px 0 rgba(255, 255, 255, ${darkMode ? '0.05' : '0.5'});
          border: 1px solid rgba(212, 175, 55, ${darkMode ? '0.3' : '0.3'});
        }
        ::-webkit-scrollbar-thumb {
          background: linear-gradient(
            135deg,
            #3e2723 0%,
            #4a2c17 20%,
            #5c3a2a 40%,
            #6b4423 50%,
            #5c3a2a 60%,
            #4a2c17 80%,
            #3e2723 100%
          );
          border-radius: 7px;
          border: 1px solid #d4af37;
          box-shadow: 
            inset 0 1px 2px rgba(255, 215, 0, 0.3),
            inset 0 -1px 2px rgba(0, 0, 0, 0.5),
            0 1px 3px rgba(0, 0, 0, 0.3),
            0 0 5px rgba(212, 175, 55, 0.2);
          position: relative;
          min-height: 40px;
        }
        ::-webkit-scrollbar-thumb::before {
          content: "";
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          width: 4px;
          height: 60%;
          background: linear-gradient(
            to bottom,
            transparent 0%,
            rgba(212, 175, 55, 0.3) 20%,
            rgba(212, 175, 55, 0.5) 50%,
            rgba(212, 175, 55, 0.3) 80%,
            transparent 100%
          );
          border-radius: 2px;
          pointer-events: none;
        }
        ::-webkit-scrollbar-thumb:hover {
          background: linear-gradient(
            135deg,
            #4a2c17 0%,
            #5c3a2a 20%,
            #6b4423 40%,
            #8b5a2b 50%,
            #6b4423 60%,
            #5c3a2a 80%,
            #4a2c17 100%
          );
          border-color: #ffd700;
          box-shadow: 
            inset 0 1px 2px rgba(255, 215, 0, 0.4),
            inset 0 -1px 2px rgba(0, 0, 0, 0.5),
            0 1px 3px rgba(0, 0, 0, 0.3),
            0 0 8px rgba(212, 175, 55, 0.4);
        }
        ::-webkit-scrollbar-thumb:active {
          background: linear-gradient(
            135deg,
            #3e2723 0%,
            #4a2c17 20%,
            #5c3a2a 40%,
            #6b4423 50%,
            #5c3a2a 60%,
            #4a2c17 80%,
            #3e2723 100%
          );
          box-shadow: 
            inset 0 2px 4px rgba(0, 0, 0, 0.5),
            0 0 3px rgba(212, 175, 55, 0.3);
        }
        ::-webkit-scrollbar-corner {
          background: ${
            darkMode
              ? `linear-gradient(
            135deg,
            #1a1714 0%,
            #161310 50%,
            #121008 100%
          )`
              : `linear-gradient(
            135deg,
            #f4e4bc 0%,
            #e8d4a0 50%,
            #dcc08c 100%
          )`
          };
          border: 1px solid rgba(212, 175, 55, ${darkMode ? '0.25' : '0.2'});
        }
        img {
          user-select: none;
          user-drag: none;
          -webkit-user-drag: none;
        }
        .tooltip-num {
          color: ${darkMode ? '#ff6b6b' : '#9c0f03'};
        }
        .tooltip-name {
          color: ${darkMode ? '#ff66ff' : '#a1029e'};
        }
        .tooltip-keyword {
          color: ${darkMode ? '#ff4444' : '#4d0900'};
        }
        @keyframes shard-color-shift {
          0%   { background-position: 0% 50%; }
          50%  { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        @keyframes shard-jitter {
          0%,100%         { transform: translate(0,0) scaleX(1) skewX(0deg); }
          1%              { transform: translate(-1.5px, 0.8px) scaleX(1.02) skewX(-1.2deg); }
          2%              { transform: translate(1.2px,-1.5px) scaleX(0.97) skewX(0.8deg); }
          3%              { transform: translate(-0.8px, 1.2px) scaleX(1.01) skewX(0.4deg); }
          4%              { transform: translate(0,0) scaleX(1) skewX(0deg); }
          6%              { transform: translate(1.8px,-0.6px) scaleX(0.98) skewX(-0.6deg); }
          7%              { transform: translate(-0.4px, 0.9px) scaleX(1.015) skewX(1deg); }
          8%              { transform: translate(0,0) scaleX(1) skewX(0deg); }
          42%,46%         { transform: translate(0,0) scaleX(1) skewX(0deg); }
          43%             { transform: translate(-2px, 0.5px) scaleX(1.03) skewX(-1.5deg); }
          44%             { transform: translate(0.9px,-1.8px) scaleX(0.96) skewX(1.2deg); }
          45%             { transform: translate(1.5px, 1px) scaleX(1.02) skewX(-0.5deg); }
          73%,78%         { transform: translate(0,0) scaleX(1) skewX(0deg); }
          74%             { transform: translate(1px,-1px) scaleX(0.98) skewX(0.9deg); }
          75%             { transform: translate(-1.5px, 0.3px) scaleX(1.025) skewX(-1deg); }
          76%             { transform: translate(0.5px, 1.5px) scaleX(0.99) skewX(0.5deg); }
          77%             { transform: translate(-0.3px,-0.8px) scaleX(1.01) skewX(-0.3deg); }
        }
        @keyframes shard-breathe {
          0%,100% { letter-spacing: normal; }
          30%     { letter-spacing: 0.03em; }
          60%     { letter-spacing: -0.015em; }
        }
        .tooltip-shard {
          background: linear-gradient(
            90deg,
            ${darkMode ? '#ffd700' : '#c8a000'} 0%,
            ${darkMode ? '#ff8c00' : '#9e6a20'} 16%,
            ${darkMode ? '#00e5ff' : '#007070'} 33%,
            ${darkMode ? '#00ff88' : '#005544'} 50%,
            ${darkMode ? '#00e5ff' : '#007070'} 66%,
            ${darkMode ? '#ff8c00' : '#9e6a20'} 83%,
            ${darkMode ? '#ffd700' : '#c8a000'} 100%
          );
          background-size: 500% 100%;
          -webkit-background-clip: text;
          background-clip: text;
          -webkit-text-fill-color: transparent;
          color: transparent;
          display: inline-block;
          filter: url(#shard-distort);
          animation:
            shard-color-shift 14s ease-in-out infinite,
            shard-jitter 22s linear infinite,
            shard-breathe 26s ease-in-out infinite;
        }
      `,
        },
        MuiPaper: {
          defaultProps: {
            sx: {
              backgroundImage: darkMode ? 'none' : oldBackgroundImage,
            },
          },
        },
      },
    };

    // Merge mod theme overrides with the base theme
    let mergedTheme = baseTheme;
    for (const override of themeOverrides) {
      mergedTheme = deepmerge(mergedTheme, override);
    }

    return createTheme(mergedTheme);
  }, [effectiveFontSize, darkMode, fontFamily, fontFacesCss, themeOverrides]);

  return (
    <ThemeProvider theme={muiTheme}>
      <CssBaseline />
      {children}
      <Box
        sx={{
          position: 'fixed',
        }}
      >
        <svg ref={filterRef} style={{ position: 'absolute', width: 0, height: 0 }}>
          <defs>
            <filter id="wavy">
              <feTurbulence x="0" y="0" baseFrequency="0.002" numOctaves="5" seed="1" />
              <feDisplacementMap in="SourceGraphic" scale="20" />
            </filter>
            <filter
              id="shard-distort"
              x="-40%"
              y="-80%"
              width="180%"
              height="260%"
              colorInterpolationFilters="sRGB"
            >
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.018 0.045"
                numOctaves="2"
                seed="7"
                result="noise"
              >
                <animate
                  attributeName="baseFrequency"
                  values="0.018 0.045;0.035 0.08;0.008 0.022;0.05 0.1;0.025 0.06;0.012 0.03;0.018 0.045"
                  dur="12s"
                  repeatCount="indefinite"
                  calcMode="spline"
                  keySplines="0.4 0 0.6 1;0.4 0 0.6 1;0.4 0 0.6 1;0.4 0 0.6 1;0.4 0 0.6 1;0.4 0 0.6 1"
                />
                <animate
                  attributeName="seed"
                  values="7;13;3;19;7"
                  dur="13s"
                  repeatCount="indefinite"
                  calcMode="discrete"
                />
              </feTurbulence>
              <feDisplacementMap
                in="SourceGraphic"
                in2="noise"
                scale="5"
                xChannelSelector="R"
                yChannelSelector="G"
                result="displaced"
              >
                <animate
                  attributeName="scale"
                  values="3;8;2;10;4;7;1;9;3"
                  dur="10s"
                  repeatCount="indefinite"
                  calcMode="spline"
                  keySplines="0.4 0 0.6 1;0.4 0 0.6 1;0.4 0 0.6 1;0.4 0 0.6 1;0.4 0 0.6 1;0.4 0 0.6 1;0.4 0 0.6 1;0.4 0 0.6 1"
                />
              </feDisplacementMap>
              <feGaussianBlur in="displaced" stdDeviation="2" result="glow-blur">
                <animate
                  attributeName="stdDeviation"
                  values="1.5;5;1;4;2.5;0.5;1.5"
                  dur="9s"
                  repeatCount="indefinite"
                />
              </feGaussianBlur>
              <feFlood
                floodColor={darkMode ? '#00e5ff' : '#00aa55'}
                floodOpacity="0.75"
                result="glow-flood"
              />
              <feComposite in="glow-flood" in2="glow-blur" operator="in" result="colored-glow" />
              <feMerge>
                <feMergeNode in="colored-glow" />
                <feMergeNode in="displaced" />
              </feMerge>
            </filter>
          </defs>
        </svg>
      </Box>
    </ThemeProvider>
  );
};

export default GameThemeProvider;
