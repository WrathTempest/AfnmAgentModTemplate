import { isArray, isEqual, isNumber, isPlainObject } from 'lodash';
import { HarmonyAugment, Item, ItemHarmonyUpgrade } from '../types/item';
import { RecipeHarmonyType, HarmonyStatBlock, HarmonyStatTable } from '../types/crafting';
import { Realm } from '../types/realm';
import {
  CombatStatistic,
  combatStatistics,
  combatStatToName,
  CraftingStatistic,
  craftingStatistics,
  craftingStatToName,
  SocialStatistic,
  socialStatToName,
} from '../types/stat';
import { harmonyStatTables } from '../harmony/statTables';
import { itemMap } from '../data/items/items';
import { tr } from './translation';
import { harmonyStatUpgrade } from './harmonyUpgradeHelpers';

/** The stat keys a harmony grants for an item kind (names only, for previews).
 *  Empty if that kind/harmony has no generic stat mapped. */
export const getHarmonyStatKeys = (kind: Item['kind'], type: RecipeHarmonyType): string[] => {
  const fn = harmonyStatTables[type][kind as keyof HarmonyStatTable];
  return fn ? Object.keys(fn(fn.threshold ?? 1, 'any')) : [];
};

/** Whether an item kind grants a harmony stat at all. Kinds without one are
 *  "bonus quantity, always Formless Way" and skip harmony selection. */
export const itemKindHasHarmonyStat = (kind: Item['kind']): boolean =>
  Object.values(harmonyStatTables).some(
    (table) => table[kind as keyof HarmonyStatTable] !== undefined,
  );

const allHarmonies = Object.keys(harmonyStatTables) as RecipeHarmonyType[];

/** The stat block a harmony grants on each reward interval. Smooth rewards use
 *  an interval of one quality; thresholded rewards use their declared cadence. */
export const getHarmonyPerTierStats = (
  kind: Item['kind'],
  type: RecipeHarmonyType,
  realm: Realm | 'any',
): HarmonyStatBlock => {
  const fn = harmonyStatTables[type][kind as keyof HarmonyStatTable];
  return fn ? fn(fn.threshold ?? 1, realm) : {};
};

/** Number of quality tiers required for one grant of a harmony's own stat. */
export const getHarmonyStatThreshold = (kind: Item['kind'], type: RecipeHarmonyType): number => {
  const fn = harmonyStatTables[type][kind as keyof HarmonyStatTable];
  return fn?.threshold ?? 1;
};

/** Add `value` to `map[key]`, treating the stat map as a numeric record. */
const addStat = (map: Record<string, number>, key: string, value: number) => {
  map[key] = (map[key] ?? 0) + value;
};

/** Merge a single stat contribution onto the item's appropriate field. */
const attachStat = (item: Item, statKey: string, value: number) => {
  if (value === 0) {
    return;
  }
  if (statKey === 'maxDroplets' || statKey === 'dropletRegen') {
    item[statKey] = (item[statKey] ?? 0) + value;
    return;
  }
  switch (item.kind) {
    case 'clothing':
    case 'cauldron':
    case 'flame': {
      // Charisma lives on a root-level field for clothing (so getCharisma can read
      // it through the player, same as it does for mounts). Other stats still land
      // on the stats map.
      if (item.kind === 'clothing' && statKey === 'charisma') {
        item.charisma = (item.charisma ?? 0) + value;
        break;
      }
      addStat(item.stats as unknown as Record<string, number>, statKey, value);
      break;
    }
    case 'talisman':
    case 'artefact': {
      // Talismans and artefacts expose charisma on a root-level field so the
      // harmony grants are visible to getCharisma.
      if (statKey === 'charisma') {
        item.charisma = (item.charisma ?? 0) + value;
        break;
      }
      item.combatStats = item.combatStats ?? {};
      addStat(item.combatStats as unknown as Record<string, number>, statKey, value);
      break;
    }
    case 'mount': {
      if (
        statKey === 'charisma' ||
        statKey === 'speed' ||
        statKey === 'masteryPoints' ||
        statKey === 'qiAbsorption'
      ) {
        item[statKey] = (item[statKey] ?? 0) + value;
      } else {
        item.combatStats = item.combatStats ?? {};
        addStat(item.combatStats as unknown as Record<string, number>, statKey, value);
      }
      break;
    }
    default:
      break;
  }
};

