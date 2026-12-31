import { Buff, Technique } from '../../../../../types';
import { createPowerUpgradeMap, createStacksUpgradeMap } from '../../../mastery/createUpgradeMap';
import { metalShard } from '../../weapon';
import defensiveShardsIconAsset from '../../../../../assets/techniques/weapon/DefensiveShards.png';

const barrierBuff: Buff = {
  name: 'Defensive Shards',
  icon: defensiveShardsIconAsset,
  type: 'weapon',
  canStack: true,
  stats: undefined,
  beforeTechniqueEffects: [
    {
      kind: 'barrier',
      amount: {
        value: 0.27,
        stat: 'power',
        upgradeKey: 'barrierPower',
      },
    },
  ],
  onRoundEffects: [
    {
      kind: 'add',
      amount: {
        value: -1,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
};

export const defensiveShards: Technique = {
  name: 'Defensive Shards',
  icon: defensiveShardsIconAsset,
  type: 'weapon',
  realm: 'bodyForging',
  disableCrystalDrop: true,
  maxInstances: 1,
  requirements: [
    {
      buff: metalShard,
      amount: 5,
      mode: 'more',
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: barrierBuff,
      amount: {
        value: 3,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'resplendent', barrierBuff.name, 1),
    barrierPower: createPowerUpgradeMap('barrierPower', 'empowered'),
  },
};
