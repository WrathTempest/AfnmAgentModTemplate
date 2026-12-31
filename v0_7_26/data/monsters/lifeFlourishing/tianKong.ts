import { lifeFragment } from '../../items/treasure/lifeFragment';
import { EnemyEntity, Technique } from '../../../types';
import { vividBone } from '../../items/material/bone';
import { vividFur } from '../../items/material/fur';

import tianKongImage from '../../../assets/monster/tianKong.png';
import offensiveIcon from '../../../assets/monster/tiankong-offensive.png';
import hitIcon from '../../../assets/monster/tiankong-hit.png';

import swingIcon from '../../../assets/monster/techniques/attack2.png';
import throwIcon from '../../../assets/monster/techniques/attack4.png';
import screechIcon from '../../../assets/monster/techniques/buff6.png';

// Archetype: Unpredictable
// Concept: A mischievous monkey that swings between three patterns at
// random: a beat-down stance, a stone-throwing stance, and a screeching
// stance that screws with the player. The player cannot pre-commit to a
// single answer because the next stance is rolled fresh every cycle.

const swing: Technique = {
  name: 'Swinging Beat',
  icon: swingIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 1.0, stat: 'power' } }],
};

const stoneThrow: Technique = {
  name: 'Stone Throw',
  icon: throwIcon,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 0.5, stat: 'power' } },
    { kind: 'damage', amount: { value: 0.5, stat: 'power' } },
  ],
};

const screech: Technique = {
  name: 'Screech',
  icon: screechIcon,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 0.3, stat: 'power' } },
    { kind: 'barrier', amount: { value: 0.6, stat: 'power' } },
  ],
};

export const tianKong: EnemyEntity = {
  name: 'Tian Kong',
  image: tianKongImage, // this guy a MONKEY
  offensiveImage: { image: offensiveIcon },
  hitImage: { image: hitIcon },
  imageScale: 1,
  realm: 'lifeFlourishing',
  realmProgress: 'Early',
  difficulty: 'hard',
  battleLength: 'medium',
  stances: [
    {
      name: 'beat',
      techniques: [swing, swing, screech, swing, swing, screech, swing, swing],
    },
    {
      name: 'pelt',
      techniques: [
        stoneThrow,
        stoneThrow,
        screech,
        stoneThrow,
        stoneThrow,
        screech,
        stoneThrow,
        stoneThrow,
      ],
    },
    {
      name: 'taunt',
      techniques: [screech, swing, screech, stoneThrow, screech, swing, screech, stoneThrow],
    },
  ],
  stanceRotation: [{ kind: 'random', stances: ['beat', 'pelt', 'taunt'] }],
  rotationOverrides: [],
  spawnRoar: 'GrowlBark',
  drops: [
    { item: vividFur, amount: 1, chance: 0.5 },
    { item: vividBone, amount: 1, chance: 0.5 },
    { item: lifeFragment, amount: 1, chance: 0.5 },
  ],
};
