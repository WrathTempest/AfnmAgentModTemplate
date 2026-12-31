import { invocationVfx } from '../../../../vfx/signatures/invocation';
import { enlightenmentVfx } from '../../../../vfx/techniques/enlightenment';
import { LifeForm } from '../../../../../types/life';
import { Buff } from '../../../../../types/buff';
import { Technique } from '../../../../../types/technique';

import image from '../../../../../assets/life/phantomScribe.png';
import hitImage from '../../../../../assets/life/phantomScribe-hit.png';
import aggressiveImage from '../../../../../assets/life/phantomScribe-aggressive.png';
import supportImage from '../../../../../assets/life/phantomScribe-support.png';

// Import from tier 1
import { enlightened, strikeInscription } from '../../tier1/enlightened';

// Icons
import spectralStrikeIcon from '../../../../../assets/techniques/scholar/SpectralStrikeInscription.png';
import dualEchoIcon from '../../../../../assets/techniques/scholar/DualEcho.png'; // TODO: replace with custom DualEcho icon
import spectralWardInscriptionIcon from '../../../../../assets/techniques/scholar/SpectralWardInscription.png'; // TODO: replace with custom SpectralWard buff icon
import spectralSurgeIcon from '../../../../../assets/techniques/scholar/SpectralSurge.png'; // TODO: replace with custom SpectralSurge icon
import amplifiedEchoIcon from '../../../../../assets/techniques/scholar/AmplifiedEcho.png';
import echoAnchorIcon from '../../../../../assets/techniques/scholar/AnchorEchoes.png'; // TODO: replace with custom EchoAnchor icon
import { flag } from '../../../../../util/flag';
import { growthEssence } from '../../../essence/growthEssence';
import { prideEssence } from '../../../essence/prideEssence';

// ============================================================================
// PHANTOM SCRIBE - CORE MECHANIC: SPECTRAL ECHO
// A persistent buff spawns temporary Spectral inscriptions when you invoke.
// Spectrals are half power, consumed on invoke, and removed at end of round.
// Uses different buffType to avoid infinite loops in echo spawning.
// ============================================================================

export const spectralType = 'Spectral Inscription';

// Spectral Strike Inscription - Temporary inscription, half power, removed on invoke or round end
export const spectralStrike: Buff = {
  vfx: [enlightenmentVfx],
  name: 'Spectral Strike Inscription',
  icon: spectralStrikeIcon,
  canStack: true,
  buffType: 'Inscription',
  flag: spectralType,
  stacks: 1,
  stats: undefined,
  priority: 1, // Run before Echo Anchor so it can check if Echo Anchor exists
  tooltip:
    'When invoked, removed to deal {damage.amount} damage per stack. Removed at the end of the round.',
  onRoundEffects: [
    {
      kind: 'negate',
      condition: {
        kind: 'condition',
        condition: `${flag('Echo Anchor')} == 0`,
      },
    },
  ],
  triggeredBuffEffects: [
    {
      trigger: 'invokeInscriptions',
      effects: [
        {
          kind: 'damage',
          amount: {
            value: 1.25, // Half of regular 2.5
            stat: 'power',
            scaling: 'stacks',
          },
        },
        {
          kind: 'negate',
        },
      ],
    },
  ],
  combatImage: {
    position: 'formation',
    image: spectralStrikeIcon,
  },
};

