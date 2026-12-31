import { Technique } from '../../../../../types';
import {
  createBarrierUpgradeMap,
  createHealingUpgradeMap,
  createPowerUpgradeMap,
} from '../../../mastery/createUpgradeMap';

import icon from '../../../../../assets/techniques/none/alchemicalSynthesis.png';

export const alchemicalSynthesis: Technique = {
  name: 'Alchemical Synthesis',
  icon,
  type: 'none',
  noneType: 'Celadon Flame',
  realm: 'pillarCreation',
  toxicityCost: 35,
  tooltip: `Effects scale with active <name>Pill</name> buffs.
  <br/><br/>
  <num>2</num> <name>Pills</name>: Deal {damage.amount} damage.
  <br/>
  <num>4</num> <name>Pills</name>: Also gain {barrier.amount} barrier.
  <br/>
  <num>6</num> <name>Pills</name>: Also heal {heal.amount} health.
  <br/>
  <num>8</num> <name>Pills</name>: All effects trigger twice.`,
  effects: [
    {
      kind: 'damage',
      condition: {
        kind: 'condition',
        condition: 'unique_Pill >= 2',
      },
      amount: {
        value: 1.5,
        stat: 'power',
        upgradeKey: 'damage',
      },
    },
    {
      kind: 'damage',
      condition: {
        kind: 'condition',
        condition: 'unique_Pill >= 8',
      },
      amount: {
        value: 1.5,
        stat: 'power',
        upgradeKey: 'damage',
      },
    },
    {
      kind: 'barrier',
      condition: {
        kind: 'condition',
        condition: 'unique_Pill >= 4',
      },
      amount: {
        value: 1.2,
        stat: 'power',
        upgradeKey: 'barrier',
      },
    },
    {
      kind: 'barrier',
      condition: {
        kind: 'condition',
        condition: 'unique_Pill >= 8',
      },
      amount: {
        value: 1.2,
        stat: 'power',
        upgradeKey: 'barrier',
      },
    },
    {
      kind: 'heal',
      condition: {
        kind: 'condition',
        condition: 'unique_Pill >= 6',
      },
      amount: {
        value: 1.0,
        stat: 'power',
        upgradeKey: 'heal',
      },
    },
    {
      kind: 'heal',
      condition: {
        kind: 'condition',
        condition: 'unique_Pill >= 8',
      },
      amount: {
        value: 1.0,
        stat: 'power',
        upgradeKey: 'heal',
      },
    },
  ],
  upgradeMasteries: {
    damage: createPowerUpgradeMap('damage', 'resplendent'),
    barrier: createBarrierUpgradeMap('barrier', 'empowered'),
    heal: createHealingUpgradeMap('heal', 'empowered'),
  },
};
