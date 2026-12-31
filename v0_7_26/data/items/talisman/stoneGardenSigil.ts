import { TalismanItem } from '../../../types';
import { fragrantBlossom } from '../../techniques/blossom/blossom';
import { metalFragment, metalShard } from '../../techniques/weapon/weapon';
import { harmonyStatStep } from '../../../util/harmonyUpgradeHelpers';

import icon from '../../../assets/item/talisman/stoneGardenSigil.png';

export const stoneGardenSigil: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Stone Garden Sigil',
        icon,
        canStack: false,
        stats: undefined,
        tooltip:
          'After each technique, gain <num>1</num> stack of <name>Fragrant Blossom</name> for every <name>Metal Shard</name> you consumed that technique.',
        // Each consumed Metal Shard only bumps an internal counter; the actual
        // Fragrant Blossom stacks are all created in one go after the technique.
        initialState: { pendingBlossom: '0' },
        triggeredBuffEffects: [
          {
            trigger: `consume.${metalShard.name}`,
            effects: [
              {
                kind: 'setState',
                key: 'pendingBlossom',
                mode: 'add',
                value: { value: 1, stat: undefined },
              },
            ],
          },
        ],
        afterTechniqueEffects: [
          {
            kind: 'buffSelf',
            buff: fragrantBlossom,
            condition: { kind: 'condition', condition: 'pendingBlossom > 0' },
            amount: { value: 1, stat: undefined, eqn: 'pendingBlossom' },
          },
          {
            kind: 'setState',
            key: 'pendingBlossom',
            mode: 'set',
            value: { value: 0, stat: undefined },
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
  name: 'Stone Garden Sigil',
  description:
    'The transformation of form is a central tenet in the study of the interactions between the six arts. Cloud to blood, weapon to blossom, celestial to fist. This talisman is an embodiment of that principle, the qi within effortlessly refining the energy left behind by each art to transform it into another.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'pillarCreation',
};

export const stoneGardenSigilPlus: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Stone Garden Sigil+',
        icon,
        canStack: false,
        stats: undefined,
        tooltip: `
        After each technique, gain the following based on what you consumed that technique:
        
        <ul>
          <li><num>1</num> stack of <name>Fragrant Blossom</name> for every <name>Metal Shard</name> consumed.</li>
          <li><num>1</num> stack of <name>Metal Fragment</name> for every <name>Fragrant Blossom</name> consumed.</li>
        </ul>`,
        // Consumes bump internal counters; the created stacks are all flushed in
        // one go after the technique rather than one at a time per consume.
        initialState: { pendingBlossom: '0', pendingFragment: '0' },
        triggeredBuffEffects: [
          {
            trigger: `consume.${metalShard.name}`,
            effects: [
              {
                kind: 'setState',
                key: 'pendingBlossom',
                mode: 'add',
                value: { value: 1, stat: undefined },
              },
            ],
          },
          {
            trigger: `consume.${fragrantBlossom.name}`,
            effects: [
              {
                kind: 'setState',
                key: 'pendingFragment',
                mode: 'add',
                value: { value: 1, stat: undefined },
              },
            ],
          },
        ],
        afterTechniqueEffects: [
          {
            kind: 'buffSelf',
            buff: fragrantBlossom,
            condition: { kind: 'condition', condition: 'pendingBlossom > 0' },
            amount: { value: 1, stat: undefined, eqn: 'pendingBlossom' },
          },
          {
            kind: 'setState',
            key: 'pendingBlossom',
            mode: 'set',
            value: { value: 0, stat: undefined },
          },
          {
            kind: 'buffSelf',
            buff: metalFragment,
            condition: { kind: 'condition', condition: 'pendingFragment > 0' },
            amount: { value: 1, stat: undefined, eqn: 'pendingFragment' },
          },
          {
            kind: 'setState',
            key: 'pendingFragment',
            mode: 'set',
            value: { value: 0, stat: undefined },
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
  name: 'Stone Garden Sigil+',
  description:
    'The transformation of form is a central tenet in the study of the interactions between the six arts. Cloud to blood, weapon to blossom, celestial to fist. This talisman is an embodiment of that principle, the qi within effortlessly refining the energy left behind by each art to transform it into another.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
};

export const stoneGardenSigilS: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Stone Garden Sigil S',
        icon,
        canStack: false,
        stats: undefined,
        tooltip: `
        After each technique, gain the following based on what you consumed that technique:
        
        <ul>
          <li>{afterTechnique.[0].amount} of <name>Fragrant Blossom</name> for every <name>Metal Shard</name> consumed.</li>
          <li>{afterTechnique.[2].amount} of <name>Metal Fragment</name> for every <name>Fragrant Blossom</name> consumed.</li>
        </ul>`,
        initialState: { pendingBlossom: '0', pendingFragment: '0' },
        triggeredBuffEffects: [
          {
            trigger: `consume.${fragrantBlossom.name}`,
            effects: [
              {
                kind: 'setState',
                key: 'pendingFragment',
                mode: 'add',
                value: { value: 1, stat: undefined },
              },
            ],
          },
          {
            trigger: `consume.${metalShard.name}`,
            effects: [
              {
                kind: 'setState',
                key: 'pendingBlossom',
                mode: 'add',
                value: { value: 1, stat: undefined },
              },
            ],
          },
        ],
        afterTechniqueEffects: [
          {
            kind: 'buffSelf',
            buff: fragrantBlossom,
            condition: { kind: 'condition', condition: 'pendingBlossom > 0' },
            amount: {
              value: 2,
              stat: undefined,
              eqn: 'pendingBlossom',
              upgradeKey: 'blossomGain',
            },
          },
          {
            kind: 'setState',
            key: 'pendingBlossom',
            mode: 'set',
            value: { value: 0, stat: undefined },
          },
          {
            kind: 'buffSelf',
            buff: metalFragment,
            condition: { kind: 'condition', condition: 'pendingFragment > 0' },
            amount: {
              value: 1,
              stat: undefined,
              eqn: 'pendingFragment',
              upgradeKey: 'fragmentGain',
            },
          },
          {
            kind: 'setState',
            key: 'pendingFragment',
            mode: 'set',
            value: { value: 0, stat: undefined },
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
  name: 'Stone Garden Sigil S',
  description:
    'The transformation of form is a central tenet in the study of the interactions between the six arts. Cloud to blood, weapon to blossom, celestial to fist. This talisman is an embodiment of that principle, the qi within effortlessly refining the energy left behind by each art to transform it into another.',
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
  upgradeHarmonies: {
    resonance: harmonyStatStep('blossomGain', 'Fragrant Blossom', 7, {
        step: 1,
        tooltip:
          'Increase <name>Fragrant Blossom</name> gained per <name>Metal Shard</name> consumed by <num>{change}</num>',
      }),
    eccentricDecree: harmonyStatStep('fragmentGain', 'Metal Fragment', 10, {
        step: 1,
        tooltip:
          'Increase <name>Metal Fragment</name> gained per <name>Fragrant Blossom</name> consumed by <num>{change}</num>',
      }),
  },
};

export const stoneGardenSigilUVI: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Stone Garden Sigil U (VI)',
        icon,
        canStack: false,
        stats: undefined,
        tooltip: `
        After each technique, gain the following based on what you consumed that technique:
        
        <ul>
          <li>{afterTechnique.[0].amount} of <name>Fragrant Blossom</name> for every <name>Metal Shard</name> consumed.</li>
          <li>{afterTechnique.[2].amount} of <name>Metal Fragment</name> for every <name>Fragrant Blossom</name> consumed.</li>
        </ul>`,
        initialState: { pendingBlossom: '0', pendingFragment: '0' },
        triggeredBuffEffects: [
          {
            trigger: `consume.${fragrantBlossom.name}`,
            effects: [
              {
                kind: 'setState',
                key: 'pendingFragment',
                mode: 'add',
                value: { value: 1, stat: undefined },
              },
            ],
          },
          {
            trigger: `consume.${metalShard.name}`,
            effects: [
              {
                kind: 'setState',
                key: 'pendingBlossom',
                mode: 'add',
                value: { value: 1, stat: undefined },
              },
            ],
          },
        ],
        afterTechniqueEffects: [
          {
            kind: 'buffSelf',
            buff: fragrantBlossom,
            condition: { kind: 'condition', condition: 'pendingBlossom > 0' },
            amount: {
              value: 3,
              stat: undefined,
              eqn: 'pendingBlossom',
              upgradeKey: 'blossomGain',
            },
          },
          {
            kind: 'setState',
            key: 'pendingBlossom',
            mode: 'set',
            value: { value: 0, stat: undefined },
          },
          {
            kind: 'buffSelf',
            buff: metalFragment,
            condition: { kind: 'condition', condition: 'pendingFragment > 0' },
            amount: {
              value: 2,
              stat: undefined,
              eqn: 'pendingFragment',
              upgradeKey: 'fragmentGain',
            },
          },
          {
            kind: 'setState',
            key: 'pendingFragment',
            mode: 'set',
            value: { value: 0, stat: undefined },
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
  name: 'Stone Garden Sigil U (VI)',
  description:
    'The transformation of form is a central tenet in the study of the interactions between the six arts. Cloud to blood, weapon to blossom, celestial to fist. This talisman is an embodiment of that principle, the qi within effortlessly refining the energy left behind by each art to transform it into another.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
  upgradedFrom: stoneGardenSigilS,
  upgradeHarmonies: stoneGardenSigilS.upgradeHarmonies,
};

export const stoneGardenSigils = [
  stoneGardenSigil,
  stoneGardenSigilPlus,
  stoneGardenSigilS,
  stoneGardenSigilUVI,
];
