import { CraftingPillItem } from '../../../../types/item';

import icon from '../../../../assets/item/pill/poolPill.png';
import { getToxicity } from '../../../../util/getToxicity';
import { Realm, realmToTier, realms } from '../../../../types/realm';
import { expectedPoolPerDantian } from '../../../../types/stat';
import { bonusPoolPerReam } from '../../../../util/bonusPoolPerRealm';

const calculatePoolBonus = (realm: Realm, mult: number): number => {
  const expectedPool =
    (10 + (realms.indexOf(realm) - 1) * 0.75) * expectedPoolPerDantian +
    bonusPoolPerReam[realm].cauldron +
    bonusPoolPerReam[realm].flame;

  return Math.floor(expectedPool * mult);
};

export const poolPills: CraftingPillItem[] = realms.map((e) => ({
  pillKind: 'crafting',
  toxicity: getToxicity(e, 0.3),
  effects: [
    {
      kind: 'pool',
      amount: {
        value: calculatePoolBonus(e, 0.125),
        stat: undefined,
        isItem: true,
      },
    },
  ],
  kind: 'pill',
  name: `Qi Pool Pill (${realmToTier[e]})`,
  description:
    'A pill of condensed qi, useful to give a temporary surge to the consumer. Useless for cultivating, but many crafters use this to give themselves the slight boost needed to complete a fusion.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: e,
}));

export const poolPillsPlus: CraftingPillItem[] = realms.map((e) => ({
  pillKind: 'crafting',
  toxicity: getToxicity(e, 0.3),
  effects: [
    {
      kind: 'pool',
      amount: {
        value: calculatePoolBonus(e, 0.16),
        stat: undefined,
        isItem: true,
      },
    },
  ],
  kind: 'pill',
  name: `Qi Pool Pill+ (${realmToTier[e]})`,
  description:
    'A pill of condensed qi, useful to give a temporary surge to the consumer. Useless for cultivating, but many crafters use this to give themselves the slight boost needed to complete a fusion.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: e,
  valueTier: 1.5,
}));

export const poolPillsS: CraftingPillItem[] = realms.map((e) => ({
  pillKind: 'crafting',
  toxicity: getToxicity(e, 0.3),
  effects: [
    {
      kind: 'pool',
      amount: {
        value: calculatePoolBonus(e, 0.2),
        stat: undefined,
        isItem: true,
      },
    },
  ],
  kind: 'pill',
  name: `Qi Pool Pill S (${realmToTier[e]})`,
  description:
    'A pill of condensed qi, useful to give a temporary surge to the consumer. Useless for cultivating, but many crafters use this to give themselves the slight boost needed to complete a fusion.',
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: e,
  valueTier: 2.5,
}));

export const poolPillMap: Record<Realm, CraftingPillItem> = poolPills.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CraftingPillItem>,
);

export const poolPillPlusMap: Record<Realm, CraftingPillItem> = poolPillsPlus.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CraftingPillItem>,
);

export const poolPillSMap: Record<Realm, CraftingPillItem> = poolPillsS.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CraftingPillItem>,
);
