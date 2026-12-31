import { GameLocation } from '../../../types';
import { ancientBonePileName } from '../locationNames';
import imageAsset from '../../../assets/locations/bg/ancientBonePile.png';
import iconAsset from '../../../assets/locations/icon/bonePile.png';

export const ancientBonePile: GameLocation = {
  name: ancientBonePileName,
  battleArena: 'barrowEarth',
  description:
    'A cleaved out landscape west of Shen Henda City. Intended to house the sinners who broke the noble pact and broke through without firm foundations, threatening the safety of Linghe as a whole.',
  image: imageAsset,
  icon: iconAsset,
  screenEffect: 'dust',
  music: 'SoulShard',
  ambience: 'Space',
  position: {
    x: 0,
    y: 0,
  },
  size: 'normal',
  unlocks: [],
};
