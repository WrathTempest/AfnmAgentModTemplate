import { deathmarkVfx } from '../../../../vfx/signatures/gapProfiles';
import { deathmarkState } from '../../../../vfx/states/combatStates';
import { bloodVfx } from '../../../../vfx/techniques/blood';
import { enlightenmentVfx } from '../../../../vfx/techniques/enlightenment';
import { LifeForm } from '../../../../../types/life';
import { Buff } from '../../../../../types/buff';
import { Technique } from '../../../../../types/technique';
import { flag } from '../../../../../util/flag';

import image from '../../../../../assets/life/sanguineArchon.png';
import portrait from '../../../../../assets/life/sanguineArchonPortrait.png';
import maleImage from '../../../../../assets/life/sanguineArchon-t4-male.png';
import malePortrait from '../../../../../assets/life/sanguineArchon-t4-malePortrait.png';
import maleHitImage from '../../../../../assets/life/sanguineArchon-t4-male-hit.png';
import maleOffensiveImage from '../../../../../assets/life/sanguineArchon-t4-male-offensive.png';
import maleSupportImage from '../../../../../assets/life/sanguineArchon-t4-male-support.png';
import femaleImage from '../../../../../assets/life/sanguineArchon-t4-female.png';
import femalePortrait from '../../../../../assets/life/sanguineArchon-t4-femalePortrait.png';
import femaleHitImage from '../../../../../assets/life/sanguineArchon-t4-female-hit.png';
import femaleOffensiveImage from '../../../../../assets/life/sanguineArchon-t4-female-offensive.png';
import femaleSupportImage from '../../../../../assets/life/sanguineArchon-t4-female-support.png';
import hitImage from '../../../../../assets/life/sanguineArchon-hit.png';
import offensiveImage from '../../../../../assets/life/sanguineArchon-offensive.png';
import defensiveImage from '../../../../../assets/life/sanguineArchon-defensive.png';
import utilityImage from '../../../../../assets/life/sanguineArchon-utility.png';
import aggressiveImage from '../../../../../assets/life/sanguineArchon-aggressive.png';
import supportImage from '../../../../../assets/life/sanguineArchon-support.png';

// Import from tier 1 and tier 2
import {
  hexInscription,
  jadebaneWeakness,
  strikeInscription,
  wardInscription,
} from '../../tier1/enlightened';
import {
  crimsonScribe,
  forbiddenHexInscription,
  forbiddenStrikeInscription,
  forbiddenWardInscription,
} from '../../tier2/enlightened/crimsonScribe';

// Placeholder icons
import apotheosisStrikeInscriptionIcon from '../../../../../assets/techniques/scholar/ApotheosisStrikeInscription.png';
import apotheosisDeathmarkInscriptionIcon from '../../../../../assets/techniques/scholar/ApotheosisDeathmarkInscription.png'; // TODO: replace with custom ApotheosisDeathmark icon
import apotheosisWardInscriptionIcon from '../../../../../assets/techniques/scholar/ApotheosisWardInscription.png';
import apotheosisHexInscriptionIcon from '../../../../../assets/techniques/scholar/ApotheosisHexInscription.png';
import transcendentAscensionIcon from '../../../../../assets/techniques/scholar/TranscendentAscension.png';
import archonsSacrificeIcon from '../../../../../assets/techniques/scholar/ArchonsSacrifice.png';
import { growthEssence } from '../../../essence/growthEssence';
import { prideEssence } from '../../../essence/prideEssence';
import { pulseEssence } from '../../../essence/pulseEssence';

// ============================================================================
// SANGUINE ARCHON - APOTHEOSIS INSCRIPTION MASTER
// Creates Apotheosis inscriptions (3x power at 12% HP cost). The ultimate tier
// of forbidden inscriptions. Sacrifices max HP for inscription power.
// ============================================================================

export const apotheosisFlag = 'Apotheosis';
const archonsSacrificeName = "Archon's Sacrifice";

// === APOTHEOSIS INSCRIPTIONS ===

