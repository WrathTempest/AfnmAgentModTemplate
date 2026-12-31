import { EnemyEntity } from '../../../types/entity';

import image from '../../../assets/monster/piLipAutomaton.png';
import offensiveImage from '../../../assets/monster/piLipAutomaton-offensive.png';
import hitImage from '../../../assets/monster/piLipAutomaton-hit.png';
import { Buff } from '../../../types/buff';
import { metalShard } from '../../techniques/weapon/weapon';
import { Technique } from '../../../types/technique';
import { hammerFoe } from '../../techniques/weapon/1/hammerFoe';
import { forgeDart } from '../../techniques/weapon/1/forgeDart';
import { bloodIron, coldIron, ironOre } from '../../items/material/iron';
import { resonatingSilver } from '../../items/material/resonatingSilver';
import { fracturingHammer } from '../../techniques/weapon/3/fracturingHammer';
import { deepCopper, shimmeringCopperite } from '../../items/material/copper';
import { zongshiIngot } from '../../items/material/zongshiIngot';

const replicaAutomaton: Buff = {
  name: 'Replica Automaton',
  icon: image,
  canStack: true,
  stats: undefined,
  type: 'weapon',
  beforeTechniqueEffects: [
    {
      kind: 'damage',
      amount: {
        value: 0.1,
        stat: 'power',
        scaling: 'stacks',
      },
    },
    {
      kind: 'buffSelf',
      buff: metalShard,
      amount: {
        value: 1,
        stat: undefined,
        scaling: 'stacks',
      },
    },
  ],
  stacks: 1,
  combatImage: {
    image: image,

    position: 'arc',
  },
};

const createReplica: Technique = {
  name: 'Create Replica',
  icon: image,
  type: 'weapon',
  effects: [
    {
      kind: 'buffSelf',
      buff: replicaAutomaton,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

export const escapedAutomatonI: EnemyEntity = {
  name: 'Escaped Automaton',
  image: image,
  imageScale: 1,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  realm: 'bodyForging',
  realmProgress: 'Middle',
  difficulty: 'mediumEasy',
  battleLength: 'long',
  hideFromCompendium: true,
  stances: [
    {
      name: 'attack',
      techniques: [createReplica, hammerFoe, forgeDart],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'attack',
    },
  ],
  rotationOverrides: [],
  drops: [
    {
      item: coldIron,
      chance: 1,
      amount: 1,
    },
    {
      item: ironOre,
      chance: 1,
      amount: 3,
    },
  ],
};

export const escapedAutomatonII: EnemyEntity = {
  name: 'Escaped Automaton',
  image: image,
  imageScale: 1,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  realm: 'meridianOpening',
  realmProgress: 'Middle',
  difficulty: 'mediumEasy',
  battleLength: 'long',
  hideFromCompendium: true,
  stances: [
    {
      name: 'attack',
      techniques: [createReplica, hammerFoe, hammerFoe, forgeDart],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'attack',
    },
  ],
  rotationOverrides: [],
  drops: [
    {
      item: resonatingSilver,
      chance: 0.6,
      amount: 1,
    },
    {
      item: coldIron,
      chance: 1,
      amount: 3,
    },
    {
      item: ironOre,
      chance: 1,
      amount: 9,
    },
  ],
};

export const escapedAutomatonIII: EnemyEntity = {
  name: 'Escaped Automaton',
  image: image,
  imageScale: 1,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  realm: 'qiCondensation',
  realmProgress: 'Middle',
  difficulty: 'mediumEasy',
  battleLength: 'long',
  hideFromCompendium: true,
  stances: [
    {
      name: 'attack',
      techniques: [createReplica, hammerFoe, hammerFoe, forgeDart, fracturingHammer],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'attack',
    },
  ],
  rotationOverrides: [],
  drops: [
    {
      item: shimmeringCopperite,
      chance: 0.6,
      amount: 1,
    },
    {
      item: bloodIron,
      chance: 1,
      amount: 3,
    },
    {
      item: deepCopper,
      chance: 1,
      amount: 3,
    },
  ],
};

export const escapedAutomatonIV: EnemyEntity = {
  name: 'Escaped Automaton',
  image: image,
  imageScale: 1,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  realm: 'coreFormation',
  realmProgress: 'Middle',
  difficulty: 'mediumEasy',
  battleLength: 'long',
  hideFromCompendium: true,
  stances: [
    {
      name: 'attack',
      techniques: [createReplica, hammerFoe, hammerFoe, hammerFoe, forgeDart, fracturingHammer],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'attack',
    },
  ],
  rotationOverrides: [],
  drops: [
    {
      item: zongshiIngot,
      chance: 0.6,
      amount: 1,
    },
    {
      item: zongshiIngot,
      chance: 1,
      amount: 3,
    },
    {
      item: zongshiIngot,
      chance: 1,
      amount: 3,
    },
  ],
};

export const escapedAutomatons = [
  escapedAutomatonI,
  escapedAutomatonII,
  escapedAutomatonIII,
  escapedAutomatonIV,
];
