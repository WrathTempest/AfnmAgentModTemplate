import { tigerState } from '../../../vfx/states/combatStates';
import { Buff, Technique } from '../../../../types';
import { createUpgradeMapSimple } from '../../mastery/createUpgradeMap';
import { stabilisedInfusion } from '../stabilisedInfusion';

import icon from '../../../../assets/techniques/fist/TigerInfusion.png';
import { flag } from '../../../../util/flag';
import { goldenSeInfusion } from '../spirit/6/goldenSeInfusion';
import { infusionBuffType } from '../fistBuffs';

const tigerInfusionBuff: Buff = {
  vfxState: tigerState,
  name: 'Tiger Infusion',
  icon: icon,
  canStack: false,
  buffType: infusionBuffType,
  stats: {
    fistBoost: {
      value: 30,
      stat: undefined,
      eqn: `1 + (${flag(goldenSeInfusion.name)} ? 0.3 : 0)`,
      upgradeKey: 'fistBoost',
    },
  },
  onRoundEffects: [
    {
      kind: 'negate',
      condition: {
        kind: 'buff',
        buff: stabilisedInfusion,
        mode: 'equal',
        count: 0,
        hideBuff: true,
      },
    },
  ],
  stacks: 1,
};

export const tigerInfusion: Technique = {
  name: 'Tiger Infusion',
  icon: icon,
  type: 'fist',
  realm: 'lifeFlourishing',
  stanceRestriction: 'opener',
  effects: [
    {
      kind: 'buffSelf',
      buff: tigerInfusionBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    fistBoost: createUpgradeMapSimple(
      'fistBoost',
      'resplendent',
      `Increase fist boost by <num>{change}%</num>.`,
      false,
      {
        mundane: 2,
        qitouched: 4,
        empowered: 6,
        resplendent: 8,
        incandescent: 10,
        transcendent: 12,
      },
      (value: number) => value,
    ),
  },
};
