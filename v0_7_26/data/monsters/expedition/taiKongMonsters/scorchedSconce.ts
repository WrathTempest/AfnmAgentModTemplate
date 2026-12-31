import { Buff, EnemyEntity, Technique } from '../../../../types';

import bankedCoalsIcon from '../../../../assets/techniques/buffs/AshMantle.png';
import emberIcon from '../../../../assets/monster/techniques/attack4.png';
import blazingTouchIcon from '../../../../assets/monster/techniques/attack1.png';
import openFlameIcon from '../../../../assets/monster/techniques/attackBig4.png';
import bankIcon from '../../../../assets/monster/techniques/buff3.png';
import imageAsset from '../../../../assets/monster/ScorchedSconce.png';
import hitImageAsset from '../../../../assets/monster/ScorchedSconce-hit.png';

// Archetype: Puzzle Boss / Vulnerability Window
// Concept: The Sconce is rooted iron. While its coals are Banked it is
// effectively immune (100% DR) but only pokes back with stray embers. When
// it Opens the Flame, the core is exposed (DR drops to zero) and it hits
// hard. The player must take light damage during the closed phase, then
// burst inside the open window. Counterplay: time your stance switches to
// damage stances during the open phase, defensive ones during the closed.

const bankedCoals: Buff = {
  name: 'Banked Coals',
  icon: bankedCoalsIcon,
  canStack: false,
  stats: { dr: { value: 90, stat: undefined } },
  stacks: 1,
};

const stayEmber: Technique = {
  name: 'Stray Ember',
  icon: emberIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 1, stat: 'power' } }],
};

const bank: Technique = {
  name: 'Bank the Coals',
  icon: bankIcon,
  type: 'none',
  effects: [{ kind: 'buffSelf', buff: bankedCoals, amount: { value: 1, stat: undefined } }],
};

const openFlame: Technique = {
  name: 'Open the Flame',
  icon: openFlameIcon,
  type: 'none',
  effects: [
    {
      kind: 'consumeSelf',
      buff: bankedCoals,
      amount: { value: 1, stat: undefined, scaling: bankedCoals.name },
    },
  ],
};

const blazingTouch: Technique = {
  name: 'Blazing Touch',
  icon: blazingTouchIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 3, stat: 'power' } }],
};

// Visuals: Scorched Sconce, a rooted iron sconce shaped like a snarling face, a single column of dancing white-orange flame on top, blackened pillar base, dripping wax pooling at the feet, scorched sconce, fire sconce, flame brazier demon
export const scorchedSconce: EnemyEntity = {
  name: 'Scorched Sconce',
  stationary: true,
  image: imageAsset,
  hitImage: { image: hitImageAsset, scale: 1 },
  imageScale: 1,
  realm: 'pillarCreation',
  realmProgress: 'Middle',
  difficulty: 'veryhard++++',
  battleLength: 'verylong++',
  stances: [
    {
      name: 'closed',
      techniques: [
        bank,
        blazingTouch,
        blazingTouch,
        blazingTouch,
        blazingTouch,
        blazingTouch,
        blazingTouch,
      ],
    },
    {
      name: 'open',
      techniques: [openFlame, stayEmber, stayEmber, stayEmber, stayEmber, stayEmber, stayEmber],
    },
  ],
  stanceRotation: [
    { kind: 'single', stance: 'closed' },
    { kind: 'single', stance: 'open' },
  ],
  rotationOverrides: [],
  shardMult: 0,
  drops: [],
};
