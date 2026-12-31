import { ReactElement, createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { KeyStateContext, KeyStateContextProps } from '../hooks/keybinding/KeybindingContext';
import { getGlobalLanguage } from '../../util/translation';
import { GameTooltipContext, INLINE_TOOLTIP_CONTEXT } from './tooltipContext';

/**
 * Tooltips branch on held modifier keys (BuffTooltip's alt-key stat breakdown,
 * CraftingTechniqueTooltip's ctrl-to-expand). Extraction renders the tooltip as
 * it appears with no keys held, which is what the player sees by default.
 */
const NO_KEYS_DOWN: KeyStateContextProps = { keyDown: {} };

const NAMED_ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
};

/**
 * Tags that expandTooltipTags and the tooltip components use to colour a run
 * of text inside a sentence (`<num>`, `<name>` and friends all become spans).
 * They carry no word break, so they are removed without leaving a space.
 */
const INLINE_TAGS = [
  'span',
  'b',
  'strong',
  'i',
  'em',
  'u',
  's',
  'small',
  'sub',
  'sup',
  'a',
  'code',
];

const INLINE_TAG_REGEX = new RegExp(`</?(?:${INLINE_TAGS.join('|')})\\b[^>]*>`, 'gi');

/**
 * Turns the HTML escapes React emits back into the characters the player
 * actually reads, so a search for "don't" or "3 & 4" matches the tooltip
 * rather than its escaped markup.
 */
const decodeEntities = (html: string): string =>
  html.replace(/&(#\d+|#x[0-9a-f]+|[a-z]+);/gi, (match, body: string) => {
    if (body[0] !== '#') {
      return NAMED_ENTITIES[body.toLowerCase()] ?? match;
    }
    const code =
      body[1] === 'x' || body[1] === 'X' ? parseInt(body.slice(2), 16) : Number(body.slice(1));
    return Number.isFinite(code) && code > 0 ? String.fromCodePoint(code) : match;
  });

/**
 * Renders a tooltip element and returns the text a player would read off it:
 * the name, the cost and requirement lines, the effect text, the mastery
 * lines, and every auxiliary buff box the tooltip pulls in.
 *
 * The tooltip is rendered through `renderToStaticMarkup` so the extracted
 * text is exactly what the tooltip components produce, translated into the
 * player's language, with all numbers already resolved against the entity the
 * caller passed in. There is no second description of a technique to keep in
 * sync: changing a tooltip changes what the player can search for.
 *
 * `INLINE_TOOLTIP_CONTEXT` makes GameTooltipBox render inline instead of
 * portaling, which both flattens the aux boxes into the same markup and keeps
 * the render free of any DOM dependency.
 */
export const extractTooltipText = (tooltip: ReactElement): string => {
  let markup: string;
  try {
    markup = renderToStaticMarkup(
      createElement(
        KeyStateContext.Provider,
        { value: NO_KEYS_DOWN },
        createElement(GameTooltipContext.Provider, { value: INLINE_TOOLTIP_CONTEXT }, tooltip),
      ),
    );
  } catch (error) {
    console.error('Failed to render a tooltip for search', error);
    return '';
  }

  const stripped = markup
    // Emotion serializes its stylesheet into the markup when it renders
    // outside a browser (tests, and any future headless use). Drop those
    // blocks before the tag strip turns CSS into searchable "text".
    .replace(/<(style|script)\b[^>]*>[\s\S]*?<\/\1>/gi, ' ')
    // Inline tags wrap a run of text mid-sentence, so they close up to
    // nothing: `<span>Flow</span>.` has to read "Flow." and not "Flow .",
    // otherwise a search for a phrase spanning a highlighted name fails.
    .replace(INLINE_TAG_REGEX, '')
    // Everything else is a block or a break, and separates words.
    .replace(/<[^>]+>/g, ' ');

  return decodeEntities(stripped).replace(/\s+/g, ' ').trim();
};

interface CacheEntry {
  renderer: object;
  language: string;
  variant: string;
  text: string;
}

/**
 * Keyed on the object the search is for, so a technique's text survives every
 * keystroke, filter toggle and re-render for as long as the caller keeps the
 * same resolved objects around. Weak so entries vanish with the objects.
 */
const searchTextCache = new WeakMap<object, CacheEntry>();
const renderTooltipCaches = new WeakMap<object, Map<string, CacheEntry>>();
const MAX_RENDER_TOOLTIP_CACHE_ENTRIES = 2048;

/**
 * Builds a lazy, cached lookup from an object to the lowercased text of its
 * tooltip, for filtering a list against what the player typed.
 *
 * Nothing is rendered until the returned function is called, so a list that is
 * never searched pays nothing. `variant` distinguishes two different renders
 * of the same object (e.g. with and without mastery lines); changing it
 * re-renders on the next lookup, as does changing language.
 */
export const createTooltipSearchText = <T extends object>(
  renderTooltip: (object: T) => ReactElement,
  variant = '',
): ((object: T) => string) & { isCached: (object: T) => boolean } => {
  const getSignature = (object: T): string | undefined => {
    try {
      return JSON.stringify(object);
    } catch {
      // Cyclic runtime objects can still use the identity cache.
      return undefined;
    }
  };

  const isCached = (object: T): boolean => {
    const language = getGlobalLanguage();
    const cached = searchTextCache.get(object);
    if (
      cached &&
      cached.renderer === renderTooltip &&
      cached.language === language &&
      cached.variant === variant
    ) {
      return true;
    }

    const signature = getSignature(object);
    return (
      signature !== undefined &&
      renderTooltipCaches
        .get(renderTooltip)
        ?.has(`${language}\u0000${variant}\u0000${signature}`) === true
    );
  };

  const getText = (object: T): string => {
    const language = getGlobalLanguage();
    const cached = searchTextCache.get(object);
    if (
      cached &&
      cached.renderer === renderTooltip &&
      cached.language === language &&
      cached.variant === variant
    ) {
      return cached.text;
    }

    const signature = getSignature(object);

    if (signature !== undefined) {
      let renderCache = renderTooltipCaches.get(renderTooltip);
      if (!renderCache) {
        renderCache = new Map();
        renderTooltipCaches.set(renderTooltip, renderCache);
      }

      const signatureKey = `${language}\u0000${variant}\u0000${signature}`;
      const signatureCached = renderCache.get(signatureKey);
      if (signatureCached) {
        searchTextCache.set(object, signatureCached);
        return signatureCached.text;
      }

      const text = extractTooltipText(renderTooltip(object)).toLowerCase();
      const entry = { renderer: renderTooltip, language, variant, text };
      searchTextCache.set(object, entry);
      renderCache.set(signatureKey, entry);

      if (renderCache.size > MAX_RENDER_TOOLTIP_CACHE_ENTRIES) {
        const oldestKey = renderCache.keys().next().value;
        if (oldestKey !== undefined) {
          renderCache.delete(oldestKey);
        }
      }

      return text;
    }

    const text = extractTooltipText(renderTooltip(object)).toLowerCase();
    searchTextCache.set(object, { renderer: renderTooltip, language, variant, text });
    return text;
  };

  return Object.assign(getText, { isCached });
};
