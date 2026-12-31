import { enlightenmentVfx } from '../../../../vfx/techniques/enlightenment';
import { LifeForm } from '../../../../../types/life';
import { Buff } from '../../../../../types/buff';
import { Technique } from '../../../../../types/technique';

// Import tier 1 for reference
import {
  strikeInscription,
  wardInscription,
  hexInscription,
  jadebaneWeakness,
  empoweredBrush,
  enlightened,
} from '../../tier1/enlightened';

import image from '../../../../../assets/life/crimsonScribe.png';
import hitImage from '../../../../../assets/life/crimsonScribe-hit.png';
import offensiveImage from '../../../../../assets/life/crimsonScribe-offensive.png';
import supportImage from '../../../../../assets/life/crimsonScribe-support.png';

// Icons
import forbiddenStrikeIcon from '../../../../../assets/techniques/scholar/ForbiddenStrikeInscription.png';
import forbiddenWardIcon from '../../../../../assets/techniques/scholar/ForbiddenWardInscription.png';
import forbiddenHexInscriptionIcon from '../../../../../assets/techniques/scholar/ForbiddenHexInscription.png';
import bloodForInkIcon from '../../../../../assets/techniques/scholar/BloodforInk.png'; // TODO: replace with custom BloodForInk icon
import bloodReclamationIcon from '../../../../../assets/techniques/scholar/BloodReclamation.png';
import corruptInscriptionsIcon from '../../../../../assets/techniques/scholar/CorruptInscriptions.png';
import { growthEssence } from '../../../essence/growthEssence';
import { pulseEssence } from '../../../essence/pulseEssence';

// ============================================================================
// CRIMSON SCRIBE - CORE MECHANIC: FORBIDDEN INSCRIPTIONS
// Pay HP to create inscriptions that are TWICE as powerful when invoked.
// Corrupt Inscriptions converts normal inscriptions to forbidden ones.
// ============================================================================

export const forbiddenFlag = 'Forbidden';

