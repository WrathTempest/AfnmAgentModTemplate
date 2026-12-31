import { turtleState } from '../../../vfx/states/combatStates';
import { Buff } from '../../../../types/buff';
import { Technique } from '../../../../types/technique';

import icon from '../../../../assets/techniques/fist/turtleInfusion.png';
import { createUpgradeMapSimple, createUpgradeMapStepped } from '../../mastery/createUpgradeMap';
import { stabilisedInfusion } from '../stabilisedInfusion';
import { flag } from '../../../../util/flag';
import { goldenSeInfusion } from '../spirit/6/goldenSeInfusion';
import { infusionBuffType } from '../fistBuffs';

const turtleInfusionBuff: Buff = {
  vfxState: turtleState,
  name: 'Turtle Infusion',
  icon: icon,
  canStack: false,
  buffType: infusionBuffType,
  stats: {
    protection: {
      value: 30,
      stat: undefined,
      eqn: `1 + (${flag(goldenSeInfusion.name)} ? 0.3 : 0)`,
      upgradeKey: 'protectionBuff',
    },
    dr: {
      value: 30,
      stat: undefined,
      eqn: `1 + (${flag(goldenSeInfusion.name)} ? 0.3 : 0)`,
      upgradeKey: 'drBuff',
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

export const turtleInfusion: Technique = {
  name: 'Turtle Infusion',
  icon: icon,
  type: 'fist',
  realm: 'coreFormation',
  stanceRestriction: 'opener',
  effects: [
    {
      kind: 'buffSelf',
      buff: turtleInfusionBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    protectionBuff: createUpgradeMapSimple(
      'protectionBuff',
      'empowered',
      `Increase protection buff by <num>{change}</num>.`,
      false,
      {
        mundane: undefined,
        qitouched: undefined,
        empowered: 5,
        resplendent: 10,
        incandescent: 15,
        transcendent: 20,
      },
      (value: number) => Math.floor(value * 1),
    ),
    drBuff: createUpgradeMapStepped(
      'drBuff',
      'empowered',
      'Increase damage resistance by <num>{change}%</num>',
      10,
    ),
  },
};
