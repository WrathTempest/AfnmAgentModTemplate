import { lifeFragment } from '../../items/treasure/lifeFragment';
// Archetype: HP Phase Shift + Lockpicker (boss form).
// Concept: The eldest Tianshan. Where Apex grinds with Pressure and
// Colossus mirrors Pressure into Peaks, the Monolith reaches lower:
// at 40% HP it begins layering Primordial Weight on the player. A
// vulnerability debuff with no decay, accompanied by a Mountain Descent
// finisher that consumes everything for one shattering hit.
// Counterplay: arrive at 40% HP with barrier and cleanse-equivalents
// stacked. Outrace the Descent burst, or weather Primordial Weight by
// keeping incoming-damage reduction high.
import { EnemyEntity } from '../../../types/entity';
import { Buff } from '../../../types/buff';
import { Technique } from '../../../types/technique';
import { flag } from '../../../util/flag';

import image from '../../../assets/monster/monolithTianshan.png';
import defensiveImage from '../../../assets/monster/monolithTianshan-defensive.png';
import offensiveImage from '../../../assets/monster/monolithTianshan-offensive.png';
import hitImage from '../../../assets/monster/monolithTianshan-hit.png';

import orbitingPeakIcon from '../../../assets/monster/techniques/rock.png';
import gravityWellIcon from '../../../assets/monster/techniques/buff3.png';
import stoneBarrierIcon from '../../../assets/monster/techniques/block2.png';
import crushingPressureIcon from '../../../assets/monster/techniques/buff5.png';
import earthSpikeIcon from '../../../assets/monster/techniques/attack1.png';
import seismicWaveIcon from '../../../assets/monster/techniques/attack2.png';
import mountainCrashIcon from '../../../assets/monster/techniques/attackBig3.png';
import celestialForceIcon from '../../../assets/monster/techniques/attackBig4.png';
import { vividBone } from '../../items/material/bone';
import { vividScale } from '../../items/material/scale';
import { monolithPrimeHeart } from '../../items/material/monolithPrimeHeart';
import { spiritCoreMap } from '../../items/material/spiritCore';

const orbitingPeaks: Buff = {
  name: 'Orbiting Peaks',
  icon: orbitingPeakIcon,
  canStack: true,
  stats: {
    protection: { value: 20, stat: undefined, scaling: 'stacks' },
  },
  stacks: 1,
  combatImage: {
    image: orbitingPeakIcon,
    position: 'arc',
    baseScale: 0.3,
    stacksScale: 0.02,
    maxScale: 0.5,
  },
};

const gravityMastery: Buff = {
  name: 'Gravity Mastery',
  icon: gravityWellIcon,
  canStack: true,
  stats: {
    power: {
      value: 0.05,
      stat: 'power',
      scaling: 'stacks',
      max: { value: 1.0, stat: 'power' },
    },
  },
  stacks: 1,
};

const crushingPressure: Buff = {
  name: 'Crushing Pressure',
  icon: crushingPressureIcon,
  canStack: true,
  stats: {
    weakness: { value: 15, stat: undefined, scaling: 'stacks' },
  },
  stacks: 1,
};

// THING for Monolith: phase-2 vulnerability debuff that does not decay.
const primordialWeight: Buff = {
  name: 'Primordial Weight',
  icon: celestialForceIcon,
  canStack: true,
  stats: {
    vulnerability: { value: 20, stat: undefined, scaling: 'stacks' },
  },
  stacks: 1,
};

const gravityIntensification: Technique = {
  name: 'Gravity Intensification',
  icon: gravityWellIcon,
  type: 'none',
  effects: [{ kind: 'buffSelf', buff: gravityMastery, amount: { value: 1, stat: undefined } }],
};

const crushingWeight: Technique = {
  name: 'Crushing Weight',
  icon: crushingPressureIcon,
  type: 'none',
  effects: [{ kind: 'buffTarget', buff: crushingPressure, amount: { value: 2, stat: undefined } }],
};

