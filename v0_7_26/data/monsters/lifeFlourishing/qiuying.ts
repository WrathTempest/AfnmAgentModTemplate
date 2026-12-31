import { lifeFragment } from '../../items/treasure/lifeFragment';
import { EnemyEntity, Technique } from '../../../types';
import { vividBone } from '../../items/material/bone';
import { vividClaw } from '../../items/material/claw';

import qiuyingImage from '../../../assets/monster/qiuying.png';
import offensiveIcon from '../../../assets/monster/qiuying-offensive.png';
import hitIcon from '../../../assets/monster/qiuying-hit.png';

import diveIcon from '../../../assets/monster/techniques/attack2.png';
import rakeIcon from '../../../assets/monster/techniques/attack5.png';
import shriekIcon from '../../../assets/monster/techniques/attackBig.png';

// Archetype: Straight Damage Dealer
// Concept: A predatory raptor. One stance, consistent pressure. The Qiuying
// does not stack anything, build anything, or hide: it dives and rakes and
// shrieks. Counterplay is straight HP race or a barrier rotation. The first
// real enemy a player sees in Lu Yu Shan, by design.

const dive: Technique = {
  name: 'Talon Dive',
  icon: diveIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 1.0, stat: 'power' } }],
};

const rake: Technique = {
  name: 'Wing Rake',
  icon: rakeIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 0.6, stat: 'power' } }],
};

const shriek: Technique = {
  name: 'Shriek',
  icon: shriekIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 1.6, stat: 'power' } }],
};

export const qiuying: EnemyEntity = {
  name: 'Qiuying',
  image: qiuyingImage, // this guy a BIRD
  offensiveImage: { image: offensiveIcon },
  hitImage: { image: hitIcon },
  imageScale: 1,
  realm: 'lifeFlourishing',
  realmProgress: 'Early',
  difficulty: 'hard',
  battleLength: 'medium',
  stances: [
    {
      name: 'hunt',
      techniques: [dive, rake, dive, rake, dive, rake, dive, shriek],
    },
  ],
  stanceRotation: [{ kind: 'single', stance: 'hunt' }],
  rotationOverrides: [],
  spawnRoar: 'GrowlBark',
  drops: [
    { item: vividClaw, amount: 1, chance: 0.5 },
    { item: vividBone, amount: 1, chance: 0.5 },
    { item: lifeFragment, amount: 1, chance: 0.5 },
  ],
};
