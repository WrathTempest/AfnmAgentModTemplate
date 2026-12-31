import { lifeFragment } from '../../items/treasure/lifeFragment';
﻿import { EnemyEntity } from '../../../types/entity';
import { Technique } from '../../../types/technique';

import crystalSpearIcon from '../../../assets/monster/techniques/attack7.png';
import seismicSlamIcon from '../../../assets/monster/techniques/attackBig4.png';
import crystalResonanceIcon from '../../../assets/monster/techniques/buff9.png';
import tectonicPulseIcon from '../../../assets/monster/techniques/attackBig2.png';

import image from '../../../assets/monster/chasmGolem.png';
import defensiveImage from '../../../assets/monster/chasmGolem-defensive.png';
import offensiveImage from '../../../assets/monster/chasmGolem-offensive.png';
import hitImage from '../../../assets/monster/chasmGolem-hit.png';
import { coreFragment } from '../../items/treasure/coreFragment';
import { hardBone, marbledBone } from '../../items/material/bone';
import { abyssalBone } from '../../items/treasure/abyssalDrops';
import { pillarFragment } from '../../items/treasure/pillarFragment';

const crystalSpear: Technique = {
  name: 'Crystal Spear',
  icon: crystalSpearIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 2.0,
        stat: 'power',
      },
    },
  ],
};

const seismicSlam: Technique = {
  name: 'Seismic Slam',
  icon: seismicSlamIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.2,
        stat: 'power',
      },
    },
    {
      kind: 'buffTarget',
      buff: {
        name: 'Seismic Shock',
        icon: seismicSlamIcon,
        canStack: true,
        stats: {
          vulnerability: {
            value: 5,
            stat: undefined,
            scaling: 'stacks',
          },
        },
        stacks: 1,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const crystalResonance: Technique = {
  name: 'Crystal Resonance',
  icon: crystalResonanceIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Harmonic Amplification',
        icon: crystalResonanceIcon,
        canStack: true,
        stats: {
          power: {
            value: 0.05,
            stat: 'power',
            scaling: 'stacks',
          },
        },
        stacks: 1,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const tectonicPulse: Technique = {
  name: 'Tectonic Pulse',
  icon: tectonicPulseIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1,
        stat: 'power',
      },
    },
    {
      kind: 'buffTarget',
      buff: {
        name: 'Tectonic Instability',
        icon: tectonicPulseIcon,
        canStack: true,
        stats: {
          weakness: {
            value: 5,
            stat: undefined,
            scaling: 'stacks',
          },
        },
        stacks: 1,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

export const chasmGolem: EnemyEntity = {
  name: 'Chasm Golem',
  image,
  defensiveImage: { image: defensiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1,
  realm: 'coreFormation',
  realmProgress: 'Middle',
  difficulty: 'easy',
  battleLength: 'short',
  spawnRoar: 'GrowlGrind',
  stances: [
    {
      name: 'buffStance',
      techniques: [
        crystalResonance,
        crystalSpear,
        crystalSpear,
        crystalResonance,
        crystalSpear,
        crystalResonance,
      ],
    },
    {
      name: 'debuffStance',
      techniques: [
        seismicSlam,
        tectonicPulse,
        crystalSpear,
        seismicSlam,
        tectonicPulse,
        crystalSpear,
      ],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'buffStance',
    },
    {
      kind: 'single',
      stance: 'debuffStance',
    },
  ],
  rotationOverrides: [],
  drops: [
    {
      item: coreFragment,
      chance: 1,
      amount: 2,
    },
    {
      item: hardBone,
      chance: 0.6,
      amount: 2,
    },
  ],
};

export const chasmGolemV: EnemyEntity = {
  name: 'Chasm Golem',
  image,
  imageScale: 1,
  defensiveImage: { image: defensiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  realm: 'pillarCreation',
  realmProgress: 'Middle',
  difficulty: 'easy',
  battleLength: 'short',
  spawnRoar: 'GrowlGrind',
  stances: [
    {
      name: 'buffStance',
      techniques: [
        crystalResonance,
        crystalSpear,
        crystalSpear,
        crystalResonance,
        crystalSpear,
        crystalSpear,
        crystalResonance,
      ],
    },
    {
      name: 'debuffStance',
      techniques: [
        seismicSlam,
        tectonicPulse,
        crystalSpear,
        seismicSlam,
        tectonicPulse,
        crystalSpear,
        crystalSpear,
      ],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'buffStance',
    },
    {
      kind: 'single',
      stance: 'debuffStance',
    },
  ],
  rotationOverrides: [],
  drops: [
    {
      item: pillarFragment,
      chance: 1,
      amount: 2,
    },
    {
      item: marbledBone,
      chance: 0.6,
      amount: 2,
    },
  ],
};

export const chasmGolemVI: EnemyEntity = {
  name: 'Chasm Golem',
  image,
  imageScale: 1,
  defensiveImage: { image: defensiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  realm: 'lifeFlourishing',
  realmProgress: 'Middle',
  difficulty: 'easy',
  battleLength: 'short',
  spawnRoar: 'GrowlGrind',
  stances: [
    {
      name: 'buffStance',
      techniques: [
        crystalResonance,
        crystalSpear,
        crystalSpear,
        crystalResonance,
        crystalSpear,
        crystalSpear,
        crystalResonance,
        crystalSpear,
      ],
    },
    {
      name: 'debuffStance',
      techniques: [
        seismicSlam,
        tectonicPulse,
        crystalSpear,
        seismicSlam,
        tectonicPulse,
        crystalSpear,
        seismicSlam,
        crystalSpear,
      ],
    },
  ],
  stanceRotation: [
    { kind: 'single', stance: 'buffStance' },
    { kind: 'single', stance: 'debuffStance' },
  ],
  rotationOverrides: [],
  drops: [
    { item: abyssalBone, chance: 0.6, amount: 2 },
    { item: lifeFragment, amount: 1, chance: 0.5 },
  ],
};
