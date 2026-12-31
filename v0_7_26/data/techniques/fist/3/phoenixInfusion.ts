import { phoenixState } from '../../../vfx/states/combatStates';
import { Buff } from '../../../../types/buff';
import { Technique } from '../../../../types/technique';

import icon from '../../../../assets/techniques/fist/phoenixInfusion.png';
import { createUpgradeMapSimple } from '../../mastery/createUpgradeMap';
import { stabilisedInfusion } from '../stabilisedInfusion';
import { flag } from '../../../../util/flag';
import { goldenSeInfusion } from '../spirit/6/goldenSeInfusion';
import { infusionBuffType } from '../fistBuffs';

const phoenixInfusionBuff: Buff = {
  vfxState: phoenixState,
  name: 'Phoenix Infusion',
  icon: icon,
  canStack: false,
  buffType: infusionBuffType,
  stats: {
    critchance: {
      value: 20,
      stat: undefined,
      eqn: `1 + (${flag(goldenSeInfusion.name)} ? 0.3 : 0)`,
      upgradeKey: 'critchance',
    },
    critmultiplier: {
      value: 50,
      stat: undefined,
      eqn: `1 + (${flag(goldenSeInfusion.name)} ? 0.3 : 0)`,
      upgradeKey: 'critmultiplier',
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

export const phoenixInfusion: Technique = {
  name: 'Phoenix Infusion',
  icon: icon,
  type: 'fist',
  realm: 'qiCondensation',
  stanceRestriction: 'opener',
  effects: [
    {
      kind: 'buffSelf',
      buff: phoenixInfusionBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    critchance: createUpgradeMapSimple(
      'critchance',
      'empowered',
      `Increase critical chance buff by <num>{change}%</num>.`,
      false,
      {
        mundane: 1,
        qitouched: 2,
        empowered: 3,
        resplendent: 4,
        incandescent: 5,
        transcendent: 6,
      },
    ),
    critmultiplier: createUpgradeMapSimple(
      'critmultiplier',
      'empowered',
      `Increase critical multiplier buff by <num>{change}%</num>.`,
      false,
      {
        mundane: undefined,
        qitouched: undefined,
        empowered: 10,
        resplendent: 20,
        incandescent: 30,
        transcendent: 40,
      },
    ),
  },
};
