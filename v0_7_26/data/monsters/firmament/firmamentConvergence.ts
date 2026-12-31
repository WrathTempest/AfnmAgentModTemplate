import { EnemyEntity } from '../../../types/entity';
import { Technique } from '../../../types/technique';
import { Buff } from '../../../types/buff';
import { flag } from '../../../util/flag';

import stellarWeaveIcon from '../../../assets/monster/techniques/buff1.png';
import voidExpandIcon from '../../../assets/monster/techniques/buff2.png';
import nullCreepIcon from '../../../assets/monster/techniques/buff6.png';
import coreStrikeIcon from '../../../assets/monster/techniques/attack8.png';
import convergenceStrikeIcon from '../../../assets/monster/techniques/attackBig.png';
import convergenceBurstIcon from '../../../assets/monster/techniques/attackBig2.png';

import image from '../../../assets/monster/FirmamentConvergence.png';
import hitImage from '../../../assets/monster/FirmamentConvergence-hit.png';

// Three independent aspects that fuel the convergence detonation
const stellarAspect: Buff = {
  name: 'Stellar Aspect',
  icon: stellarWeaveIcon,
  canStack: true,
  stats: {
    power: { value: 0.03, stat: 'power', scaling: 'stacks' },
  },
  stacks: 1,
};

const voidAspect: Buff = {
  name: 'Void Aspect',
  icon: voidExpandIcon,
  canStack: true,
  stats: {
    dr: {
      value: 1.5,
      stat: undefined,
      scaling: 'stacks',
      max: { value: 40, stat: undefined },
    },
  },
  stacks: 1,
};

const nullAspect: Buff = {
  name: 'Null Aspect',
  icon: nullCreepIcon,
  canStack: true,
  stats: {
    power: { value: 0.03, stat: 'power', scaling: 'stacks' },
  },
  stacks: 1,
};

// Weaves Stellar Aspect into self each hit
const stellarWeave: Technique = {
  name: 'Stellar Weave',
  icon: stellarWeaveIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: stellarAspect,
      amount: { value: 2, stat: undefined },
    },
  ],
};

// Expands Void Aspect into self each hit
const voidExpand: Technique = {
  name: 'Void Expand',
  icon: voidExpandIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: voidAspect,
      amount: { value: 2, stat: undefined },
    },
  ],
};

// Creeps Null Aspect into self and applies sustained weakness to the player
const nullCreep: Technique = {
  name: 'Null Creep',
  icon: nullCreepIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: nullAspect,
      amount: { value: 2, stat: undefined },
    },
    {
      kind: 'buffTarget',
      buff: {
        name: 'Null Hush',
        icon: nullCreepIcon,
        canStack: true,
        stats: {
          weakness: {
            value: 1.5,
            stat: undefined,
            scaling: 'stacks',
            max: { value: 40, stat: undefined },
          },
        },
        stacks: 1,
      },
      amount: { value: 2, stat: undefined },
    },
  ],
};

// Filler between aspect-building turns
const coreStrike: Technique = {
  name: 'Core Strike',
  icon: coreStrikeIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: { value: 1.0, stat: 'power' },
    },
  ],
};

// Deals damage scaled by all three aspects simultaneously
const convergenceStrike: Technique = {
  name: 'Convergence Strike',
  icon: convergenceStrikeIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: { value: 1.0, stat: 'power' },
    },
    {
      kind: 'damage',
      amount: { value: 0.05, stat: 'power', scaling: stellarAspect.name },
    },
    {
      kind: 'damage',
      amount: { value: 0.05, stat: 'power', scaling: voidAspect.name },
    },
    {
      kind: 'damage',
      amount: { value: 0.05, stat: 'power', scaling: nullAspect.name },
    },
  ],
};

// Detonates all three aspects at once. Fires at full stack (6+6+6), consuming everything.
const convergenceBurst: Technique = {
  name: 'Convergence Burst',
  icon: convergenceBurstIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: { value: 2.0, stat: 'power' },
    },
    {
      kind: 'damage',
      amount: { value: 0.2, stat: 'power', scaling: stellarAspect.name },
    },
    {
      kind: 'damage',
      amount: { value: 0.2, stat: 'power', scaling: voidAspect.name },
    },
    {
      kind: 'damage',
      amount: { value: 0.2, stat: 'power', scaling: nullAspect.name },
    },
    {
      kind: 'consumeSelf',
      buff: stellarAspect,
      amount: { value: 1, stat: undefined, scaling: stellarAspect.name },
    },
    {
      kind: 'consumeSelf',
      buff: voidAspect,
      amount: { value: 1, stat: undefined, scaling: voidAspect.name },
    },
    {
      kind: 'consumeSelf',
      buff: nullAspect,
      amount: { value: 1, stat: undefined, scaling: nullAspect.name },
    },
  ],
};

// Visuals: Firmament Convergence, a three-bodied void construct merged into one mass, stellar light bleeding from seams, crystalline void-black shell, three hollow eye-voids arranged in a triangle, convergence core, stellar void confluence, firmament colossus
export const firmamentConvergence: EnemyEntity = {
  name: 'Firmament Convergence',
  image,
  hitImage: { image: hitImage },
  imageScale: 1.5,
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard+',
  battleLength: 'verylong',
  stances: [
    {
      // Builds 8 Stellar Aspect per stance (4 weaves x2 each)
      name: 'Stellar Weaving',
      techniques: [
        stellarWeave,
        coreStrike,
        stellarWeave,
        coreStrike,
        stellarWeave,
        coreStrike,
        stellarWeave,
        coreStrike,
      ],
    },
    {
      // Builds 8 Void Aspect per stance
      name: 'Void Expansion',
      techniques: [
        voidExpand,
        coreStrike,
        voidExpand,
        coreStrike,
        voidExpand,
        coreStrike,
        voidExpand,
        coreStrike,
      ],
    },
    {
      // Builds 8 Null Aspect + 8 Null Hush on player per stance
      name: 'Null Creeping',
      techniques: [
        nullCreep,
        coreStrike,
        nullCreep,
        coreStrike,
        nullCreep,
        coreStrike,
        nullCreep,
        coreStrike,
      ],
    },
    {
      // Fires when all three aspects hit 18+ (during the 3rd rotation cycle). Devastating spike that resets the cycle.
      name: 'Total Convergence',
      techniques: [
        convergenceStrike,
        convergenceStrike,
        coreStrike,
        convergenceStrike,
        convergenceStrike,
        coreStrike,
        convergenceStrike,
        convergenceBurst,
      ],
    },
  ],
  stanceRotation: [
    { kind: 'single', stance: 'Stellar Weaving' },
    { kind: 'single', stance: 'Void Expansion' },
    { kind: 'single', stance: 'Null Creeping' },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      condition: `${flag(stellarAspect.name)} >= 18 && ${flag(voidAspect.name)} >= 18 && ${flag(nullAspect.name)} >= 18`,
      stance: 'Total Convergence',
      repeatable: true,
    },
  ],
  drops: [],
};
