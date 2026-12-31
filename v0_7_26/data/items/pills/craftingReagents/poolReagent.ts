import { CraftingReagentItem } from '../../../../types/item';
import { expectedPoolPerDantian } from '../../../../types/stat';
import { getToxicity } from '../../../../util/getToxicity';

import icon from '../../../../assets/item/pill/poolReagent.png';
import { Realm, realmToTier, realms } from '../../../../types/realm';
import { bonusPoolPerReam } from '../../../../util/bonusPoolPerRealm';

const calculatePoolBonus = (realm: Realm, mult: number): number => {
  const expectedPool =
    (10 + (realms.indexOf(realm) - 1) * 0.75) * expectedPoolPerDantian +
    bonusPoolPerReam[realm].cauldron +
    bonusPoolPerReam[realm].flame;

  return Math.floor(expectedPool * mult);
};

export const poolReagents: CraftingReagentItem[] = realms.map((e) => ({
  toxicity: getToxicity(e, 0.35),
  effects: [
    {
      kind: 'createBuff',
      buff: {
        name: `Jade Renewal Reagent`,
        icon: icon,
        canStack: false,
        stats: {},
        effects: [],
        onFusion: [
          {
            kind: 'pool',
            amount: {
              value: calculatePoolBonus(e, 0.025),
              stat: undefined,
              isItem: true,
            },
          },
        ],
        onRefine: [],
        stacks: 1,
        displayLocation: 'none',
      },
      stacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  kind: 'reagent',
  name: `Jade Renewal Reagent (${realmToTier[e]})`,
  description:
    'Filled with the essence of the Jade Forest, this reagent continually imparts some of that qi into the cauldron and back to the user. The constant stream of qi can be harnessed by a skilled crafter, allowing for the production of heaven-defying items.',
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: e,
}));

export const poolReagentMap: Record<Realm, CraftingReagentItem> = poolReagents.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CraftingReagentItem>,
);
