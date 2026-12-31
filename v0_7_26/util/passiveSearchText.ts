import { Buff } from '../types/buff';
import type { RecipeItem } from '../types/item';
import { t } from './translation';

/**
 * Recursion limit for `collectPassiveSearchText`. Going deeper than this is
 * unlikely to surface additional user-relevant text; passive descriptions
 * almost always sit within the first few levels of a buff's effect graph.
 */
const MAX_DEPTH = 4;

const BUFF_EFFECT_LIST_KEYS: readonly (keyof Buff)[] = [
  'beforeTechniqueEffects',
  'afterTechniqueEffects',
  'onStackGainEffects',
  'onRoundEffects',
  'onRoundStartEffects',
  'onCombatStartEffects',
];

const gatherBuffScaleRefs = (obj: unknown, seen: WeakSet<object>): string => {
  if (obj === null || typeof obj !== 'object') return '';
  const objRef = obj as Record<string, unknown>;
  if (seen.has(objRef)) return '';
  seen.add(objRef);

  let out = '';

  const scaling = objRef.scaling;
  if (typeof scaling === 'string' && scaling !== 'stacks' && scaling !== 'consumed') {
    out += scaling + ' ';
  }

  const customScaling = objRef.customScaling;
  if (customScaling && typeof customScaling === 'object') {
    const cs = customScaling as Record<string, unknown>;
    if (typeof cs.scaling === 'string' && cs.scaling !== 'stacks' && cs.scaling !== 'consumed') {
      out += cs.scaling + ' ';
    }
  }

  for (const value of Object.values(objRef)) {
    if (value && typeof value === 'object') {
      out += gatherBuffScaleRefs(value, seen);
    }
  }

  return out;
};

const collectFromBuffEffect = (
  effect: Record<string, unknown>,
  depth: number,
  seen: WeakSet<Buff>,
  collectFromBuff: (buff: Buff | string | undefined, depth: number) => string,
): string => {
  if (depth >= MAX_DEPTH) return '';

  let out = '';
  const buffField = effect.buff;
  if (buffField) {
    out += collectFromBuff(buffField as Buff | string | undefined, depth);
  }

  const amount = effect.amount;
  if (amount && typeof amount === 'object') {
    out += gatherBuffScaleRefs(amount, new WeakSet<object>());
  }

  const hits = effect.hits;
  if (hits && typeof hits === 'object') {
    out += gatherBuffScaleRefs(hits, new WeakSet<object>());
  }

  return out;
};

