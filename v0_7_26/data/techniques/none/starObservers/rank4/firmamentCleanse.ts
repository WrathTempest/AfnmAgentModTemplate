import { Technique } from '../../../../../types';
import { createBarrierUpgradeMap } from '../../../mastery/createUpgradeMap';
import { cyclicCorruption, rampagingEnergies } from '../starBuffs';
import icon from '../../../../../assets/techniques/none/firmamentCleanse.png';

export const firmamentCleanse: Technique = {
  name: 'Firmament Cleanse',
  icon: icon,
  type: 'none',
  noneType: 'Star Observers',
  maxInstances: 1,
  dropletCost: 1,
  realm: 'pillarCreation',
  tooltip: `If you have <name>Rampaging Energies</name>, remove it and reduce <name>Cyclic Corruption</name> stacks to <num>1</num>.<br>Otherwise, gain {barrier.amount} barrier.`,
  effects: [
    {
      kind: 'consumeSelf',
      condition: {
        kind: 'buff',
        buff: rampagingEnergies,
        count: 1,
        mode: 'equal',
      },
      buff: cyclicCorruption,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
    {
      kind: 'consumeSelf',
      condition: {
        kind: 'buff',
        buff: rampagingEnergies,
        count: 1,
        mode: 'equal',
      },
      buff: rampagingEnergies,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'barrier',
      condition: {
        kind: 'buff',
        buff: rampagingEnergies,
        count: 0,
        mode: 'equal',
      },
      amount: {
        value: 0.8,
        stat: 'power',
        upgradeKey: 'barrierPower',
      },
    },
  ],
  upgradeMasteries: {
    barrierPower: createBarrierUpgradeMap('barrierPower', 'empowered'),
  },
};
