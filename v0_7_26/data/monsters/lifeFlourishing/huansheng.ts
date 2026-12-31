import { lifeFragment } from '../../items/treasure/lifeFragment';
import { Buff, EnemyEntity, Technique } from '../../../types';
import { vividBone } from '../../items/material/bone';
import { vividFur } from '../../items/material/fur';
import huanshengImage from '../../../assets/monster/huansheng.png';
import offensiveIcon from '../../../assets/monster/huansheng-offensive.png';
import hitIcon from '../../../assets/monster/huansheng-hit.png';

import slamIcon from '../../../assets/monster/techniques/attack2.png';
import heavyBlowIcon from '../../../assets/monster/techniques/attackBig.png';
import bracedFuryIcon from '../../../assets/techniques/buffs/FueltheFlame.png';

// Archetype: Thornwall
// Concept: The Huansheng stands its ground. Braced Fury is permanent from
// the moment it spawns: every blow that lands on it earns a counter-strike.
// Many-small-hits stances bleed badly against it. Few-big-hits stances slip
// past most of the counters. Counterplay: switch to heavy single-hit
// techniques.

const bracedFury: Buff = {
  name: 'Braced Fury',
  icon: bracedFuryIcon,
  canStack: false,
  stats: undefined,
  triggeredBuffEffects: [
    {
      trigger: 'takeDamage',
      effects: [{ kind: 'damage', amount: { value: 0.4, stat: 'power' } }],
    },
  ],
  stacks: 1,
};

const slam: Technique = {
  name: 'Knuckle Slam',
  icon: slamIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 0.5, stat: 'power' } }],
};

const heavyBlow: Technique = {
  name: 'Heavy Blow',
  icon: heavyBlowIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 1, stat: 'power' } }],
};

export const huansheng: EnemyEntity = {
  name: 'Huansheng',
  image: huanshengImage, // this guy a GORILLA
  offensiveImage: { image: offensiveIcon },
  hitImage: { image: hitIcon },
  imageScale: 1,
  realm: 'lifeFlourishing',
  realmProgress: 'Early',
  difficulty: 'hard',
  battleLength: 'medium',
  stances: [
    {
      name: 'fury',
      techniques: [slam, slam, heavyBlow, slam, slam, heavyBlow, slam, heavyBlow],
    },
  ],
  stanceRotation: [{ kind: 'single', stance: 'fury' }],
  rotationOverrides: [],
  spawnCondition: {
    hpMult: 1,
    buffs: [{ ...bracedFury }],
  },
  spawnRoar: 'GrowlBark',
  drops: [
    { item: vividFur, amount: 1, chance: 0.5 },
    { item: vividBone, amount: 1, chance: 0.5 },
    { item: lifeFragment, amount: 1, chance: 0.5 },
  ],
};