/** Merge every entry of a stat block onto the item. */
const attachStatBlock = (item: Item, block: HarmonyStatBlock) => {
  for (const [statKey, value] of Object.entries(block)) {
    attachStat(item, statKey, value);
  }
};

/** Deterministic 32-bit FNV-1a hash of a string, returned as an unsigned int.
 *  Used to pick a stable default harmony for an item. */
const stableHash = (str: string): number => {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};

/** Pick a default harmony for an item that has no harmonyAugment yet, choosing
 *  deterministically from its non-empty upgradeHarmonies. Returns undefined if
 *  the item has no upgradeHarmonies to pick from. */
export const pickDefaultHarmony = (item: Item): RecipeHarmonyType | undefined => {
  const map = item.upgradeHarmonies;
  if (!map) return undefined;
  const sources = (Object.keys(map) as RecipeHarmonyType[])
    .filter((h) => h !== 'formless')
    .filter((h) => {
      return map[h] !== undefined;
    })
    .sort();
  if (!sources.length) return undefined;
  const idx = stableHash(`${item.name}:default`) % sources.length;
  return sources[idx];
};

/** Stats a harmony grants where a bigger number is a worse item, so the default
 *  upgrade has to shrink them instead of growing them. */
const reducingStats = new Set(['qiCostPenalty', 'stabilityCostPenalty', 'poolCostFlat']);

/** Human label for a root-level stat field no stat name map covers. Mount fields
 *  like travel speed are not statistics, so they carry their own names here. */
const rootStatNames: Record<string, string> = {
  speed: 'Speed',
  masteryPoints: 'Mastery Points',
  qiAbsorption: 'Qi Absorption',
  explorationBonus: 'Exploration Bonus',
  companionCharismaScaling: 'Charisma Scaling of Companion Effects',
  maxDroplets: 'Max Qi Droplets',
  dropletRegen: 'Droplet Regeneration',
};

/** The name shown for a stat an upgrade targets, resolved through the shared
 *  stat name maps first so a stat reads the same here as it does everywhere
 *  else. Falls back to the raw key for stats nothing names. */
export const statLabel = (stat: string): string =>
  combatStatToName[stat as CombatStatistic] ??
  craftingStatToName[stat as CraftingStatistic] ??
  socialStatToName[stat as SocialStatistic] ??
  rootStatNames[stat] ??
  stat;

/**
 * Upgrade key carried by the default upgrade. It targets no field on the item:
 * `applyHarmonyAugment` uses it to scale the stat block the harmony itself
 * grants. Because it never names a stat, it cannot duplicate an authored
 * `stats_<x>` upgrade the way the old per-stat default did.
 */
export const HARMONY_BONUS_KEY = 'harmonyBonus';

/**
 * The upgrade a harmony grants an item that authors nothing for it: deepen the
 * bonus that harmony already gives by a twentieth every four quality tiers, and
 * shrink it by the same for costs, where lower is better.
 *
 * The tooltip is one shared sentence for every kind and harmony on purpose. The
 * old default deepened the harmony's signature stat by name, so an item that
 * authored an upgrade on that same stat offered the identical upgrade twice: the
 * authored one and whichever harmony owned the stat by default. Naming the
 * harmony's own bonus instead of a statistic makes that collision impossible.
 * The dialog already lists which stats the harmony grants, so the player can see
 * what "bonus" means for the choice in front of them.
 *
 * Returns nothing for kinds outside the stat table (devices and ore extractors,
 * which scale wholesale through the Formless Way's `allStats`) since they have
 * no harmony bonus to deepen.
 */
export const getDefaultHarmonyUpgrades = (
  kind: Item['kind'],
  harmony: RecipeHarmonyType,
): ItemHarmonyUpgrade[] => {
  const [stat] = getHarmonyStatKeys(kind, harmony);
  if (!stat) {
    return [];
  }
  // A cost stat is better when it is smaller, so its bonus shrinks. "Increase"
  // would be plainly false there, which is the one case the shared sentence
  // cannot cover.
  const reducing = reducingStats.has(stat);
  return [
    harmonyStatUpgrade(HARMONY_BONUS_KEY, statLabel(stat), {
      percent: reducing ? -5 : 5,
      tooltip: reducing
        ? tr("Reduce this harmony's bonus by <num>5%</num>")
        : tr("Increase this harmony's bonus by <num>{change}%</num>", { change: 5 }),
    }),
  ];
};

