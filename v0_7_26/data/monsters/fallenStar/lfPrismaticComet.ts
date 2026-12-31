import { lifeFragment } from '../../items/treasure/lifeFragment';
// LF variant of prismaticComet. Same trinity-phase core (Ruby/Sapphire/
// Emerald, each consuming the others), extended stances. New twist:
// Pristine Phase. At low HP or after enough rotations, fires Pristine
// Convergence: gains a single Pristine Phase buff that grants the upsides
// of all three colors at once for one stance cycle. Three-Headed Dragon
// finisher.
import { EnemyEntity } from '../../../types/entity';
import { Buff } from '../../../types/buff';
import { Technique } from '../../../types/technique';

import rubyPhaseIcon from '../../../assets/monster/techniques/buff9.png';
import sapphirePhaseIcon from '../../../assets/monster/techniques/buff2.png';
import emeraldPhaseIcon from '../../../assets/monster/techniques/buff3.png';
import rubyBlastIcon from '../../../assets/monster/techniques/attackBig3.png';
import sapphireWaveIcon from '../../../assets/monster/techniques/attack7.png';
import emeraldSpikeIcon from '../../../assets/monster/techniques/attack5.png';
import phaseShiftIcon from '../../../assets/monster/techniques/buffBig.png';
import elementalStrikeIcon from '../../../assets/monster/techniques/attack1.png';
import prismaticBarrierIcon from '../../../assets/monster/techniques/block2.png';
import elementalSurgeIcon from '../../../assets/monster/techniques/attackBig.png';
import pristineIcon from '../../../assets/monster/techniques/attackBig4.png';

import image from '../../../assets/monster/prismaticComet.png';
import defensiveImage from '../../../assets/monster/prismaticComet-defensive.png';
import offensiveImage from '../../../assets/monster/prismaticComet-offensive.png';
import hitImage from '../../../assets/monster/prismaticComet-hit.png';

const rubyPhase: Buff = {
  name: 'Ruby Phase',
  icon: rubyPhaseIcon,
  canStack: false,
  stats: {
    power: { value: 0.3, stat: 'power' },
    vulnerability: { value: 20, stat: undefined },
  },
  stacks: 1,
};

const sapphirePhase: Buff = {
  name: 'Sapphire Phase',
  icon: sapphirePhaseIcon,
  canStack: false,
  stats: {
    power: { value: 0.1, stat: 'power' },
    protection: { value: 30, stat: undefined },
  },
  stacks: 1,
};

const emeraldPhase: Buff = {
  name: 'Emerald Phase',
  icon: emeraldPhaseIcon,
  canStack: false,
  stats: {
    power: { value: 0.2, stat: 'power' },
    protection: { value: 10, stat: undefined },
  },
  stacks: 1,
};

const emeraldPoison: Buff = {
  name: 'Emerald Poison',
  icon: emeraldPhaseIcon,
  canStack: true,
  stats: {
    vulnerability: { value: 5, stat: undefined, scaling: 'stacks' },
  },
  beforeTechniqueEffects: [
    { kind: 'damageSelf', amount: { value: 0.1, stat: 'power', scaling: 'stacks' } },
  ],
  stacks: 1,
};

// LF twist: combines all three colors into one buff for the finisher stance.
const pristinePhase: Buff = {
  name: 'Pristine Phase',
  icon: pristineIcon,
  canStack: false,
  stats: {
    power: { value: 0.5, stat: 'power' },
    protection: { value: 25, stat: undefined },
    vulnerability: { value: 15, stat: undefined },
  },
  stacks: 1,
};

const rubyBlast: Technique = {
  name: 'Ruby Blast',
  icon: rubyBlastIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 2, stat: 'power' } }],
};

const rubyStrike: Technique = {
  name: 'Ruby Strike',
  icon: elementalStrikeIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 1, stat: 'power' } }],
};

const sapphireWave: Technique = {
  name: 'Sapphire Wave',
  icon: sapphireWaveIcon,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 1, stat: 'power' } },
    { kind: 'barrier', amount: { value: 2, stat: 'power' } },
  ],
};

const sapphireBarrier: Technique = {
  name: 'Sapphire Barrier',
  icon: prismaticBarrierIcon,
  type: 'none',
  effects: [{ kind: 'barrier', amount: { value: 2, stat: 'power' } }],
};

const emeraldSpike: Technique = {
  name: 'Emerald Spike',
  icon: emeraldSpikeIcon,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 1.0, stat: 'power' } },
    { kind: 'buffTarget', buff: emeraldPoison, amount: { value: 1, stat: undefined } },
  ],
};

const emeraldRejuvenation: Technique = {
  name: 'Emerald Rejuvenation',
  icon: emeraldPhaseIcon,
  type: 'none',
  effects: [{ kind: 'heal', amount: { value: 2.5, stat: 'power' } }],
};

const shiftToRuby: Technique = {
  name: 'Shift to Ruby',
  icon: phaseShiftIcon,
  type: 'none',
  effects: [
    { kind: 'buffSelf', buff: rubyPhase, amount: { value: 1, stat: undefined } },
    { kind: 'consumeSelf', buff: sapphirePhase, amount: { value: 1, stat: undefined } },
    { kind: 'consumeSelf', buff: emeraldPhase, amount: { value: 1, stat: undefined } },
  ],
};

