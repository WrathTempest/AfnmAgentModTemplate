import { jadebaneState } from '../../../../vfx/states/combatStates';
import { enlightenmentVfx } from '../../../../vfx/techniques/enlightenment';
import { LifeForm } from '../../../../../types/life';
import { Buff } from '../../../../../types/buff';
import { Technique } from '../../../../../types/technique';

import image from '../../../../../assets/life/crimsonHexer.png';
import portrait from '../../../../../assets/life/crimsonHexerPortrait.png';
import maleImage from '../../../../../assets/life/crimsonHexer-t4-male.png';
import malePortrait from '../../../../../assets/life/crimsonHexer-t4-malePortrait.png';
import maleHitImage from '../../../../../assets/life/crimsonHexer-t4-male-hit.png';
import maleOffensiveImage from '../../../../../assets/life/crimsonHexer-t4-male-offensive.png';
import maleSupportImage from '../../../../../assets/life/crimsonHexer-t4-male-support.png';
import femaleImage from '../../../../../assets/life/crimsonHexer-t4-female.png';
import femalePortrait from '../../../../../assets/life/crimsonHexer-t4-femalePortrait.png';
import femaleHitImage from '../../../../../assets/life/crimsonHexer-t4-female-hit.png';
import femaleOffensiveImage from '../../../../../assets/life/crimsonHexer-t4-female-offensive.png';
import femaleSupportImage from '../../../../../assets/life/crimsonHexer-t4-female-support.png';
import hitImage from '../../../../../assets/life/crimsonHexer-hit.png';
import offensiveImage from '../../../../../assets/life/crimsonHexer-offensive.png';
import defensiveImage from '../../../../../assets/life/crimsonHexer-defensive.png';
import utilityImage from '../../../../../assets/life/crimsonHexer-utility.png';
import aggressiveImage from '../../../../../assets/life/crimsonHexer-aggressive.png';
import supportImage from '../../../../../assets/life/crimsonHexer-support.png';

// Import from tier 1 and tier 2
import {
  jadebaneFlag,
  jadebaneWeakness,
  strikeInscription,
  wardInscription,
} from '../../tier1/enlightened';
import {
  forbiddenStrikeInscription,
  forbiddenHexInscription,
  forbiddenFlag,
  crimsonScribe,
} from '../../tier2/enlightened/crimsonScribe';

// Icons
import taintedScriptIcon from '../../../../../assets/techniques/scholar/TaintedScript.png';
import hexTransmutationIcon from '../../../../../assets/techniques/scholar/HexTransmutation.png'; // TODO: replace with custom HexTransmutation icon
import forbiddenRotInscriptionIcon from '../../../../../assets/techniques/scholar/ForbiddenRotInscription.png';
import jadebaneRotIcon from '../../../../../assets/techniques/scholar/JadebaneRot.png'; // TODO: replace with custom JadebaneRot icon
import forbiddenRendInscriptionIcon from '../../../../../assets/techniques/scholar/ForbiddenRendInscription.png';
import jadebaneRendIcon from '../../../../../assets/techniques/scholar/JadebaneRend.png'; // TODO: replace with custom JadebaneRend icon
import jadebaneCorruptionIcon from '../../../../../assets/techniques/scholar/JadebaneCorruption.png';
import { growthEssence } from '../../../essence/growthEssence';
import { sorrowEssence } from '../../../essence/sorrowEssence';
import { pulseEssence } from '../../../essence/pulseEssence';

// ============================================================================
// CRIMSON HEXER - DEBUFF SPECIALIST
// Focuses on applying and exploiting debuffs on enemies.
// Creates hex inscriptions and new curse types for varied debuff strategies.
// ============================================================================

// === JADEBANE DEBUFFS ===

// Jadebane Rot - DoT that ticks at round end
export const jadebaneRot: Buff = {
  vfxState: jadebaneState,
  vfx: [enlightenmentVfx],
  name: 'Jadebane Rot',
  icon: jadebaneRotIcon,
  canStack: true,
  stacks: 1,
  buffType: 'Jadebane',
  stats: undefined,
  tooltip:
    'At the end of each round, take {damageSelf.amount} damage per stack, then lose a stack.',
  onRoundEffects: [
    {
      kind: 'damageSelf',
      amount: {
        value: 0.5,
        stat: 'power',
        scaling: 'stacks',
      },
    },
    {
      kind: 'add',
      amount: {
        value: -1,
        stat: undefined,
      },
    },
  ],
};

