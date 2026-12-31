import { CraftingPillItem } from '../../../../types/item';
import { getToxicity } from '../../../../util/getToxicity';

import icon from '../../../../assets/item/pill/goldenPhoenixJade.png';
import { Realm, realmToTier, realms } from '../../../../types/realm';

export const stabilityJades: CraftingPillItem[] = realms.map((e, i) => ({
  pillKind: 'crafting',
  toxicity: getToxicity(e, 0.4),
  effects: [
    {
      kind: 'createBuff',
      buff: {
        name: `Golden Phoenix Jade (${realmToTier[e]})`,
        icon: icon,
        canStack: true,
        stats: {},
        effects: [
          {
            kind: 'stability',
            amount: {
              value: 2,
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
        displayLocation: 'stabilityRight',
      },
      stacks: {
        value: i,
        stat: undefined,
      },
    },
  ],
  kind: 'pill',
  name: `Golden Phoenix Jade (${realmToTier[e]})`,
  description:
    'Said to be able to stabilize even the most chaotic of fusions, this jade is a must-have for any serious crafter. Legends say these are the fossilized tears of a phoenix, recovered from a time when the world was still being formed.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: e,
  valueTier: 4,
}));

export const stabilityJadesMap: Record<Realm, CraftingPillItem> = stabilityJades.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CraftingPillItem>,
);
