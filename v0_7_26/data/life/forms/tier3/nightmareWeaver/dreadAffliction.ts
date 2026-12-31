import { LifeForm } from '../../../../../types/life';
import { Buff } from '../../../../../types/buff';
import { Technique } from '../../../../../types/technique';
import { flag } from '../../../../../util/flag';

import image from '../../../../../assets/life/dreadAffliction.png';
import portrait from '../../../../../assets/life/dreadAfflictionPortrait.png';
import maleImage from '../../../../../assets/life/dreadAffliction-t4-male.png';
import malePortrait from '../../../../../assets/life/dreadAffliction-t4-malePortrait.png';
import maleHitImage from '../../../../../assets/life/dreadAffliction-t4-male-hit.png';
import maleOffensiveImage from '../../../../../assets/life/dreadAffliction-t4-male-offensive.png';
import maleSupportImage from '../../../../../assets/life/dreadAffliction-t4-male-support.png';
import femaleImage from '../../../../../assets/life/dreadAffliction-t4-female.png';
import femalePortrait from '../../../../../assets/life/dreadAffliction-t4-femalePortrait.png';
import femaleHitImage from '../../../../../assets/life/dreadAffliction-t4-female-hit.png';
import femaleOffensiveImage from '../../../../../assets/life/dreadAffliction-t4-female-offensive.png';
import femaleSupportImage from '../../../../../assets/life/dreadAffliction-t4-female-support.png';
import hitImage from '../../../../../assets/life/dreadAffliction-hit.png';
import offensiveImage from '../../../../../assets/life/dreadAffliction-offensive.png';
import defensiveImage from '../../../../../assets/life/dreadAffliction-defensive.png';
import utilityImage from '../../../../../assets/life/dreadAffliction-utility.png';
import aggressiveImage from '../../../../../assets/life/dreadAffliction-aggressive.png';
import supportImage from '../../../../../assets/life/dreadAffliction-support.png';

// Import base buffs from earlier tiers
import {
  nightmareLayer,
  nightmareLayerGainedTrigger,
  nightmareBuffType,
  nightmareWeaver,
} from '../../tier2/illusionist/nightmareWeaver';

// Placeholder icons
import anguishIcon from '../../../../../assets/techniques/illusion/Anguish.png';
import spiralSufferingIcon from '../../../../../assets/techniques/illusion/SpiralofSuffering.png';
import weaveTormentIcon from '../../../../../assets/techniques/illusion/WeaveTorment.png';
import afflictingStrikeIcon from '../../../../../assets/techniques/illusion/AfflictingStrike.png';
import sufferingEchoIcon from '../../../../../assets/techniques/illusion/SufferingEcho.png';
import madnessIcon from '../../../../../assets/techniques/illusion/Madness.png';
import { breathEssence } from '../../../essence/breathEssence';
import { sorrowEssence } from '../../../essence/sorrowEssence';

// ============================================================================
// DREAD AFFLICTION - MULTI-DEBUFF SPECIALIST
// Expands beyond Terror to apply multiple debuffs that stack and compound.
// Anguish deals damage over time, creating a web of torment that cripples
// enemies through accumulated afflictions.
// ============================================================================

