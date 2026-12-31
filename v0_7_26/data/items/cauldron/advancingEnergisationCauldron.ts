import { CauldronItem, Realm, realms, realmToTier } from '../../../types';
import { getCraftingEquipmentStats } from '../../../util/bonusPoolPerRealm';

import icon from '../../../assets/item/cauldron/advancingEnergisationCauldron.png';

export const advancingEnergisationCauldrons: CauldronItem[] = realms.map((e, _i) => ({
  kind: 'cauldron',
  stats: {
    ...getCraftingEquipmentStats(e, 'Late', { pool: 0, control: 0.5, intensity: 0.15 }, 'cauldron'),
  },
  buffs: [
    {
      buff: {
        name: 'Advancing Energisation Cauldron',
        icon,
        canStack: false,
        stats: undefined,
        effects: [],
        onFusion: [
          {
            kind: 'pool',
            amount: {
              value: 5,
              stat: undefined,
            },
          },
        ],
        onRefine: [],
        stacks: 1,
        displayLocation: 'none',
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: `Advancing Energisation Cauldron (${realmToTier[e]})`,
  description:
    'This cauldron is designed to cycle qi inserted from a crafting flame back into the crafters own qi pool, allowing for a far more efficient crafting process.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: e,
}));

export const advancingEnergisationCauldronMap: Record<Realm, CauldronItem> =
  advancingEnergisationCauldrons.reduce(
    (map, e) => {
      map[e.realm] = e;
      return map;
    },
    {} as Record<Realm, CauldronItem>,
  );
