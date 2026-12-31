import icon from '../../../../../assets/techniques/fist/mantisInfusion.png';
import { Buff, Technique } from '../../../../../types';
import { flag } from '../../../../../util/flag';
import { createUpgradeMapSimple } from '../../../mastery/createUpgradeMap';
import { infusionBuffType } from '../../fistBuffs';
import { goldenSeInfusion } from '../../spirit/6/goldenSeInfusion';
import { stabilisedInfusion } from '../../stabilisedInfusion';

const mantisInfusionBuff: Buff = {
  name: 'Mantis Infusion',
  icon,
  canStack: false,
  buffType: infusionBuffType,
  stats: {
    overcrit: {
      value: 9,
      stat: undefined,
      eqn: `1 + (${flag(goldenSeInfusion.name)} ? 0.3 : 0)`,
      upgradeKey: 'overcrit',
    },
    overcritCapBonus: {
      value: 2,
      stat: undefined,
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

export const mantisInfusion: Technique = {
  name: 'Mantis Infusion',
  icon,
  type: 'fist',
  realm: 'pillarCreation',
  disableCrystalDrop: true,
  stanceRestriction: 'opener',
  effects: [
    {
      kind: 'buffSelf',
      buff: mantisInfusionBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    overcrit: createUpgradeMapSimple(
      'overcrit',
      'incandescent',
      `Increase overcrit by <num>{change}%</num>.`,
      false,
      {
        mundane: undefined,
        qitouched: undefined,
        empowered: undefined,
        resplendent: undefined,
        incandescent: 2,
        transcendent: 3,
      },
      (value: number) => value,
    ),
  },
};