// Anguish - DoT debuff that deals damage each round
export const anguish: Buff = {
  name: 'Anguish',
  icon: anguishIcon,
  buffType: nightmareBuffType,
  canStack: true,
  stacks: 1,
  stats: undefined,
  onRoundEffects: [
    {
      kind: 'damageSelf',
      amount: {
        value: 0.3,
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

// Curse Cascade - Passive that applies Anguish when applying Terror
export const curseCascade: Buff = {
  name: 'Curse Cascade',
  icon: image,
  canStack: false,
  stacks: 1,
  stats: undefined,
  tooltip:
    'When you gain <name>Nightmare Layers</name>, also inflict <num>1</num> <name>Anguish</name> to the enemy.',
  triggeredBuffEffects: [
    {
      trigger: nightmareLayerGainedTrigger,
      effects: [
        {
          kind: 'buffTarget',
          buff: anguish,
          amount: {
            value: 1,
            stat: undefined,
          },
        },
      ],
    },
  ],
};

// Madness - Nightmare debuff that damages enemy when they act
export const madness: Buff = {
  name: 'Madness',
  icon: madnessIcon,
  buffType: nightmareBuffType,
  canStack: true,
  stacks: 1,
  stats: undefined,
  tooltip:
    'Each time you deal damage take {damageSelf.amount} damage per stack. At the end of each round lose a stack.',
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
      trigger: 'damageHp',
      effects: [
        {
          kind: 'damageSelf',
          amount: {
            value: 0.05,
            stat: 'power',
            scaling: 'stacks',
          },
        },
      ],
    },
  ],
};

// Suffering Echo - Buff that makes Anguish deal damage again this round
const sufferingEchoBuff: Buff = {
  name: 'Suffering Echo',
  icon: sufferingEchoIcon,
  canStack: true,
  stacks: 1,
  stats: undefined,
  tooltip: 'Doubles the <name>Anguish</name> damage. At the end of each round lose a stack.',
  onRoundEffects: [
    {
      kind: 'damage',
      amount: {
        value: 0.3,
        stat: 'power',
        eqn: `target.${anguish.name}`,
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
  priority: 1,
};

// === TECHNIQUES ===

// 1. Spiral of Suffering - Layers scale with enemy debuffs
export const spiralOfSuffering: Technique = {
  name: 'Spiral of Suffering',
  icon: spiralSufferingIcon,
  type: 'none',
  noneType: 'Illusion',
  realm: 'coreFormation',
  tooltip: `Gain <num>1</num> <name>Nightmare Layer</name> per <num>3</num> <name>Nightmare</name> stacks on the enemy.`,
  effects: [
    {
      kind: 'buffSelf',
      buff: nightmareLayer,
      amount: {
        value: 0.3,
        stat: undefined,
        eqn: `target.${flag(nightmareBuffType)}`,
      },
      triggerKey: nightmareLayerGainedTrigger,
    },
  ],
};

// 2. Weave Torment - Apply 1 stack of each Nightmare type already on enemy
export const weaveTorment: Technique = {
  name: 'Weave Torment',
  icon: weaveTormentIcon,
  type: 'none',
  noneType: 'Illusion',
  realm: 'coreFormation',
  tooltip: `Deal {damage.amount} damage. Inflict <num>1</num> stack of each <name>Nightmare</name> type currently on the enemy.`,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.8,
        stat: 'power',
      },
    },
    {
      kind: 'modifyBuffGroup',
      onTarget: true,
      group: nightmareBuffType,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

// 3. Afflicting Strike - Damage per unique nightmare type
export const afflictingStrike: Technique = {
  name: 'Afflicting Strike',
  icon: afflictingStrikeIcon,
  type: 'none',
  noneType: 'Illusion',
  realm: 'coreFormation',
  tooltip: `Deal {damage.amount} damage per unique <name>Nightmare</name> type on the enemy.`,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.5,
        stat: 'power',
        eqn: `target.unique_${flag(nightmareBuffType)}`,
      },
    },
  ],
};

// 4. Curse Convergence - Make Anguish trigger twice this round
export const curseConvergence: Technique = {
  name: 'Curse Convergence',
  icon: sufferingEchoIcon,
  type: 'none',
  noneType: 'Illusion',
  realm: 'coreFormation',
  effects: [
    {
      kind: 'buffSelf',
      buff: sufferingEchoBuff,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
};

// 5. Descent into Madness - Apply the new Madness nightmare
export const descentIntoMadness: Technique = {
  name: 'Descent into Madness',
  icon: madnessIcon,
  type: 'none',
  noneType: 'Illusion',
  realm: 'coreFormation',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.5,
        stat: 'power',
      },
    },
    {
      kind: 'buffTarget',
      buff: madness,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
};

// === LIFEFORM ===

export const dreadAffliction: LifeForm = {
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
  role: 'Dread Affliction',
  species: 'Dremobane',
  image,

  portrait,
  hitImage: { image: hitImage },
  offensiveImage: { image: offensiveImage },
  defensiveImage: { image: defensiveImage },
  utilityImage: { image: utilityImage },
  aggressiveImage: { image: aggressiveImage },
  supportImage: { image: supportImage },
  realm: 'coreFormation',
  buffs: [curseCascade],
  techniques: [
    spiralOfSuffering,
    weaveTorment,
    afflictingStrike,
    curseConvergence,
    descentIntoMadness,
  ],
  parentSpecies: nightmareWeaver.species,
  unlockCost: [
    {
      essence: breathEssence.name,
      amount: 30,
    },
    {
      essence: sorrowEssence.name,
      amount: 25,
    },
  ],
};
