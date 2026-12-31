import crossroadsShardRavineSceneImage from '../../../assets/locations/isometric/crossroadsShardRavine.jpg';
import { GameLocation } from '../../../types/location';

import background from '../../../assets/locations/bg/crossroads.png';
import icon from '../../../assets/locations/icon/crossroadsShardRavine.png';
import { makerShardKey } from '../../soulShardDelve/makerShard';
import { soulShardsUnlocked } from '../../quests/questFlags';

export const crossroadsShardRavine: GameLocation = {
  locationArt: crossroadsShardRavineSceneImage,
  name: 'Crossroads Shard Ravine',
  battleArena: 'shadowRavine',
  description: 'A ravine in the land, holding a floating shard of otherworldly nature.',
  image: background,
  icon: icon,
  size: 'tiny',
  screenEffect: 'driftingLeaves',
  music: 'Settingoff',
  ambience: 'Wind',
  position: { x: 769, y: -106 },
  unlocks: [],
  missions: [],
  enemies: [],
  events: [],
  buildings: [
    {
      kind: 'soulShardDelve',
      delveKey: makerShardKey,
      condition: soulShardsUnlocked,
      position: { x: 0.63, y: 0.52 },
    },
  ],

  worldMap: { generation: 'ignore' },
};
