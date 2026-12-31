import { describe, expect, it } from 'vitest';
import { cloneDeep, isArray, isEqual, isPlainObject } from 'lodash';
import { itemMap } from '../data/items/items';
import { Item, ItemHarmonyUpgrade } from '../types/item';
import { RecipeHarmonyType } from '../types/crafting';
import { Buff } from '../types/buff';
import { CraftingBuff } from '../types/craftingBuff';
import {
  applyHarmonyFieldUpgrades,
  collectItemUpgradeKeys,
  filterEffectiveHarmonies,
  getHarmonyStatKeys,
  HARMONY_BONUS_KEY,
  resolveHarmonyUpgrades,
} from './harmonyAugment';
import { getBuffTooltipString } from './getBuffTooltipString';
import { getCraftingBuffTooltipString } from './getCraftingBuffTooltipString';
import { describeTechniqueEffects } from '../components/tooltip/describeTechniqueEffects';
import { createDefaultEntity } from './buffTooltipHelpers';
import { getExpandedTemplate } from './translation';
import { describeBattleTreasure } from '../battle/describeTreasure';
import { getHarmonyOrder } from '../harmony';

/**
 * Harmony upgrades have to be previewable.
 *
 * The reforge / harmony-select dialog sells a harmony on what it changes, and it
 * shows that by re-rendering the item with the augment applied. An upgrade that
 * moves a number the tooltip hardcodes (`gain <num>1</num> stack of X` instead of
 * `gain {triggered.buffSelf.amount} of X`) is invisible: the player pays for it,
 * the engine applies it, and nothing on screen moves.
 *
 * This walks every authored `upgradeHarmonies` entry on every item and asserts the
 * two halves of the contract:
 *
 *   1. the upgrade actually lands on a number somewhere in the item, and
 *   2. that number reaches the player through a rendered surface - the stat block,
 *      a buff tooltip, a buff's own stat lines, or a technique tooltip.
 *
 * An upgrade whose target is 0 on this item is skipped by (1): multiplying zero is
 * a base-data scaling artifact (the mundane-tier cauldrons carry 0 intensity), not
 * a tooltip bug.
 */

const HARMONIES: RecipeHarmonyType[] = [
  'forge',
  'alchemical',
  'inscription',
  'resonance',
  'enhancingEcho',
  'eccentricDecree',
];

const checkedHarmonies = (item: Item): RecipeHarmonyType[] =>
  item.kind === 'battle_treasure' ? filterEffectiveHarmonies(item, getHarmonyOrder()) : HARMONIES;

const asRecord = (v: unknown): Record<string, unknown> => v as Record<string, unknown>;

/** Every buff-shaped object anywhere in the item. Each renders its own tooltip,
 *  either inline or as an auxiliary tooltip hung off the one that references it. */
const collectBuffs = (item: Item): Record<string, unknown>[] => {
  const out: Record<string, unknown>[] = [];
  const seen = new Set<object>();
  const walk = (obj: object) => {
    if (seen.has(obj)) return;
    seen.add(obj);
    const rec = asRecord(obj);
    // `canStack` separates buffs from the other named, iconed, stackable thing
    // an item can reference: another Item (reagents, granted rewards).
    if (obj !== item && typeof rec.name === 'string' && typeof rec.canStack === 'boolean') {
      out.push(rec);
    }
    for (const value of Object.values(obj)) {
      if (isArray(value)) {
        for (const child of value) if (isPlainObject(child)) walk(child);
      } else if (isPlainObject(value)) {
        walk(value);
      }
    }
  };
  walk(item);
  return out;
};

