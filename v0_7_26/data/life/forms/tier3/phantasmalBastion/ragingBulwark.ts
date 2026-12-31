import { illusionVfx } from '../../../../vfx/techniques/illusion';
import { LifeForm } from '../../../../../types/life';
import { Buff } from '../../../../../types/buff';
import { Technique } from '../../../../../types/technique';

import image from '../../../../../assets/life/ragingBulwark.png';
import portrait from '../../../../../assets/life/ragingBulwarkPortrait.png';
import maleImage from '../../../../../assets/life/ragingBulwark-t4-male.png';
import malePortrait from '../../../../../assets/life/ragingBulwark-t4-malePortrait.png';
import maleHitImage from '../../../../../assets/life/ragingBulwark-t4-male-hit.png';
import maleOffensiveImage from '../../../../../assets/life/ragingBulwark-t4-male-offensive.png';
import maleSupportImage from '../../../../../assets/life/ragingBulwark-t4-male-support.png';
import femaleImage from '../../../../../assets/life/ragingBulwark-t4-female.png';
import femalePortrait from '../../../../../assets/life/ragingBulwark-t4-femalePortrait.png';
import femaleHitImage from '../../../../../assets/life/ragingBulwark-t4-female-hit.png';
import femaleOffensiveImage from '../../../../../assets/life/ragingBulwark-t4-female-offensive.png';
import femaleSupportImage from '../../../../../assets/life/ragingBulwark-t4-female-support.png';
import hitImage from '../../../../../assets/life/ragingBulwark-hit.png';
import offensiveImage from '../../../../../assets/life/ragingBulwark-offensive.png';
import defensiveImage from '../../../../../assets/life/ragingBulwark-defensive.png';
import utilityImage from '../../../../../assets/life/ragingBulwark-utility.png';
import aggressiveImage from '../../../../../assets/life/ragingBulwark-aggressive.png';
import supportImage from '../../../../../assets/life/ragingBulwark-support.png';

// Import base buffs from earlier tiers
import { mirrored } from '../../tier1/illusionist';
import { fortified, phantasmalBastion } from '../../tier2/illusionist/phantasmalBastion';

// Placeholder icons
import ragingRampartIcon from '../../../../../assets/techniques/illusion/RagingRampart.png';
import bulwarkStrikeIcon from '../../../../../assets/techniques/illusion/BulwarkStrike.png';
import wallEchoIcon from '../../../../../assets/techniques/illusion/WallEcho.png';
import barrierConversionIcon from '../../../../../assets/techniques/illusion/BarrierFury.png';
import ragingFinaleIcon from '../../../../../assets/techniques/illusion/SteadfastBarrier.png';
import { breathEssence } from '../../../essence/breathEssence';
import { scarEssence } from '../../../essence/scarEssence';
import { marrowEssence } from '../../../essence/marrowEssence';

// ============================================================================
// RAGING BULWARK - BARRIER EMPOWERMENT SPECIALIST
// Your barriers make you hit harder. Having barrier grants bonus damage,
// turning defense into devastating offense.
// ============================================================================

// Echoing Resilience - Passive that converts barrier into bonus damage
export const echoingResilience: Buff = {
  vfx: [illusionVfx],
  name: 'Echoing Resilience',
  icon: image,
  canStack: false,
  stacks: 1,
  stats: undefined,
  tooltip:
    'Before each technique, deal {damage.amount} damage, increased by <num>+1%</num> per <num>2%</num> your barrier is filled.',
  beforeTechniqueEffects: [
    {
      kind: 'damage',
      amount: {
        value: 0.15,
        stat: 'power',
        eqn: '1 + 0.5 * (barrier / maxbarrier)',
      },
    },
  ],
};

// Wall Echo - Buff that deals damage when using barrier techniques
// Created by Cascading Walls for offensive-defensive synergy
export const wallEcho: Buff = {
  name: 'Wall Echo',
  icon: wallEchoIcon,
  canStack: true,
  stacks: 1,
  stats: undefined,
  tooltip:
    'When you gain barrier, deal {damage.amount} damage per <name>Fortified</name>. At the end of each round lose a stack.',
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
      trigger: 'use.barrier', // Verified: exists in combat engine
      effects: [
        {
          kind: 'damage',
          amount: {
            value: 0.2,
            stat: 'power',
            scaling: fortified.name,
          },
        },
      ],
    },
  ],
};

