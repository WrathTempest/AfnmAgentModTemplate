import { Technique } from '../../../../types';
import { createPowerUpgradeMap, createStacksUpgradeMap } from '../../mastery/createUpgradeMap';
import { fungalGrowthTrigger } from '../blossom';
import iconAsset from '../../../../assets/techniques/blossom/SporePropagation.png';

export const sporeInfestationName = 'Spore Infestation';

export const sporePropagation: Technique = {
  name: 'Spore Propagation',
  icon: iconAsset,
  type: 'blossom',
  realm: 'lifeFlourishing',
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Spore Propagation',
        icon: iconAsset,
        canStack: true,
        stats: undefined,
        type: 'blossom',
        stacks: 1,
        tooltip:
          'For every <num>30</num> stacks of each individual <name>Fungal</name> you gain, inflict {buffTarget.amount} of {buffTarget.buff}. At the end of each round lose a stack.',
        onRoundEffects: [
          {
            kind: 'add',
            amount: {
              value: -1,
              stat: undefined,
            },
          },
        ],
        triggeredBuffEffects: [
          {
            trigger: fungalGrowthTrigger,
            effects: [
              {
                kind: 'buffTarget',
                buff: {
                  name: sporeInfestationName,
                  icon: iconAsset,
                  canStack: true,
                  type: 'blossom',
                  stats: {
                    blossomResistance: {
                      value: -1,
                      stat: undefined,
                      scaling: 'stacks',
                    },
                  },
                  stacks: 1,
                  afterTechniqueEffects: [
                    {
                      kind: 'damageSelf',
                      amount: {
                        value: 0.3,
                        stat: 'power',
                        scaling: 'stacks',
                        upgradeKey: 'power',
                      },
                    },
                  ],
                },
                amount: {
                  value: 1,
                  stat: undefined,
                },
              },
            ],
          },
        ],
      },
      amount: {
        value: 3,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'empowered', 'Spore Propagation', 1),
    power: createPowerUpgradeMap('power', 'empowered'),
  },
};