/** Everything about the item a player can read, flattened into one string. */
const renderedSurface = (item: Item): string => {
  if (item.kind === 'battle_treasure')
    return describeBattleTreasure(item)
      .flatMap((section) => [...section.effects, ...section.notes, section.cooldown ?? ''])
      .join('||');
  const parts: string[] = [];
  const rec = asRecord(item);
  for (const key of [
    'stats',
    'combatStats',
    'speed',
    'masteryPoints',
    'charisma',
    'qiAbsorption',
    'explorationBonus',
    'companionCharismaScaling',
  ]) {
    if (rec[key] !== undefined) parts.push(`${key}=${JSON.stringify(rec[key])}`);
  }

  for (const buff of collectBuffs(item)) {
    // A crafting buff carries an `effects` list; a combat buff never does.
    const isCrafting = isArray(buff.effects);
    // The tooltip components render a buff's stat block and stack count as their
    // own lines, so those count as visible even when the prose does not move.
    parts.push(JSON.stringify(buff.stats ?? {}));
    parts.push(String(buff.stacks), String(buff.maxStacks));
    parts.push(JSON.stringify(buff.bonusHiddenPotential ?? {}));
    parts.push(
      isCrafting
        ? getCraftingBuffTooltipString(buff as unknown as CraftingBuff)
        : getBuffTooltipString(buff as unknown as Buff).tooltip,
    );
  }

  if (isArray(rec.buffs)) {
    for (const entry of rec.buffs) parts.push(JSON.stringify(asRecord(entry).buffStacks ?? {}));
  }

  if (isArray(rec.techniques)) {
    const entity = createDefaultEntity();
    for (const technique of rec.techniques) {
      const tech = asRecord(technique);
      parts.push(
        describeTechniqueEffects(
          typeof tech.tooltip === 'string' ? tech.tooltip : undefined,
          (tech.effects ?? []) as never,
          (tech.triggeredEffects ?? []) as never,
          entity,
          () => {},
          { power: 100, artefactpower: 100, hp: 1000, maxhp: 1000, converted: 1 },
          [],
          new Set<string>(),
        ),
      );
      parts.push(String(tech.cost), String(tech.dropletCost), String(tech.cooldown));
    }
  }

  return parts.join('||');
};

/**
 * The item carrying one harmony upgrade and nothing else.
 *
 * Deliberately skips the generic per-kind stat block every harmony also grants
 * (Forge's Armour, Spiritual Resonance's Max Health, and so on). That block lands
 * on the same stats for every item of a kind, so leaving it in would move the
 * rendered stat line on its own and mask an item-specific upgrade that changes
 * nothing a player can see.
 */
const withUpgradeOnly = (item: Item, upgrade: ItemHarmonyUpgrade, quality: number): Item => {
  const built = cloneDeep(item);
  applyHarmonyFieldUpgrades(built, [upgrade], quality);
  return built;
};

const itemsWithHarmonies = Object.values(itemMap).filter(
  (item): item is Item & { upgradeHarmonies: NonNullable<Item['upgradeHarmonies']> } =>
    item.upgradeHarmonies !== undefined,
);

describe('every offered specialised harmony has a real upgrade', () => {
  it('resolves all six harmonies for legacy kinds and every offered battle treasure harmony', () => {
    const failures: string[] = [];

    for (const item of itemsWithHarmonies) {
      for (const harmony of checkedHarmonies(item)) {
        const upgrades = resolveHarmonyUpgrades(item, harmony);
        if (!upgrades.length) {
          failures.push(`${item.name} [${harmony}] resolves no upgrade`);
          continue;
        }
        for (const upgrade of upgrades) {
          if (upgrade.threshold <= 0) {
            failures.push(`${item.name} [${harmony}] ${upgrade.upgradeKey} has threshold 0`);
          }
          if (upgrade.shouldMultiply ? upgrade.change === 1 : upgrade.change === 0) {
            failures.push(`${item.name} [${harmony}] ${upgrade.upgradeKey} changes nothing`);
          }
        }
      }
    }

    expect(failures).toEqual([]);
  });

  it('offers battle treasures their distinct authored upgrades and previews their actual effects', () => {
    const treasures = itemsWithHarmonies.filter((item) => item.kind === 'battle_treasure');
    expect(treasures.length).toBeGreaterThan(0);
    for (const item of treasures) {
      const choices = getHarmonyOrder();
      const authored = choices.filter((harmony) => item.upgradeHarmonies[harmony] !== undefined);
      expect(authored.length, item.name).toBeGreaterThan(0);
      const offered = filterEffectiveHarmonies(item, choices);
      expect(offered, item.name).toEqual(authored);
      const unsupported = choices.filter((harmony) => !authored.includes(harmony));
      expect(filterEffectiveHarmonies(item, unsupported), item.name).toEqual(unsupported);
      for (const harmony of offered) {
        for (const upgrade of resolveHarmonyUpgrades(item, harmony)) {
          const upgraded = withUpgradeOnly(item, upgrade, upgrade.threshold);
          expect(isEqual(item, upgraded), `${item.name} [${harmony}]`).toBe(false);
          expect(renderedSurface(upgraded), `${item.name} [${harmony}]`).not.toBe(
            renderedSurface(item),
          );
        }
        for (const unavailable of unsupported)
          expect(filterEffectiveHarmonies(item, [harmony, unavailable]), item.name).toEqual([
            harmony,
          ]);
      }
    }
  });

  it('lands every resolved upgrade on a field the item actually has', () => {
    // collectItemUpgradeKeys covers the tagged fields and base stats; a harmony
    // can also target the stat its own generic block adds to this kind.
    const failures: string[] = [];

    for (const item of itemsWithHarmonies) {
      const baseKeys = collectItemUpgradeKeys(item);
      for (const harmony of checkedHarmonies(item)) {
        const available = new Set(baseKeys);
        for (const stat of getHarmonyStatKeys(item.kind, harmony)) available.add('stats_' + stat);
        for (const upgrade of resolveHarmonyUpgrades(item, harmony)) {
          // `allStats` and `harmonyBonus` are handled by applyHarmonyAugment
          // rather than the field walk, so neither names a field on the item.
          if (
            upgrade.upgradeKey !== 'allStats' &&
            upgrade.upgradeKey !== HARMONY_BONUS_KEY &&
            !available.has(upgrade.upgradeKey)
          ) {
            failures.push(`${item.name} [${harmony}] -> ${upgrade.upgradeKey}`);
          }
        }
      }
    }

    expect(failures).toEqual([]);
  });
});

