import { lifeFragment } from '../../items/treasure/lifeFragment';
import { EnemyEntity, Technique } from '../../../types';
import { vividBone } from '../../items/material/bone';
import { vividClaw } from '../../items/material/claw';

import baijinImage from '../../../assets/monster/baijin.png';
import baijinOffensiveImage from '../../../assets/monster/baijin-offensive.png';
import baijinHitImage from '../../../assets/monster/baijin-hit.png';
import baijindefensiveImage from '../../../assets/monster/Baijin-defensive.png';

import circleIcon from '../../../assets/monster/techniques/attack4.png';
import diveIcon from '../../../assets/monster/techniques/attack2.png';
import strikeIcon from '../../../assets/monster/techniques/attackBig.png';
import killIcon from '../../../assets/monster/techniques/attackBig4.png';

// Archetype: Opportunist
// Concept: A vulture circling. Above half the player's HP it merely orbits
// at a wary distance, pecking with light damage. Below half it commits to
// the dive. Below a quarter it goes for the kill. The fight escalates as
// the player drops: staying topped up makes it weak, sliding into low HP
// invites the heavy stance. Counterplay: heal back over the thresholds
// before another cycle starts.

const circling: Technique = {
  name: 'Circling Strike',
  icon: circleIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 1, stat: 'power' } }],
};

const diving: Technique = {
  name: 'Diving Talons',
  icon: diveIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 1.3, stat: 'power' } }],
};

const carrionStrike: Technique = {
  name: 'Carrion Strike',
  icon: strikeIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 2, stat: 'power' } }],
};

const killingBlow: Technique = {
  name: 'Killing Blow',
  icon: killIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 3, stat: 'power' } }],
};

export const baijin: EnemyEntity = {
  name: 'Baijin',
  image: baijinImage,
  offensiveImage: { image: baijinOffensiveImage }, // this guy a VULTURE
  defensiveImage: { image: baijindefensiveImage, scale: 1 },
  hitImage: { image: baijinHitImage },
  imageScale: 1,
  realm: 'lifeFlourishing',
  realmProgress: 'Middle',
  difficulty: 'hard',
  battleLength: 'long',
  stances: [
    {
      name: 'orbit',
      techniques: [circling, circling, circling, circling, circling, circling, circling, diving],
    },
    {
      name: 'dive',
      techniques: [
        diving,
        diving,
        carrionStrike,
        diving,
        diving,
        carrionStrike,
        diving,
        carrionStrike,
      ],
    },
    {
      name: 'finish',
      techniques: [
        diving,
        carrionStrike,
        diving,
        carrionStrike,
        carrionStrike,
        killingBlow,
        killingBlow,
        killingBlow,
      ],
    },
  ],
  stanceRotation: [{ kind: 'single', stance: 'orbit' }],
  rotationOverrides: [
    {
      kind: 'single',
      condition: 'hp < maxhp * 0.25',
      stance: 'finish',
      repeatable: true,
    },
    {
      kind: 'single',
      condition: 'hp < maxhp * 0.5',
      stance: 'dive',
      repeatable: true,
    },
  ],
  spawnRoar: 'GrowlBark',
  drops: [
    { item: vividClaw, amount: 1, chance: 0.5 },
    { item: vividBone, amount: 1, chance: 0.5 },
    { item: lifeFragment, amount: 1, chance: 0.5 },
  ],
};
