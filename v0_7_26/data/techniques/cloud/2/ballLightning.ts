import { cloudVfx } from '../../../vfx/techniques/cloud';
import { lightningOrbVfx } from '../../../vfx/actions/lightning-orb';
import { cloudArcImage } from '../../../../util/cloudArcImage';
import { Buff } from '../../../../types/buff';
import { Technique } from '../../../../types/technique';
import { clouds, thunderAspect } from '../cloud';

import icon from '../../../../assets/techniques/cloud/ballLightning.png';
import { createPowerUpgradeMap, createStacksUpgradeMap } from '../../mastery/createUpgradeMap';

const ballLightningBuff: Buff = {
  vfx: [{ ...cloudVfx, attack: [lightningOrbVfx], support: [] }],
  name: 'Ball Lightning',
  icon: icon,
  type: 'cloud',
  canStack: true,
  stats: {},
  afterTechniqueEffects: [
    {
      kind: 'damage',
      amount: {
        value: 0.1,
        stat: 'power',
        upgradeKey: 'power',
        multiplier: {
          value: 1 / 3,
          increment: 1,
          additiveEqn: '1',
          stat: undefined,
          scaling: thunderAspect.name,
          buff: thunderAspect,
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
  combatImage: cloudArcImage('lightningOrb', icon),
};

export const ballLightning: Technique = {
  name: 'Ball Lightning',
  icon: icon,
  type: 'cloud',
  realm: 'meridianOpening',
  costs: [
    {
      buff: clouds,
      amount: 2,
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: ballLightningBuff,
      amount: {
        value: 3,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
    {
      kind: 'buffSelf',
      buff: thunderAspect,
      isAdditionalTooltip: true,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    basePower: createPowerUpgradeMap('power', 'empowered'),
    stacks: createStacksUpgradeMap('stacks', 'empowered', 'Ball Lightning', 1),
  },
};