describe('no two harmonies on an item advertise the same thing', () => {
  it('gives every authored harmony a distinct upgrade description', () => {
    // The harmony card sells each choice on its upgrade tooltip. Two harmonies
    // rendering the identical sentence - "Increase Cloud Boost by 20%" for both
    // the item's own stat and a buff's per-stack version of it - leaves the
    // player picking blind between them.
    //
    // Only authored harmonies are compared.
    const failures: string[] = [];

    for (const item of itemsWithHarmonies) {
      if (item.kind === 'device' || item.kind === 'ore_extractor') continue;

      const byText = new Map<string, RecipeHarmonyType[]>();
      for (const harmony of checkedHarmonies(item)) {
        if (!(harmony in (item.upgradeHarmonies ?? {}))) continue;
        const text = resolveHarmonyUpgrades(item, harmony)
          .map((u) => (u.tooltip ? getExpandedTemplate(u.tooltip) : ''))
          .join(' | ');
        if (!text) continue;
        byText.set(text, [...(byText.get(text) ?? []), harmony]);
      }
      for (const [text, harmonies] of byText) {
        if (harmonies.length > 1) {
          failures.push(`${item.name}: ${harmonies.join(' + ')} both say "${text}"`);
        }
      }
    }

    expect(failures).toEqual([]);
  });
});

describe('every harmony upgrade is visible in the item preview', () => {
  it('finds items with upgradeHarmonies to check', () => {
    expect(itemsWithHarmonies.length).toBeGreaterThan(0);
  });

  it('never hides an applied upgrade behind a hardcoded tooltip number', () => {
    const failures: string[] = [];

    for (const item of itemsWithHarmonies) {
      for (const harmony of checkedHarmonies(item)) {
        for (const upgrade of resolveHarmonyUpgrades(item, harmony)) {
          // Devices and ore extractors scale wholesale and have no tooltip prose.
          if (upgrade.upgradeKey === 'allStats') continue;

          // The untouched item against the same item carrying exactly one step
          // of this upgrade and nothing else - no generic harmony stat block to
          // move the stat line on the upgrade's behalf.
          const base = item;
          const upgraded = withUpgradeOnly(item, upgrade, upgrade.threshold);

          // Nothing moved at all: the key points at a value that is 0 on this
          // item (base-data scaling), which is not a tooltip problem.
          if (isEqual(base, upgraded)) continue;

          if (renderedSurface(base) === renderedSurface(upgraded)) {
            failures.push(
              `${item.name} [${harmony}] -> ${upgrade.upgradeKey} (threshold ${upgrade.threshold})`,
            );
          }
        }
      }
    }

    expect(failures).toEqual([]);
  }, 20_000);
});
