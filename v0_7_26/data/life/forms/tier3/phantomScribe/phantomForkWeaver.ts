import { invocationVfx } from '../../../../vfx/signatures/invocation';
import { LifeForm } from '../../../../../types/life';
import { Buff } from '../../../../../types/buff';
import { Technique } from '../../../../../types/technique';
import { flag } from '../../../../../util/flag';

import image from '../../../../../assets/life/phantomForkWeaver.png';
import portrait from '../../../../../assets/life/phantomForkWeaverPortrait.png';
import maleImage from '../../../../../assets/life/phantomForkWeaver-t4-male.png';
import malePortrait from '../../../../../assets/life/phantomForkWeaver-t4-malePortrait.png';
import maleHitImage from '../../../../../assets/life/phantomForkWeaver-t4-male-hit.png';
import maleOffensiveImage from '../../../../../assets/life/phantomForkWeaver-t4-male-offensive.png';
import maleSupportImage from '../../../../../assets/life/phantomForkWeaver-t4-male-support.png';
import femaleImage from '../../../../../assets/life/phantomForkWeaver-t4-female.png';
import femalePortrait from '../../../../../assets/life/phantomForkWeaver-t4-femalePortrait.png';
import femaleHitImage from '../../../../../assets/life/phantomForkWeaver-t4-female-hit.png';
import femaleOffensiveImage from '../../../../../assets/life/phantomForkWeaver-t4-female-offensive.png';
import femaleSupportImage from '../../../../../assets/life/phantomForkWeaver-t4-female-support.png';
import hitImage from '../../../../../assets/life/phantomForkWeaver-hit.png';
import offensiveImage from '../../../../../assets/life/phantomForkWeaver-offensive.png';
import defensiveImage from '../../../../../assets/life/phantomForkWeaver-defensive.png';
import utilityImage from '../../../../../assets/life/phantomForkWeaver-utility.png';
import aggressiveImage from '../../../../../assets/life/phantomForkWeaver-aggressive.png';
import supportImage from '../../../../../assets/life/phantomForkWeaver-support.png';

// Import from tier 2 Phantom Scribe
import {
  spectralStrike,
  spectralWard,
  spectralType,
  phantomScribe,
} from '../../tier2/enlightened/phantomScribe';

// Placeholder icons
import forkAmplificationIcon from '../../../../../assets/techniques/scholar/ForkAmplification.png';
import cascadeWardingIcon from '../../../../../assets/techniques/scholar/CascadeWarding.png';
import cascadeBarrierIcon from '../../../../../assets/techniques/scholar/CascadeBarrier.png'; // TODO: replace with custom CascadeBarrier icon
import forkCascadeIcon from '../../../../../assets/techniques/scholar/ForkCascade.png';
import cascadeStrikeIcon from '../../../../../assets/techniques/scholar/CascadeStrike.png';
import { growthEssence } from '../../../essence/growthEssence';
import { prideEssence } from '../../../essence/prideEssence';
import { elationEssence } from '../../../essence/elationEssence';

// ============================================================================
// PHANTOM FORK WEAVER - CASCADE CHAIN SPECIALIST
// Forked Echo causes the next invoke to spawn spectrals based on spectrals consumed.
// Creates wave-based gameplay: invoke → forks spawn new spectrals → invoke again.
// Cascading Fork passive grants Forked Echo on each invoke.
// ============================================================================

// Fork Amplification - Bonus fork effectiveness for one invoke
export const forkAmplification: Buff = {
  name: 'Fork Amplification',
  icon: forkAmplificationIcon,
  canStack: false,
  stacks: 1,
  stats: undefined,
  tooltip:
    'Your next invoke spawns additional <name>Spectral Strike Inscriptions</name> equal to <num>20%</num> of <name>Spectral Inscriptions</name> invoked. Removed after triggering.',
  triggeredBuffEffects: [
    {
      trigger: 'invokeInscriptions',
      effects: [
        {
          kind: 'buffSelf',
          buff: spectralStrike,
          amount: {
            value: 0.2,
            stat: undefined,
            eqn: `original.${flag(spectralType)}`,
          },
        },
        {
          kind: 'negate',
        },
      ],
    },
  ],
};

// Cascading Fork - Passive that spawns Spectrals on invoke
export const cascadingFork: Buff = {
  name: 'Cascading Fork',
  icon: image,
  canStack: false,
  stacks: 1,
  stats: undefined,
  tooltip:
    'When you invoke, spawn <name>Spectral Strike Inscriptions</name> equal to <num>33%</num> of the <name>Spectral Inscriptions</name> invoked.',
  triggeredBuffEffects: [
    {
      trigger: 'invokeInscriptions',
      effects: [
        {
          kind: 'buffSelf',
          buff: spectralStrike,
          amount: {
            value: 0.33,
            stat: undefined,
            eqn: `original.${flag(spectralType)}`,
          },
        },
      ],
    },
  ],
};