// Jadebane Rend - Take increased damage
export const jadebaneRend: Buff = {
  name: 'Jadebane Rend',
  icon: jadebaneRendIcon,
  canStack: true,
  stacks: 1,
  buffType: 'Jadebane',
  stats: {
    vulnerability: {
      value: 5,
      stat: undefined,
      scaling: 'stacks',
      max: {
        value: 50,
        stat: undefined,
      },
    },
  },
  onRoundEffects: [
    {
      kind: 'add',
      amount: {
        value: -1,
        stat: undefined,
      },
    },
  ],
};

// === JADEBANE INSCRIPTIONS ===

// Forbidden Rot Inscription - Applies Jadebane Rot when invoked
export const forbiddenRotInscription: Buff = {
  vfx: [enlightenmentVfx],
  name: 'Forbidden Rot Inscription',
  icon: forbiddenRotInscriptionIcon,
  canStack: true,
  buffType: 'Inscription',
  flag: forbiddenFlag,
  stacks: 1,
  stats: undefined,
  tooltip: 'When invoked, removed to inflict <num>2</num> <name>Jadebane Rot</name> per stack.',
  triggeredBuffEffects: [
    {
      trigger: 'invokeInscriptions',
      effects: [
        {
          kind: 'buffTarget',
          buff: jadebaneRot,
          amount: {
            value: 2,
            stat: undefined,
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
    image: forbiddenRotInscriptionIcon,
  },
};

// Forbidden Rend Inscription - Applies Jadebane Rend when invoked
export const forbiddenRendInscription: Buff = {
  vfx: [enlightenmentVfx],
  name: 'Forbidden Rend Inscription',
  icon: forbiddenRendInscriptionIcon,
  canStack: true,
  buffType: 'Inscription',
  flag: forbiddenFlag,
  stacks: 1,
  stats: undefined,
  tooltip: 'When invoked, removed to inflict <num>2</num> <name>Jadebane Rend</name> per stack.',
  triggeredBuffEffects: [
    {
      trigger: 'invokeInscriptions',
      effects: [
        {
          kind: 'buffTarget',
          buff: jadebaneRend,
          amount: {
            value: 2,
            stat: undefined,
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
    image: forbiddenRendInscriptionIcon,
  },
};

// === PASSIVE ===

// Jadebane Resonance - Deal bonus damage based on jadebane stacks on enemy
export const jadebaneResonance: Buff = {
  vfx: [enlightenmentVfx],
  name: 'Jadebane Resonance',
  icon: image,
  canStack: false,
  stacks: 1,
  stats: undefined,
  tooltip:
    'When you deal damage, deal {triggered.damage.amount} bonus damage per <name>Jadebane</name> stack on the enemy.',
  triggeredBuffEffects: [
    {
      trigger: 'damageHp',
      effects: [
        {
          kind: 'damage',
          amount: {
            value: 0.15,
            stat: 'power',
            scaling: 'target.' + jadebaneFlag,
          },
        },
      ],
    },
  ],
};

// === TECHNIQUES ===

// 1. Inscribe Forbidden Rot - Create Forbidden Rot Inscription
export const inscribeForbiddenRot: Technique = {
  name: 'Inscribe Forbidden Rot',
  icon: forbiddenRotInscriptionIcon,
  type: 'none',
  noneType: 'Scholar',
  realm: 'coreFormation',
  tooltip: `Lose <num>8%</num> health as <name>True Damage</name>. Create <num>1</num> <name>Forbidden Rot Inscription</name>.`,
  effects: [
    {
      kind: 'damageSelf',
      amount: { value: 0.08, stat: 'maxhp' },
      damageType: 'true',
    },
    {
      kind: 'buffSelf',
      buff: forbiddenRotInscription,
      amount: { value: 1, stat: undefined },
    },
  ],
};

// 2. Inscribe Forbidden Rend - Create Forbidden Rend Inscription
export const inscribeForbiddenRend: Technique = {
  name: 'Inscribe Forbidden Rend',
  icon: forbiddenRendInscriptionIcon,
  type: 'none',
  noneType: 'Scholar',
  realm: 'coreFormation',
  tooltip: `Lose <num>8%</num> health as <name>True Damage</name>. Create <num>1</num> <name>Forbidden Rend Inscription</name>.`,
  effects: [
    {
      kind: 'damageSelf',
      amount: { value: 0.08, stat: 'maxhp' },
      damageType: 'true',
    },
    {
      kind: 'buffSelf',
      buff: forbiddenRendInscription,
      amount: { value: 1, stat: undefined },
    },
  ],
};

// 3. Jadebane Corruption - Convert Jadebane Weakness to Rot and Rend
export const jadebaneCorruption: Technique = {
  name: 'Jadebane Corruption',
  icon: jadebaneCorruptionIcon,
  type: 'none',
  noneType: 'Scholar',
  realm: 'coreFormation',
  tooltip: `Lose <num>5%</num> health as <name>True Damage</name>. Consume all <name>Jadebane Weakness</name> on the enemy, converting half to <name>Jadebane Rot</name> and half to <name>Jadebane Rend</name>.`,
  effects: [
    {
      kind: 'damageSelf',
      amount: { value: 0.05, stat: 'maxhp' },
      damageType: 'true',
    },
    {
      kind: 'buffTarget',
      buff: jadebaneRot,
      amount: {
        value: 0.5,
        stat: undefined,
        scaling: 'target.' + jadebaneWeakness.name,
      },
    },
    {
      kind: 'buffTarget',
      buff: jadebaneRend,
      amount: {
        value: 0.5,
        stat: undefined,
        scaling: 'target.' + jadebaneWeakness.name,
      },
    },
    {
      kind: 'consumeTarget',
      buff: jadebaneWeakness,
      amount: {
        value: 1,
        stat: undefined,
        scaling: 'target.' + jadebaneWeakness.name,
      },
    },
  ],
};

// 4. Hex Transmutation - Convert other inscriptions to Forbidden Hex
export const hexTransmutation: Technique = {
  name: 'Hex Transmutation',
  icon: hexTransmutationIcon,
  type: 'none',
  noneType: 'Scholar',
  realm: 'coreFormation',
  tooltip: `Lose <num>10%</num> health as <name>True Damage</name>. Convert all <name>Strike</name> and <name>Ward Inscriptions</name> to <name>Forbidden Hex Inscriptions</name>.`,
  effects: [
    {
      kind: 'damageSelf',
      amount: { value: 0.1, stat: 'maxhp' },
      damageType: 'true',
    },
    {
      kind: 'convertSelf',
      source: strikeInscription,
      target: forbiddenHexInscription,
      amount: { value: 1, stat: undefined, scaling: strikeInscription.name },
    },
    {
      kind: 'convertSelf',
      source: wardInscription,
      target: forbiddenHexInscription,
      amount: { value: 1, stat: undefined, scaling: wardInscription.name },
    },
  ],
};

// 5. Tainted Script - Auto-convert Forbidden Strikes to Forbidden Rots

export const taintedScript: Buff = {
  name: 'Tainted Script',
  icon: taintedScriptIcon,
  canStack: true,
  stacks: 1,
  stats: undefined,
  tooltip:
    'After each technique, lose <num>5%</num> health as <name>True Damage</name> to convert all <name>Forbidden Strike Inscriptions</name> to <num>2</num> <name>Forbidden Rot Inscriptions</name> each. At the end of each round lose a stack.',
  afterTechniqueEffects: [
    {
      kind: 'damageSelf',
      amount: { value: 0.05, stat: 'maxhp' },
      damageType: 'true',
      condition: {
        kind: 'buff',
        buff: forbiddenStrikeInscription,
        count: 1,
        mode: 'more',
      },
    },
    {
      kind: 'convertSelf',
      source: forbiddenStrikeInscription,
      target: forbiddenRotInscription,
      amount: { value: 2, stat: undefined, scaling: forbiddenStrikeInscription.name },
    },
  ],
  onRoundEffects: [
    {
      kind: 'add',
      amount: { value: -1, stat: undefined },
    },
  ],
};

export const inscribeTaintedScript: Technique = {
  name: 'Inscribe Tainted Script',
  icon: taintedScriptIcon,
  type: 'none',
  noneType: 'Scholar',
  realm: 'coreFormation',
  effects: [
    {
      kind: 'buffSelf',
      buff: taintedScript,
      amount: { value: 3, stat: undefined },
    },
  ],
};

// === LIFEFORM ===

export const crimsonHexer: LifeForm = {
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
  role: 'Crimson Hexer',
  species: 'Hexemo',
  image,

  portrait,
  hitImage: { image: hitImage },
  offensiveImage: { image: offensiveImage },
  defensiveImage: { image: defensiveImage },
  utilityImage: { image: utilityImage },
  aggressiveImage: { image: aggressiveImage },
  supportImage: { image: supportImage },
  realm: 'coreFormation',
  buffs: [jadebaneResonance],
  techniques: [
    inscribeForbiddenRot,
    inscribeForbiddenRend,
    jadebaneCorruption,
    hexTransmutation,
    inscribeTaintedScript,
  ],
  parentSpecies: crimsonScribe.species,
  unlockCost: [
    {
      essence: growthEssence.name,
      amount: 25,
    },
    {
      essence: pulseEssence.name,
      amount: 20,
    },
    {
      essence: sorrowEssence.name,
      amount: 18,
    },
  ],
};
