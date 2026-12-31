import { describe, expect, test } from 'vitest';
import { itemMap } from './items';
import { statLabel } from '../../util/harmonyAugment';
import type { Item, ItemHarmonyUpgrade } from '../../types/item';
import type { Translatable } from '../../types/translatable';

/**
 * Repo-wide invariants over every item's `upgradeHarmonies`. The file set is the
 * subject: both defects are only visible by comparing every harmony an item
 * declares against its siblings and against the shared stat name maps, so no
 * single-item test can establish them.
 */

/** The display name an upgrade's tooltip substitutes into `{stat}`/`{buff}`.
 *  `undefined` when the tooltip is a pre-built Translatable carrying no
 *  variables, which nothing can check. */
const labelOf = (tooltip: Translatable | undefined): string | undefined => {
  if (!tooltip || typeof tooltip !== 'object' || !('variables' in tooltip)) {
    return undefined;
  }
  const variables = (tooltip as { variables?: Record<string, unknown> }).variables;
  const label = variables?.stat ?? variables?.buff;
  return typeof label === 'string' ? label : undefined;
};

/**
 * Stats a fraction is meaningless on, so a percentage upgrade either buys the
 * player nothing or produces a value the engine cannot use.
 *
 * Counts, where the engine truncates or compares whole units:
 *  - `pillsPerRound` bounds a `for` loop (combatActions) and is floored against
 *    the pills already taken (getAvailableCraftingAutoUseItems)
 *  - `pillReplication` is floored, then that many pills are replicated
 *    (VictoryDialog, CraftingScreen)
 *  - `formationPartRecovery` is floored, then that many parts come back
 *    (VictoryDialog)
 *  - `artefactslots` / `talismanslots` are compared against how many are
 *    equipped (equipUtils)
 *  - `qiDroplets` is spent against a whole `dropletCost` (executeTechnique)
 *
 * Flags, read for truthiness (`if (!get('pillsDisabled'))` in combatActions), so
 * a percentage of 0 stays 0 and a percentage of 1 changes nothing that matters.
 *
 * Deliberately excluded: stats floored only for display (the crafting and combat
 * stat dialogs floor `control`, `intensity`, `critchance` and friends purely to
 * render them), and magnitudes divided before flooring (`battlesense / 10`,
 * `craftskill / 200`), where a percentage moves the result perfectly well.
 *
 * Pill Fiends Talisman is why this exists: 2 pills multiplied by 1.2 per 4 stars
 * gave 2.4 then 2.88, both still 2 pills, so the first three thresholds were
 * inert while the card advertised "+20%".
 */
const INTEGER_STATS = [
  'pillsPerRound',
  'pillReplication',
  'formationPartRecovery',
  'artefactslots',
  'talismanslots',
  'qiDroplets',
  'fistDisabled',
  'bloodDisabled',
  'blossomDisabled',
  'cloudDisabled',
  'celestialDisabled',
  'weaponDisabled',
  'noneDisabled',
  'pillsDisabled',
  'dropletsDisabled',
];

/** Both the bare tag an item can put on a field and the `stats_` form. */
const INTEGER_UPGRADE_KEYS = new Set(INTEGER_STATS.flatMap((stat) => [stat, `stats_${stat}`]));

const itemsWithHarmonies: Item[] = Object.values(itemMap).filter(
  (item) => item.upgradeHarmonies !== undefined,
);

const harmonyEntries = (item: Item): [string, ItemHarmonyUpgrade | undefined][] =>
  Object.entries(item.upgradeHarmonies ?? {});

describe('item harmony upgrades', () => {
  test('the scan covers every item that declares harmonies', () => {
    // Guards the tests below against silently passing on an empty set if the
    // item barrel or the field name ever changes.
    expect(itemsWithHarmonies.length).toBeGreaterThan(100);
  });

  test('no upgradeKey is used by more than one harmony on an item', () => {
    const duplicates: string[] = [];

    for (const item of itemsWithHarmonies) {
      // Devices and ore extractors scale wholesale through a shared `allStats`
      // upgrade on every harmony (#9975) so every card in the picker reads
      // alike; the duplicate-tooltip guard in harmonyPreview.test.ts excludes
      // them for the same reason.
      if (item.kind === 'device' || item.kind === 'ore_extractor') {
        continue;
      }
      const harmoniesByKey = new Map<string, string[]>();

      for (const [harmony, upgrade] of harmonyEntries(item)) {
        if (!upgrade) continue;
        harmoniesByKey.set(upgrade.upgradeKey, [
          ...(harmoniesByKey.get(upgrade.upgradeKey) ?? []),
          harmony,
        ]);
      }

      for (const [key, harmonies] of harmoniesByKey) {
        if (harmonies.length > 1) {
          duplicates.push(`${item.name}: ${key} used by ${harmonies.join(' + ')}`);
        }
      }
    }

    // Two harmonies on the same key are the same upgrade twice. The harmony
    // dialog then sells one choice as two, and only the label can differ, which
    // is what invented stat names were being used to hide.
    expect(duplicates).toEqual([]);
  });

  test('a stats_ upgrade is labelled with that stat’s real name', () => {
    const mislabelled: string[] = [];

    for (const item of itemsWithHarmonies) {
      for (const [harmony, upgrades] of harmonyEntries(item)) {
        if (!upgrades) continue;
        {
          const upgrade = upgrades;
          if (!upgrade.upgradeKey.startsWith('stats_')) {
            continue;
          }
          const label = labelOf(upgrade.tooltip);
          if (label === undefined) {
            continue;
          }
          const expected = statLabel(upgrade.upgradeKey.slice('stats_'.length));
          if (label !== expected) {
            mislabelled.push(
              `${item.name} (${harmony}): ${upgrade.upgradeKey} reads "${label}", should read "${expected}"`,
            );
          }
        }
      }
    }

    // The tooltip renders "Increase <name>{stat}</name> by 20%". Anything but the
    // shared stat name invents a statistic the player cannot find anywhere else.
    expect(mislabelled).toEqual([]);
  });

  test('an integer stat is stepped by whole numbers, never scaled by a percentage', () => {
    const failures: string[] = [];

    for (const item of itemsWithHarmonies) {
      for (const [harmony, upgrades] of harmonyEntries(item)) {
        if (!upgrades) continue;
        {
          const upgrade = upgrades;
          if (!INTEGER_UPGRADE_KEYS.has(upgrade.upgradeKey)) {
            continue;
          }
          if (upgrade.shouldMultiply) {
            failures.push(
              `${item.name} (${harmony}): ${upgrade.upgradeKey} is scaled by x${upgrade.change}; use harmonyStatStep with a whole step`,
            );
          } else if (!Number.isInteger(upgrade.change)) {
            failures.push(
              `${item.name} (${harmony}): ${upgrade.upgradeKey} steps by ${upgrade.change}, which is not a whole number`,
            );
          }
        }
      }
    }

    expect(failures).toEqual([]);
  });
});
