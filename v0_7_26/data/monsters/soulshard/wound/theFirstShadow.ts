import { lifeFragment } from '../../../items/treasure/lifeFragment';
import { EnemyEntity } from '../../../../types/entity';
import { Buff } from '../../../../types/buff';
import { Technique } from '../../../../types/technique';
import { flag } from '../../../../util/flag';

import image from '../../../../assets/monster/TheFirstShadow.png';
import offensiveImage from '../../../../assets/monster/TheFirstShadow-offensive.png';
import hitImage from '../../../../assets/monster/TheFirstShadow-hit.png';

import deepeningIcon from '../../../../assets/monster/techniques/buff2.png';
import gatheredIcon from '../../../../assets/monster/techniques/buff7.png';
import rendIcon from '../../../../assets/monster/techniques/attack4.png';
import draughtIcon from '../../../../assets/monster/techniques/attack3.png';
import collapseIcon from '../../../../assets/monster/techniques/attackBig4.png';
import { tr } from '../../../../util/translation';

// Boss of the Ru Gong shard delve: the bound remnant of the First Ascender, fighting
// with the shadow arts that took him. Archetype: Build-and-drain duality.
// - Corrupt stance lays a stacking Deepening Shadow on the player and spends the boss's
//   own health to bank Gathered Shadow power.
// - Drain stance cashes the player's Deepening Shadow back as drain-and-heal.
// At 30% HP it floors into Collapse: heavy Gathered-Shadow-scaled hits.
// Counterplay: race the Gathered Shadow climb, or carry barrier/temp-health through the
// Drain. Self-spent health means a tanky boss that can be outpaced.
const deepeningShadow: Buff = {
  name: 'Deepening Shadow',
  icon: deepeningIcon,
  canStack: true,
  stats: {
    vulnerability: {
      value: 5,
      stat: undefined,
      scaling: 'stacks',
      max: { value: 90, stat: undefined },
    },
  },
  onRoundEffects: [
    {
      kind: 'damageSelf',
      amount: { value: 0.1, stat: 'power', scaling: 'stacks' },
    },
  ],
  stacks: 1,
};

const gatheredShadow: Buff = {
  name: 'Gathered Shadow',
  icon: gatheredIcon,
  canStack: true,
  stats: {
    power: {
      value: 0.05,
      stat: 'power',
      scaling: 'stacks',
    },
  },
  stacks: 1,
};

const corruptingStrike: Technique = {
  name: 'Corrupting Strike',
  icon: rendIcon,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 1.1, stat: 'power' } },
    { kind: 'buffTarget', buff: deepeningShadow, amount: { value: 1, stat: undefined } },
  ],
};

const feedTheDark: Technique = {
  name: 'Feed the Dark',
  icon: gatheredIcon,
  type: 'none',
  effects: [
    { kind: 'buffSelf', buff: gatheredShadow, amount: { value: 2, stat: undefined } },
    { kind: 'damageSelf', amount: { value: 0.2, stat: 'power' } },
    { kind: 'buffTarget', buff: deepeningShadow, amount: { value: 1, stat: undefined } },
  ],
};

const drainTheDark: Technique = {
  name: 'Drain the Dark',
  icon: draughtIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: { value: 0.2, stat: 'power', scaling: 'target.' + deepeningShadow.name },
    },
    {
      kind: 'heal',
      amount: { value: 0.2, stat: 'power', scaling: 'target.' + deepeningShadow.name },
    },
    { kind: 'consumeTarget', buff: deepeningShadow, amount: { value: 3, stat: undefined } },
  ],
};

const shadowStrike: Technique = {
  name: 'Shadow Strike',
  icon: rendIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: { value: 0.2, stat: 'power', scaling: gatheredShadow.name },
    },
  ],
};

const shadowCollapse: Technique = {
  name: 'Shadow Collapse',
  icon: collapseIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: { value: 0.2, stat: 'power', scaling: gatheredShadow.name },
    },
    {
      kind: 'damage',
      amount: { value: 0.2, stat: 'power', scaling: 'target.' + deepeningShadow.name },
    },
    { kind: 'consumeTarget', buff: deepeningShadow, amount: { value: 4, stat: undefined } },
  ],
};

// Visuals: The First Shadow, a towering broad-shouldered humanoid revenant of living shadow, body of dense churning black smoke edged with grey corruption, ragged shadow streaming from its shoulders, a faceless dark visage with two pale points of light, shadow revenant, umbral titan, darkbound ascender
export const theFirstShadow: EnemyEntity = {
  name: 'The First Shadow',
  displayName: tr('The First Shadow', {}, 'enemy'),
  image,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 2.1,
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard',
  battleLength: 'verylong',
  shardMult: 0,
  spawnRoar: 'GrowlMinotaur',
  stances: [
    {
      name: 'corrupt',
      techniques: [
        corruptingStrike,
        feedTheDark,
        corruptingStrike,
        feedTheDark,
        corruptingStrike,
        shadowStrike,
        feedTheDark,
        corruptingStrike,
      ],
    },
    {
      name: 'drain',
      techniques: [
        drainTheDark,
        shadowStrike,
        drainTheDark,
        corruptingStrike,
        drainTheDark,
        shadowStrike,
        drainTheDark,
        shadowStrike,
      ],
    },
    {
      name: 'collapse',
      techniques: [
        shadowStrike,
        shadowCollapse,
        corruptingStrike,
        shadowStrike,
        shadowCollapse,
        corruptingStrike,
        shadowStrike,
        shadowCollapse,
      ],
    },
  ],
  stanceRotation: [
    { kind: 'single', stance: 'corrupt' },
    { kind: 'single', stance: 'drain' },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      condition: 'hp < maxhp * 0.3',
      stance: 'collapse',
      repeatable: true,
    },
    {
      kind: 'single',
      condition: `${flag(gatheredShadow.name)} >= 12`,
      stance: 'collapse',
    },
  ],
  drops: [{ item: lifeFragment, amount: 1, chance: 0.5 }],
};