const shiftToSapphire: Technique = {
  name: 'Shift to Sapphire',
  icon: phaseShiftIcon,
  type: 'none',
  effects: [
    { kind: 'buffSelf', buff: sapphirePhase, amount: { value: 1, stat: undefined } },
    { kind: 'consumeSelf', buff: rubyPhase, amount: { value: 1, stat: undefined } },
    { kind: 'consumeSelf', buff: emeraldPhase, amount: { value: 1, stat: undefined } },
  ],
};

const shiftToEmerald: Technique = {
  name: 'Shift to Emerald',
  icon: phaseShiftIcon,
  type: 'none',
  effects: [
    { kind: 'buffSelf', buff: emeraldPhase, amount: { value: 1, stat: undefined } },
    { kind: 'consumeSelf', buff: rubyPhase, amount: { value: 1, stat: undefined } },
    { kind: 'consumeSelf', buff: sapphirePhase, amount: { value: 1, stat: undefined } },
  ],
};

// LF-only: collapses all phase consumes into Pristine Phase.
const pristineConvergence: Technique = {
  name: 'Pristine Convergence',
  icon: pristineIcon,
  type: 'none',
  effects: [
    { kind: 'buffSelf', buff: pristinePhase, amount: { value: 1, stat: undefined } },
    { kind: 'consumeSelf', buff: rubyPhase, amount: { value: 1, stat: undefined } },
    { kind: 'consumeSelf', buff: sapphirePhase, amount: { value: 1, stat: undefined } },
    { kind: 'consumeSelf', buff: emeraldPhase, amount: { value: 1, stat: undefined } },
  ],
};

const elementalSurge: Technique = {
  name: 'Elemental Surge',
  icon: elementalSurgeIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: { value: 2, stat: 'power' },
      condition: { kind: 'buff', buff: rubyPhase, count: 0, mode: 'more' },
    },
    {
      kind: 'damage',
      amount: { value: 1, stat: 'power' },
      condition: { kind: 'buff', buff: sapphirePhase, count: 0, mode: 'more' },
    },
    {
      kind: 'barrier',
      amount: { value: 1, stat: 'power' },
      condition: { kind: 'buff', buff: sapphirePhase, count: 0, mode: 'more' },
    },
    {
      kind: 'damage',
      amount: { value: 1, stat: 'power' },
      condition: { kind: 'buff', buff: emeraldPhase, count: 0, mode: 'more' },
    },
    {
      kind: 'buffTarget',
      buff: emeraldPoison,
      amount: { value: 1, stat: undefined },
      condition: { kind: 'buff', buff: emeraldPhase, count: 0, mode: 'more' },
    },
    {
      kind: 'damage',
      amount: { value: 2.0, stat: 'power' },
      condition: { kind: 'buff', buff: pristinePhase, count: 0, mode: 'more' },
    },
    {
      kind: 'barrier',
      amount: { value: 1.5, stat: 'power' },
      condition: { kind: 'buff', buff: pristinePhase, count: 0, mode: 'more' },
    },
    {
      kind: 'buffTarget',
      buff: emeraldPoison,
      amount: { value: 1, stat: undefined },
      condition: { kind: 'buff', buff: pristinePhase, count: 0, mode: 'more' },
    },
  ],
};

export const lfPrismaticComet: EnemyEntity = {
  name: 'Prismatic Comet',
  image,
  defensiveImage: { image: defensiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1.4,
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'medium',
  battleLength: 'long',
  spawnRoar: 'GrowlDrone',
  stances: [
    {
      name: 'ruby',
      techniques: [
        shiftToRuby,
        rubyBlast,
        rubyStrike,
        rubyStrike,
        rubyBlast,
        rubyStrike,
        rubyBlast,
        elementalSurge,
      ],
    },
    {
      name: 'sapphire',
      techniques: [
        shiftToSapphire,
        sapphireWave,
        sapphireBarrier,
        sapphireWave,
        sapphireBarrier,
        sapphireWave,
        sapphireBarrier,
        elementalSurge,
      ],
    },
    {
      name: 'emerald',
      techniques: [
        shiftToEmerald,
        emeraldSpike,
        emeraldRejuvenation,
        emeraldSpike,
        emeraldRejuvenation,
        emeraldSpike,
        emeraldRejuvenation,
        elementalSurge,
      ],
    },
    {
      name: 'pristine',
      techniques: [
        pristineConvergence,
        rubyBlast,
        sapphireWave,
        emeraldSpike,
        elementalSurge,
        rubyBlast,
        emeraldSpike,
        elementalSurge,
      ],
    },
  ],
  stanceRotation: [
    { kind: 'single', stance: 'ruby' },
    { kind: 'single', stance: 'sapphire' },
    { kind: 'single', stance: 'emerald' },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      condition: 'hp < maxhp*0.35',
      stance: 'pristine',
      repeatable: true,
    },
  ],
  drops: [{ item: lifeFragment, amount: 1, chance: 0.5 }],
};
