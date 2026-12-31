import { lifeFragment } from '../../items/treasure/lifeFragment';
// Archetype: Accumulation Stack (player weakness).
// Concept: The lesser Tianshan still leans on raw mountain weight. Where
// Colossus converts the player's debuff into its own peaks, and Monolith
// shifts forms below low HP, the Apex just keeps stacking Crushing
// Pressure on the player. Weakness never decays, so the longer the fight
// runs the harder it becomes to deal damage.
// Counterplay: burst Apex fast before Pressure climbs past 6 to 8 stacks;
// pre-stack power buffs that outpace the weakness ramp.
import { EnemyEntity } from '../../../types/entity';
import { Buff } from '../../../types/buff';
import { Technique } from '../../../types/technique';

import image from '../../../assets/monster/apexTianshan.png';
import defensiveImage from '../../../assets/monster/apexTianshan-defensive.png';
import offensiveImage from '../../../assets/monster/apexTianshan-offensive.png';
import hitImage from '../../../assets/monster/apexTianshan-hit.png';

import orbitingPeakIcon from '../../../assets/monster/techniques/rock.png';
import gravityWellIcon from '../../../assets/monster/techniques/buff3.png';
import stoneBarrierIcon from '../../../assets/monster/techniques/block2.png';
import crushingPressureIcon from '../../../assets/monster/techniques/buff5.png';
import earthSpikeIcon from '../../../assets/monster/techniques/attack1.png';
import seismicWaveIcon from '../../../assets/monster/techniques/attack2.png';
import mountainCrashIcon from '../../../assets/monster/techniques/attackBig3.png';
import { primalStoneHeart } from '../../items/material/primalStoneHeart';

const orbitingPeaks: Buff = {
  name: 'Orbiting Peaks',
  icon: orbitingPeakIcon,
  canStack: true,
  stats: {
    protection: { value: 10, stat: undefined, scaling: 'stacks' },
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
      value: 0.03,
      stat: 'power',
      scaling: 'stacks',
      max: { value: 2, stat: 'power' },
    },
  },
  stacks: 1,
};

// THING for Apex: permanent player weakness that never decays.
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
  effects: [{ kind: 'buffTarget', buff: crushingPressure, amount: { value: 1, stat: undefined } }],
};

const stoneFortification: Technique = {
  name: 'Stone Fortification',
  icon: stoneBarrierIcon,
  type: 'none',
  effects: [
    { kind: 'barrier', amount: { value: 2.0, stat: 'power' } },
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
  effects: [{ kind: 'damage', amount: { value: 2.0, stat: 'power' } }],
};

const earthSpike: Technique = {
  name: 'Earth Spike',
  icon: earthSpikeIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 2.8, stat: 'power' } }],
};

// Apex's signature: two stacks of Pressure with damage attached.
const seismicShock: Technique = {
  name: 'Seismic Shock',
  icon: seismicWaveIcon,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 2.2, stat: 'power' } },
    { kind: 'buffTarget', buff: crushingPressure, amount: { value: 2, stat: undefined } },
  ],
};

const mountainCrash: Technique = {
  name: 'Mountain Crash',
  icon: mountainCrashIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 5.0, stat: 'power' } }],
};

export const apexTianshan: EnemyEntity = {
  name: 'Apex Tianshan',
  image,
  defensiveImage: { image: defensiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 2.2,
  realm: 'lifeFlourishing',
  realmProgress: 'Middle',
  difficulty: 'veryhard+++',
  battleLength: 'verylong',
  stances: [
    {
      name: 'Apex Ascension',
      techniques: [
        summonPeak,
        stoneFortification,
        gravityIntensification,
        summonPeak,
        crushingWeight,
        stoneFortification,
        gravityIntensification,
        stoneFortification,
      ],
    },
    {
      name: 'Apex Dominion',
      techniques: [
        crushingWeight,
        earthSpike,
        stonePulse,
        crushingWeight,
        seismicShock,
        stonePulse,
        crushingWeight,
        earthSpike,
      ],
    },
    {
      name: 'Apex Cataclysm',
      techniques: [
        seismicShock,
        earthSpike,
        crushingWeight,
        mountainCrash,
        seismicShock,
        earthSpike,
        crushingWeight,
        mountainCrash,
      ],
    },
  ],
  stanceRotation: [
    { kind: 'single', stance: 'Apex Ascension' },
    { kind: 'single', stance: 'Apex Dominion' },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      condition: 'hp < maxhp*0.35',
      stance: 'Apex Cataclysm',
      repeatable: true,
    },
  ],
  drops: [
    { item: primalStoneHeart, amount: 1, chance: 1 },
    { item: lifeFragment, amount: 1, chance: 0.5 },
  ],
};
