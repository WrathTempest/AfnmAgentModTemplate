import { Technique } from '../../../../../types';
import { createUpgradeMapSimple } from '../../../mastery/createUpgradeMap';
import { clouds, galeAspect, mistAspect, thunderAspect } from '../../cloud';
import ragingDerechoIconAsset from '../../../../../assets/techniques/cloud/RagingDerecho.png';

export const ragingDerecho: Technique = {
  name: 'Raging Derecho',
  icon: ragingDerechoIconAsset,
  type: 'cloud',
  realm: 'meridianOpening',
  disableCrystalDrop: true,
  costs: [
    {
      buff: clouds,
      amount: 4,
    },
  ],
  tooltip: `<name>Thunder</name>: Gain {[0].amount} barrier.<br><name>Mist</name>: Deal {[2].amount} damage.<br><name>Gale</name>: Heal {[1].amount} health.<br><br><num>+100%</num> more at <num>6</num> stacks of the <name>matching</name> aspect, each further increment requiring <num>4</num> more (<num>6</num>, <num>16</num>, <num>30</num>, <num>48</num>...)`,
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 0.45,
        stat: 'power',
        upgradeKey: 'barrier',
        multiplier: {
          value: 1 / 6,
          increment: 4,
          additiveEqn: '1',
          stat: undefined,
          scaling: thunderAspect.name,
          buff: thunderAspect,
        },
      },
    },
    {
      kind: 'heal',
      amount: {
        value: 0.07,
        stat: 'power',
        upgradeKey: 'heal',
        multiplier: {
          value: 1 / 6,
          increment: 4,
          additiveEqn: '1',
          stat: undefined,
          scaling: galeAspect.name,
          buff: galeAspect,
        },
      },
    },
    {
      kind: 'damage',
      amount: {
        value: 0.5,
        stat: 'power',
        upgradeKey: 'damage',
        multiplier: {
          value: 1 / 6,
          increment: 4,
          additiveEqn: '1',
          stat: undefined,
          scaling: mistAspect.name,
          buff: mistAspect,
        },
      },
    },
  ],
  upgradeMasteries: {
    damage: createUpgradeMapSimple(
      'damage',
      'resplendent',
      `Increase <name>Damage</name> dealt by <num>{change}%</num>.`,
      true,
      {
        mundane: undefined,
        qitouched: undefined,
        empowered: undefined,
        resplendent: 0.1,
        incandescent: 0.2,
        transcendent: 0.3,
      },
      (change) => change * 100,
    ),
    heal: createUpgradeMapSimple(
      'heal',
      'resplendent',
      `Increase <name>Health</name> restored by <num>{change}%</num>.`,
      true,
      {
        mundane: undefined,
        qitouched: undefined,
        empowered: undefined,
        resplendent: 0.1,
        incandescent: 0.2,
        transcendent: 0.3,
      },
      (change) => change * 100,
    ),
    barrier: createUpgradeMapSimple(
      'barrier',
      'resplendent',
      `Increase <name>Barrier</name> gained by <num>{change}%</num>.`,
      true,
      {
        mundane: undefined,
        qitouched: undefined,
        empowered: undefined,
        resplendent: 0.1,
        incandescent: 0.2,
        transcendent: 0.3,
      },
      (change) => change * 100,
    ),
  },
};
