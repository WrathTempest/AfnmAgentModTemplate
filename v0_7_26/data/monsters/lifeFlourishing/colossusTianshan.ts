import { lifeFragment } from '../../items/treasure/lifeFragment';
import { peaksVfx } from '../../vfx/signatures/gapProfiles';
// Archetype: Mirror / Conversion.
// Concept: A massive Tianshan that turns the player's mounting weakness
// against them. Where Apex just stacks Crushing Pressure forever and
// Monolith shifts forms at low HP, the Colossus has Mountain Reclamation:
// a technique that consumes the player's Pressure stacks and converts
// each one into a new Orbiting Peak for the Colossus. The longer the
// player carries Pressure, the bigger the Reclamation payoff.
// Counterplay: do not let Pressure climb high before Reclamation fires.
// Disruption damage that ignores the Peaks shell remains effective.
import { EnemyEntity } from '../../../types/entity';
import { Buff } from '../../../types/buff';
import { Technique } from '../../../types/technique';
import { flag } from '../../../util/flag';

import image from '../../../assets/monster/colossusTianshan.png';
import defensiveImage from '../../../assets/monster/colossusTianshan-defensive.png';
import offensiveImage from '../../../assets/monster/colossusTianshan-offensive.png';
import hitImage from '../../../assets/monster/colossusTianshan-hit.png';

import orbitingPeakIcon from '../../../assets/monster/techniques/rock.png';
import gravityWellIcon from '../../../assets/monster/techniques/buff3.png';
import stoneBarrierIcon from '../../../assets/monster/techniques/block2.png';
import crushingPressureIcon from '../../../assets/monster/techniques/buff5.png';
import earthSpikeIcon from '../../../assets/monster/techniques/attack1.png';
import seismicWaveIcon from '../../../assets/monster/techniques/attack2.png';
import mountainCrashIcon from '../../../assets/monster/techniques/attackBig3.png';
import celestialForceIcon from '../../../assets/monster/techniques/attackBig4.png';
import reclamationIcon from '../../../assets/monster/techniques/buff9.png';
import { vividBone } from '../../items/material/bone';
import { vividScale } from '../../items/material/scale';
import { colossusStoneHeart } from '../../items/material/colossusStoneHeart';
import { spiritCoreMap } from '../../items/material/spiritCore';

const orbitingPeaks: Buff = {
  name: 'Orbiting Peaks',
  icon: orbitingPeakIcon,
  canStack: true,
  stats: {
    protection: { value: 15, stat: undefined, scaling: 'stacks' },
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
      value: 0.02,
      stat: 'power',
      scaling: 'stacks',
      max: { value: 5, stat: 'power' },
    },
  },
  stacks: 1,
};

const crushingPressure: Buff = {
  name: 'Crushing Pressure',
  icon: crushingPressureIcon,
  canStack: true,
  stats: {
    weakness: { value: 10, stat: undefined, scaling: 'stacks' },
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
    { kind: 'barrier', amount: { value: 2.5, stat: 'power' } },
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
  effects: [{ kind: 'damage', amount: { value: 1.5, stat: 'power' } }],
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
  effects: [{ kind: 'damage', amount: { value: 4.5, stat: 'power' } }],
};

// Colossus signature: converts player Pressure stacks 1-for-1 into self Peaks.
const mountainReclamation: Technique = {
  name: 'Mountain Reclamation',
  icon: reclamationIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: orbitingPeaks,
      amount: { value: 1, stat: undefined, scaling: crushingPressure.name },
    },
    {
      kind: 'consumeTarget',
      buff: crushingPressure,
      amount: { value: 1, stat: undefined, scaling: crushingPressure.name },
    },
  ],
};

// Colossus signature: Peaks consume payoff.
const convergingPeaks: Technique = {
  vfx: [peaksVfx],
  name: 'Converging Peaks',
  icon: celestialForceIcon,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 1, stat: 'power', scaling: orbitingPeaks.name } },
    {
      kind: 'consumeSelf',
      buff: orbitingPeaks,
      amount: { value: 1, stat: undefined, scaling: orbitingPeaks.name },
    },
  ],
};

export const colossusTianshan: EnemyEntity = {
  name: 'Colossus Tianshan',
  image,
  defensiveImage: { image: defensiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 2.4,
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard',
  battleLength: 'verylong',
  stances: [
    {
      name: 'Colossus Ascension',
      techniques: [
        summonPeak,
        stoneFortification,
        gravityIntensification,
        summonPeak,
        crushingWeight,
        stoneFortification,
        gravityIntensification,
        summonPeak,
      ],
    },
    {
      name: 'Colossus Dominion',
      techniques: [
        crushingWeight,
        earthSpike,
        stonePulse,
        crushingWeight,
        earthSpike,
        stonePulse,
        crushingWeight,
        earthSpike,
      ],
    },
    {
      name: 'Colossus Reclamation',
      techniques: [
        crushingWeight,
        earthSpike,
        crushingWeight,
        stonePulse,
        crushingWeight,
        earthSpike,
        mountainReclamation,
        convergingPeaks,
      ],
    },
    {
      name: 'Colossus Cataclysm',
      techniques: [
        earthSpike,
        mountainCrash,
        crushingWeight,
        mountainReclamation,
        earthSpike,
        mountainCrash,
        convergingPeaks,
        mountainCrash,
      ],
    },
  ],
  stanceRotation: [
    { kind: 'single', stance: 'Colossus Ascension' },
    { kind: 'single', stance: 'Colossus Dominion' },
    { kind: 'single', stance: 'Colossus Reclamation' },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      condition: `${flag(crushingPressure.name)} >= 8 || hp < maxhp*0.25`,
      stance: 'Colossus Cataclysm',
      repeatable: true,
    },
    {
      kind: 'single',
      condition: 'hp < maxhp*0.55',
      stance: 'Colossus Reclamation',
      repeatable: true,
    },
  ],
  drops: [
    { item: spiritCoreMap.lifeFlourishing, amount: 1, chance: 1 },
    { item: vividBone, amount: 3, chance: 1 },
    { item: vividScale, amount: 3, chance: 1 },
    { item: colossusStoneHeart, amount: 1, chance: 1 },
    { item: lifeFragment, amount: 1, chance: 0.5 },
  ],
};
