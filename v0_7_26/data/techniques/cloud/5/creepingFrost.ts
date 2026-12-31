import { frostVfx } from '../../../vfx/techniques/frost';
import { creepingFrostOverlay } from '../../../../util/cloudArcImage';
import { Buff } from '../../../../types/buff';
import { Technique } from '../../../../types/technique';
import { blizzardAspect, clouds } from '../cloud';

import icon from '../../../../assets/techniques/cloud/creepingFrost.png';
import { createPowerUpgradeMap, createStacksUpgradeMap } from '../../mastery/createUpgradeMap';

const creepingFrostBuff: Buff = {
  vfx: [frostVfx],
  name: 'Creeping Frost',
  icon: icon,
  type: 'cloud',
  canStack: true,
  stats: {},
  afterTechniqueEffects: [
    {
      kind: 'damage',
      amount: {
        value: 0.16,
        stat: 'power',
        upgradeKey: 'power',
        multiplier: {
          value: 1 / 2,
          increment: 2,
          additiveEqn: '1',
          stat: undefined,
          scaling: blizzardAspect.name,
          buff: blizzardAspect,
        },
      },
    },
  ],
  onRoundEffects: [
    {
      kind: 'add',
      amount: {
        value: -1,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
  combatImage: creepingFrostOverlay,
};

export const creepingFrost: Technique = {
  name: 'Creeping Frost',
  icon: icon,
  type: 'cloud',
  realm: 'pillarCreation',
  costs: [
    {
      buff: clouds,
      amount: 3,
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: creepingFrostBuff,
      amount: {
        value: 3,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
    {
      kind: 'buffSelf',
      buff: blizzardAspect,
      isAdditionalTooltip: true,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    power: createPowerUpgradeMap('power', 'empowered'),
    stacks: createStacksUpgradeMap('stacks', 'empowered', creepingFrostBuff.name, 1),
  },
};
