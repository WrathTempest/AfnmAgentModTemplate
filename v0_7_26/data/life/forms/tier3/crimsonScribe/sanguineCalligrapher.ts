import { LifeForm } from '../../../../../types/life';
import { Buff } from '../../../../../types/buff';
import { Technique } from '../../../../../types/technique';

import image from '../../../../../assets/life/sanguineCalligrapher.png';
import portrait from '../../../../../assets/life/sanguineCalligrapherPortrait.png';
import maleImage from '../../../../../assets/life/sanguineCalligrapher-t4-male.png';
import malePortrait from '../../../../../assets/life/sanguineCalligrapher-t4-malePortrait.png';
import maleHitImage from '../../../../../assets/life/sanguineCalligrapher-t4-male-hit.png';
import maleOffensiveImage from '../../../../../assets/life/sanguineCalligrapher-t4-male-offensive.png';
import maleSupportImage from '../../../../../assets/life/sanguineCalligrapher-t4-male-support.png';
import femaleImage from '../../../../../assets/life/sanguineCalligrapher-t4-female.png';
import femalePortrait from '../../../../../assets/life/sanguineCalligrapher-t4-femalePortrait.png';
import femaleHitImage from '../../../../../assets/life/sanguineCalligrapher-t4-female-hit.png';
import femaleOffensiveImage from '../../../../../assets/life/sanguineCalligrapher-t4-female-offensive.png';
import femaleSupportImage from '../../../../../assets/life/sanguineCalligrapher-t4-female-support.png';
import hitImage from '../../../../../assets/life/sanguineCalligrapher-hit.png';
import offensiveImage from '../../../../../assets/life/sanguineCalligrapher-offensive.png';
import defensiveImage from '../../../../../assets/life/sanguineCalligrapher-defensive.png';
import utilityImage from '../../../../../assets/life/sanguineCalligrapher-utility.png';
import aggressiveImage from '../../../../../assets/life/sanguineCalligrapher-aggressive.png';
import supportImage from '../../../../../assets/life/sanguineCalligrapher-support.png';

// Import from tier 1 and tier 2
import { empoweredBrush } from '../../tier1/enlightened';
import {
  forbiddenStrikeInscription,
  forbiddenWardInscription,
  forbiddenFlag,
  crimsonScribe,
} from '../../tier2/enlightened/crimsonScribe';

// Placeholder icons
import crimsonStrokeIcon from '../../../../../assets/techniques/scholar/CrimsonStroke.png';
import wardingGlyphIcon from '../../../../../assets/techniques/scholar/WardingGlyph.png';
import inkBindingIcon from '../../../../../assets/techniques/scholar/InkBinding.png';
import sanguineFlowIcon from '../../../../../assets/techniques/scholar/SanguineFlow.png';
import crimsonMasteryIcon from '../../../../../assets/techniques/scholar/CrimsonMastery.png';
import { growthEssence } from '../../../essence/growthEssence';
import { pulseEssence } from '../../../essence/pulseEssence';

// ============================================================================
// SANGUINE CALLIGRAPHER - BRUSH SPENDING SPECIALIST
// Uses Empowered Brush as a resource to draw forbidden inscriptions.
// Techniques cost brush and interact with inscription mechanics.
// ============================================================================

// === BUFFS ===

// Sanguine Flow - When you take damage, pay HP to gain Empowered Brush
export const sanguineFlow: Buff = {
  name: 'Sanguine Flow',
  icon: sanguineFlowIcon,
  canStack: true,
  stacks: 1,
  stats: undefined,
  tooltip:
    'When you take damage to your health, lose <num>5%</num> health as <name>True Damage</name> and gain <num>2</num> <name>Empowered Brush</name>. At the end of each round lose a stack.',
  onRoundEffects: [
    {
      kind: 'add',
      amount: {
        value: -1,
        stat: undefined,
      },
    },
  ],
  triggeredBuffEffects: [
    {
      trigger: 'takeDamage',
      effects: [
        {
          kind: 'damageSelf',
          amount: { value: 0.05, stat: 'maxhp' },
          damageType: 'true',
        },
        {
          kind: 'buffSelf',
          buff: empoweredBrush,
          amount: {
            value: 2,
            stat: undefined,
          },
        },
      ],
    },
  ],
};

// Crimson Mastery - When you create a Forbidden inscription, pay HP to create extra
export const crimsonMastery: Buff = {
  name: 'Crimson Mastery',
  icon: crimsonMasteryIcon,
  canStack: true,
  stacks: 1,
  stats: undefined,
  tooltip:
    'When you create a <name>Forbidden</name> inscription, lose <num>5%</num> health as <name>True Damage</name> and create <num>1</num> additional stack. At the end of each round lose a stack.',
  onRoundEffects: [
    {
      kind: 'add',
      amount: {
        value: -1,
        stat: undefined,
      },
    },
  ],
  buffAmplifierEffects: [
    {
      target: forbiddenFlag,
      modifier: { kind: 'add', value: 1 },
      effects: [
        {
          kind: 'damageSelf',
          amount: { value: 0.05, stat: 'maxhp' },
          damageType: 'true',
        },
      ],
    },
  ],
};