/**
 * Resolve the effective harmony upgrades for an item + harmony.
 *
 * A harmony with its own `upgradeHarmonies` entry (even an explicit undefined)
 * uses it directly. Otherwise every non-`formless` harmony deepens its own
 * signature stat via `getDefaultHarmonyUpgrades`, so every harmony an item offers
 * changes something the player can name and preview. `formless` is the
 * unspecialised choice and grants no field upgrade of its own.
 */
export const resolveHarmonyUpgrades = (
  item: Item,
  harmony: RecipeHarmonyType,
): ItemHarmonyUpgrade[] => {
  const map = item.upgradeHarmonies;
  if (!map) {
    return [];
  }
  if (harmony in map) {
    const upgrade = map[harmony];
    return upgrade ? [upgrade] : [];
  }
  if (harmony === 'formless') {
    return [];
  }
  return getDefaultHarmonyUpgrades(item.kind, harmony);
};

/** Upgrades an augment of `harmony` applies. Kinds with no harmony stat table map
 *  their per-tier scaling under the Formless Way alone, so any pick uses it (#9836). */
export const resolveAppliedHarmonyUpgrades = (
  item: Item,
  harmony: RecipeHarmonyType,
): ItemHarmonyUpgrade[] => {
  const own = resolveHarmonyUpgrades(item, harmony);
  if (own.length > 0 || itemKindHasHarmonyStat(item.kind)) {
    return own;
  }
  const fallback = item.upgradeHarmonies?.formless;
  return fallback ? [fallback] : [];
};

/** Compare every harmony's mechanical rewards, including generic stat bonuses
 * and fallback upgrades. Tooltip wording does not change the resulting effect. */
export const allHarmoniesHaveSameEffect = (item: Item): boolean => {
  const rewards = allHarmonies.map((harmony) => ({
    stats: getHarmonyPerTierStats(item.kind, harmony, item.realm),
    statThreshold: getHarmonyStatThreshold(item.kind, harmony),
    upgrades: resolveAppliedHarmonyUpgrades(item, harmony).map((upgrade) => ({
      upgradeKey: upgrade.upgradeKey,
      threshold: upgrade.threshold,
      change: upgrade.change,
      shouldMultiply: upgrade.shouldMultiply ?? false,
      minimumValue: upgrade.minimumValue,
    })),
  }));
  return rewards.every((reward) => isEqual(reward, rewards[0]));
};

/** Identical harmony results share the Formless Way identity, preserving quality. */
export const resolveItemHarmony = (item: Item, harmony: RecipeHarmonyType): RecipeHarmonyType =>
  allHarmoniesHaveSameEffect(item) ? 'formless' : harmony;

/** True when a harmony actually grants the item something, either a per-tier
 *  stat block or a field upgrade. Harmonies granting nothing differ only in
 *  complexity, so they are never worth choosing. */
export const harmonyGrantsEffect = (item: Item, harmony: RecipeHarmonyType): boolean =>
  Object.keys(getHarmonyPerTierStats(item.kind, harmony, item.realm)).length > 0 ||
  resolveHarmonyUpgrades(item, harmony).length > 0;

/** Identical results only offer Formless Way. Otherwise narrow the list to
 * harmonies granting an effect, retaining the list if none do. */
export const filterEffectiveHarmonies = (
  item: Item,
  harmonies: readonly RecipeHarmonyType[],
): RecipeHarmonyType[] => {
  if (allHarmoniesHaveSameEffect(item)) return ['formless'];
  const withEffect = harmonies.filter((harmony) => harmonyGrantsEffect(item, harmony));
  return withEffect.length > 0 ? withEffect : [...harmonies];
};

/** Pick a harmony for a dropped/granted item. Identical results use Formless Way,
 * otherwise roll from `dropHarmonies` or the full set when empty/absent. */
export const rollDropHarmony = (item: Item): RecipeHarmonyType => {
  const unrestricted = item.dropHarmonies?.length ? item.dropHarmonies : allHarmonies;
  const pool = filterEffectiveHarmonies(item, unrestricted);
  return pool[Math.floor(Math.random() * pool.length)];
};

