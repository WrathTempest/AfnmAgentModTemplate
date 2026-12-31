import { lifeFragment } from '../../items/treasure/lifeFragment';
import { Buff, EnemyEntity, Technique } from '../../../types';
import { vividBone } from '../../items/material/bone';
import { vividClaw } from '../../items/material/claw';

import xiaolianImage from '../../../assets/monster/xiaolian.png';
import offensiveIcon from '../../../assets/monster/xiaolian-offensive.png';
import hitIcon from '../../../assets/monster/xiaolian-hit.png';

import startleIcon from '../../../assets/techniques/buffs/FieryInfusion.png';
import flushIcon from '../../../assets/monster/techniques/attackBig.png';
import pecksIcon from '../../../assets/monster/techniques/attack2.png';
import wingbeatIcon from '../../../assets/monster/techniques/attack5.png';

// Archetype: Opener
// Concept: A startled pheasant. The Xiaolian arrives already mid-burst:
// Startle Flush, applied at spawn, deals a heavy opening hit to the player
// and grants a brief power-up. After the first salvo the bird settles into
// pecks and wingbeats. The first round of the fight is by far the worst.
// Counterplay: open in a defensive stance, then push through.

const startleFlush: Buff = {
  name: 'Startle Flush',
  icon: startleIcon,
  canStack: false,
  stats: undefined,
  onCombatStartEffects: [{ kind: 'damage', amount: { value: 1.2, stat: 'power' } }],
  stacks: 1,
};

const pecks: Technique = {
  name: 'Quick Pecks',
  icon: pecksIcon,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 0.4, stat: 'power' } },
    { kind: 'damage', amount: { value: 0.4, stat: 'power' } },
  ],
};

const wingbeat: Technique = {
  name: 'Wingbeat',
  icon: wingbeatIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 0.8, stat: 'power' } }],
};

const flush: Technique = {
  name: 'Flushing Burst',
  icon: flushIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 1.2, stat: 'power' } }],
};

export const xiaolian: EnemyEntity = {
  name: 'Xiaolian',
  image: xiaolianImage, // this guy a PHEASANT
  offensiveImage: { image: offensiveIcon },
  hitImage: { image: hitIcon },
  imageScale: 1,
  realm: 'lifeFlourishing',
  realmProgress: 'Early',
  difficulty: 'veryhard',
  battleLength: 'medium',
  stances: [
    {
      name: 'settle',
      techniques: [pecks, wingbeat, pecks, wingbeat, pecks, wingbeat, pecks, flush],
    },
  ],
  stanceRotation: [{ kind: 'single', stance: 'settle' }],
  rotationOverrides: [],
  spawnCondition: {
    hpMult: 1,
    buffs: [{ ...startleFlush }],
  },
  spawnRoar: 'GrowlBark',
  drops: [
    { item: vividClaw, amount: 1, chance: 0.5 },
    { item: vividBone, amount: 1, chance: 0.5 },
    { item: lifeFragment, amount: 1, chance: 0.5 },
  ],
};