const collectFromBuff = (
  buff: Buff | string | undefined,
  depth: number,
  seen: WeakSet<Buff>,
): string => {
  if (!buff || typeof buff === 'string') return '';
  if (depth >= MAX_DEPTH) return '';
  if (seen.has(buff)) return '';
  seen.add(buff);

  let out = '';

  if (typeof buff.name === 'string') {
    out += buff.name + ' ';
  }
  if (buff.tooltip) {
    out += t(buff.tooltip) + ' ';
  }
  if (buff.effectHint) {
    out += t(buff.effectHint) + ' ';
  }
  if (buff.displayName) {
    out += t(buff.displayName) + ' ';
  }
  if (buff.additionalTooltip) {
    out += t(buff.additionalTooltip) + ' ';
  }

  // Scaling strings inside any nested Scaling object (commonly a buff name
  // like "Lifeforce Corruption" used as the multiplier).
  out += gatherBuffScaleRefs(buff, new WeakSet<object>());

  const recur = (b: Buff | string | undefined) => collectFromBuff(b, depth + 1, seen);
  const handleListEntry = (entry: Record<string, unknown>) =>
    collectFromBuffEffect(entry, depth + 1, seen, recur);

  for (const key of BUFF_EFFECT_LIST_KEYS) {
    const list = buff[key];
    if (!Array.isArray(list)) continue;
    for (const entry of list) {
      if (!entry || typeof entry !== 'object') continue;
      out += handleListEntry(entry as Record<string, unknown>);
    }
  }

  const interceptBuffEffects = buff.interceptBuffEffects;
  if (Array.isArray(interceptBuffEffects)) {
    for (const entry of interceptBuffEffects) {
      if (!entry) continue;
      out += collectFromBuff(entry.buff, depth + 1, seen);
      if (Array.isArray(entry.effects)) {
        for (const eff of entry.effects) {
          if (eff && typeof eff === 'object') {
            out += collectFromBuffEffect(
              eff as unknown as Record<string, unknown>,
              depth + 1,
              seen,
              recur,
            );
          }
        }
      }
    }
  }

  const triggeredBuffEffects = buff.triggeredBuffEffects;
  if (Array.isArray(triggeredBuffEffects)) {
    for (const entry of triggeredBuffEffects) {
      if (!entry || !Array.isArray(entry.effects)) continue;
      for (const eff of entry.effects) {
        if (eff && typeof eff === 'object') {
          out += collectFromBuffEffect(
            eff as unknown as Record<string, unknown>,
            depth + 1,
            seen,
            recur,
          );
        }
      }
    }
  }

  const blockTriggerEffects = buff.blockTriggerEffects;
  if (Array.isArray(blockTriggerEffects)) {
    for (const entry of blockTriggerEffects) {
      if (!entry || !Array.isArray(entry.effects)) continue;
      for (const eff of entry.effects) {
        if (eff && typeof eff === 'object') {
          out += collectFromBuffEffect(
            eff as unknown as Record<string, unknown>,
            depth + 1,
            seen,
            recur,
          );
        }
      }
    }
  }

  const damageInterceptorEffects = buff.damageInterceptorEffects;
  if (Array.isArray(damageInterceptorEffects)) {
    for (const entry of damageInterceptorEffects) {
      if (!entry || !Array.isArray(entry.effects)) continue;
      for (const eff of entry.effects) {
        if (eff && typeof eff === 'object') {
          out += collectFromBuffEffect(
            eff as unknown as Record<string, unknown>,
            depth + 1,
            seen,
            recur,
          );
        }
      }
    }
  }

  return out;
};

/**
 * Walk an item or technique's effect graph and gather the textual content of
 * every referenced buff: its name, tooltip, effectHint, and the names of any
 * buffs reached via nested effects or scaling-string references. The result
 * is concatenated to the regular fuzzy search string so that, for example,
 * "Flow" matches items whose passive grants Flow even when the buff lives
 * several layers deep inside `buffs[].buff.onRoundStartEffects[]`.
 */
export const collectPassiveSearchText = (obj: unknown): string => {
  if (!obj || typeof obj !== 'object') return '';
  const seen = new WeakSet<Buff>();
  let out = '';

  const collectBuffRefs = (value: unknown, depth: number): void => {
    if (!value || typeof value !== 'object' || depth >= MAX_DEPTH) return;
    if (Array.isArray(value)) {
      for (const entry of value) {
        collectBuffRefs(entry, depth);
      }
      return;
    }
    const entry = value as Record<string, unknown>;
    out += collectFromBuff(entry.buff as Buff | string | undefined, depth, seen);
  };

  collectBuffRefs((obj as Record<string, unknown>).buffs, 0);
  collectBuffRefs((obj as Record<string, unknown>).effects, 0);

  const costs = (obj as Record<string, unknown>).costs;
  if (Array.isArray(costs)) {
    for (const cost of costs) {
      if (cost && typeof cost === 'object') {
        out += collectFromBuff((cost as Record<string, unknown>).buff as Buff | undefined, 1, seen);
      }
    }
  }

  const requirements = (obj as Record<string, unknown>).requirements;
  if (Array.isArray(requirements)) {
    for (const req of requirements) {
      if (req && typeof req === 'object') {
        out += collectFromBuff((req as Record<string, unknown>).buff as Buff | undefined, 1, seen);
      }
    }
  }

  return out;
};

/** Collect passive text from each item a recipe can produce. */
export const collectRecipeOutputPassiveSearchText = (
  recipe: Pick<RecipeItem, 'baseItem' | 'perfectItem' | 'sublimeItem'>,
): string =>
  [recipe.baseItem, recipe.perfectItem, recipe.sublimeItem]
    .filter((item) => item !== undefined)
    .map(collectPassiveSearchText)
    .join(' ');
