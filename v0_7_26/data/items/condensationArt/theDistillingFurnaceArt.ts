import { CondensationArtItem } from '../../../types/item';

import icon from '../../../assets/item/condensationArt/theDistillingFurnaceArt.png';
import pattern from '../../../assets/item/condensationArt/theDistillingFurnaceArtBg.png';

export const theDistillingFurnaceArt: CondensationArtItem = {
  kind: 'condensation_art',
  artName: 'The Distilling Furnace',
  maxDroplets: 18,
  statChange: {},
  charismaMult: 1.6,
  lifespanMult: 1,
  patternBg: pattern,
  patternOpacity: 0.1,
  combatBuffs: [
    {
      buff: {
        name: 'Distilling Furnace',
        icon: icon,
        canStack: false,
        stats: {
          dropletBoost: {
            value: 50,
            stat: undefined,
          },
          dropletCostReduction: {
            value: 1,
            stat: undefined,
          },
        },
        stacks: 1,
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'The Distilling Furnace Art',
  description:
    'A condensation art that uses natural qi extracted from spirit stones to supplement the qi in a cultivators body, greatly reducing the requirement to condense a <name>Qi Droplet</name>. Widely practised by the affluent cultivators of Shen Henda, this art allows them to avoid venturing from their lavish estates as they push up through the realms.',
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'qiCondensation',
  hideRealmTier: true,
};