// Spectral Ward Inscription - Temporary inscription, half power barrier/heal, removed on invoke or round end
export const spectralWard: Buff = {
  vfx: [enlightenmentVfx],
  name: 'Spectral Ward Inscription',
  icon: spectralWardInscriptionIcon,
  canStack: true,
  buffType: 'Inscription',
  flag: spectralType,
  stacks: 1,
  stats: undefined,
  priority: 1, // Run before Echo Anchor so it can check if Echo Anchor exists
  tooltip:
    'When invoked, removed to grant {barrier.amount} barrier and {heal.amount} healing per stack. Removed at the end of the round.',
  onRoundEffects: [
    {
      kind: 'negate',
      condition: {
        kind: 'condition',
        condition: `${flag('Echo Anchor')} == 0`,
      },
    },
  ],
  triggeredBuffEffects: [
    {
      trigger: 'invokeInscriptions',
      effects: [
        {
          kind: 'barrier',
          amount: {
            value: 0.75, // Half of regular 1.5
            stat: 'power',
            scaling: 'stacks',
          },
        },
        {
          kind: 'heal',
          amount: {
            value: 0.25, // Half of regular 0.5
            stat: 'power',
            scaling: 'stacks',
          },
        },
        {
          kind: 'negate',
        },
      ],
    },
  ],
  combatImage: {
    position: 'formation',
    image: spectralWardInscriptionIcon,
  },
};

// Spectral Echo - Core mechanic: spawns spectral strikes when invoke triggers
export const spectralEcho: Buff = {
  name: 'Spectral Echo',
  icon: image,
  canStack: false,
  stacks: 1,
  stats: undefined,
  tooltip:
    'When non-<name>Spectral Inscriptions</name> are invoked, spawn <num>1</num> <name>Spectral Strike Inscription</name> per <name>Inscription</name>.',
  triggeredBuffEffects: [
    {
      trigger: 'invokeInscriptions',
      effects: [
        {
          kind: 'buffSelf',
          buff: spectralStrike,
          amount: {
            value: 1,
            stat: undefined,
            eqn: `original.Inscription - original.${flag(spectralType)}`,
          },
        },
      ],
    },
  ],
};

// Amplified Echo - Buff that doubles spectral spawns (consumed after use)
export const amplifiedEcho: Buff = {
  name: 'Amplified Echo',
  icon: amplifiedEchoIcon,
  canStack: false,
  stacks: 1,
  stats: undefined,
  tooltip:
    'On invoke, spawn <num>1</num> extra <name>Spectral Strike Inscription</name> per non-<name>Spectral Inscription</name>. Removed after use.',
  triggeredBuffEffects: [
    {
      trigger: 'invokeInscriptions',
      effects: [
        {
          kind: 'buffSelf',
          buff: spectralStrike,
          amount: {
            value: 1,
            stat: undefined,
            eqn: `original.Inscription - original.${flag(spectralType)}`,
          },
        },
        {
          kind: 'negate',
        },
      ],
    },
  ],
};

// Dual Echo - Also spawns Spectral Wards on invoke (consumed after use)
export const dualEcho: Buff = {
  name: 'Dual Echo',
  icon: dualEchoIcon,
  canStack: false,
  stacks: 1,
  stats: undefined,
  tooltip:
    'On invoke, also spawn <num>1</num> <name>Spectral Ward Inscription</name> per non-<name>Spectral Inscription</name>. Removed after use.',
  triggeredBuffEffects: [
    {
      trigger: 'invokeInscriptions',
      effects: [
        {
          kind: 'buffSelf',
          buff: spectralWard,
          amount: {
            value: 1,
            stat: undefined,
            eqn: `original.Inscription - original.${flag(spectralType)}`,
          },
        },
        {
          kind: 'negate',
        },
      ],
    },
  ],
};

// Echo Anchor - Halves Spectral decay this round (consumed at round end)
export const echoAnchor: Buff = {
  name: 'Echo Anchor',
  icon: echoAnchorIcon,
  canStack: false,
  stacks: 1,
  stats: undefined,
  priority: -1, // Run after Spectrals check (they won't decay since Echo Anchor exists), then consume half
  tooltip:
    'At the end of the round, half of your <name>Spectral Inscriptions</name> decay instead of all. Removed at the end of the round.',
  onRoundEffects: [
    {
      kind: 'consumeSelf',
      buff: spectralStrike,
      amount: {
        value: 1,
        stat: undefined,
        eqn: `floor(${flag(spectralStrike.name)} / 2)`,
      },
      silent: true,
    },
    {
      kind: 'consumeSelf',
      buff: spectralWard,
      amount: {
        value: 1,
        stat: undefined,
        eqn: `floor(${flag(spectralWard.name)} / 2)`,
      },
      silent: true,
    },
    {
      kind: 'negate',
    },
  ],
};

