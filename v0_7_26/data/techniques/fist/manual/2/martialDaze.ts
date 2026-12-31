import { Buff, Technique } from '../../../../../types';
import iconAsset from '../../../../../assets/techniques/fist/MartialDaze.png';
import { createPowerUpgradeMap } from '../../../mastery/createUpgradeMap';
import { flow } from '../../flow';

const dazeDebuff: Buff = {
  name: 'Discombobulated',
  icon: iconAsset,
  canStack: false,
  stats: {
    fistResistance: {
      value: -30,
      stat: undefined,
      upgradeKey: 'resistKey',
    },
  },
  statsTooltip: `Increase <name>Fist</name> damage taken by <num>30%</num>.`,
  stacks: 1,
  type: 'fist',
  onRoundEffects: [
    {
      kind: 'negate',
    },
  ],
};

export const martialDaze: Technique = {
  name: 'Martial Daze',
  displayName: 'Discombobulate',
  icon: iconAsset,
  type: 'fist',
  realm: 'meridianOpening',
  disableCrystalDrop: true,
  costs: [
    {
      buff: flow,
      amount: 2,
    },
  ],
  effects: [
    {
      kind: 'buffTarget',
      buff: dazeDebuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'damage',
      amount: {
        value: 1.65,
        stat: 'power',
        upgradeKey: 'power',
      },
    },
  ],
  upgradeMasteries: {
    power: createPowerUpgradeMap('power', 'empowered'),
  },
};