// Crimson Artistry - Passive that grants Empowered Brush based on Forbidden inscriptions
export const crimsonArtistry: Buff = {
  name: 'Crimson Artistry',
  icon: image,
  canStack: false,
  stacks: 1,
  stats: undefined,
  tooltip:
    'At the start of each round, gain <num>1</num> <name>Empowered Brush</name> per unique <name>Forbidden</name> inscription.',
  onRoundStartEffects: [
    {
      kind: 'buffSelf',
      buff: empoweredBrush,
      amount: {
        value: 1,
        stat: undefined,
        scaling: 'unique_' + forbiddenFlag,
      },
    },
  ],
};

// === TECHNIQUES ===

// 1. Crimson Stroke - Cost 2 Brush. Create Forbidden Strike. Bonus damage if have Ward.
export const crimsonStroke: Technique = {
  name: 'Crimson Stroke',
  icon: crimsonStrokeIcon,
  type: 'none',
  noneType: 'Scholar',
  realm: 'coreFormation',
  costs: [
    {
      buff: empoweredBrush,
      amount: 2,
    },
  ],
  tooltip: `Create <num>1</num> <name>Forbidden Strike Inscription</name>. If you have a <name>Forbidden Ward Inscription</name>, also deal {damage.amount} damage.`,
  effects: [
    {
      kind: 'buffSelf',
      buff: forbiddenStrikeInscription,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'damage',
      condition: {
        kind: 'buff',
        buff: forbiddenWardInscription,
        count: 1,
        mode: 'more',
      },
      amount: {
        value: 1.5,
        stat: 'power',
      },
    },
  ],
};

// 2. Warding Glyph - Cost 2 Brush. Create Forbidden Ward. Bonus barrier if have Strike.
export const wardingGlyph: Technique = {
  name: 'Warding Glyph',
  icon: wardingGlyphIcon,
  type: 'none',
  noneType: 'Scholar',
  realm: 'coreFormation',
  costs: [
    {
      buff: empoweredBrush,
      amount: 2,
    },
  ],
  tooltip: `Create <num>1</num> <name>Forbidden Ward Inscription</name>. If you have a <name>Forbidden Strike Inscription</name>, also gain {barrier.amount} barrier.`,
  effects: [
    {
      kind: 'buffSelf',
      buff: forbiddenWardInscription,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'barrier',
      condition: {
        kind: 'buff',
        buff: forbiddenStrikeInscription,
        count: 1,
        mode: 'more',
      },
      amount: {
        value: 1.5,
        stat: 'power',
      },
    },
  ],
};

// 3. Ink Binding - Cost 3 Brush. Add 1 stack to all Forbidden inscriptions.
export const inkBinding: Technique = {
  name: 'Ink Binding',
  icon: inkBindingIcon,
  type: 'none',
  noneType: 'Scholar',
  realm: 'coreFormation',
  costs: [
    {
      buff: empoweredBrush,
      amount: 3,
    },
  ],
  tooltip: `Add <num>1</num> stack to all <name>Forbidden</name> inscriptions.`,
  effects: [
    {
      kind: 'modifyBuffGroup',
      group: forbiddenFlag,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

// 4. Activate Sanguine Flow - Gain Sanguine Flow buff
export const activateSanguineFlow: Technique = {
  name: 'Activate Sanguine Flow',
  icon: sanguineFlowIcon,
  type: 'none',
  noneType: 'Scholar',
  realm: 'coreFormation',
  effects: [
    {
      kind: 'buffSelf',
      buff: sanguineFlow,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
};

// 5. Crimson Mastery - Gain Crimson Mastery buff
export const activateCrimsonMastery: Technique = {
  name: 'Crimson Mastery',
  icon: crimsonMasteryIcon,
  type: 'none',
  noneType: 'Scholar',
  realm: 'coreFormation',
  effects: [
    {
      kind: 'buffSelf',
      buff: crimsonMastery,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
};

// === LIFEFORM ===

export const sanguineCalligrapher: LifeForm = {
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
  role: 'Sanguine Calligrapher',
  species: 'Bloodfa',
  image,

  portrait,
  hitImage: { image: hitImage },
  offensiveImage: { image: offensiveImage },
  defensiveImage: { image: defensiveImage },
  utilityImage: { image: utilityImage },
  aggressiveImage: { image: aggressiveImage },
  supportImage: { image: supportImage },
  realm: 'coreFormation',
  buffs: [crimsonArtistry],
  techniques: [
    crimsonStroke,
    wardingGlyph,
    inkBinding,
    activateSanguineFlow,
    activateCrimsonMastery,
  ],
  parentSpecies: crimsonScribe.species,
  unlockCost: [
    {
      essence: growthEssence.name,
      amount: 30,
    },
    {
      essence: pulseEssence.name,
      amount: 25,
    },
  ],
};
