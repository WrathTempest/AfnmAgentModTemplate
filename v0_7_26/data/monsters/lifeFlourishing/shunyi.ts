import { lifeFragment } from '../../items/treasure/lifeFragment';
import { EnemyEntity, Technique } from '../../../types';

import { vividFur } from '../../items/material/fur';
import { vividHide } from '../../items/material/hide';

import shunyiImage from '../../../assets/monster/shunyi.png';
import offensiveIcon from '../../../assets/monster/shunyi-offensive.png';
import hitIcon from '../../../assets/monster/shunyi-hit.png';

import maulIcon from '../../../assets/monster/techniques/attack2.png';
import swipeIcon from '../../../assets/monster/techniques/attack4.png';
import lungeIcon from '../../../assets/monster/techniques/attackBig.png';

// Archetype: Heavy Bruiser (Straight Damage)
// Concept: A bear. It hits hard, it hits often, every hit is a hit. There
// is no mechanic, no stack to manage, no window to exploit. The fight is
// a pure stat-and-rotation check: do you out-damage the bear before it
// finishes you. Counterplay is build, not pattern reading.

const maul: Technique = {
  name: 'Maul',
  icon: maulIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 1.4, stat: 'power' } }],
};

const swipe: Technique = {
  name: 'Heavy Swipe',
  icon: swipeIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 0.9, stat: 'power' } }],
};

const lunge: Technique = {
  name: 'Bullrush',
  icon: lungeIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 1.8, stat: 'power' } }],
};

export const shunyi: EnemyEntity = {
  name: 'Shunyi',
  image: shunyiImage, // this guy a BEAR
  offensiveImage: { image: offensiveIcon },
  hitImage: { image: hitIcon },
  imageScale: 1,
  realm: 'lifeFlourishing',
  realmProgress: 'Early',
  difficulty: 'hard',
  battleLength: 'medium',
  stances: [
    {
      name: 'maul',
      techniques: [maul, swipe, maul, swipe, maul, swipe, maul, lunge],
    },
  ],
  stanceRotation: [{ kind: 'single', stance: 'maul' }],
  rotationOverrides: [],
  spawnRoar: 'GrowlBark',
  drops: [
    { item: vividFur, amount: 1, chance: 0.5 },
    { item: vividHide, amount: 1, chance: 0.5 },
    { item: lifeFragment, amount: 1, chance: 0.5 },
  ],
};
