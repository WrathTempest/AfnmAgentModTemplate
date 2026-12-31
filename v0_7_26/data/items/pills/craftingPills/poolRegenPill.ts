import { CraftingPillItem } from '../../../../types/item';

import icon from '../../../../assets/item/pill/poolRegenPill.png';
import { getToxicity } from '../../../../util/getToxicity';
import { Realm, realmToTier, realms } from '../../../../types/realm';
import { expectedPoolPerDantian } from '../../../../types/stat';
import { bonusPoolPerReam } from '../../../../util/bonusPoolPerRealm';
import { CraftingBuff } from '../../../../types';

const calculatePoolBonus = (realm: Realm, mult: number): number => {
  const expectedPool =
    (10 + (realms.indexOf(realm) - 1) * 0.75) * expectedPoolPerDantian +
    bonusPoolPerReam[realm].cauldron +
    bonusPoolPerReam[realm].flame;

  return Math.floor(expectedPool * mult);
};

const getPoolBuff = (realm: Realm): CraftingBuff => ({
  name: `Qi Pool Regeneration Pill (${realmToTier[realm]})`,
  icon,
  canStack: true,
  stats: undefined,
  effects: [
    {
      kind: 'pool',
      amount: {
        value: Math.ceil(calculatePoolBonus(realm, 0.15) / 5),
        stat: undefined,
        isItem: true,
      },
    },
    {
      kind: 'addStack',
      stacks: {
        value: -1,
        stat: undefined,
      },
    },
  ],
  onFusion: [],
  onRefine: [],
  stacks: 1,
  displayLocation: 'avatar',
});

export const poolRegenPills: CraftingPillItem[] = realms.map((e): CraftingPillItem => ({
  pillKind: 'crafting',
  toxicity: getToxicity(e, 0.3),
  effects: [
    {
      kind: 'createBuff',
      buff: getPoolBuff(e),
      stacks: {
        value: 5,
        stat: undefined,
      },
    },
  ],
  kind: 'pill',
  name: `Qi Pool Regeneration Pill (${realmToTier[e]})`,
  description:
    'A pill of condensed qi, useful to give a refill the reserves of a crafter. Useless for cultivating, but many crafters use this to give themselves the slight boost needed to complete a fusion.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: e,
}));

export const poolRegenPillsPlus: CraftingPillItem[] = realms.map((e): CraftingPillItem => ({
  pillKind: 'crafting',
  toxicity: getToxicity(e, 0.3),
  effects: [
    {
      kind: 'createBuff',
      buff: getPoolBuff(e),
      stacks: {
        value: 7,
        stat: undefined,
      },
    },
  ],
  kind: 'pill',
  name: `Qi Pool Regeneration Pill+ (${realmToTier[e]})`,
  description:
    'A pill of condensed qi, useful to give a refill the reserves of a crafter. Useless for cultivating, but many crafters use this to give themselves the slight boost needed to complete a fusion.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: e,
  valueTier: 1.5,
}));

export const poolRegenPillsS: CraftingPillItem[] = realms.map((e): CraftingPillItem => ({
  pillKind: 'crafting',
  toxicity: getToxicity(e, 0.3),
  effects: [
    {
      kind: 'createBuff',
      buff: getPoolBuff(e),
      stacks: {
        value: 9,
        stat: undefined,
      },
    },
  ],
  kind: 'pill',
  name: `Qi Pool Regeneration Pill S (${realmToTier[e]})`,
  description:
    'A pill of condensed qi, useful to give a refill the reserves of a crafter. Useless for cultivating, but many crafters use this to give themselves the slight boost needed to complete a fusion.',
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: e,
  valueTier: 2.5,
}));

export const poolRegenPillMap: Record<Realm, CraftingPillItem> = poolRegenPills.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CraftingPillItem>,
);

export const poolRegenPillPlusMap: Record<Realm, CraftingPillItem> = poolRegenPillsPlus.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CraftingPillItem>,
);

export const poolRegenPillSMap: Record<Realm, CraftingPillItem> = poolRegenPillsS.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CraftingPillItem>,
);
