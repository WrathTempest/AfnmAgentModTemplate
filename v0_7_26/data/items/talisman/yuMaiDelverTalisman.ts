import { TalismanItem } from '../../../types/item';
import { Realm, realmToTier } from '../../../types/realm';

import icon from '../../../assets/item/talisman/yuMaiDelverTalisman.png';
import { bloomResistance } from '../../mine/yuMai/bloomExposure';

const makeTalisman = (realm: Realm, stacks: number): TalismanItem => ({
  kind: 'talisman',
  buffs: [
    {
      buff: bloomResistance,
      buffStacks: {
        value: stacks,
        stat: undefined,
      },
    },
  ],
  name: `Yu Mai Delver Talisman (${realmToTier[realm]})`,
  description:
    'This talisman is inscribed with an intricate formation that grants the bearer resistance against the corrupting energies of the Yu Mai Mine.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: realm,
});

export const yuMaiDelverTalismanV = makeTalisman('pillarCreation', 1);
export const yuMaiDelverTalismanVI = makeTalisman('lifeFlourishing', 2);

export const yuMaiDelverTalismans = [yuMaiDelverTalismanV, yuMaiDelverTalismanVI];
