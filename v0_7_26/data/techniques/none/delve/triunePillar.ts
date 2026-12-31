import { Buff, Technique } from '../../../../types';
import iconAsset from '../../../../assets/techniques/soul/TriunePillar.png';
import { createStacksUpgradeMap } from '../../mastery/createUpgradeMap';

const makeAmplifierBuff = (name: string, statToAmplify: 'damage' | 'barrier' | 'heal'): Buff => ({
  name: name,
  icon: iconAsset,
  canStack: false,
  techniqueAmplifierEffects: [
    {
      amplifier: {
        stat: undefined,
        value: 2,
      },
      appliesTo: [statToAmplify],
      effects: [
        {
          kind: 'consumeSelf',
          buff: name,
          amount: {
            value: 1,
            stat: undefined,
          },
          targeting: 'all',
        },
      ],
    },
  ],
  stacks: 1,
  stats: undefined,
});

const damagePillar: Buff = makeAmplifierBuff('Damage Pillar', 'damage');

const barrierPillar: Buff = makeAmplifierBuff('Barrier Pillar', 'barrier');

const healingPillar: Buff = makeAmplifierBuff('Healing Pillar', 'heal');

export const truinePillar: Technique = {
  name: 'Triune Pillar',
  icon: iconAsset,
  type: 'none',
  noneType: 'Soul',
  realm: 'lifeFlourishing',
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Triune Pillar',
        icon: iconAsset,
        canStack: true,
        stats: undefined,
        stacks: 1,
        tooltip:
          'The first <name>Damage</name>, <name>Barrier</name>, or <name>Healing</name> you or your allies do each round is doubled. Each effect can only be triggered by one entity each round. At the end of each round lose a stack.',
        onRoundStartEffects: [
          {
            kind: 'buffSelf',
            buff: damagePillar,
            amount: {
              value: 1,
              stat: undefined,
            },
            targeting: 'all',
            hideBuff: true,
          },
          {
            kind: 'buffSelf',
            buff: barrierPillar,
            amount: {
              value: 1,
              stat: undefined,
            },
            targeting: 'all',
            hideBuff: true,
          },
          {
            kind: 'buffSelf',
            buff: healingPillar,
            amount: {
              value: 1,
              stat: undefined,
            },
            targeting: 'all',
            hideBuff: true,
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
      },
      amount: {
        value: 3,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'empowered', 'Triune Pillar', 1),
  },
};
