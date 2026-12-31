import { Technique } from '../../../../types';
import { createBarrierUpgradeMap, createPowerUpgradeMap } from '../../mastery/createUpgradeMap';
import { fungalBuffType, fungalGrowthEffects, fungalGrowthTooltip } from '../blossom';

import icon1 from '../../../../assets/techniques/blossom/fungalVinelash1.png';
import icon2 from '../../../../assets/techniques/blossom/fungalVinelash2.png';
import icon3 from '../../../../assets/techniques/blossom/fungalVinelash3.png';

export const fungalVinelash: Technique = {
  name: 'Fungal Vinelash',
  icon: icon2,
  type: 'blossom',
  realm: 'lifeFlourishing',
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Fungal Vinelash',
        icon: icon2,
        canStack: true,
        type: 'blossom',
        stats: undefined,
        buffType: fungalBuffType,
        tooltip: `${fungalGrowthTooltip}
        <br /><br />
        Additionally, before each technique deal {damage.amount} damage and gain {barrier.amount} barrier for every <num>3</num> stacks it has grown. Every <num>30</num> stacks this increases by <num>50%</num>`,
        beforeTechniqueEffects: [
          ...fungalGrowthEffects,
          {
            kind: 'damage',
            amount: {
              value: 0.105,
              stat: 'power',
              eqn: 'ceil(stacks / 3) * (1 + floor(stacks / 30) * 0.5)',
              upgradeKey: 'power',
            },
          },
          {
            kind: 'barrier',
            amount: {
              value: 0.07,
              stat: 'power',
              eqn: 'ceil(stacks / 3) * (1 + floor(stacks / 30) * 0.5)',
              upgradeKey: 'barrier',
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
    power: createPowerUpgradeMap('power', 'empowered'),
    barrier: createBarrierUpgradeMap('barrier', 'empowered'),
  },
};
