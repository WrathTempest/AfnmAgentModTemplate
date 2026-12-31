import type { Buff, EnemyEntity, Technique } from '../../../types';
import image from '../../../assets/monster/woundCoalescedShadow.png';
import strikeIcon from '../../../assets/monster/techniques/attack1.png';
import gatherIcon from '../../../assets/monster/techniques/buff9.png';
import drainIcon from '../../../assets/monster/techniques/attackBig3.png';
import waveIcon from '../../../assets/monster/techniques/attackBig2.png';
import { shadowSickness } from '../../mine/shadowSickness';
import { lifeFragment } from '../../items/treasure/lifeFragment';
import { spiritCoreMap } from '../../items/material/spiritCore';
import { shadowMote } from '../../items/material/shadowMote';
import woundCoalescedShadowOffensiveImageAsset from '../../../assets/monster/woundCoalescedShadow-offensive.png';
import woundCoalescedShadowHitImageAsset from '../../../assets/monster/woundCoalescedShadow-hit.png';

const dispersed: Buff = {
  name: 'Dispersing Body',
  icon: gatherIcon,
  stacks: 1,
  canStack: false,
  stats: { vulnerability: { value: 40, stat: undefined } },
  onRoundEffects: [{ kind: 'add', amount: { value: -1, stat: undefined } }],
};
const strike: Technique = {
  name: 'Trailing Claw',
  icon: strikeIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 0.9, stat: 'power' } }],
};
const seep: Technique = {
  name: 'Clinging Shadow',
  icon: gatherIcon,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 0.4, stat: 'power' } },
    {
      kind: 'buffTarget',
      buff: shadowSickness,
      amount: { value: 1, stat: undefined },
    },
  ],
};
const drawIn: Technique = {
  name: 'Draw Back the Shadow',
  icon: drainIcon,
  type: 'none',
  effects: [
    {
      kind: 'heal',
      amount: {
        value: 0.8,
        stat: 'power',
        scaling: 'target.' + shadowSickness.name,
      },
    },
    {
      kind: 'consumeTarget',
      buff: shadowSickness,
      amount: {
        value: 1,
        stat: undefined,
        scaling: 'target.' + shadowSickness.name,
      },
    },
    {
      kind: 'buffSelf',
      buff: dispersed,
      amount: { value: 2, stat: undefined },
    },
  ],
};
const lash: Technique = {
  name: 'Falling Black Wave',
  icon: waveIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 3.5, stat: 'power' } }],
};

// Visuals: Coalesced Shadow, upright flowing black mass, long reaching arms, hollow torso, charcoal and violet folds, liquid shadow beast, shadow pool, formless monster
export const woundCoalescedShadow: EnemyEntity = {
  name: 'Coalesced Shadow',
  image,
  hitImage: {
    image: woundCoalescedShadowHitImageAsset,
    scale: 1.1556,
    imageOffset: { x: 0, y: 0 },
  },
  offensiveImage: {
    image: woundCoalescedShadowOffensiveImageAsset,
    scale: 1,
    imageOffset: { x: 14, y: 0 },
  },
  imageScale: 1.8,
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard+++',
  battleLength: 'verylong',
  spawnRoar: 'GrowlDrone',
  stances: [
    {
      name: 'Spreading Body',
      techniques: [strike, seep, strike, strike, strike, seep, strike, lash],
    },
    {
      name: 'Drawing In',
      techniques: [strike, seep, strike, strike, strike, seep, strike, drawIn],
    },
    {
      name: 'Dispersed Body',
      techniques: [strike, strike, strike, strike, strike, strike, strike, lash],
    },
  ],
  stanceRotation: [
    { kind: 'single', stance: 'Spreading Body' },
    { kind: 'single', stance: 'Drawing In' },
    { kind: 'single', stance: 'Dispersed Body' },
  ],
  rotationOverrides: [],
  drops: [
    { item: lifeFragment, amount: 1, chance: 0.7 },
    { item: spiritCoreMap.lifeFlourishing, amount: 1, chance: 1 },
    { item: shadowMote, amount: 3, chance: 1 },
  ],
};
