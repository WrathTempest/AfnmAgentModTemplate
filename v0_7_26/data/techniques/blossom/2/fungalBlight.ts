import { Technique } from '../../../../types';
import { fungalBuffType, fungalGrowthEffects, fungalGrowthTooltip } from '../blossom';

import icon1 from '../../../../assets/techniques/blossom/fungalBlight1.png';
import icon2 from '../../../../assets/techniques/blossom/fungalBlight2.png';
import icon3 from '../../../../assets/techniques/blossom/fungalBlight3.png';
import { createPowerUpgradeMap } from '../../mastery/createUpgradeMap';

export const fungalBlight: Technique = {
  name: 'Fungal Blight',
  icon: icon2,
  type: 'blossom',
  realm: 'meridianOpening',
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Fungal Blight',
        icon: icon2,
        canStack: true,
        stats: undefined,
        type: 'blossom',
        buffType: fungalBuffType,
        tooltip: `${fungalGrowthTooltip}
        <br /><br />
        Additionally, before each technique deal {damage.amount} damage for every <num>3</num> stacks it has grown. Every <num>30</num> stacks this increases by <num>50%</num>.`,
        beforeTechniqueEffects: [
          ...fungalGrowthEffects,
          {
            kind: 'damage',
            amount: {
              value: 0.14,
              stat: 'power',
              eqn: 'ceil(stacks / 3) * (1 + floor(stacks / 30) * 0.5)',
              upgradeKey: 'power',
            },
          },
        ],
        stacks: 1,
        combatImage: {
          position: 'ground',
          image: icon1,
          scale: 0.4,
          stacksScale: 0.02,
          imageOverrides: [
            { stacks: 30, image: icon2 },
            { stacks: 60, image: icon3 },
          ],
        },
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    basePower: createPowerUpgradeMap('power', 'empowered'),
  },
};