// Barrier Fury Buff - Damage boost when barrier is above 50%, decays each round
export const barrierFuryBuff: Buff = {
  name: 'Barrier Fury',
  icon: barrierConversionIcon,
  canStack: true,
  stacks: 1,
  statsTooltip: '<name>Damage Boost</name>: <num>+15%</num> if barrier is over half full',
  stats: {
    damageBoost: {
      value: 15,
      stat: undefined,
      eqn: '(barrier / maxbarrier) >= 0.5 ? 1 : 0',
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

// === TECHNIQUES ===

// 1. Raging Rampart - Big barrier, doubled with Mirrored
export const ragingRampart: Technique = {
  name: 'Raging Rampart',
  icon: ragingRampartIcon,
  type: 'none',
  noneType: 'Illusion',
  realm: 'coreFormation',
  tooltip: `Gain {barrier.amount} barrier, doubled if you have <name>Mirrored</name>.`,
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 1.3,
        stat: 'power',
        eqn: `${mirrored.name} >= 1 ? 2 : 1`,
      },
    },
  ],
};

// 2. Bulwark Strike - Damage that scales with barrier
export const bulwarkStrike: Technique = {
  name: 'Bulwark Strike',
  icon: bulwarkStrikeIcon,
  type: 'none',
  noneType: 'Illusion',
  realm: 'coreFormation',
  tooltip: `Deal {damage.amount} damage plus <num>1%</num> per <num>4%</num> your barrier is filled.`,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.0,
        stat: 'power',
        eqn: '1 + 0.25 * (barrier / maxbarrier)',
      },
    },
  ],
};

// 3. Cascading Walls - Enables offensive-defensive barrier synergy
export const cascadingWalls: Technique = {
  name: 'Cascading Walls',
  icon: wallEchoIcon,
  type: 'none',
  noneType: 'Illusion',
  realm: 'coreFormation',
  effects: [
    {
      kind: 'buffSelf',
      buff: wallEcho,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
};

// 4. Barrier Fury - Grants damage boost buff when barrier is high
export const barrierFury: Technique = {
  name: 'Barrier Fury',
  icon: barrierConversionIcon,
  type: 'none',
  noneType: 'Illusion',
  realm: 'coreFormation',
  effects: [
    {
      kind: 'buffSelf',
      buff: barrierFuryBuff,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
};

// Steadfast Barrier Buff - Grants barrier per technique, decays each round
export const steadfastBarrierBuff: Buff = {
  name: 'Steadfast Barrier',
  icon: ragingFinaleIcon,
  canStack: true,
  stacks: 1,
  stats: undefined,
  afterTechniqueEffects: [
    {
      kind: 'barrier',
      amount: {
        value: 0.5,
        stat: 'power',
      },
    },
  ],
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

// 5. Steadfast Barrier - Grants passive barrier generation
export const steadfastBarrier: Technique = {
  name: 'Steadfast Barrier',
  icon: ragingFinaleIcon,
  type: 'none',
  noneType: 'Illusion',
  realm: 'coreFormation',
  effects: [
    {
      kind: 'buffSelf',
      buff: steadfastBarrierBuff,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
};

// === LIFEFORM ===

export const ragingBulwark: LifeForm = {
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
  role: 'Raging Bulwark',
  species: 'Stormchal',
  image,

  portrait,
  hitImage: { image: hitImage },
  offensiveImage: { image: offensiveImage },
  defensiveImage: { image: defensiveImage },
  utilityImage: { image: utilityImage },
  aggressiveImage: { image: aggressiveImage },
  supportImage: { image: supportImage },
  realm: 'coreFormation',
  buffs: [echoingResilience],
  techniques: [ragingRampart, bulwarkStrike, cascadingWalls, barrierFury, steadfastBarrier],
  parentSpecies: phantasmalBastion.species,
  unlockCost: [
    {
      essence: breathEssence.name,
      amount: 25,
    },
    {
      essence: scarEssence.name,
      amount: 20,
    },
    {
      essence: marrowEssence.name,
      amount: 18,
    },
  ],
};
