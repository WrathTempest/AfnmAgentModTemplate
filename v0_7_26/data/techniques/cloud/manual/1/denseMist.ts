import { Buff, Technique } from '../../../../../types';
import { createStacksUpgradeMap } from '../../../mastery/createUpgradeMap';
import { clouds, mistAspect, mistAspectName } from '../../cloud';
import denseMistIconAsset from '../../../../../assets/techniques/cloud/DenseMist.png';
import { flag } from '../../../../../util/flag';

const mistBuff: Buff = {
  name: 'Dense Mist',
  icon: denseMistIconAsset,
  canStack: true,
  statsTooltip: `Protection: <num>+1</num> per <num>4</num> <name>Mist</name>
  <br/>
  Barrier Effectiveness: <num>+1%</num> per <num>9</num> <name>Mist</name>`,
  stats: {
    protection: {
      value: 1,
      stat: undefined,
      eqn: `${flag(mistAspectName)} / 4`,
      upgradeKey: 'protAmount',
    },
    barrierMitigation: {
      value: 1,
      stat: undefined,
      eqn: `${flag(mistAspectName)} / 9`,
      upgradeKey: 'mitAmount',
    },
  },
  onRoundEffects: [
    {
      kind: 'add',
      amount: {
        value: -1,
        stat: undefined,
      },
    },
  ],
  type: 'cloud',
  stacks: 1,
};

export const denseMist: Technique = {
  name: 'Dense Mist',
  icon: denseMistIconAsset,
  type: 'cloud',
  realm: 'bodyForging',
  disableCrystalDrop: true,
  costs: [
    {
      buff: clouds,
      amount: 3,
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: mistBuff,
      amount: {
        value: 3,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
    {
      kind: 'buffSelf',
      isAdditionalTooltip: true,
      buff: mistAspect,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'empowered', mistBuff.name, 2),
  },
};