// === TECHNIQUES ===
// 1. Echo Amplification - Setup for bigger invokes (THE invoke encourager)
export const echoAmplification: Technique = {
  name: 'Echo Amplification',
  icon: amplifiedEchoIcon,
  type: 'none',
  noneType: 'Scholar',
  realm: 'qiCondensation',
  effects: [
    {
      kind: 'buffSelf',
      buff: amplifiedEcho,
      amount: { value: 1, stat: undefined },
    },
  ],
};

// 2. Dual Resonance - Next invoke also spawns Spectral Wards
export const dualResonance: Technique = {
  name: 'Dual Resonance',
  icon: dualEchoIcon,
  type: 'none',
  noneType: 'Scholar',
  realm: 'qiCondensation',
  effects: [
    {
      kind: 'buffSelf',
      buff: dualEcho,
      amount: { value: 1, stat: undefined },
    },
  ],
};

// 3. Anchor Echoes - Prevent Spectrals from decaying this round
export const anchorEchoes: Technique = {
  name: 'Anchor Echoes',
  icon: echoAnchorIcon,
  type: 'none',
  noneType: 'Scholar',
  realm: 'qiCondensation',
  effects: [
    {
      kind: 'buffSelf',
      buff: echoAnchor,
      amount: { value: 1, stat: undefined },
    },
  ],
};

// 4. Spectral Surge - Invoke designed for the second invoke (when you have Spectrals)
export const spectralSurge: Technique = {
  triggeredVfx: [invocationVfx],
  vfx: [invocationVfx],
  name: 'Spectral Surge',
  icon: spectralSurgeIcon,
  type: 'none',
  noneType: 'Scholar',
  realm: 'qiCondensation',
  requirements: [
    {
      buff: spectralStrike,
      amount: 1,
      mode: 'more',
    },
  ],
  tooltip: `Invoke all <name>Inscriptions</name>. Deal {damage.amount} damage and gain {barrier.amount} barrier per <name>Spectral Inscription</name>.`,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.5,
        stat: 'power',
        scaling: spectralType,
      },
    },
    {
      kind: 'barrier',
      amount: {
        value: 0.3,
        stat: 'power',
        scaling: spectralType,
      },
    },
    {
      kind: 'trigger',
      triggerKey: 'invokeInscriptions',
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

// 5. Phantom Script - Builder that requires Spectrals, creates both Spectral and normal Strike
export const phantomScript: Technique = {
  name: 'Phantom Script',
  icon: spectralStrikeIcon,
  type: 'none',
  noneType: 'Scholar',
  realm: 'qiCondensation',
  requirements: [
    {
      buff: spectralStrike,
      amount: 1,
      mode: 'more',
    },
  ],
  tooltip: `Create <num>1</num> <name>Spectral Strike Inscription</name> and <num>1</num> <name>Strike Inscription</name>.`,
  effects: [
    {
      kind: 'buffSelf',
      buff: spectralStrike,
      amount: { value: 1, stat: undefined },
    },
    {
      kind: 'buffSelf',
      buff: strikeInscription,
      amount: { value: 1, stat: undefined },
    },
  ],
};

// === LIFEFORM ===

export const phantomScribe: LifeForm = {
  role: 'Phantom Scribe',
  species: 'Specgui',
  image,
  hitImage: { image: hitImage },
  aggressiveImage: { image: aggressiveImage },
  supportImage: { image: supportImage },
  realm: 'qiCondensation',
  buffs: [spectralEcho],
  techniques: [echoAmplification, dualResonance, anchorEchoes, spectralSurge, phantomScript],
  parentSpecies: enlightened.species,
  unlockCost: [
    {
      essence: growthEssence.name,
      amount: 18,
    },
    {
      essence: prideEssence.name,
      amount: 9,
    },
  ],
};