// Apotheosis Strike - 3x damage when invoked, scales with Archon's Sacrifice
export const apotheosisStrikeInscription: Buff = {
  vfx: [enlightenmentVfx],
  name: 'Apotheosis Strike Inscription',
  icon: apotheosisStrikeInscriptionIcon,
  canStack: true,
  buffType: 'Inscription',
  flag: apotheosisFlag,
  stacks: 1,
  stats: undefined,
  tooltip: `When invoked, removed to deal {damage.amount} damage per stack.`,
  triggeredBuffEffects: [
    {
      trigger: 'invokeInscriptions',
      effects: [
        {
          kind: 'damage',
          amount: {
            value: 7.5,
            stat: 'power',
            scaling: 'stacks',
            eqn: `1 + 0.1 * ${flag(archonsSacrificeName)}`,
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
    image: apotheosisStrikeInscriptionIcon,
  },
};

// Apotheosis Ward - 3x barrier/heal when invoked, scales with Archon's Sacrifice
export const apotheosisWardInscription: Buff = {
  vfx: [enlightenmentVfx],
  name: 'Apotheosis Ward Inscription',
  icon: apotheosisWardInscriptionIcon,
  canStack: true,
  buffType: 'Inscription',
  flag: apotheosisFlag,
  stacks: 1,
  stats: undefined,
  tooltip: `When invoked, removed to grant {barrier.amount} barrier and {heal.amount} healing per stack.`,
  triggeredBuffEffects: [
    {
      trigger: 'invokeInscriptions',
      effects: [
        {
          kind: 'barrier',
          amount: {
            value: 4.5,
            stat: 'power',
            scaling: 'stacks',
            eqn: `1 + 0.1 * ${flag(archonsSacrificeName)}`,
          },
        },
        {
          kind: 'heal',
          amount: {
            value: 1.5,
            stat: 'power',
            scaling: 'stacks',
            eqn: `1 + 0.1 * ${flag(archonsSacrificeName)}`,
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
    image: apotheosisWardInscriptionIcon,
  },
};

// Apotheosis Hex - 3x Jadebane Weakness when invoked, scales with Archon's Sacrifice
export const apotheosisHexInscription: Buff = {
  vfx: [enlightenmentVfx],
  name: 'Apotheosis Hex Inscription',
  icon: apotheosisHexInscriptionIcon,
  canStack: true,
  buffType: 'Inscription',
  flag: apotheosisFlag,
  stacks: 1,
  stats: undefined,
  tooltip: `When invoked, removed to inflict <num>3</num> stacks of <name>Jadebane Weakness</name> per stack.`,
  triggeredBuffEffects: [
    {
      trigger: 'invokeInscriptions',
      effects: [
        {
          kind: 'buffTarget',
          buff: jadebaneWeakness,
          amount: {
            value: 3,
            stat: undefined,
            scaling: 'stacks',
            eqn: `1 + 0.1 * ${flag(archonsSacrificeName)}`,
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
    image: apotheosisHexInscriptionIcon,
  },
};

// Apotheosis Deathmark - Scales with missing health (damage taken)
export const apotheosisDeathmarkInscription: Buff = {
  vfx: [deathmarkVfx],
  vfxState: deathmarkState,
  name: 'Apotheosis Deathmark Inscription',
  icon: apotheosisDeathmarkInscriptionIcon,
  canStack: true,
  buffType: 'Inscription',
  flag: apotheosisFlag,
  stacks: 1,
  stats: undefined,
  tooltip: `When invoked, removed to deal up to {damage.amount} damage per stack. Deals more damage at low health.`,
  triggeredBuffEffects: [
    {
      trigger: 'invokeInscriptions',
      effects: [
        {
          kind: 'damage',
          amount: {
            value: 7.5,
            stat: 'power',
            scaling: 'stacks',
            eqn: `(1 + 5 * (1 - hp / maxhp)) / 6 * (1 + 0.1 * ${flag(archonsSacrificeName)})`,
          },
        },
        {
          kind: 'negate',
        },
      ],
    },
  ],
};

// === BUFFS ===

// Sanguine Wrath - Passive that deals damage when you lose HP
export const sanguineWrath: Buff = {
  vfx: [bloodVfx],
  name: 'Sanguine Wrath',
  icon: image,
  canStack: false,
  stacks: 1,
  stats: undefined,
  tooltip: 'When you lose health, deal {damage.amount} damage per <num>1%</num> health lost.',
  triggeredBuffEffects: [
    {
      trigger: 'takeDamage',
      effects: [
        {
          kind: 'damage',
          amount: {
            value: 0.5,
            stat: 'power',
            eqn: 'floor(damage / (maxhp * 0.01))',
          },
        },
      ],
    },
  ],
};

// Archon's Sacrifice - Trade max HP for stronger Apotheosis invokes
export const archonsSacrifice: Buff = {
  name: archonsSacrificeName,
  icon: archonsSacrificeIcon,
  canStack: true,
  stacks: 1,
  stats: {
    maxhp: {
      value: -0.11,
      stat: 'maxhp',
      scaling: 'stacks',
    },
  },
  tooltip:
    'Your <name>Apotheosis</name> inscriptions are <num>10%</num> more effective when invoked per stack.',
};

// Transcendent Ascension - Auto-converts inscriptions at round end
export const transcendentAscension: Buff = {
  name: 'Transcendent Ascension',
  icon: transcendentAscensionIcon,
  canStack: true,
  stacks: 1,
  stats: undefined,
  tooltip:
    'At the end of each round, convert <num>1</num> of each base <name>Inscription</name> to <name>Forbidden</name> and <num>1</num> of each <name>Forbidden Inscription</name> to <name>Apotheosis</name>. Then lose a stack.',
  onRoundEffects: [
    // Convert Forbidden -> Apotheosis
    {
      kind: 'convertSelf',
      source: forbiddenStrikeInscription,
      target: apotheosisStrikeInscription,
      amount: { value: 1, stat: undefined },
    },
    {
      kind: 'convertSelf',
      source: forbiddenWardInscription,
      target: apotheosisWardInscription,
      amount: { value: 1, stat: undefined },
    },
    {
      kind: 'convertSelf',
      source: forbiddenHexInscription,
      target: apotheosisHexInscription,
      amount: { value: 1, stat: undefined },
    },
    // Convert base -> Forbidden
    {
      kind: 'convertSelf',
      source: strikeInscription,
      target: forbiddenStrikeInscription,
      amount: { value: 1, stat: undefined },
    },
    {
      kind: 'convertSelf',
      source: wardInscription,
      target: forbiddenWardInscription,
      amount: { value: 1, stat: undefined },
    },
    {
      kind: 'convertSelf',
      source: hexInscription,
      target: forbiddenHexInscription,
      amount: { value: 1, stat: undefined },
    },

    // Lose a stack
    {
      kind: 'add',
      amount: {
        value: -1,
        stat: undefined,
      },
    },
  ],
};

// === TECHNIQUES ===

// 1. Inscribe Apotheosis Strike
export const inscribeApotheosisStrike: Technique = {
  name: 'Inscribe Apotheosis Strike',
  icon: apotheosisStrikeInscriptionIcon,
  type: 'none',
  noneType: 'Scholar',
  realm: 'coreFormation',
  tooltip: `Lose <num>12%</num> health as <name>True Damage</name>. Create <num>1</num> <name>Apotheosis Strike Inscription</name>.`,
  effects: [
    {
      kind: 'damageSelf',
      amount: { value: 0.12, stat: 'maxhp' },
      damageType: 'true',
    },
    {
      kind: 'buffSelf',
      buff: apotheosisStrikeInscription,
      amount: { value: 1, stat: undefined },
    },
  ],
};

// 2. Inscribe Apotheosis Ward
export const inscribeApotheosisWard: Technique = {
  name: 'Inscribe Apotheosis Ward',
  icon: apotheosisWardInscriptionIcon,
  type: 'none',
  noneType: 'Scholar',
  realm: 'coreFormation',
  tooltip: `Lose <num>12%</num> health as <name>True Damage</name>. Create <num>1</num> <name>Apotheosis Ward Inscription</name>.`,
  effects: [
    {
      kind: 'damageSelf',
      amount: { value: 0.12, stat: 'maxhp' },
      damageType: 'true',
    },
    {
      kind: 'buffSelf',
      buff: apotheosisWardInscription,
      amount: { value: 1, stat: undefined },
    },
  ],
};

// 3. Activate Transcendent Ascension
export const activateTranscendentAscension: Technique = {
  name: 'Transcendent Ascension',
  icon: transcendentAscensionIcon,
  type: 'none',
  noneType: 'Scholar',
  realm: 'coreFormation',
  effects: [
    {
      kind: 'buffSelf',
      buff: transcendentAscension,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
};

// 4. Archon's Sacrifice
export const activateArchonsSacrifice: Technique = {
  name: "Archon's Sacrifice",
  icon: archonsSacrificeIcon,
  type: 'none',
  noneType: 'Scholar',
  realm: 'coreFormation',
  effects: [
    {
      kind: 'buffSelf',
      buff: archonsSacrifice,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

// 5. Inscribe Apotheosis Deathmark - Inscription that scales with missing health
export const inscribeApotheosisDeathmark: Technique = {
  name: 'Inscribe Apotheosis Deathmark',
  icon: apotheosisDeathmarkInscriptionIcon,
  type: 'none',
  noneType: 'Scholar',
  realm: 'coreFormation',
  tooltip: `Create <num>1</num> <name>Apotheosis Deathmark Inscription</name>, plus <num>1</num> more per <num>30%</num> missing health.`,
  effects: [
    {
      kind: 'buffSelf',
      buff: apotheosisDeathmarkInscription,
      amount: {
        value: 1,
        stat: undefined,
        eqn: `1 + floor((1 - hp / maxhp) / 0.3)`,
      },
    },
  ],
};

// === LIFEFORM ===

export const sanguineArchon: LifeForm = {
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
  role: 'Sanguine Archon',
  species: 'Kingxue',
  image,

  portrait,
  hitImage: { image: hitImage },
  offensiveImage: { image: offensiveImage },
  defensiveImage: { image: defensiveImage },
  utilityImage: { image: utilityImage },
  aggressiveImage: { image: aggressiveImage },
  supportImage: { image: supportImage },
  realm: 'coreFormation',
  buffs: [sanguineWrath],
  techniques: [
    inscribeApotheosisStrike,
    inscribeApotheosisWard,
    activateTranscendentAscension,
    activateArchonsSacrifice,
    inscribeApotheosisDeathmark,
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
      essence: prideEssence.name,
      amount: 18,
    },
  ],
};
