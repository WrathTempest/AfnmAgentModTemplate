import type { EnemyEntity, Technique } from '../../../types';
import image from '../../../assets/monster/woundDrownedGoldwalker.png';
import strikeIcon from '../../../assets/monster/techniques/attack4.png';
import floodIcon from '../../../assets/monster/techniques/buff9.png';
import crushIcon from '../../../assets/monster/techniques/attackBig3.png';
import { shadowSickness } from '../../mine/shadowSickness';
import { lifeFragment } from '../../items/treasure/lifeFragment';
import { spiritCoreMap } from '../../items/material/spiritCore';
import { vividBone } from '../../items/material/bone';
import { vividClaw } from '../../items/material/claw';
import { flag } from '../../../util/flag';
import woundDrownedGoldwalkerOffensiveImageAsset from '../../../assets/monster/woundDrownedGoldwalker-offensive.png';
import woundDrownedGoldwalkerHitImageAsset from '../../../assets/monster/woundDrownedGoldwalker-hit.png';

const strike: Technique = {
  name: 'Dragging Fist',
  icon: strikeIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 0.8, stat: 'power' } }],
};
const flood: Technique = {
  name: 'Spill Shadow',
  icon: floodIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffTarget',
      buff: shadowSickness,
      amount: { value: 1, stat: undefined },
    },
  ],
};
const crush: Technique = {
  name: 'Crush into the Mire',
  icon: crushIcon,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 2, stat: 'power' } },
    {
      kind: 'damage',
      amount: {
        value: 0.5,
        stat: 'power',
        scaling: 'target.' + flag(shadowSickness.name),
      },
    },
  ],
};

// Visuals: Drowned Goldwalker, heavy golden humanoid, black fluid coating its torso, leaking joints and hollow eyes, shadow golem, corrupted goldwalker, golden brute
export const woundDrownedGoldwalker: EnemyEntity = {
  name: 'Drowned Goldwalker',
  image,
  hitImage: {
    image: woundDrownedGoldwalkerHitImageAsset,
    scale: 1.0375,
    imageOffset: { x: -14, y: 0 },
  },
  offensiveImage: {
    image: woundDrownedGoldwalkerOffensiveImageAsset,
    scale: 1,
    imageOffset: { x: 18, y: 0 },
  },
  imageScale: 1.6,
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard++',
  battleLength: 'long',
  spawnRoar: 'GrowlMinotaur',
  statMultipliers: { hp: 2.8, power: 1.2 },
  stances: [
    {
      name: 'Seeping Joints',
      techniques: [strike, flood, strike, strike, strike, flood, strike, crush],
    },
    {
      name: 'Heavy Pursuit',
      techniques: [strike, strike, strike, flood, strike, strike, strike, crush],
    },
  ],
  stanceRotation: [
    { kind: 'single', stance: 'Seeping Joints' },
    { kind: 'single', stance: 'Heavy Pursuit' },
  ],
  rotationOverrides: [],
  drops: [
    { item: lifeFragment, amount: 1, chance: 0.7 },
    { item: spiritCoreMap.lifeFlourishing, amount: 1, chance: 1 },
    { item: vividBone, amount: 1, chance: 0.5 },
    { item: vividClaw, amount: 1, chance: 0.5 },
  ],
};