const stoneFortification: Technique = {
  name: 'Stone Fortification',
  icon: stoneBarrierIcon,
  type: 'none',
  effects: [
    { kind: 'barrier', amount: { value: 3.0, stat: 'power' } },
    { kind: 'buffSelf', buff: orbitingPeaks, amount: { value: 1, stat: undefined } },
  ],
};

const summonPeak: Technique = {
  name: 'Summon Peak',
  icon: orbitingPeakIcon,
  type: 'none',
  effects: [{ kind: 'buffSelf', buff: orbitingPeaks, amount: { value: 2, stat: undefined } }],
};

const stonePulse: Technique = {
  name: 'Stone Pulse',
  icon: seismicWaveIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 1.0, stat: 'power' } }],
};

const earthSpike: Technique = {
  name: 'Earth Spike',
  icon: earthSpikeIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 2.5, stat: 'power' } }],
};

const mountainCrash: Technique = {
  name: 'Mountain Crash',
  icon: mountainCrashIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 5.0, stat: 'power' } }],
};

// Monolith signature: applies Primordial Weight stacks each round of Descent.
const applyWeight: Technique = {
  name: 'Primordial Weight',
  icon: celestialForceIcon,
  type: 'none',
  effects: [{ kind: 'buffTarget', buff: primordialWeight, amount: { value: 2, stat: undefined } }],
};

// Monolith signature: Peaks consume payoff (the descent finisher).
const mountainDescent: Technique = {
  name: 'Mountain Descent',
  icon: celestialForceIcon,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 0.6, stat: 'power', scaling: orbitingPeaks.name } },
    {
      kind: 'consumeSelf',
      buff: orbitingPeaks,
      amount: { value: 1, stat: undefined, scaling: orbitingPeaks.name },
    },
  ],
};

export const monolithTianshan: EnemyEntity = {
  name: 'Monolith Tianshan',
  image,
  defensiveImage: { image: defensiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 2.5,
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard++++',
  battleLength: 'medium',
  stances: [
    {
      name: 'Monolith Ascension',
      techniques: [
        summonPeak,
        stoneFortification,
        gravityIntensification,
        summonPeak,
        stoneFortification,
        gravityIntensification,
        summonPeak,
        stoneFortification,
      ],
    },
    {
      name: 'Monolith Dominion',
      techniques: [
        crushingWeight,
        earthSpike,
        stonePulse,
        crushingWeight,
        earthSpike,
        gravityIntensification,
        crushingWeight,
        earthSpike,
      ],
    },
    {
      name: 'Monolith Descent',
      techniques: [
        applyWeight,
        earthSpike,
        crushingWeight,
        applyWeight,
        earthSpike,
        crushingWeight,
        applyWeight,
        mountainDescent,
      ],
    },
    {
      name: 'Monolith Cataclysm',
      techniques: [
        applyWeight,
        mountainCrash,
        applyWeight,
        earthSpike,
        applyWeight,
        mountainCrash,
        applyWeight,
        mountainDescent,
      ],
    },
  ],
  stanceRotation: [
    { kind: 'single', stance: 'Monolith Ascension' },
    { kind: 'single', stance: 'Monolith Dominion' },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      condition: `${flag(primordialWeight.name)} >= 10 || hp < maxhp*0.2`,
      stance: 'Monolith Cataclysm',
      repeatable: true,
    },
    {
      kind: 'single',
      condition: 'hp < maxhp*0.4',
      stance: 'Monolith Descent',
      repeatable: true,
    },
  ],
  drops: [
    { item: spiritCoreMap.lifeFlourishing, amount: 1, chance: 1 },
    { item: vividBone, amount: 4, chance: 1 },
    { item: vividScale, amount: 4, chance: 1 },
    { item: monolithPrimeHeart, amount: 1, chance: 1 },
    { item: lifeFragment, amount: 1, chance: 0.5 },
  ],
};
