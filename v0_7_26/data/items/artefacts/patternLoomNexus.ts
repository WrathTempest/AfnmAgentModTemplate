import { formationVfx } from '../../vfx/techniques/formation';
import { ArtefactItem, ArtefactTechnique } from '../../../types';
import {
  harmonyStacksStep,
  harmonyStatStep,
  harmonyStatUpgrade,
} from '../../../util/harmonyUpgradeHelpers';

import strikeIcon from '../../../assets/item/artefact/techniques/icon10.png';
import weaveIcon from '../../../assets/item/artefact/techniques/icon16.png';
import { clouds } from '../../techniques/cloud/cloud';
import { razorBlossom } from '../../techniques/blossom/blossom';

import icon from '../../../assets/item/artefact/patternLoomNexus.png';

const strike: ArtefactTechnique = {
  icon: strikeIcon,
  effects: [
    {
      kind: 'consumeSelf',
      buff: clouds,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
    {
      kind: 'damage',
      amount: {
        value: 0.3,
        stat: 'artefactpower',
      },
    },
  ],
};

const strikePlus: ArtefactTechnique = {
  icon: strikeIcon,
  effects: [
    {
      kind: 'consumeSelf',
      buff: clouds,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
    {
      kind: 'damage',
      amount: {
        value: 0.4,
        stat: 'artefactpower',
      },
    },
  ],
};

const strikeS: ArtefactTechnique = {
  icon: strikeIcon,
  effects: [
    {
      kind: 'consumeSelf',
      buff: clouds,
      amount: {
        value: 2,
        stat: undefined,
        upgradeKey: 'cloudCost',
      },
    },
    {
      kind: 'damage',
      amount: {
        value: 0.5,
        stat: 'artefactpower',
        upgradeKey: 'damage',
      },
    },
  ],
};

const weave: ArtefactTechnique = {
  icon: weaveIcon,
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Woven Pattern',
        icon,
        canStack: true,
        stats: undefined,
        tooltip:
          'When you gain <name>Clouds</name>, consume a stack to gain <num>1</num> stack of <name>Razor Blossom</name>.',
        interceptBuffEffects: [
          {
            buff: clouds,
            effects: [
              {
                kind: 'buffSelf',
                buff: razorBlossom,
                amount: {
                  value: 1,
                  stat: undefined,
                  eqn: 'intercepted',
                },
              },
              {
                kind: 'add',
                amount: {
                  value: -1,
                  stat: undefined,
                  eqn: 'intercepted',
                },
              },
            ],
          },
        ],
        stacks: 1,
      },
      amount: {
        value: 6,
        stat: undefined,
        upgradeKey: 'wovenStacks',
      },
    },
  ],
};

export const patternLoomNexus: ArtefactItem = {
  vfx: [formationVfx],
  kind: 'artefact',
  techniques: [weave, strike, strike, strike, strike, strike, strike],
  name: 'Pattern Loom Nexus',
  description:
    'In normal usage this spindle is nothing more than a razor spike, jabbing at the cultivators opponents. However, when exposed to the electrifying powers of the cloud arts it roars into life, flinging out a torrent of razor blossoms that shred all in their path. The razor blossoms are then drawn back into the spindle, where they are woven into a pattern of clouds, ready to be unleashed again.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'pillarCreation',
};

export const patternLoomNexusPlus: ArtefactItem = {
  vfx: [formationVfx],
  kind: 'artefact',
  techniques: [weave, strikePlus, strikePlus, strikePlus, strikePlus, strikePlus, strikePlus],
  name: 'Pattern Loom Nexus+',
  description:
    'In normal usage this spindle is nothing more than a razor spike, jabbing at the cultivators opponents. However, when exposed to the electrifying powers of the cloud arts it roars into life, flinging out a torrent of razor blossoms that shred all in their path. The razor blossoms are then drawn back into the spindle, where they are woven into a pattern of clouds, ready to be unleashed again.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
};

export const patternLoomNexusS: ArtefactItem = {
  vfx: [formationVfx],
  kind: 'artefact',
  techniques: [weave, strikeS, strikeS, strikeS, strikeS, strikeS, strikeS],
  name: 'Pattern Loom Nexus S',
  description:
    'In normal usage this spindle is nothing more than a razor spike, jabbing at the cultivators opponents. However, when exposed to the electrifying powers of the cloud arts it roars into life, flinging out a torrent of razor blossoms that shred all in their path. The razor blossoms are then drawn back into the spindle, where they are woven into a pattern of clouds, ready to be unleashed again.',
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
  upgradeHarmonies: {
    inscription: harmonyStatUpgrade('damage', 'Artefact Technique Damage'),
    alchemical: harmonyStacksStep('wovenStacks', 'Woven Pattern', 3),
    // Two Clouds a strike, so shaving one is half the cost: the wide step.
    forge: harmonyStatStep('cloudCost', 'Clouds', 8, {
        step: -1,
        tooltip: 'Reduce the <name>Clouds</name> each strike consumes by <num>{change}</num>',
      }),
  },
};

export const patternLoomNexusUVI: ArtefactItem = {
  vfx: [formationVfx],
  kind: 'artefact',
  techniques: [weave, strikeS, strikeS, strikeS, strikeS, strikeS, strikeS, strikeS],
  name: 'Pattern Loom Nexus U (VI)',
  description:
    'In normal usage this spindle is nothing more than a razor spike, jabbing at the cultivators opponents. However, when exposed to the electrifying powers of the cloud arts it roars into life, flinging out a torrent of razor blossoms that shred all in their path. The razor blossoms are then drawn back into the spindle, where they are woven into a pattern of clouds, ready to be unleashed again.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
  upgradedFrom: patternLoomNexusS,
  upgradeHarmonies: patternLoomNexusS.upgradeHarmonies,
};

export const patternLoomNexuss = [
  patternLoomNexus,
  patternLoomNexusPlus,
  patternLoomNexusS,
  patternLoomNexusUVI,
];
