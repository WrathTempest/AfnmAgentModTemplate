import { Technique } from '../../../../types';
import { fungalBuffType, fungalGrowthEffects, fungalGrowthTooltip } from '../blossom';

import icon1 from '../../../../assets/techniques/blossom/fungalParasite1.png';
import icon2 from '../../../../assets/techniques/blossom/fungalParasite2.png';
import icon3 from '../../../../assets/techniques/blossom/fungalParasite3.png';
import { createDamageUpgradeMap, createHealingUpgradeMap } from '../../mastery/createUpgradeMap';

export const fungalParasite: Technique = {
  name: 'Fungal Parasite',
  icon: icon2,
  type: 'blossom',
  realm: 'qiCondensation',
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Fungal Parasite',
        icon: icon2,
        canStack: true,
        type: 'blossom',
        stats: undefined,
        buffType: fungalBuffType,
        tooltip: `${fungalGrowthTooltip}
        <br /><br />
        Additionally, before each technique deal {damage.amount} damage and heal for {heal.amount} for every <num>3</num> stacks it has grown. Every <num>30</num> stacks this increases by <num>50%</num>`,
        beforeTechniqueEffects: [
          ...fungalGrowthEffects,
          {
            kind: 'damage',
            amount: {
              value: 0.07,
              stat: 'power',
              eqn: 'ceil(stacks / 3) * (1 + floor(stacks / 30) * 0.5)',
              upgradeKey: 'damage',
            },
          },
          {
            kind: 'heal',
            amount: {
              value: 0.035,
              stat: 'power',
              eqn: 'ceil(stacks / 3) * (1 + floor(stacks / 30) * 0.5)',
              upgradeKey: 'heal',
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
    damage: createDamageUpgradeMap('damage', 'empowered'),
    heal: createHealingUpgradeMap('heal', 'empowered'),
  },
};