/** Resolve the harmony augment that should be stamped on an item entering the
 *  inventory. Crafted items already carry one; a dropped/granted item with
 *  quality or potential but no augment gets a harmony rolled from its
 *  `dropHarmonies` (or the full set). Exposed as a utility so the event
 *  pipeline can resolve the same way at display time, keeping the "You gain"
 *  pop-up and the inventory tooltip in agreement. */
export const resolveDropHarmonyAugment = (item: {
  name: string;
  dropQuality?: number;
  hiddenPotential?: number;
  harmonyAugment?: HarmonyAugment;
}): HarmonyAugment | undefined => {
  if (item.harmonyAugment) {
    const template = itemMap[item.name];
    return template
      ? { ...item.harmonyAugment, type: resolveItemHarmony(template, item.harmonyAugment.type) }
      : item.harmonyAugment;
  }
  if (!item.dropQuality && !item.hiddenPotential) {
    return undefined;
  }
  const template = itemMap[item.name];
  if (!template) {
    return undefined;
  }
  return { type: rollDropHarmony(template), quality: item.dropQuality ?? 0 };
};

/**
 * True when a crafted item should carry the chosen harmony as its
 * `harmonyAugment`. Skips the stamp when the chosen harmony grants the item
 * no effect, so the crafting path does not decorate a perfect-tier item with
 * quality stars whose `applyHarmonyAugment` walk is a no-op.
 *
 * Background: the harmony picker for a recipe whose result has no upgrade
 * mapping (e.g. the Qi Condensation Harmonious Fountain recipe, whose
 * perfect tier has no `upgradeHarmonies`) tells the player "For this recipe
 * it produces the same result regardless of which harmony you choose." The
 * Sublime craft branch used to record the player's pick verbatim, leaving
 * the resulting item with a harmonyAugment whose walk was a no-op and the
 * quality stars sitting on the item as window dressing. See issue #8776.
 */
export const shouldStampCraftedHarmony = (item: Item, chosen: RecipeHarmonyType): boolean =>
  Object.keys(getHarmonyPerTierStats(item.kind, chosen, item.realm)).length > 0 ||
  resolveAppliedHarmonyUpgrades(item, chosen).length > 0;

export const hasCraftedHarmonyEffect = (item: Item, pinnedHarmony?: RecipeHarmonyType): boolean =>
  pinnedHarmony
    ? shouldStampCraftedHarmony(item, pinnedHarmony)
    : allHarmonies.some((harmony) => shouldStampCraftedHarmony(item, harmony));

interface AppliedUpgrade {
  upgrade: ItemHarmonyUpgrade;
  /** How many whole multiples of the threshold the quality reached. */
  mult: number;
}

/** Scale every numeric stat of a device or ore extractor by `(1 + amount)`,
 *  matching the legacy quality-tier bonus. `harvestInterval` is left untouched
 *  because a longer interval between harvests is a downgrade. No-op for other
 *  kinds. Used by the Formless-Way `allStats` upgrade these kinds carry. */
const applyAllStatScaling = (item: Item, amount: number) => {
  const factor = 1 + amount;
  if (item.kind === 'ore_extractor') {
    item.extractionSpeed = Math.round(item.extractionSpeed * factor * 100) / 100;
  } else if (item.kind === 'device') {
    for (const effect of item.deviceEffects) {
      if (effect.boostAmount !== undefined) {
        effect.boostAmount = Math.round(effect.boostAmount * factor * 1000) / 1000;
      }
    }
  }
};

/** Root-level numeric stat fields a `stats_<key>` upgrade targets directly.
 *  Mirrors the root fields attachStat writes to, so a harmony can upgrade every
 *  stat it is able to grant. */
const rootStatKeys = [
  'speed',
  'masteryPoints',
  'charisma',
  'explorationBonus',
  'qiAbsorption',
  'companionCharismaScaling',
  'maxDroplets',
  'dropletRegen',
];
/** Numeric fields a plain `upgradeKey` tag scales on the object carrying it. */
const upgradeableValueKeys = ['value', 'amount', 'stacks', 'count'];

/** Apply a percentage upgrade across the number of reached quality thresholds.
 * Positive bonuses add their advertised percentage per threshold. Reductions
 * remain multiplicative so repeated reductions approach zero without changing
 * the sign of the value they reduce. */
