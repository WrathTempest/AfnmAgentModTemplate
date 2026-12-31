import { TalismanItem } from '../../../types/item';
import { harmonyStacksStep } from '../../../util/harmonyUpgradeHelpers';
import { celestialRotation } from '../../techniques/celestial/celestial';
import { metalFragment } from '../../techniques/weapon/weapon';
import { celestialArsenal, celestialArsenalPlus, celestialArsenalS } from './celestialArsenal';

import icon from '../../../assets/item/talisman/etherealArsenalCharm.png';

export const etherealArsenalCharm: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Ethereal Arsenal Charm',
        icon,
        canStack: false,
        stats: undefined,
        tooltip: `Each time you convert between <name>Sunlight</name> and <name>Moonlight</name>, gain {buffSelf.amount} of {buffSelf.buff}`,
        triggeredBuffEffects: [
          {
            trigger: celestialRotation,
            effects: [
              {
                kind: 'buffSelf',
                buff: metalFragment,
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
  name: 'Ethereal Arsenal Charm',
  description:
    'The flux essence this talisman is forged from shifts with the rotation of the heavens, spewing out metal fragments that cut the wielders opponents to shreds.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'coreFormation',
};

export const etherealArsenalCharmPlus: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Ethereal Arsenal Charm+',
        icon,
        canStack: false,
        stats: undefined,
        tooltip: `Each time you convert between <name>Sunlight</name> and <name>Moonlight</name>, gain {buffSelf.amount} of {buffSelf.buff}`,
        triggeredBuffEffects: [
          {
            trigger: celestialRotation,
            effects: [
              {
                kind: 'buffSelf',
                buff: metalFragment,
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
  name: 'Ethereal Arsenal Charm+',
  description:
    'The flux essence this talisman is forged from shifts with the rotation of the heavens, spewing out metal fragments that cut the wielders opponents to shreds.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'coreFormation',
};

export const etherealArsenalCharmS: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Ethereal Arsenal Charm S',
        icon,
        canStack: false,
        stats: undefined,
        tooltip: `Each time you convert between <name>Sunlight</name> and <name>Moonlight</name>, gain {buffSelf.amount} of {buffSelf.buff}`,
        triggeredBuffEffects: [
          {
            trigger: celestialRotation,
            effects: [
              {
                kind: 'buffSelf',
                buff: metalFragment,
                amount: {
                  value: 3,
                  stat: undefined,
                  upgradeKey: 'stacks',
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
  name: 'Ethereal Arsenal Charm S',
  description:
    'The flux essence this talisman is forged from shifts with the rotation of the heavens, spewing out metal fragments that cut the wielders opponents to shreds.',
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'coreFormation',
  upgradeHarmonies: {
    alchemical: harmonyStacksStep('stacks', metalFragment.name, 6),
  },
};

export const etherealArsenalCharmUV: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Ethereal Arsenal Charm U (V)',
        icon,
        canStack: false,
        stats: undefined,
        tooltip: `Each time you convert between <name>Sunlight</name> and <name>Moonlight</name>, gain {buffSelf.amount} of {buffSelf.buff}`,
        triggeredBuffEffects: [
          {
            trigger: celestialRotation,
            effects: [
              {
                kind: 'buffSelf',
                buff: metalFragment,
                amount: {
                  value: 4,
                  stat: undefined,
                  upgradeKey: 'stacks',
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
  name: 'Ethereal Arsenal Charm U (V)',
  description:
    'The flux essence this talisman is forged from shifts with the rotation of the heavens, spewing out metal fragments that cut the wielders opponents to shreds.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
  upgradedFrom: etherealArsenalCharmS,
  upgradeHarmonies: etherealArsenalCharmS.upgradeHarmonies,
};

export const etherealArsenalCharms = [
  etherealArsenalCharm,
  etherealArsenalCharmPlus,
  etherealArsenalCharmS,
  etherealArsenalCharmUV,
  celestialArsenal,
  celestialArsenalPlus,
  celestialArsenalS,
];
