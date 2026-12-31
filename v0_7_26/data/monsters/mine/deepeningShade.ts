import type { Buff, EnemyEntity, Technique } from '../../../types';
import image from '../../../assets/monster/deepeningShade.png';
import attackIcon from '../../../assets/monster/techniques/attack1.png';
import heavyIcon from '../../../assets/monster/techniques/attackBig2.png';
import chargeIcon from '../../../assets/monster/techniques/buff3.png';

import { congealedSoulQi } from '../../items/treasure/congealedSoulQi';
import { hardBone } from '../../items/material/bone';
import { hardClaw } from '../../items/material/claw';
import { spiritCoreMap } from '../../items/material/spiritCore';
import deepeningShadeOffensiveImageAsset from '../../../assets/monster/deepeningShade-offensive.png';
import deepeningShadeHitImageAsset from '../../../assets/monster/deepeningShade-hit.png';
const deepening: Buff = {
  name: 'Deepening Shadow',
  icon: chargeIcon,
  canStack: true,
  stacks: 1,
  stats: { power: { value: 0.25, stat: 'power', scaling: 'stacks' } },
};
const bite: Technique = {
  name: 'Cold Bite',
  icon: attackIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 0.9, stat: 'power' } }],
};
const draw: Technique = {
  name: 'Draw in the Darkness',
  icon: chargeIcon,
  type: 'none',
  effects: [{ kind: 'buffSelf', buff: deepening, amount: { value: 1, stat: undefined } }],
};
const lash: Technique = {
  name: 'Unfolding Shadow',
  icon: heavyIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 2, stat: 'power' } }],
};
// Visuals: Deepening Shade, thin long-legged quadruped, bent neck, hollow folded chest, ash-grey smoke, charcoal limbs, shadow quadruped, hollow beast, smoke creature
export const deepeningShade: EnemyEntity = {
  name: 'Deepening Shade',
  image,
  hitImage: { image: deepeningShadeHitImageAsset, scale: 1, imageOffset: { x: 0, y: 0 } },
  offensiveImage: {
    image: deepeningShadeOffensiveImageAsset,
    scale: 1.287,
    imageOffset: { x: 0, y: 20 },
  },
  imageScale: 1.15,
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'veryhard++++',
  battleLength: 'verylong',
  stances: [
    // Every round adds one permanent layer. The same late strike grows with it.
    { name: 'Deepening Darkness', techniques: [draw, bite, bite, bite, lash] },
  ],
  stanceRotation: [{ kind: 'single', stance: 'Deepening Darkness' }],
  rotationOverrides: [],
  drops: [
    { item: congealedSoulQi, amount: 1, chance: 0.7 },
    { item: hardBone, amount: 1, chance: 0.5 },
    { item: hardClaw, amount: 1, chance: 0.5 },
    { item: spiritCoreMap.qiCondensation, amount: 1, chance: 1 },
  ],
  imageOffset: { x: 0, y: 24 },
};
