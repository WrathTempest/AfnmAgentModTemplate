import { Technique } from '../../../../types';
import { fungalBuffType, fungalGrowthEffects, fungalGrowthTooltip } from '../blossom';
import { createPowerUpgradeMap } from '../../mastery/createUpgradeMap';

import icon1 from '../../../../assets/techniques/blossom/fungalMycelium1.png';
import icon2 from '../../../../assets/techniques/blossom/fungalMycelium2.png';
import icon3 from '../../../../assets/techniques/blossom/fungalMycelium3.png';

const growthScaling = 'ceil(stacks / 3) * (1 + floor(stacks / 30) * 0.5)';

export const fungalMycelium: Technique = {
  name: 'Fungal Mycelium',
  icon: icon2,
  type: 'blossom',
  realm: 'bodyForging',
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Fungal Mycelium',
        icon: icon2,
        canStack: true,
        type: 'blossom',
        buffType: fungalBuffType,
        stats: {
          blossomBoost: {
            value: 0.3,
            stat: undefined,
            eqn: growthScaling,
            max: { value: 90, stat: undefined },
          },
        },
        statsTooltip:
          'Blossom Boost: {blossomBoost} for every <num>3</num> stacks. Every <num>30</num> stacks this increases by <num>50%</num>, up to a maximum of <num>+90%</num>.',
        tooltip: `${fungalGrowthTooltip}
        <br /><br />
        Additionally, before each technique deal {damage.amount} damage for every <num>3</num> stacks it has grown. Every <num>30</num> stacks this increases by <num>50%</num>.`,
        beforeTechniqueEffects: [
          ...fungalGrowthEffects,
          {
            kind: 'damage',
            amount: {
              value: 0.07,
              stat: 'power',
              eqn: growthScaling,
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
