import type { PlayerEntity } from '../types/entity';
import type { Translatable } from '../types/translatable';
import { substituteTextVariables } from './substituteTextVariables';
import { getTranslatableTemplates, isTranslatable, isTranslatablePlural, t } from './translation';

/** `{name}` placeholders. Gender pairs like `{brother/sister}` are not flag names. */
const PLACEHOLDER = /\{([^{}/]+)\}/g;

/**
 * Pin the event flags a line refers to onto the line's own translation variables.
 *
 * History text is stored unresolved so it follows the player's current language,
 * which means the flag substitution that used to happen at push time now happens
 * at render time instead. Flags cannot survive that trip: event flags are wiped
 * when the event ends, so `{chasmDepth}` in a line pushed three events ago would
 * have nothing left to resolve against. Folding the value into the variables keeps
 * the placeholder in the translation key (so the lookup still matches, and every
 * language's copy of the line gets the same number) while freezing the value to
 * what it was when the line was spoken.
 *
 * Variables already on the text win over captured flags, matching the old order:
 * `t()` filled placeholders from the TranslatableString first, and only whatever
 * was left over reached the flag pass.
 */
export const captureFlagVariables = (
  text: Translatable,
  flags: Record<string, number>,
): Translatable => {
  const captured: Record<string, number> = {};
  for (const template of getTranslatableTemplates(text)) {
    for (const match of template.matchAll(PLACEHOLDER)) {
      const name = match[1];
      if (name in flags) {
        captured[name] = flags[name];
      }
    }
  }

  if (Object.keys(captured).length === 0) {
    return text;
  }

  if (isTranslatablePlural(text)) {
    return { ...text, variables: { ...captured, ...(text.variables ?? {}) } };
  }
  if (isTranslatable(text)) {
    return { ...text, variables: { ...captured, ...(text.variables ?? {}) } };
  }
  return { _translatable: true, key: text, variables: captured };
};

/**
 * Resolve a stored history line for display: translate it into the current
 * language, then substitute the player's name and gender.
 *
 * Flags are passed empty because `captureFlagVariables` already folded the ones
 * the line uses into its variables. Lines from older saves are plain resolved
 * strings and pass through both steps unchanged.
 */
export const resolveHistoryText = (text: Translatable, player: PlayerEntity): string =>
  substituteTextVariables(t(text), player, {});
