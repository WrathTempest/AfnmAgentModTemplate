import { GameEvent, EventStep, CombatStep } from '../types/event';
import { GameLocation } from '../types/location';
import { LocalMapItem } from '../types/item';
import { Realm } from '../types/realm';
import { applyLocalMapModifier } from './localMapModifiers';
import { randomInt } from './randomInt';
import { t } from './translation';
import { crops } from '../data/crops/crops';
import { twistedRemnant } from '../data/items/tokens/twistedRemnant';

const TWISTED_REMnant_REWARD_BY_REALM: Partial<Record<Realm, string>> = {
  meridianOpening: '2',
  qiCondensation: '6',
  coreFormation: '9',
  pillarCreation: '15',
  lifeFlourishing: '23',
};

export const createLocalMapEvent = (
  mapItem: LocalMapItem,
  location: GameLocation,
): GameEvent | null => {
  const enemies = location.enemies;
  if (!enemies || enemies.length === 0) {
    return null;
  }

  const count = randomInt(mapItem.encounterCount.min, mapItem.encounterCount.max);
  const { modifier } = mapItem;

  const steps: EventStep[] = [];

  steps.push({
    kind: 'text',
    text: t(
      'You unfurl the map and study the marked patrol routes and beast den locations. Time to get to work.',
    ),
  });

  const hordeEnemies = Array.from({ length: count }, () => {
    const locationEnemy = enemies[Math.floor(Math.random() * enemies.length)];
    return modifier ? applyLocalMapModifier(locationEnemy.enemy, modifier) : locationEnemy.enemy;
  });

  const victorySteps: EventStep[] = [
    {
      kind: 'text',
      text: t('The last of them falls. You lower your weapon. The map is exhausted.'),
    },
  ];

  // Verdant maps (Celadon Flame Brewers). The beasts were guarding a stand
  // of qi-dense herbs. On victory the cultivator harvests the patch.
  if (modifier?.name === 'Verdant') {
    const realmCrops = crops[mapItem.realm] ?? [];
    if (realmCrops.length > 0) {
      victorySteps.push({
        kind: 'dropItem',
        items: realmCrops.map((c) => ({ item: { name: c.item }, amount: '1' })),
        count: '9',
      });
    }
  }

  // Twisted maps (Falling Star Observatory). The Observatory pays a fixed
  // bonus per cleared map rather than per enemy, so hand the player a batch
  // of Twisted Remnants on victory scaled by the map's rank (issue #8515).
  // The reward is calibrated to be ~50% above the shop cost in
  // starGuild.ts rankShop; the previous flat 9-remnant batch dwarfed the
  // rank-1/2 costs and the older per-enemy drop scaled with the 12-20
  // encounter count, both of which made the map a guaranteed net positive.
  if (modifier?.name === 'Twisted') {
    const rewardCount = TWISTED_REMnant_REWARD_BY_REALM[mapItem.realm];
    if (rewardCount !== undefined) {
      victorySteps.push({
        kind: 'dropItem',
        items: [{ item: { name: twistedRemnant.name }, amount: '1' }],
        count: rewardCount,
      });
    }
  }

  const combatStep: CombatStep = {
    kind: 'combat',
    enemies: hordeEnemies,
    victory: victorySteps,
    defeat: [
      {
        kind: 'text',
        text: t('They drive you back. You tuck away what remains of the map and retreat.'),
      },
    ],
  };

  steps.push(combatStep);

  return {
    location: location.name,
    steps,
  };
};