const applyPercentageUpgrade = (value: number, change: number, mult: number): number =>
  value * (change >= 1 ? 1 + (change - 1) * mult : Math.pow(change, mult));

/** True when `key` under `parent` is a stat the `stats_<key>` upgrade can reach:
 *  a root-level stat field, or a recognised stat inside `stats`/`combatStats`. */
const isStatUpgradeTarget = (key: string, parent: string | undefined): boolean => {
  if (!parent) {
    return rootStatKeys.includes(key);
  }
  return (
    (parent === 'stats' || parent === 'combatStats') &&
    (combatStatistics.includes(key as CombatStatistic) ||
      craftingStatistics.includes(key as CraftingStatistic))
  );
};

/** Walk the item and apply any field tagged with a matching `upgradeKey`. Mirrors
 *  the `upgrade` mastery walk in craftingTechniqueFromKnown, applying the bonus
 *  once per whole multiple of the threshold. */
const applyUpgradeWalk = (
  obj: object,
  transforms: Map<string, AppliedUpgrade>,
  seen: Set<object>,
  parent?: string,
) => {
  if (seen.has(obj)) {
    return;
  }
  seen.add(obj);

  const transform = transforms.get((obj as { upgradeKey?: string }).upgradeKey ?? '');

  for (const [key, value] of Object.entries(obj)) {
    if (isNumber(value) && isStatUpgradeTarget(key, parent)) {
      const statsTransform = transforms.get('stats_' + key);
      if (statsTransform) {
        const { upgrade, mult } = statsTransform;
        (obj as Record<string, number>)[key] = upgrade.shouldMultiply
          ? applyPercentageUpgrade(value, upgrade.change, mult)
          : value + upgrade.change * mult;
        if (upgrade.minimumValue !== undefined) {
          (obj as Record<string, number>)[key] = Math.max(
            upgrade.minimumValue,
            (obj as Record<string, number>)[key],
          );
        }
      }
    }

    if (isArray(value)) {
      for (const child of value) {
        if (isPlainObject(child)) {
          applyUpgradeWalk(child, transforms, seen, key);
        }
      }
    } else if (isPlainObject(value)) {
      applyUpgradeWalk(value, transforms, seen, key);
    } else if (transform && upgradeableValueKeys.includes(key) && isNumber(value)) {
      const { upgrade, mult } = transform;
      // Snapshot the original value before mutating so the tooltip can show
      // the upgrade bonus (X (+Y) format). Only the first upgrade pass sets
      // baseValue; later passes overwrite `value` but leave baseValue intact.
      if (
        parent &&
        parent === 'amount' &&
        (obj as Record<string, unknown>).baseValue === undefined
      ) {
        (obj as Record<string, number>)['baseValue'] = value;
      }
      (obj as Record<string, number>)[key] = upgrade.shouldMultiply
        ? applyPercentageUpgrade(value, upgrade.change, mult)
        : value + upgrade.change * mult;
      if (upgrade.minimumValue !== undefined) {
        (obj as Record<string, number>)[key] = Math.max(
          upgrade.minimumValue,
          (obj as Record<string, number>)[key],
        );
      }
    }
  }
};

/**
 * Collect every upgrade key an item's `upgradeHarmonies` could legitimately
 * target, using the same rules as `applyUpgradeWalk`: `stats_<stat>` for each
 * reachable stat field, every `upgradeKey` tag sitting on an object with an
 * upgradeable numeric field, and `allStats` for devices/ore extractors. Used to
 * validate that authored upgrades reference something real on the item.
 */
export const collectItemUpgradeKeys = (item: Item): Set<string> => {
  const keys = new Set<string>();
  if (item.kind === 'device' || item.kind === 'ore_extractor') {
    keys.add('allStats');
  }

  const walk = (obj: object, seen: Set<object>, parent?: string) => {
    if (seen.has(obj)) {
      return;
    }
    seen.add(obj);

    const ownKey = (obj as { upgradeKey?: string }).upgradeKey;

    for (const [key, value] of Object.entries(obj)) {
      if (isNumber(value) && isStatUpgradeTarget(key, parent)) {
        keys.add('stats_' + key);
      }

      if (isArray(value)) {
        for (const child of value) {
          if (isPlainObject(child)) {
            walk(child, seen, key);
          }
        }
      } else if (isPlainObject(value)) {
        walk(value, seen, key);
      } else if (ownKey && upgradeableValueKeys.includes(key) && isNumber(value)) {
        keys.add(ownKey);
      }
    }
  };

  walk(item, new Set<object>());
  return keys;
};

