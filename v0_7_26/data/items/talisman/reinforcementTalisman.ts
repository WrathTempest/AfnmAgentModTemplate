import { TalismanItem } from '../../../types/item';
import { harmonyStacksStep } from '../../../util/harmonyUpgradeHelpers';

import icon from '../../../assets/item/talisman/reinforcementTalisman.png';
import { bloodCorruption, bloodReinforcement } from '../../techniques/blood/blood';

export const reinforcementTalismanIII: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: bloodReinforcement,
      buffStacks: {
        value: 3,
        stat: undefined,
      },
    },
  ],
  name: 'Reinforcement Talisman (III)',
  description:
    'This talisman reinforces the bearers blood on command, allowing them to resist the ravages of the blood arts.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'qiCondensation',
};

export const reinforcementTalismanPlusIII: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: bloodReinforcement,
      buffStacks: {
        value: 4,
        stat: undefined,
      },
    },
  ],
  name: 'Reinforcement Talisman+ (III)',
  description:
    'This talisman reinforces the bearers blood on command, allowing them to resist the ravages of the blood arts.',
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'qiCondensation',
};

export const reinforcementTalismanIV: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: bloodCorruption,
      buffStacks: {
        value: 5,
        stat: undefined,
      },
    },
    {
      buff: bloodReinforcement,
      buffStacks: {
        value: 5,
        stat: undefined,
      },
    },
  ],
  name: 'Reinforcement Talisman (IV)',
  description:
    'This talisman reinforces the bearers blood on command, allowing them to resist the ravages of the blood arts.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'coreFormation',
};

export const reinforcementTalismanPlusIV: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: bloodCorruption,
      buffStacks: {
        value: 6,
        stat: undefined,
      },
    },
    {
      buff: bloodReinforcement,
      buffStacks: {
        value: 6,
        stat: undefined,
      },
    },
  ],
  name: 'Reinforcement Talisman+ (IV)',
  description:
    'This talisman reinforces the bearers blood on command, allowing them to resist the ravages of the blood arts.',
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'coreFormation',
};

const reinforcementHarmonies: TalismanItem['upgradeHarmonies'] = {
  alchemical: harmonyStacksStep('reinforcementStacks', bloodReinforcement.name, 4, {
      step: 1,
    }),
  inscription: harmonyStacksStep('corruptionStacks', bloodCorruption.name, 4, {
      step: 1,
    }),
};

export const reinforcementTalismanV: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: bloodCorruption,
      buffStacks: {
        value: 8,
        stat: undefined,
        upgradeKey: 'corruptionStacks',
      },
    },
    {
      buff: bloodReinforcement,
      buffStacks: {
        value: 8,
        stat: undefined,
        upgradeKey: 'reinforcementStacks',
      },
    },
  ],
  name: 'Reinforcement Talisman (V)',
  description:
    'This talisman reinforces the bearers blood on command, allowing them to resist the ravages of the blood arts.',
  icon: icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
  upgradeHarmonies: reinforcementHarmonies,
};

export const reinforcementTalismanUVI: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: bloodCorruption,
      buffStacks: {
        value: 10,
        stat: undefined,
        upgradeKey: 'corruptionStacks',
      },
    },
    {
      buff: bloodReinforcement,
      buffStacks: {
        value: 10,
        stat: undefined,
        upgradeKey: 'reinforcementStacks',
      },
    },
  ],
  name: 'Reinforcement Talisman U (VI)',
  description:
    'This talisman reinforces the bearers blood on command, allowing them to resist the ravages of the blood arts.',
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
  upgradedFrom: reinforcementTalismanV,
  upgradeHarmonies: reinforcementHarmonies,
};

export const reinforcementTalismans = [
  reinforcementTalismanIII,
  reinforcementTalismanPlusIII,
  reinforcementTalismanIV,
  reinforcementTalismanPlusIV,
  reinforcementTalismanV,
  reinforcementTalismanUVI,
];
