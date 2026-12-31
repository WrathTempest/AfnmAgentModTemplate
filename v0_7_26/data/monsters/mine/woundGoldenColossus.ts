import type { Buff, EnemyEntity, Technique } from '../../../types';
import image from '../../../assets/monster/woundGoldenColossus.png';
import shadowImage from '../../../assets/monster/woundUnboundShadow.png';
import strikeIcon from '../../../assets/monster/techniques/attack4.png';
import floodIcon from '../../../assets/monster/techniques/buff9.png';
import crushIcon from '../../../assets/monster/techniques/attackBig4.png';
import ruptureIcon from '../../../assets/monster/techniques/attackBig3.png';
import { shadowSickness } from '../../mine/shadowSickness';
import { lifeFragment } from '../../items/treasure/lifeFragment';
import { spiritCoreMap } from '../../items/material/spiritCore';
import { vividBone } from '../../items/material/bone';
import { vividClaw } from '../../items/material/claw';
import woundDrownedGoldwalkerOffensiveImageAsset from '../../../assets/monster/woundDrownedGoldwalker-offensive.png';
import woundDrownedGoldwalkerHitImageAsset from '../../../assets/monster/woundDrownedGoldwalker-hit.png';
import woundUnboundShadowOffensiveImageAsset from '../../../assets/monster/woundUnboundShadow-offensive.png';
import woundUnboundShadowHitImageAsset from '../../../assets/monster/woundUnboundShadow-hit.png';
import { flag } from '../../../util/flag';

const ruptured: Buff = {
  name: 'Ruptured Shadow',
  icon: floodIcon,
  stacks: 1,
  canStack: false,
  stats: { vulnerability: { value: 35, stat: undefined } },
  onRoundEffects: [{ kind: 'add', amount: { value: -1, stat: undefined } }],
};
const strike: Technique = {
  name: 'Crushing Limb',
  icon: strikeIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 1, stat: 'power' } }],
};
const flood: Technique = {
  name: 'Pouring Corruption',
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
  name: 'Bury in Shadow',
  icon: crushIcon,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 3, stat: 'power' } },
    {
      kind: 'damage',
      amount: {
        value: 0.6,
        stat: 'power',
        scaling: `target.${flag(shadowSickness.name)}`,
      },
    },
  ],
};
const rupture: Technique = {
  name: 'Rupture the Shadow',
  icon: ruptureIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: { value: 2, stat: 'power' },
      damageType: 'corrupt',
    },
    {
      kind: 'damage',
      damageType: 'corrupt',
      amount: {
        value: 1,
        stat: 'power',
        scaling: `target.${flag(shadowSickness.name)}`,
      },
    },
    {
      kind: 'consumeTarget',
      buff: shadowSickness,
      amount: {
        value: 1,
        stat: undefined,
        scaling: `target.${flag(shadowSickness.name)}`,
      },
    },
    { kind: 'buffSelf', buff: ruptured, amount: { value: 2, stat: undefined } },
  ],
};

// Visuals: Shadow-filled Colossus, immense golden humanoid, split torso filled with black fluid, heavy fists and hollow eyes, corrupted giant, shadow goldwalker, golden colossus
export const woundGoldenColossus: EnemyEntity = {
  name: 'Shadow-filled Colossus',
  image,
  imageScale: 2.2,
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
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard++++',
  battleLength: 'verylong',
  statMultipliers: { hp: 0.8 },
  spawnRoar: 'GrowlMinotaur',
  stances: [
    {
      name: 'Leaking Shell',
      techniques: [strike, flood, strike, strike, strike, flood, strike, crush],
    },
    {
      name: 'Splitting Shell',
      techniques: [flood, strike, strike, flood, strike, strike, flood, crush],
    },
  ],
  stanceRotation: [
    { kind: 'single', stance: 'Leaking Shell' },
    { kind: 'single', stance: 'Splitting Shell' },
  ],
  phases: [
    {
      name: 'Unbound Shadow',
      image: shadowImage,
      hitImage: { image: woundUnboundShadowHitImageAsset },
      offensiveImage: { image: woundUnboundShadowOffensiveImageAsset },
      imageScale: 2.3,
      realm: 'lifeFlourishing',
      realmProgress: 'Late',
      difficulty: 'veryhard++++',
      battleLength: 'verylong',
      statMultipliers: { hp: 1.2, power: 0.8 },
      stances: [
        {
          name: 'Rising Flood',
          techniques: [flood, strike, strike, flood, strike, strike, flood, crush],
        },
        {
          name: 'Breaking Wave',
          techniques: [flood, strike, strike, flood, strike, strike, flood, rupture],
        },
        {
          name: 'Scattered Shadow',
          techniques: [strike, strike, strike, strike, strike, strike, strike, crush],
        },
      ],
      stanceRotation: [
        { kind: 'single', stance: 'Rising Flood' },
        { kind: 'single', stance: 'Breaking Wave' },
        { kind: 'single', stance: 'Scattered Shadow' },
      ],
      rotationOverrides: [],
      drops: [],
    },
  ],
  rotationOverrides: [],
  drops: [
    { item: lifeFragment, amount: 1, chance: 0.7 },
    { item: spiritCoreMap.lifeFlourishing, amount: 1, chance: 1 },
    { item: vividBone, amount: 1, chance: 0.5 },
    { item: vividClaw, amount: 1, chance: 0.5 },
  ],
};