/**
 * Apply only the `upgradeHarmonies` field upgrades, without the generic per-kind
 * stat block every harmony also grants. Mutates `item` in place.
 *
 * Split out from `applyHarmonyAugment` so a caller can see what an item's own
 * harmony mapping does on its own. The generic block lands on the same stats for
 * every item of a kind, so folding it in hides whether the item-specific upgrade
 * moved anything.
 */
export const applyHarmonyFieldUpgrades = (
  item: Item,
  upgrades: ItemHarmonyUpgrade[],
  quality: number,
) => {
  if (!upgrades.length) {
    return;
  }
  // Each upgrade applies once per whole multiple of its threshold reached by
  // the quality: floor(quality / threshold) times.
  const chosen = new Map<string, AppliedUpgrade>();
  for (const upgrade of upgrades) {
    if (upgrade.threshold <= 0) {
      continue;
    }
    const mult = Math.floor(quality / upgrade.threshold);
    if (mult <= 0) {
      continue;
    }
    // Devices and ore extractors have no harmony stat table, so they take the
    // Formless Way with a single `allStats` upgrade that scales every numeric
    // stat by `change` per threshold reached instead of the per-field walk.
    if (upgrade.upgradeKey === 'allStats') {
      applyAllStatScaling(item, upgrade.change * mult);
      continue;
    }
    // The default upgrade scales the harmony's own stat block, which
    // applyHarmonyAugment has already done by the time the walk runs. It tags no
    // field on the item, so walking for it would only cost a traversal.
    if (upgrade.upgradeKey === HARMONY_BONUS_KEY) {
      continue;
    }
    chosen.set(upgrade.upgradeKey, { upgrade, mult });
  }
  if (chosen.size) {
    applyUpgradeWalk(item, chosen, new Set<object>());
  }
};

/**
 * Apply the `harmonyBonus` upgrade, if the harmony resolved to one, by scaling
 * every stat the harmony grants. This is the whole effect of that upgrade: it
 * deepens the harmony's own bonus and touches nothing else on the item.
 *
 * Whole numbers are rounded back to whole numbers so a scaled Armour or Max Qi
 * Pool still reads as an integer; fractional grants (a cauldron's success chance
 * bonus) keep their precision.
 */
const scaleHarmonyBonus = (
  block: HarmonyStatBlock,
  upgrades: ItemHarmonyUpgrade[],
  quality: number,
): HarmonyStatBlock => {
  const upgrade = upgrades.find((candidate) => candidate.upgradeKey === HARMONY_BONUS_KEY);
  if (!upgrade || upgrade.threshold <= 0) {
    return block;
  }
  const mult = Math.floor(quality / upgrade.threshold);
  if (mult <= 0) {
    return block;
  }
  const factor = applyPercentageUpgrade(1, upgrade.change, mult);
  const scaled: Record<string, number> = {};
  for (const [stat, value] of Object.entries(block)) {
    scaled[stat] = Number.isInteger(value) ? Math.round(value * factor) : value * factor;
  }
  return scaled;
};

/**
 * Derives an item's harmony bonuses from its stored `{ type, quality }` augment.
 * Mutates `item` in place: merges the generic stat block for its kind and applies
 * every `upgradeHarmonies` entry whose threshold is reached by the quality. Called
 * from getFullItem. No-op if the item has no augment.
 */
export const applyHarmonyAugment = (item: Item) => {
  const augment = item.harmonyAugment;
  if (!augment) {
    return;
  }
  const { type, quality } = augment;
  const upgrades = resolveAppliedHarmonyUpgrades(item, type);

  const statFn = harmonyStatTables[type][item.kind as keyof HarmonyStatTable];
  if (statFn) {
    attachStatBlock(item, scaleHarmonyBonus(statFn(quality, item.realm), upgrades, quality));
  }

  applyHarmonyFieldUpgrades(item, upgrades, quality);
};
