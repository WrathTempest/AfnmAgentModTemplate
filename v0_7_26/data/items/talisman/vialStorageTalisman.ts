import { TalismanItem } from '../../../types';
import { qiVial } from '../../techniques/none/immortalFang/qiVial';
import { harmonyStacksStep, harmonyStatStep } from '../../../util/harmonyUpgradeHelpers';

import icon from '../../../assets/item/talisman/vialStorageTalisman.png';
import icon2 from '../../../assets/item/talisman/vialReplenishmentTalisman.png';

export const vialStorageTalismanIII: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: qiVial,
      buffStacks: {
        value: 4,
        stat: undefined,
      },
    },
  ],
  name: 'Vial Storage Talisman (III)',
  description:
    'This talisman contains a number of ingenious compartments to dispense the qi vials that power the Immortal Fang techniques. A requirement for the fast paced battles of eliminating Realmbreakers, this talisman allows the bearer to instantly apply the powerful techniques of the society.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'qiCondensation',
};

export const vialStorageTalismanIV: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: qiVial,
      buffStacks: {
        value: 7,
        stat: undefined,
      },
    },
  ],
  name: 'Vial Storage Talisman (IV)',
  description:
    'This talisman contains a number of ingenious compartments to dispense the qi vials that power the Immortal Fang techniques. A requirement for the fast paced battles of eliminating Realmbreakers, this talisman allows the bearer to instantly apply the powerful techniques of the society.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'coreFormation',
};

export const vialReplenishmentTalismanIV: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Vial Replenishment Talisman (IV)',
        icon: icon2,
        canStack: false,
        stats: undefined,
        onRoundStartEffects: [
          {
            kind: 'buffSelf',
            buff: qiVial,
            amount: {
              value: 1,
              stat: undefined,
            },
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
  name: 'Vial Replenishment Talisman (IV)',
  description:
    'The formations within this talisman draw in and condense qi, expelling the shimmering substance directly into a vial for immediate use.',
  icon: icon2,
  stacks: 1,
  rarity: 'empowered',
  realm: 'coreFormation',
};

export const vialStorageTalismanV: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: qiVial,
      buffStacks: {
        value: 10,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
  name: 'Vial Storage Talisman (V)',
  description:
    'This talisman contains a number of ingenious compartments to dispense the qi vials that power the Immortal Fang techniques. A requirement for the fast paced battles of eliminating Realmbreakers, this talisman allows the bearer to instantly apply the powerful techniques of the society.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'pillarCreation',
  // Mirrors the alchemy rank-3 entry (#8045): authored mappings so a rolled
  // harmony from the rank-3 shop's hiddenPotential lands on a meaningful
  // field rather than the generic talisman stat block.
  upgradeHarmonies: {
    resonance: harmonyStacksStep('stacks', qiVial.name, 4),
  },
};

export const vialReplenishmentTalismanV: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Vial Replenishment Talisman (V)',
        icon: icon2,
        canStack: false,
        stats: undefined,
        onRoundStartEffects: [
          {
            kind: 'buffSelf',
            buff: qiVial,
            amount: {
              value: 2,
              stat: undefined,
              upgradeKey: 'replenish',
            },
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
  name: 'Vial Replenishment Talisman (V)',
  description:
    'The formations within this talisman draw in and condense qi, expelling the shimmering substance directly into a vial for immediate use.',
  icon: icon2,
  stacks: 1,
  rarity: 'empowered',
  realm: 'pillarCreation',
  // Mirrors the alchemy rank-3 entry (#8045): authored mappings so a rolled
  // harmony from the rank-3 shop's hiddenPotential lands on a meaningful
  // field rather than the generic talisman stat block.
  upgradeHarmonies: {
    resonance: harmonyStatStep('replenish', qiVial.name, 4, {
        step: 1,
        tooltip: 'Increase <name>Qi Vial</name> replenished each round by <num>{change}</num>',
      }),
  },
};

export const vialStorageTalismanVI: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: qiVial,
      buffStacks: {
        value: 14,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
  name: 'Vial Storage Talisman (VI)',
  description:
    "Fourteen silver-lined sockets ring this palm-sized talisman. Each socket grips a sealed qi vial and feeds it into the bearer's technique channels through a separate formation node.",
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
  upgradeHarmonies: {
    resonance: harmonyStacksStep('stacks', qiVial.name, 4),
  },
};

export const vialReplenishmentTalismanVI: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Vial Replenishment Talisman (VI)',
        icon: icon2,
        canStack: false,
        stats: undefined,
        onRoundStartEffects: [
          {
            kind: 'buffSelf',
            buff: qiVial,
            amount: {
              value: 3,
              stat: undefined,
              upgradeKey: 'replenish',
            },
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
  name: 'Vial Replenishment Talisman (VI)',
  description:
    "Three narrow reservoirs sit beneath the talisman's etched face. Its formation draws ambient qi through separate channels, condenses one charge in each reservoir, and transfers all three into the bearer's vial supply at the start of every round.",
  icon: icon2,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
  upgradeHarmonies: {
    resonance: harmonyStatStep('replenish', qiVial.name, 4, {
        step: 1,
        tooltip: 'Increase <name>Qi Vial</name> replenished each round by <num>{change}</num>',
      }),
  },
};

export const vialStorageTalismans = [
  vialStorageTalismanIII,
  vialStorageTalismanIV,
  vialReplenishmentTalismanIV,
  vialStorageTalismanV,
  vialReplenishmentTalismanV,
  vialStorageTalismanVI,
  vialReplenishmentTalismanVI,
];
