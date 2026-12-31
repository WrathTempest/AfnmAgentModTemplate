import { getFlatHealth } from '../../../util/battleLengthToTTK';
import { Buff, Realm, TalismanItem, realmToTier } from '../../../types';

import icon from '../../../assets/item/talisman/OuterDiscipleTalismanI.png';

const getHealingAmount = (realm: Realm, multiplier: number): number => {
  return Math.floor(getFlatHealth(realm, 'Early') * multiplier);
};

const createBuff = (realm: Realm): Buff => ({
  name: `Outer Disciple Talisman (${realmToTier[realm]})`,
  icon: icon,
  canStack: true,
  stats: undefined,
  onRoundStartEffects: [
    {
      kind: 'barrier',
      amount: {
        value: getHealingAmount(realm, 0.7),
        stat: undefined,
      },
    },
    {
      kind: 'add',
      amount: {
        value: -1,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
});

export const outerDiscipleTalisman: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: createBuff('bodyForging'),
      buffStacks: {
        value: 3,
        stat: undefined,
      },
    },
  ],
  name: 'Outer Disciple Talisman (I)',
  description:
    'A talisman inscribed by Nine Mountain Sect disciples as part of their entrance examinations. Provides just a fleeting burst of protection in combat, but even such a simple surge has been proved to reduce mortality in young cultivators by tenfold. As such, the sect passes these talismans out almost without cost.',
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'bodyForging',
  valueTier: 0.3,
};
