import { GameLocation } from '../../../../types';
import imageAsset from '../../../../assets/locations/bg/PatrolRoad.png';
import iconAsset from '../../../../assets/locations/icon/PatrolRoad.png';
import { jadeSerpentSect } from '../jadeSerpentSect';
import { jaderendStalker } from '../../../monsters/pillarCreation/jaderendStalker';
import { bloomTouchedReaver } from '../../../monsters/pillarCreation/bloomTouchedReaver';
import { patrolRoadName } from '../../locationNames';

export const patrolRoad: GameLocation = {
  name: patrolRoadName,
  battleArena: 'jadeLeafFloor',
  description:
    'A road stretching around the western perimiter of the Jade Forest. The Jade Serpent Sect continually watches the borders of the forest to ensure the bloom is not spreading beyond its shimmering confines. The road leads straight to the gates of the sect, so the path is well trodden by traders and cultivators alike.',
  image: imageAsset,
  icon: iconAsset,
  screenEffect: 'jadeForest',
  music: 'Settingoff',
  ambience: 'WoodlandPath',
  realm: 'pillarCreation',
  realmProgress: 'Early',
  position: { x: 6077, y: -2801 },
  size: 'normal',
  unlocks: [
    {
      location: jadeSerpentSect,
      distance: 7,
      exploration: 1,
      event: [
        {
          kind: 'text',
          text: `The road bends around a shoulder of jade-veined rock, and the trees on either side give way to a long stretch of cleared ground. Tiered rooftops climb ahead of you in stacked rows, green-glazed and curling at the corners, set against a high outer wall of pale stone. Lanterns hang along the wall at intervals, each one shaped like a coiled serpent, and two figures in dark robes step out from a gatehouse as you draw within hailing distance.`,
        },
        {
          kind: 'unlockLocation',
          location: jadeSerpentSect.name,
        },
      ],
    
      waypoints: [{ x: 6150, y: -2866 }, { x: 6207, y: -3024 }, { x: 6259, y: -3084 }, { x: 6480, y: -2925 }],
},
  ],
  enemies: [
    {
      rarity: 'mundane',
      condition: '1',
      enemy: jaderendStalker,
      intro: [
        {
          kind: 'text',
          text: 'A snarl tears out of the brush at your flank. You spin and catch the shape of it as it breaks the treeline, grey-green fur shot through with jade plates, fangs bared, paws kicking up dust as it slams down onto the road in front of you.',
        },
      ],
    },
    {
      rarity: 'mundane',
      condition: '1',
      enemy: bloomTouchedReaver,
      intro: [
        {
          kind: 'text',
          text: 'A blade flashes up out of the roadside ditch and a beast-man vaults onto the path, ragged clothing clinging to his form. He holds a jagged blade in one hand, and he is already swinging for your head before his boots find the dirt.',
        },
      ],
    },
  ],
};
