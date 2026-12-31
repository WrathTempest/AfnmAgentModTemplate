import { dragonState } from '../../../vfx/states/combatStates';
import { Buff } from '../../../../types/buff';
import { Technique } from '../../../../types/technique';

import icon from '../../../../assets/techniques/fist/dragonInfusion.png';
import { createUpgradeMapSimple, createUpgradeMapStepped } from '../../mastery/createUpgradeMap';
import { stabilisedInfusion } from '../stabilisedInfusion';
import { flag } from '../../../../util/flag';
import { goldenSeInfusion } from '../spirit/6/goldenSeInfusion';
import { infusionBuffType } from '../fistBuffs';

const dragonInfusionBuff: Buff = {
  vfxState: dragonState,
  name: 'Dragon Infusion',
  icon: icon,
  canStack: false,
  buffType: infusionBuffType,
  stats: {
    power: {
      value: 0.3,
      stat: 'power',
      eqn: `1 + (${flag(goldenSeInfusion.name)} ? 0.3 : 0)`,
      upgradeKey: 'powerBuff',
    },
    damageBoost: {
      value: 20,
      stat: undefined,
      eqn: `1 + (${flag(goldenSeInfusion.name)} ? 0.3 : 0)`,
      upgradeKey: 'damageBoost',
    },
    temphpBoost: {
      value: 20,
      stat: undefined,
      eqn: `1 + (${flag(goldenSeInfusion.name)} ? 0.3 : 0)`,
      upgradeKey: 'temphpBoost',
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

export const dragonInfusion: Technique = {
  name: 'Dragon Infusion',
  icon: icon,
  type: 'fist',
  realm: 'qiCondensation',
  stanceRestriction: 'opener',
  effects: [
    {
      kind: 'buffSelf',
      buff: dragonInfusionBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    powerBuff: createUpgradeMapSimple(
      'powerBuff',
      'empowered',
      `Increase power buff by <num>{change}%</num>.`,
      false,
      {
        mundane: 0.02,
        qitouched: 0.04,
        empowered: 0.06,
        resplendent: 0.08,
        incandescent: 0.1,
        transcendent: 0.12,
      },
      (value: number) => Math.floor(value * 100),
    ),
    damageBoost: createUpgradeMapStepped(
      'damageBoost',
      'empowered',
      'Increase damage boost by <num>{change}%</num>',
      10,
    ),
    temphpBoost: createUpgradeMapStepped(
      'temphpBoost',
      'empowered',
      'Increase temporary health boost by <num>{change}%</num>',
      10,
    ),
  },
};
