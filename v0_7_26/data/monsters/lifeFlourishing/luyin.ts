import { lifeFragment } from '../../items/treasure/lifeFragment';
import { EnemyEntity, Technique } from '../../../types';
import { vividClaw } from '../../items/material/claw';
import { vividScale } from '../../items/material/scale';

import luyinImage from '../../../assets/monster/luyin.png';
import offensiveIcon from '../../../assets/monster/luyin-offensive.png';
import hitIcon from '../../../assets/monster/luyin-hit.png';

import biteIcon from '../../../assets/monster/techniques/attack3.png';
import tailDropIcon from '../../../assets/monster/techniques/attackBig.png';
import scurryIcon from '../../../assets/monster/techniques/block1.png';

// Archetype: Self-Destroyer
// Concept: A large lizard that whips its tail to detonate against the
// player, but each tail drop also tears chunks off of itself. The Luyin
// can be raced: every Tail Drop she lands also chips her own HP, so the
// fight resolves itself if the player can just survive the chip. Counter-
// play: tank through, do not race the lizard.

const bite: Technique = {
  name: 'Snapping Bite',
  icon: biteIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 0.9, stat: 'power' } }],
};

const tailDrop: Technique = {
  name: 'Tail Drop',
  icon: tailDropIcon,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 1.8, stat: 'power' } },
    { kind: 'damageSelf', amount: { value: 0.04, stat: 'maxhp' }, damageType: 'true' },
  ],
};

const scurry: Technique = {
  name: 'Scurry',
  icon: scurryIcon,
  type: 'none',
  effects: [{ kind: 'barrier', amount: { value: 0.5, stat: 'power' } }],
};

export const luyin: EnemyEntity = {
  name: 'Luyin',
  image: luyinImage, // this guy a LIZARD
  offensiveImage: { image: offensiveIcon },
  hitImage: { image: hitIcon },
  imageScale: 1,
  realm: 'lifeFlourishing',
  realmProgress: 'Early',
  difficulty: 'hard',
  battleLength: 'medium',
  stances: [
    {
      name: 'whip',
      techniques: [bite, tailDrop, bite, scurry, bite, tailDrop, bite, tailDrop],
    },
  ],
  stanceRotation: [{ kind: 'single', stance: 'whip' }],
  rotationOverrides: [],
  spawnRoar: 'GrowlBark',
  drops: [
    { item: vividScale, amount: 1, chance: 0.5 },
    { item: vividClaw, amount: 1, chance: 0.5 },
    { item: lifeFragment, amount: 1, chance: 0.5 },
  ],
};
