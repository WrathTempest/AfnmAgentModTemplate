import { toxicVfx } from '../../vfx/techniques/toxic';
import { ArtefactItem, ArtefactTechnique } from '../../../types';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';

import sporeIcon from '../../../assets/item/artefact/techniques/icon10.png';
import { bloomCorruption } from '../../mine/yuMai/bloomCorruption';
import iconAsset from '../../../assets/item/artefact/Bloom-TouchedSporeV.png';

const spore: ArtefactTechnique = {
  icon: sporeIcon,
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Bloom Touched Spore',
        icon: iconAsset,
        canStack: false,
        stats: undefined,
        stacks: 1,
        // The multiplier renders from the effect rather than being spelled out
        // as "double": the forge harmony scales it, and a literal froze the one
        // number it changes.
        tooltip: 'Removed to multiply the next damage you deal by {amplifier.multiplier}.',
        techniqueAmplifierEffects: [
          {
            amplifier: {
              stat: undefined,
              value: 2,
              upgradeKey: 'damageAmp',
            },
            effects: [
              {
                kind: 'negate',
              },
            ],
            appliesTo: ['damage'],
          },
        ],
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

// The spore has one upgradeable field, so one harmony claims it. The other five
// are undeclared and resolve to their own signature artefact stat.
const bloomTouchedSporeHarmonies: ArtefactItem['upgradeHarmonies'] = {
  forge: harmonyStatUpgrade('damageAmp', 'Damage Multiplier'),
};

export const bloomTouchedSporeV: ArtefactItem = {
  vfx: [toxicVfx],
  kind: 'artefact',
  techniques: [spore, spore, spore, spore, spore, spore, spore],
  name: 'Bloom-Touched Spore (V)',
  description:
    'An animated fragment of the bloom, infested with corruption but contained by a formation around a tainted core. At command it can be used to spread a semblance of the taint to a users foe, though wielding such a volatile artefact will slowly corrupt the user as well.',
  icon: iconAsset,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
  corruption: bloomCorruption,
  hiddenPotential: 10,
  upgradeHarmonies: bloomTouchedSporeHarmonies,
};

export const bloomTouchedSporeVI: ArtefactItem = {
  vfx: [toxicVfx],
  kind: 'artefact',
  techniques: [spore, spore, spore, spore, spore, spore, spore, spore],
  name: 'Bloom-Touched Spore (VI)',
  description:
    'An animated fragment of the bloom, infested with corruption but contained by a formation around a tainted core. At command it can be used to spread a semblance of the taint to a users foe, though wielding such a volatile artefact will slowly corrupt the user as well.',
  icon: iconAsset,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  corruption: bloomCorruption,
  hiddenPotential: 12,
  upgradeHarmonies: bloomTouchedSporeHarmonies,
};

export const bloomTouchedSpores = [bloomTouchedSporeV, bloomTouchedSporeVI];
