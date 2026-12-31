import { MineChamber } from '../../types/mine';
import { Realm, RealmProgress } from '../../types/realm';
import { Rarity, rarities } from '../../types/rarity';
import { getFullItem } from '../../util/getFullItem';
import { tr } from '../../util/translation';

const VEIN_SPAWN_WEIGHT_BASE = 2;

/**
 * Returns the spawn weight of an ore vein, doubling the base weight when the
 * player carries the Vein-Finding Bell so the bell actively increases the vein
 * chance rather than only detecting veins that already exist.
 */
export const veinSpawnWeight = (oreRarity: Rarity, hasVeinFindingBell = false): number => {
  const base = VEIN_SPAWN_WEIGHT_BASE / (rarities.indexOf(oreRarity) + 1);
  return hasVeinFindingBell ? base * 2 : base;
};

/**
 * Derive the ore vein chambers for a single realm/progress pool. One vein is
 * produced per ore deposit, keyed to that deposit's representative (lowest
 * rarity) ore. Technique shard deposits and any deposit flagged `noVein` are
 * skipped, and a vein is only produced once per distinct ore.
 */
const veinsForPool = (chambers: MineChamber[]): MineChamber[] => {
  const veins: MineChamber[] = [];
  const seen = new Set<string>();

  for (const chamber of chambers) {
    if (chamber.kind !== 'ore') continue;
    if (chamber.noVein || chamber.name === 'Technique Shard Deposit') continue;
    if (chamber.ores.length === 0) continue;
    if (chamber.realmProgress === 'Early') continue;

    for (const ore of chamber.ores) {
      if (seen.has(ore.item)) continue;
      seen.add(ore.item);

      const oreItem = getFullItem({ name: ore.item, stacks: 1 });
      const oreName = oreItem.displayName ?? oreItem.name;

      veins.push({
        kind: 'vein',
        ore: ore.item,
        oreRarity: ore.rarity,
        name: `${ore.item} Vein`,
        displayName: tr('{ore} Vein', { ore: oreName }),
        description: tr(
          'A rich seam of {ore} laid bare in the rock. An ore extractor can be driven into it to mine the seam over the months that follow.',
          { ore: oreName },
        ),
        icon: chamber.veinIcons?.[ore.rarity] ?? chamber.icon,
        rarity: ore.rarity,
        realmProgress: chamber.realmProgress,
        condition: '1',
        spawnWeight: veinSpawnWeight(ore.rarity),
      });
    }
  }

  return veins;
};

/**
 * Return a copy of a mine's chamber pools with ore veins appended to every
 * realm/progress pool that contains mineable deposits.
 */
export const injectVeins = (chambers: {
  [key in Realm]?: { [key in RealmProgress]?: MineChamber[] };
}): { [key in Realm]?: { [key in RealmProgress]?: MineChamber[] } } => {
  const result: { [key in Realm]?: { [key in RealmProgress]?: MineChamber[] } } = {};

  for (const realm of Object.keys(chambers) as Realm[]) {
    const byProgress = chambers[realm];
    if (!byProgress) continue;

    const newByProgress: { [key in RealmProgress]?: MineChamber[] } = {};
    for (const progress of Object.keys(byProgress) as RealmProgress[]) {
      const pool = byProgress[progress];
      if (!pool) continue;
      newByProgress[progress] = [...pool, ...veinsForPool(pool)];
    }
    result[realm] = newByProgress;
  }

  return result;
};