// Cascade Warding - Spawns Spectral Wards on invoke
export const cascadeWarding: Buff = {
  name: 'Cascade Warding',
  icon: cascadeWardingIcon,
  canStack: true,
  stacks: 1,
  stats: undefined,
  tooltip:
    'When you invoke, spawn <name>Spectral Ward Inscriptions</name> equal to <num>20%</num> of <name>Spectral Strike Inscriptions</name> invoked. At the end of each round lose a stack.',
  onRoundEffects: [
    {
      kind: 'add',
      amount: { value: -1, stat: undefined },
    },
  ],
  triggeredBuffEffects: [
    {
      trigger: 'invokeInscriptions',
      effects: [
        {
          kind: 'buffSelf',
          buff: spectralWard,
          amount: {
            value: 0.2,
            stat: undefined,
            eqn: `original.${flag(spectralStrike.name)}`,
          },
        },
      ],
    },
  ],
};

// === TECHNIQUES ===

// 1. Cascade Strike - Damage per Spectral without invoking
export const cascadeStrike: Technique = {
  name: 'Cascade Strike',
  icon: cascadeStrikeIcon,
  type: 'none',
  noneType: 'Scholar',
  realm: 'coreFormation',
  requirements: [
    {
      buff: spectralStrike,
      amount: 1,
      mode: 'more',
    },
  ],
  tooltip: `Deal {damage.amount} damage per <name>Spectral Inscription</name>.`,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.0,
        stat: 'power',
        scaling: spectralType,
      },
    },
  ],
};

// 2. Cascade Barrier - Barrier per Spectral without invoking
export const cascadeBarrier: Technique = {
  name: 'Cascade Barrier',
  icon: cascadeBarrierIcon,
  type: 'none',
  noneType: 'Scholar',
  realm: 'coreFormation',
  requirements: [
    {
      buff: spectralStrike,
      amount: 1,
      mode: 'more',
    },
  ],
  tooltip: `Gain {barrier.amount} barrier per <name>Spectral Inscription</name>.`,
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 0.8,
        stat: 'power',
        scaling: spectralType,
      },
    },
  ],
};

// 3. Phantom Anchor - Fork Amplification
export const phantomAnchor: Technique = {
  name: 'Phantom Anchor',
  icon: forkAmplificationIcon,
  type: 'none',
  noneType: 'Scholar',
  realm: 'coreFormation',
  effects: [
    {
      kind: 'buffSelf',
      buff: forkAmplification,
      amount: { value: 1, stat: undefined },
    },
  ],
};

// 4. Fork Cascade - Invoke with 33% Spectral return (66% total with passive)
export const forkCascade: Technique = {
  triggeredVfx: [invocationVfx],
  vfx: [invocationVfx],
  name: 'Fork Cascade',
  icon: forkCascadeIcon,
  type: 'none',
  noneType: 'Scholar',
  realm: 'coreFormation',
  requirements: [
    {
      buff: spectralStrike,
      amount: 1,
      mode: 'more',
    },
  ],
  tooltip: `Invoke all <name>Inscriptions</name>. Spawn <name>Spectral Strike Inscriptions</name> equal to <num>33%</num> of <name>Spectral Inscriptions</name> invoked.`,
  effects: [
    {
      kind: 'trigger',
      triggerKey: 'invokeInscriptions',
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'buffSelf',
      buff: spectralStrike,
      amount: {
        value: 0.33,
        stat: undefined,
        eqn: 'original.' + flag(spectralType),
      },
    },
  ],
};

// 5. Inscribe Cascade Warding - Apply Cascade Warding buff
export const inscribeCascadeWarding: Technique = {
  name: 'Inscribe Cascade Warding',
  icon: cascadeWardingIcon,
  type: 'none',
  noneType: 'Scholar',
  realm: 'coreFormation',
  effects: [
    {
      kind: 'buffSelf',
      buff: cascadeWarding,
      amount: { value: 3, stat: undefined },
    },
  ],
};

// === LIFEFORM ===

export const phantomForkWeaver: LifeForm = {
  worldImages: {
    male: {
      image: maleImage,
      portrait: malePortrait,
      hitImage: { image: maleHitImage },
      offensiveImage: { image: maleOffensiveImage },
      supportImage: { image: maleSupportImage },
    },
    female: {
      image: femaleImage,
      portrait: femalePortrait,
      hitImage: { image: femaleHitImage },
      offensiveImage: { image: femaleOffensiveImage },
      supportImage: { image: femaleSupportImage },
    },
  },
  role: 'Phantom Fork Weaver',
  species: 'Splitgui',
  image,

  portrait,
  hitImage: { image: hitImage },
  offensiveImage: { image: offensiveImage },
  defensiveImage: { image: defensiveImage },
  utilityImage: { image: utilityImage },
  aggressiveImage: { image: aggressiveImage },
  supportImage: { image: supportImage },
  realm: 'coreFormation',
  buffs: [cascadingFork],
  techniques: [cascadeStrike, cascadeBarrier, phantomAnchor, forkCascade, inscribeCascadeWarding],
  parentSpecies: phantomScribe.species,
  unlockCost: [
    {
      essence: growthEssence.name,
      amount: 25,
    },
    {
      essence: prideEssence.name,
      amount: 20,
    },
    {
      essence: elationEssence.name,
      amount: 18,
    },
  ],
};
