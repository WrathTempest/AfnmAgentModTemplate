import type { Buff, EnemyEntity, Technique } from '../../../types';
import image from '../../../assets/monster/blackDenPredator.png';
import clawIcon from '../../../assets/monster/techniques/attack1.png';
import biteIcon from '../../../assets/monster/techniques/attackBig2.png';
import mantleIcon from '../../../assets/monster/techniques/block3.png';
import feedIcon from '../../../assets/monster/techniques/buff3.png';
import { spiritCoreMap } from '../../items/material/spiritCore';
import blackDenPredatorOffensiveImageAsset from '../../../assets/monster/blackDenPredator-offensive.png';
import blackDenPredatorHitImageAsset from '../../../assets/monster/blackDenPredator-hit.png';

export const shadowMantle: Buff = {
  name: 'Shadow Mantle',
  icon: mantleIcon,
  canStack: true,
  stacks: 1,
  maxStacks: 8,
  stats: { dr: { value: 6, stat: undefined, scaling: 'stacks' } },
  triggeredBuffEffects: [
    { trigger: 'takeDamage', effects: [{ kind: 'add', amount: { value: -1, stat: undefined } }] },
  ],
};

export const denFedPower: Buff = {
  name: 'Den-fed Power',
  icon: feedIcon,
  canStack: true,
  stacks: 1,
  stats: { power: { value: 0.02, stat: 'power', scaling: 'stacks' } },
};

const claw: Technique = {
  name: 'Hooked Claw',
  icon: clawIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 1, stat: 'power' } }],
};

const bite: Technique = {
  name: 'Tusked Bite',
  icon: biteIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 3, stat: 'power' } }],
};

const drawShadow: Technique = {
  name: 'Draw Shadow',
  icon: mantleIcon,
  type: 'none',
  effects: [{ kind: 'buffSelf', buff: shadowMantle, amount: { value: 8, stat: undefined } }],
};

const devouringBite: Technique = {
  name: 'Devouring Bite',
  icon: biteIcon,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 3, stat: 'power' } },
    { kind: 'damage', amount: { value: 0.75, stat: 'power', scaling: shadowMantle.name } },
    {
      kind: 'consumeSelf',
      buff: shadowMantle,
      amount: { value: 1, stat: undefined, scaling: shadowMantle.name },
    },
  ],
};

const restoringBite: Technique = {
  name: 'Restoring Bite',
  icon: biteIcon,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 3, stat: 'power' } },
    { kind: 'damage', amount: { value: 0.75, stat: 'power', scaling: shadowMantle.name } },
    { kind: 'heal', amount: { value: 0.1, stat: 'power', scaling: shadowMantle.name } },
    {
      kind: 'consumeSelf',
      buff: shadowMantle,
      amount: { value: 1, stat: undefined, scaling: shadowMantle.name },
    },
  ],
};

const ravenousBite: Technique = {
  name: 'Ravenous Bite',
  icon: biteIcon,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 3, stat: 'power' } },
    { kind: 'damage', amount: { value: 0.75, stat: 'power', scaling: shadowMantle.name } },
    { kind: 'heal', amount: { value: 0.1, stat: 'power', scaling: shadowMantle.name } },
    {
      kind: 'buffSelf',
      buff: denFedPower,
      amount: { value: 1, stat: undefined, scaling: shadowMantle.name },
    },
    {
      kind: 'consumeSelf',
      buff: shadowMantle,
      amount: { value: 1, stat: undefined, scaling: shadowMantle.name },
    },
  ],
};

// Visuals: Black Den Predator, low long-bodied shadow beast, four thick legs, charcoal folded mantle, pale hooked jaws, paired ivory tusks, amber eyes, shadow predator, smoke beast, tusked beast
export const blackDenHunter: EnemyEntity = {
  name: 'Black Den Predator: Hunting Ground',
  displayName: 'Black Den Predator',
  image,
  hitImage: { image: blackDenPredatorHitImageAsset, scale: 1, imageOffset: { x: 0, y: 0 } },
  offensiveImage: {
    image: blackDenPredatorOffensiveImageAsset,
    scale: 1,
    imageOffset: { x: 0, y: 102 },
  },
  imageScale: 1.5,
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'veryhard+',
  battleLength: 'verylong++',
  statMultipliers: { power: 3.5 },
  spawnCondition: { hpMult: 1, buffs: [{ ...shadowMantle, stacks: 8 }] },
  stances: [{ name: 'Hunt', techniques: [claw, claw, claw, claw, claw, claw, bite] }],
  stanceRotation: [{ kind: 'single', stance: 'Hunt' }],
  rotationOverrides: [],
  shardMult: 0,
  drops: [],
  imageOffset: { x: 0, y: 36 },
};

// Visuals: Black Den Predator, low long-bodied shadow beast, four thick legs, charcoal folded mantle, pale hooked jaws, paired ivory tusks, amber eyes, shadow predator, smoke beast, tusked beast
export const blackDenFissure: EnemyEntity = {
  ...blackDenHunter,
  name: 'Black Den Predator: Narrow Fissure',
  difficulty: 'veryhard++',
  stances: [{ name: 'Hunt', techniques: [drawShadow, claw, claw, claw, claw, claw, bite] }],
};

// Visuals: Black Den Predator, low long-bodied shadow beast, four thick legs, charcoal folded mantle, pale hooked jaws, paired ivory tusks, amber eyes, shadow predator, smoke beast, tusked beast
export const blackDenFeeder: EnemyEntity = {
  ...blackDenFissure,
  name: 'Black Den Predator: Feeding Hollow',
  difficulty: 'veryhard+++',
  stances: [
    { name: 'Hunt', techniques: [drawShadow, claw, claw, claw, claw, claw, devouringBite] },
  ],
};

// Visuals: Black Den Predator, low long-bodied shadow beast, four thick legs, charcoal folded mantle, pale hooked jaws, paired ivory tusks, amber eyes, shadow predator, smoke beast, tusked beast
export const blackDenRestorer: EnemyEntity = {
  ...blackDenFeeder,
  name: 'Black Den Predator: Inner Den',
  difficulty: 'veryhard++++',
  stances: [
    { name: 'Hunt', techniques: [drawShadow, claw, claw, claw, claw, claw, restoringBite] },
  ],
};

// Visuals: Black Den Predator, low long-bodied shadow beast, four thick legs, charcoal folded mantle, pale hooked jaws, paired ivory tusks, amber eyes, shadow predator, smoke beast, tusked beast
export const blackDenRoot: EnemyEntity = {
  ...blackDenRestorer,
  name: 'Black Den Predator: Root Chamber',
  battleLength: 'verylong++',
  stances: [{ name: 'Hunt', techniques: [drawShadow, claw, claw, claw, claw, claw, ravenousBite] }],
  drops: [{ item: spiritCoreMap.pillarCreation, amount: 1, chance: 1 }],
};