// Forbidden Strike - 2x damage when invoked
export const forbiddenStrikeInscription: Buff = {
  vfx: [enlightenmentVfx],
  name: 'Forbidden Strike Inscription',
  icon: forbiddenStrikeIcon,
  canStack: true,
  buffType: 'Inscription',
  flag: forbiddenFlag,
  stacks: 1,
  stats: undefined,
  tooltip: 'When invoked, removed to deal {damage.amount} damage per stack.',
  triggeredBuffEffects: [
    {
      trigger: 'invokeInscriptions',
      effects: [
        {
          kind: 'damage',
          amount: {
            value: 5.0, // 2x the tier 1's 2.5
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
    image: forbiddenStrikeIcon,
  },
};

// Forbidden Ward - 2x barrier/heal when invoked
export const forbiddenWardInscription: Buff = {
  vfx: [enlightenmentVfx],
  name: 'Forbidden Ward Inscription',
  icon: forbiddenWardIcon,
  canStack: true,
  buffType: 'Inscription',
  flag: forbiddenFlag,
  stacks: 1,
  stats: undefined,
  tooltip:
    'When invoked, removed to grant {barrier.amount} barrier and {heal.amount} healing per stack.',
  triggeredBuffEffects: [
    {
      trigger: 'invokeInscriptions',
      effects: [
        {
          kind: 'barrier',
          amount: {
            value: 3.0, // 2x the tier 1's 1.5
            stat: 'power',
            scaling: 'stacks',
          },
        },
        {
          kind: 'heal',
          amount: {
            value: 1.0, // 2x the tier 1's 0.5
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
    image: forbiddenWardIcon,
  },
};

// Forbidden Hex - 2x weakness when invoked
export const forbiddenHexInscription: Buff = {
  vfx: [enlightenmentVfx],
  name: 'Forbidden Hex Inscription',
  icon: forbiddenHexInscriptionIcon,
  canStack: true,
  buffType: 'Inscription',
  flag: forbiddenFlag,
  stacks: 1,
  stats: undefined,
  tooltip:
    'When invoked, removed to inflict <num>2</num> stacks of <name>Jadebane Weakness</name> per stack.',
  triggeredBuffEffects: [
    {
      trigger: 'invokeInscriptions',
      effects: [
        {
          kind: 'buffTarget',
          buff: jadebaneWeakness,
          amount: {
            value: 2, // 2x the tier 1's 1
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
    image: forbiddenHexInscriptionIcon,
  },
};

// === PASSIVE BUFF ===

// Sanguine Instinct - Grants empowered brush when you accumulate 10% HP lost
export const sanguineInstinct: Buff = {
  name: 'Sanguine Instinct',
  icon: image,
  canStack: false,
  stacks: 1,
  stats: undefined,
  initialState: {
    damageAccumulated: '0',
    damageThreshold: 'maxhp * 0.1',
  },
  stateTooltip: '<num>{damageAccumulated}</num> / <num>{damageThreshold}</num> damage accumulated',
  tooltip:
    'Tracks health lost. Each time you lose a total of <num>10%</num> max health, gain <num>1</num> <name>Empowered Brush</name>.',
  triggeredBuffEffects: [
    {
      trigger: 'takeDamage',
      effects: [
        // Grant empowered brush for every threshold crossed by this hit.
        {
          kind: 'buffSelf',
          buff: empoweredBrush,
          amount: {
            value: 1,
            stat: undefined,
            eqn: 'floor((damageAccumulated + damage) / damageThreshold)',
          },
          condition: {
            kind: 'condition',
            condition: '(damageAccumulated + damage) >= damageThreshold',
          },
        },
        // Store the remainder so damage over a threshold carries into the next hit.
        {
          kind: 'setState',
          key: 'damageAccumulated',
          value: {
            value: 1,
            stat: undefined,
            eqn: '(damageAccumulated + damage) % damageThreshold',
          },
          mode: 'set',
        },
      ],
    },
  ],
};

// === TECHNIQUES ===

// 1. Inscribe Forbidden Strike - Pay HP for powerful strike
export const inscribeForbiddenStrike: Technique = {
  name: 'Inscribe Forbidden Strike',
  icon: forbiddenStrikeIcon,
  type: 'none',
  noneType: 'Scholar',
  realm: 'qiCondensation',
  tooltip: `Lose <num>8%</num> health as <name>True Damage</name> to create <num>1</num> <name>Forbidden Strike Inscription</name>.`,
  effects: [
    {
      kind: 'damageSelf',
      amount: { value: 0.08, stat: 'maxhp' },
      damageType: 'true',
    },
    {
      kind: 'buffSelf',
      buff: forbiddenStrikeInscription,
      amount: { value: 1, stat: undefined },
    },
  ],
};

// 2. Inscribe Forbidden Ward - Pay HP for powerful ward
export const inscribeForbiddenWard: Technique = {
  name: 'Inscribe Forbidden Ward',
  icon: forbiddenWardIcon,
  type: 'none',
  noneType: 'Scholar',
  realm: 'qiCondensation',
  tooltip: `Lose <num>8%</num> health as <name>True Damage</name> to create <num>1</num> <name>Forbidden Ward Inscription</name>.`,
  effects: [
    {
      kind: 'damageSelf',
      amount: { value: 0.08, stat: 'maxhp' },
      damageType: 'true',
    },
    {
      kind: 'buffSelf',
      buff: forbiddenWardInscription,
      amount: { value: 1, stat: undefined },
    },
  ],
};

// 3. Blood for Ink - Pay HP to gain empowered brush stacks
export const bloodForInk: Technique = {
  name: 'Blood for Ink',
  icon: bloodForInkIcon,
  type: 'none',
  noneType: 'Scholar',
  realm: 'qiCondensation',
  tooltip: `Lose <num>8%</num> health as <name>True Damage</name> to gain <num>6</num> <name>Empowered Brush</name>.`,
  effects: [
    {
      kind: 'damageSelf',
      amount: { value: 0.08, stat: 'maxhp' },
      damageType: 'true',
    },
    {
      kind: 'buffSelf',
      buff: empoweredBrush,
      amount: { value: 6, stat: undefined },
    },
  ],
};

// 4. Corrupt Inscriptions - Convert normal inscriptions to forbidden (UNIQUE)
export const corruptInscriptions: Technique = {
  vfxPriority: 'featured',
  name: 'Corrupt Inscriptions',
  icon: corruptInscriptionsIcon,
  type: 'none',
  noneType: 'Scholar',
  realm: 'qiCondensation',
  tooltip:
    'Lose <num>30%</num> health as <name>True Damage</name>. Convert all base <name>Inscriptions</name> to <name>Forbidden</name> versions.',
  effects: [
    {
      kind: 'damageSelf',
      amount: { value: 0.3, stat: 'maxhp' },
      damageType: 'true',
    },
    // Convert Strike -> Forbidden Strike
    {
      kind: 'convertSelf',
      source: strikeInscription,
      target: forbiddenStrikeInscription,
      amount: { value: 1, stat: undefined, scaling: strikeInscription.name },
    },
    // Convert Ward -> Forbidden Ward
    {
      kind: 'convertSelf',
      source: wardInscription,
      target: forbiddenWardInscription,
      amount: { value: 1, stat: undefined, scaling: wardInscription.name },
    },
    // Convert Hex -> Forbidden Hex
    {
      kind: 'convertSelf',
      source: hexInscription,
      target: forbiddenHexInscription,
      amount: { value: 1, stat: undefined, scaling: hexInscription.name },
    },
  ],
};

// 5. Blood Reclamation - Recovery based on forbidden inscriptions
export const bloodReclamation: Technique = {
  name: 'Blood Reclamation',
  icon: bloodReclamationIcon,
  type: 'none',
  noneType: 'Scholar',
  realm: 'qiCondensation',
  tooltip: 'Gain {heal.amount} health per <name>Forbidden Inscription</name>.',
  effects: [
    {
      kind: 'heal',
      amount: {
        value: 0.5,
        stat: 'power',
        scaling: forbiddenFlag,
      },
    },
  ],
};

// === LIFEFORM ===

export const crimsonScribe: LifeForm = {
  role: 'Crimson Scribe',
  species: 'Xuecrim',
  image,
  hitImage: { image: hitImage },
  offensiveImage: { image: offensiveImage },
  supportImage: { image: supportImage },
  realm: 'qiCondensation',
  buffs: [sanguineInstinct],
  techniques: [
    inscribeForbiddenStrike,
    inscribeForbiddenWard,
    bloodForInk,
    corruptInscriptions,
    bloodReclamation,
  ],
  parentSpecies: enlightened.species,
  unlockCost: [
    {
      essence: growthEssence.name,
      amount: 18,
    },
    {
      essence: pulseEssence.name,
      amount: 9,
    },
  ],
};
