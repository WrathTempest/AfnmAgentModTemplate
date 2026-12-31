import { TalismanItem } from '../../../types';
import { bloodEcho } from '../../techniques/blood/bloodEcho';
import { harmonyStatStep } from '../../../util/harmonyUpgradeHelpers';

import icon from '../../../assets/item/talisman/crimsonPlumeSiphon.png';

export const crimsonPlumeSiphon: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Crimson Plume Siphon',
        icon,
        canStack: false,
        stats: undefined,
        tooltip: 'Each time you take damage to your health, gain <num>1</num> stack of <name>Blood Echo</name>.',
        triggeredBuffEffects: [
          {
            trigger: 'takeDamage',
            effects: [
              {
                kind: 'buffSelf',
                buff: bloodEcho,
                amount: {
                  value: 1,
                  stat: undefined,
                },
              },
            ],
          },
        ],
        stacks: 1,
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Crimson Plume Siphon',
  description:
    'Blood holds power. This is a fact that is known to all, and none more so than those who wield the blood arts. Each wound, each lost drop represents a loss of strength unless captured and harnessed. This talisman builds on that principle, turning a wound into nothing more than a source of more power.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'pillarCreation',
};

export const crimsonPlumeSiphonPlus: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Crimson Plume Siphon+',
        icon,
        canStack: false,
        stats: undefined,
        tooltip: 'Each time you take damage to your health, gain {buffSelf.amount} of <name>Blood Echo</name>.',
        triggeredBuffEffects: [
          {
            trigger: 'takeDamage',
            effects: [
              {
                kind: 'buffSelf',
                buff: bloodEcho,
                amount: {
                  value: 2,
                  stat: undefined,
                },
              },
            ],
          },
        ],
        stacks: 1,
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Crimson Plume Siphon+',
  description:
    'Blood holds power. This is a fact that is known to all, and none more so than those who wield the blood arts. Each wound, each lost drop represents a loss of strength unless captured and harnessed. This talisman builds on that principle, turning a wound into nothing more than a source of more power.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
};

export const crimsonPlumeSiphonS: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Crimson Plume Siphon S',
        icon,
        canStack: false,
        stats: undefined,
        tooltip: 'Each time you take damage to your health, gain {buffSelf.amount} of <name>Blood Echo</name>.',
        triggeredBuffEffects: [
          {
            trigger: 'takeDamage',
            effects: [
              {
                kind: 'buffSelf',
                buff: bloodEcho,
                amount: {
                  value: 3,
                  stat: undefined,
                  upgradeKey: 'echo',
                },
              },
            ],
          },
        ],
        stacks: 1,
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Crimson Plume Siphon S',
  description:
    'Blood holds power. This is a fact that is known to all, and none more so than those who wield the blood arts. Each wound, each lost drop represents a loss of strength unless captured and harnessed. This talisman builds on that principle, turning a wound into nothing more than a source of more power.',
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
  upgradeHarmonies: {
    alchemical: harmonyStatStep('echo', 'Blood Echo', 6, {
        step: 1,
        tooltip:
          'Increase <name>Blood Echo</name> gained when you take damage by <num>{change}</num>',
      }),
  },
};

export const crimsonPlumeSiphonUVI: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Crimson Plume Siphon U (VI)',
        icon,
        canStack: false,
        stats: undefined,
        tooltip: 'Each time you take damage to your health, gain {buffSelf.amount} of <name>Blood Echo</name>.',
        triggeredBuffEffects: [
          {
            trigger: 'takeDamage',
            effects: [
              {
                kind: 'buffSelf',
                buff: bloodEcho,
                amount: {
                  value: 4,
                  stat: undefined,
                  upgradeKey: 'echo',
                },
              },
            ],
          },
        ],
        stacks: 1,
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Crimson Plume Siphon U (VI)',
  description:
    'Blood holds power. This is a fact that is known to all, and none more so than those who wield the blood arts. Each wound, each lost drop represents a loss of strength unless captured and harnessed. This talisman builds on that principle, turning a wound into nothing more than a source of more power.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
  upgradedFrom: crimsonPlumeSiphonS,
  upgradeHarmonies: crimsonPlumeSiphonS.upgradeHarmonies,
};

export const crimsonPlumeSiphons = [
  crimsonPlumeSiphon,
  crimsonPlumeSiphonPlus,
  crimsonPlumeSiphonS,
  crimsonPlumeSiphonUVI,
];
