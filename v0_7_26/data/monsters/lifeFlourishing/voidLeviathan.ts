import { lifeFragment } from '../../items/treasure/lifeFragment';
﻿import { EnemyEntity } from '../../../types/entity';
import { Buff } from '../../../types/buff';
import { Technique } from '../../../types/technique';
import { flag } from '../../../util/flag';

import voidDensityIcon from '../../../assets/monster/techniques/buff10.png';
import gravitationalRendIcon from '../../../assets/monster/techniques/attack7.png';
import voidCoilIcon from '../../../assets/monster/techniques/attackBig3.png';
import depthPressureIcon from '../../../assets/monster/techniques/buff8.png';
import voidCompressionIcon from '../../../assets/monster/techniques/attackBig.png';
import singularityCollapseIcon from '../../../assets/monster/techniques/attackBig4.png';

import image from '../../../assets/monster/voidLeviathan.png';
import defensiveImage from '../../../assets/monster/voidLeviathan-utility.png';
import offensiveImage from '../../../assets/monster/voidLeviathan-aggressive.png';
import hitImage from '../../../assets/monster/voidLeviathan-hit.png';

import { abyssalScale, abyssalHide } from '../../items/treasure/abyssalDrops';

// The Void Leviathan has internalized the chasm's void qi across centuries of descent.
// Every strike condenses that void further into its body. At critical mass, it collapses inward
// and releases the accumulated force in a single devastating pulse.
//
// Archetype: Accumulation Stack (Build and Consume)
// Core mechanic: Void Density stacks accumulate +8% power per stack with every attack.
//   At 8+ stacks, the rotation overrides into Singularity Collapse â€” a stance that
//   fires the detonation technique three times per cycle, consuming all stacks each time.
// Counterplay: Kill it fast. Every round you spend not dealing damage is another Void Density stack.
//   High-burst builds that end the fight in the first two stances will never see the collapse.

const voidDensity: Buff = {
  name: 'Void Density',
  icon: voidDensityIcon,
  canStack: true,
  stats: {
    power: {
      value: 0.02,
      stat: 'power',
      scaling: 'stacks',
    },
  },
  stacks: 1,
};

const crushingDepth: Buff = {
  name: 'Crushing Depth',
  icon: depthPressureIcon,
  canStack: true,
  stats: {
    vulnerability: {
      value: 8,
      stat: undefined,
      scaling: 'stacks',
    },
  },
  onRoundEffects: [
    {
      kind: 'add',
      amount: { value: -1, stat: undefined },
    },
  ],
  stacks: 1,
};

// Moderate damage plus one Void Density stack â€” the leviathan's bread-and-butter.
const gravitationalRend: Technique = {
  name: 'Gravitational Rend',
  icon: gravitationalRendIcon,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 1, stat: 'power' } },
    { kind: 'buffSelf', buff: voidDensity, amount: { value: 1, stat: undefined } },
  ],
};

// Pure heavy damage. No stack generation. The leviathan bears down.
const voidCoil: Technique = {
  name: 'Void Coil',
  icon: voidCoilIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 1.4, stat: 'power' } }],
};

// Light damage that leaves the target more exposed. Decays by 1 stack per round.
const depthPressure: Technique = {
  name: 'Depth Pressure',
  icon: depthPressureIcon,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 1.0, stat: 'power' } },
    { kind: 'buffTarget', buff: crushingDepth, amount: { value: 2, stat: undefined } },
  ],
};

// Heavier damage plus two Void Density stacks â€” the fast-charge technique.
const voidCompression: Technique = {
  name: 'Void Compression',
  icon: voidCompressionIcon,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 1.3, stat: 'power' } },
    { kind: 'buffSelf', buff: voidDensity, amount: { value: 2, stat: undefined } },
  ],
};

// Detonation: damage scales with Void Density stacks, then consumes all of them.
// With 8 stacks: 9.6x power. With 10 stacks: 12x power.
const singularityCollapse: Technique = {
  name: 'Singularity Collapse',
  icon: singularityCollapseIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: { value: 0.3, stat: 'power', scaling: voidDensity.name },
    },
    {
      kind: 'consumeSelf',
      buff: voidDensity,
      amount: { value: 1, stat: undefined, scaling: voidDensity.name },
    },
  ],
};

export const voidLeviathan: EnemyEntity = {
  name: 'Void Leviathan',
  image,
  offensiveImage: { image: offensiveImage },
  defensiveImage: { image: defensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1.1,
  realm: 'lifeFlourishing',
  realmProgress: 'Middle',
  difficulty: 'medium',
  battleLength: 'long',
  spawnRoar: 'GrowlBark',
  stances: [
    {
      // Steady accumulation: three gravitationalRend, two voidCompression, two depthPressure.
      // Generates 7 Void Density stacks per cycle. The player sees the stack count climbing.
      name: 'Void Accumulation',
      techniques: [
        gravitationalRend,
        voidCoil,
        gravitationalRend,
        depthPressure,
        voidCompression,
        gravitationalRend,
        depthPressure,
        voidCompression,
      ],
    },
    {
      // Second build stance, slightly different order to vary the pressure pattern.
      // Also generates ~6 stacks. By the end of this stance, the override fires.
      name: 'Crushing Descent',
      techniques: [
        voidCoil,
        gravitationalRend,
        voidCompression,
        depthPressure,
        gravitationalRend,
        voidCoil,
        voidCompression,
        depthPressure,
      ],
    },
    {
      // Override stance: fires singularityCollapse three times per cycle.
      // First cast deals 9.6x to 12x power depending on stack count.
      // After the first consume-all, the stance briefly rebuilds 1 to 2 stacks before the next cast.
      name: 'Singularity',
      techniques: [
        singularityCollapse,
        gravitationalRend,
        voidCoil,
        singularityCollapse,
        depthPressure,
        gravitationalRend,
        voidCoil,
        singularityCollapse,
      ],
    },
  ],
  stanceRotation: [
    { kind: 'single', stance: 'Void Accumulation' },
    { kind: 'single', stance: 'Crushing Descent' },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      condition: `${flag(voidDensity.name)} >= 8`,
      stance: 'Singularity',
      repeatable: true,
    },
  ],
  drops: [
    { item: abyssalScale, chance: 0.6, amount: 2 },
    { item: abyssalHide, chance: 0.4, amount: 2 },
    { item: lifeFragment, amount: 1, chance: 0.5 },
  ],
};
